local cacheSeconds = 60
local topCount = 100

local minKillsForKd = 25

local tablesSeconds = 300

local playerColumns = "p.id, p.name, p.kills, p.deaths, p.headshots, p.best_streak AS bestStreak, JSON_VALUE(p.meta, '$.shop.equipped.banner') AS banner"
local levelColumns = ", la.level, la.xp, la.played, la.wins, la.matches"

local queries = {
    level = {needs = "level", from = "level_accounts la FORCE INDEX (idx_level_accounts_xp) JOIN players p ON p.id = la.player_id", where = "la.xp > 0", order = "la.xp DESC, la.player_id DESC", ahead = "SELECT COUNT(*) FROM level_accounts WHERE xp > ?"},
    played = {needs = "level", from = "level_accounts la FORCE INDEX (idx_level_accounts_played) JOIN players p ON p.id = la.player_id", where = "la.played > 0", order = "la.played DESC, la.player_id DESC", ahead = "SELECT COUNT(*) FROM level_accounts WHERE played > ?"},
    kills = {from = "players p FORCE INDEX (idx_players_kills)", where = "p.kills > 0", order = "p.kills DESC, p.id DESC", ahead = "SELECT COUNT(*) FROM players WHERE kills > ?"},
    kd = {from = "players p FORCE INDEX (idx_players_kills)", where = "p.kills >= 25", order = "p.kills / GREATEST(p.deaths, 1) DESC, p.id DESC", ahead = "SELECT COUNT(*) FROM players FORCE INDEX (idx_players_kills) WHERE kills >= 25 AND kills / GREATEST(deaths, 1) > ?"},
    headshots = {from = "players p FORCE INDEX (idx_players_headshots)", where = "p.headshots > 0", order = "p.headshots DESC, p.id DESC", ahead = "SELECT COUNT(*) FROM players WHERE headshots > ?"},
    wins = {needs = "level", from = "level_accounts la FORCE INDEX (idx_level_accounts_wins) JOIN players p ON p.id = la.player_id", where = "la.wins > 0", order = "la.wins DESC, la.player_id DESC", ahead = "SELECT COUNT(*) FROM level_accounts WHERE wins > ?"},
    matches = {needs = "level", from = "level_accounts la FORCE INDEX (idx_level_accounts_matches) JOIN players p ON p.id = la.player_id", where = "la.matches > 0", order = "la.matches DESC, la.player_id DESC", ahead = "SELECT COUNT(*) FROM level_accounts WHERE matches > ?"},
    streak = {from = "players p FORCE INDEX (idx_players_best_streak)", where = "p.best_streak > 0", order = "p.best_streak DESC, p.id DESC", ahead = "SELECT COUNT(*) FROM players WHERE best_streak > ?"},
    points = {needs = "points", from = "achievement_accounts a FORCE INDEX (idx_achievement_accounts_points) JOIN players p ON p.id = a.player_id", where = "a.points > 0", order = "a.points DESC, a.player_id DESC", ahead = "SELECT COUNT(*) FROM achievement_accounts WHERE points > ?"},
}

local boardOrder = {"level", "played", "kills", "kd", "headshots", "wins", "matches", "streak", "points"}

local cache = {}

local tables = {level = false, points = false, clans = false, at = -tablesSeconds}

local statsCache = {stats = nil, at = -cacheSeconds}

local function hasTable(name)
    return (MySQL.scalar.await("SELECT COUNT(*) FROM information_schema.tables WHERE table_schema = DATABASE() AND table_name = ?", {name}) or 0) > 0
end

local function presentTables()
    if (os.time() - tables.at < tablesSeconds) then return tables end

    tables = {level = hasTable("level_accounts"), points = hasTable("achievement_accounts"), clans = hasTable("valex_clan_members"), at = os.time()}

    return tables
end

local function topQuery(board)
    local query = queries[board]
    local hasLevel = presentTables().level
    local from = query.from
    local columns = playerColumns

    if (hasLevel) then
        columns = columns .. levelColumns

        if (query.needs ~= "level") then from = from .. " LEFT JOIN level_accounts la ON la.player_id = p.id" end
    end

    if (query.needs == "points") then columns = columns .. ", a.points" end

    return ("SELECT %s FROM %s WHERE p.username_key IS NOT NULL AND %s ORDER BY %s LIMIT %d"):format(columns, from, query.where, query.order, topCount)
end

