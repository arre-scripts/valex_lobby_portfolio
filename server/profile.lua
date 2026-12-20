local recentMatches = 10
local publicSeconds = 60

local cacheLimit = 300

local cache = {}
local cacheSize = 0

local function clanOf(plyId)
    if (GetResourceState("valex_clans") ~= "started") then return end

    return exports.valex_clans:getClan(plyId)
end

local function joinedAt(license)
    local account = exports.valex_core:getAccount(license)

    return account and account.createdAt
end

local function tierOf(rating)
    local tiers = Config.Ranked.tiers
    local tier = tiers[1]

    for i = 2, #tiers do
        if (rating >= tiers[i].min) then tier = tiers[i] end
    end

    return tier
end

local function rankedOf(dbRow)
    if (not dbRow) then return end

    local tier = tierOf(dbRow.rating)

    return {rating = dbRow.rating, peak = dbRow.peak, wins = dbRow.wins, losses = dbRow.losses, matches = dbRow.matches, tier = tier.name, tierColor = tier.color}
end

local function rankOf(license)
    if (GetResourceState("valex_ranks") ~= "started") then return end

    local success, rank = pcall(function()
        return exports.valex_ranks:getRankOf(license)
    end)

    return success and rank or nil
end

local function playedBy(dbId, online)
    if (GetResourceState("valex_level") ~= "started") then return online end

    return MySQL.scalar.await("SELECT played FROM level_accounts WHERE player_id = ?", {dbId}) or 0
end

local function readPublic(dbId)
    local dbRow = MySQL.single.await([[
        SELECT id, license, name, group_name AS groupName, UNIX_TIMESTAMP(created_at) AS createdAt, kills, deaths, headshots,
            best_streak AS bestStreak, playtime, JSON_VALUE(meta, '$.shop.equipped.banner') AS banner
        FROM players WHERE id = ? AND username_key IS NOT NULL
    ]], {dbId})
    if (not dbRow) then return end

    local clan = GetResourceState("valex_clans") == "started" and MySQL.single.await(
        "SELECT c.name, c.tag, c.color FROM valex_clan_members m JOIN valex_clans c ON c.id = m.clan_id WHERE m.player_id = ?", {dbId}
    ) or nil

    local ranked = GetResourceState("valex_pvp") == "started" and MySQL.single.await(
        "SELECT rating, peak, wins, losses, matches FROM ranked WHERE player_id = ?", {dbId}
    ) or nil

    return {
        dbId = dbId,
        isMe = false,
        name = dbRow.name,
        group = dbRow.groupName,
        createdAt = dbRow.createdAt,
        banner = dbRow.banner,
        stats = {kills = dbRow.kills, deaths = dbRow.deaths, headshots = dbRow.headshots, bestStreak = dbRow.bestStreak, playtime = playedBy(dbId, dbRow.playtime)},
        clan = clan,
        rank = rankOf(dbRow.license),
        ranked = rankedOf(ranked),
        matches = LobbyStore.loadMatches(dbId, recentMatches),
    }
end

local function getPublic(dbId)

    local cached = cache[dbId]
    if (cached and os.time() - cached.at < publicSeconds) then return cached.profile end

    local profile = readPublic(dbId)
    if (not profile) then return end

    if (cacheSize >= cacheLimit) then
        cache = {}
        cacheSize = 0
        cached = nil
    end

    if (not cached) then cacheSize += 1 end

    cache[dbId] = {at = os.time(), profile = profile}

    return profile
end

local function getOwn(plyId, player)
    local stats = player:getStats()

    return {
        dbId = player.id,
        isMe = true,
        name = player.name,
        group = player:getGroup(),
        money = player:getMoney(),
        createdAt = joinedAt(player.license),
        stats = {
            kills = stats.kills,
            deaths = stats.deaths,
            headshots = stats.headshots,
            bestStreak = stats.bestStreak,
            playtime = stats.playtime,
        },
        clan = clanOf(plyId),
        rank = GetResourceState("valex_ranks") == "started" and exports.valex_ranks:getRank(plyId) or nil,
        matches = LobbyStore.loadMatches(player.id, recentMatches),
    }
end

Valex.RegisterCallback("valex_lobby:GetProfile", function(plyId, dbId)
    local player = Valex.GetPlayer(plyId)
    if (not player) then return end
    if (dbId == nil or dbId == player.id) then return getOwn(plyId, player) end
    if (math.type(dbId) ~= "integer" or dbId <= 0) then return {ok = false, error = Valex.L("profileMissing")} end

    return getPublic(dbId) or {ok = false, error = Valex.L("profileMissing")}
end, {6, 6000})

AddEventHandler("valex_core:NameChanged", function(_, _name, account)
    if (not cache[account.id]) then return end

    cache[account.id] = nil
    cacheSize -= 1
end)