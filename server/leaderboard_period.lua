PeriodBoards = {}

local cacheSeconds = 60
local topCount = 100

local minKillsForKd = 25

local sumQuery = [[
    SELECT player_id AS id, SUM(played) AS played, SUM(kills) AS kills, SUM(deaths) AS deaths, SUM(wins) AS wins,
        SUM(matches) AS matches, SUM(xp) AS xp
    FROM level_days WHERE day >= ? GROUP BY player_id
]]

local namesQuery = [[
    SELECT p.id, p.name, JSON_VALUE(p.meta, '$.shop.equipped.banner') AS banner, la.level
    FROM players p LEFT JOIN level_accounts la ON la.player_id = p.id
    WHERE p.username_key IS NOT NULL AND p.id IN (%s)
]]

local statOf = {
    level = function(sums) return sums.xp end,
    played = function(sums) return sums.played end,
    kills = function(sums) return sums.kills end,
    kd = function(sums) return sums.kills >= minKillsForKd and sums.kills / math.max(sums.deaths, 1) or 0 end,
    wins = function(sums) return sums.wins end,
    matches = function(sums) return sums.matches end,
}

local cache = {}

local building = {}

function PeriodBoards.has(board)
    return statOf[board] ~= nil
end

local function readSums(dbRows)
    local sums = {}

    for i = 1, #dbRows do
        local dbRow = dbRows[i]
        local id = math.tointeger(dbRow.id) or 0

        sums[id] = {
            id = id,
            played = tonumber(dbRow.played) or 0,
            kills = tonumber(dbRow.kills) or 0,
            deaths = tonumber(dbRow.deaths) or 0,
            wins = tonumber(dbRow.wins) or 0,
            matches = tonumber(dbRow.matches) or 0,
            xp = tonumber(dbRow.xp) or 0,
        }
    end

    return sums
end

local function sortBy(sums, stat)
    local sorted = {}

    for _, entry in pairs(sums) do
        local value = stat(entry)
        if (value > 0) then sorted[#sorted + 1] = {entry = entry, value = value} end
    end

    table.sort(sorted, function(a, b)
        if (a.value ~= b.value) then return a.value > b.value end

        return a.entry.id > b.entry.id
    end)

    return sorted
end

local function nameAccounts(ids)
    local named = {}
    if (#ids == 0) then return named end

    local dbRows = MySQL.query.await(namesQuery:format(("?, "):rep(#ids):sub(1, -3)), ids) or {}

    for i = 1, #dbRows do
        named[dbRows[i].id] = dbRows[i]
    end

    return named
end

local function build(period)
    local first = exports.valex_level:periodStart(period)
    if (not first) then return end

    local sums = readSums(MySQL.query.await(sumQuery, {first}) or {})
    local sortedBy, topIds, seen = {}, {}, {}

    for board, stat in pairs(statOf) do
        sortedBy[board] = sortBy(sums, stat)

        for i = 1, math.min(topCount, #sortedBy[board]) do
            local id = sortedBy[board][i].entry.id

            if (not seen[id]) then
                seen[id] = true
                topIds[#topIds + 1] = id
            end
        end
    end

    local named = nameAccounts(topIds)
    local boards = {}

    for board, sorted in pairs(sortedBy) do
        local rows, placeOf = {}, {}

        for i = 1, #sorted do
            local entry = sorted[i].entry
            local account = i <= topCount and named[entry.id]

            placeOf[entry.id] = i

            if (account) then
                rows[#rows + 1] = {id = entry.id, name = account.name, banner = account.banner, level = account.level, played = entry.played, kills = entry.kills, deaths = entry.deaths, wins = entry.wins, matches = entry.matches, xp = entry.xp}
            end
        end

        boards[board] = {rows = rows, placeOf = placeOf}
    end

    return {at = os.time(), sums = sums, boards = boards}
end

function PeriodBoards.get(period, board, dbId)
    if (GetResourceState("valex_level") ~= "started" or not statOf[board]) then return end

    local periodCache = cache[period]

    if (building[period]) then
        periodCache = Citizen.Await(building[period])
    elseif (not periodCache or os.time() - periodCache.at >= cacheSeconds) then
        local request = promise.new()

        building[period] = request

        local isBuilt, built = pcall(build, period)

        periodCache = isBuilt and built or nil
        cache[period] = periodCache
        building[period] = nil

        request:resolve(periodCache)

        if (not isBuilt) then error(built) end
    end

    if (not periodCache) then return end

    local sums = periodCache.sums[dbId] or {played = 0, kills = 0, deaths = 0, wins = 0, matches = 0, xp = 0}
    local me = {played = sums.played, kills = sums.kills, deaths = sums.deaths, wins = sums.wins, matches = sums.matches, xp = sums.xp}

    me.place = periodCache.boards[board].placeOf[dbId]

    return periodCache.boards[board].rows, me
end