local function addClans(rows)
    if (#rows == 0 or not presentTables().clans) then return end

    local ids, byId = {}, {}

    for i = 1, #rows do
        ids[i] = rows[i].id
        byId[rows[i].id] = rows[i]
    end

    local clans = MySQL.query.await(("SELECT m.player_id, c.tag, c.color FROM valex_clan_members m JOIN valex_clans c ON c.id = m.clan_id WHERE m.player_id IN (%s)"):format(table.concat(ids, ","))) or {}

    for i = 1, #clans do
        local row = byId[clans[i].player_id]
        if (row) then row.clanTag, row.clanColor = clans[i].tag, clans[i].color end
    end
end

local function serverStats()
    if (statsCache.stats and os.time() - statsCache.at < cacheSeconds) then return statsCache.stats end

    local totals = MySQL.single.await("SELECT COUNT(*) AS players, COALESCE(SUM(kills), 0) AS kills FROM players WHERE username_key IS NOT NULL") or {}
    local kills = tonumber(totals.kills) or 0
    local stats = {players = tonumber(totals.players) or 0}

    if (presentTables().level) then
        local games = tonumber(MySQL.scalar.await("SELECT COALESCE(SUM(matches), 0) FROM level_accounts")) or 0

        stats.games = games
        stats.killsPerGame = games > 0 and math.floor(kills / games * 10 + 0.5) / 10 or 0
    end

    statsCache = {stats = stats, at = os.time()}

    return stats
end

local function safely(fn, ...)
    local isOk, result = pcall(fn, ...)
    if (not isOk) then print(("^3[valex_lobby] leaderboard extra failed: %s^0"):format(result)) end

    return isOk and result or nil
end

local function topRows(board)
    local cached = cache[board]
    if (cached and os.time() - cached.at < cacheSeconds) then return cached.rows end

    local rows = MySQL.query.await(topQuery(board)) or {}

    safely(addClans, rows)

    cache[board] = {rows = rows, at = os.time()}

    return rows
end

local function availableBoards()
    local present = presentTables()
    local available = {}

    for i = 1, #boardOrder do
        local needs = queries[boardOrder[i]].needs
        if (not needs or present[needs]) then available[#available + 1] = boardOrder[i] end
    end

    return available
end

local function ownNumbers(player)
    local stats = player:getStats()
    local me = {kills = stats.kills, deaths = stats.deaths, headshots = stats.headshots, bestStreak = stats.bestStreak, played = 0, wins = 0, matches = 0, xp = 0}
    local account = GetResourceState("valex_level") == "started" and exports.valex_level:getAccount(player.source)

    if (account) then
        me.played, me.wins, me.matches, me.xp = account.played, account.wins, account.matches, account.xp
    end

    if (presentTables().points) then me.points = MySQL.scalar.await("SELECT points FROM achievement_accounts WHERE player_id = ?", {player.id}) or 0 end

    return me
end

local function isListed(boards, board)
    for i = 1, #boards do
        if (boards[i] == board) then return true end
    end

    return false
end

local function valueOf(board, me)
    if (board == "kd") then return me.kills >= minKillsForKd and me.kills / math.max(me.deaths, 1) or nil end

    local value = ({level = me.xp, played = me.played, kills = me.kills, headshots = me.headshots, wins = me.wins, matches = me.matches, streak = me.bestStreak, points = me.points})[board]

    return value and value > 0 and value or nil
end

local function markViewer(rows, dbId, banner)
    local shaped, place = {}, nil

    for i = 1, #rows do
        local row = {}

        for key, value in pairs(rows[i]) do
            row[key] = value
        end

        if (row.id == dbId) then
            place = i
            row.isMe = true
            row.banner = banner
        end

        shaped[i] = row
    end

    return shaped, place
end

Valex.RegisterCallback("valex_lobby:GetLeaderboard", function(plyId, board, period)
    local player = Valex.GetPlayer(plyId)
    if (not player) then return {ok = false} end

    local boards = availableBoards()
    if (not isListed(boards, board)) then board = "kills" end

    local hasPeriods = GetResourceState("valex_level") == "started" and PeriodBoards.has(board)
    if ((period ~= "week" and period ~= "month") or not hasPeriods) then period = "all" end

    local banner = GetResourceState("valex_shop") == "started" and exports.valex_shop:getEquipped(plyId, "banner") or nil
    local answer = {ok = true, board = board, period = period, boards = boards, hasPeriods = hasPeriods, stats = safely(serverStats)}

    if (period ~= "all") then
        local rows, me = PeriodBoards.get(period, board, player.id)
        if (not rows) then return {ok = false} end

        answer.rows = markViewer(rows, player.id, banner)
        safely(addClans, answer.rows)
        answer.me = me

        return answer
    end

    local me = ownNumbers(player)
    local rows, place = markViewer(topRows(board), player.id, banner)
    local value = not place and valueOf(board, me)

    if (value) then place = (MySQL.scalar.await(queries[board].ahead, {value}) or 0) + 1 end

    me.place = place
    answer.rows, answer.me = rows, me

    return answer
end, {6, 4000})