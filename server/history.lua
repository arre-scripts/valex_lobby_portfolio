local arenaBuckets = {min = 1000, max = 3999}
local rankedBuckets = {min = 2000, max = 2999}

local minSeconds = 20

local sessions = {}

local function closeSession(plyId)
    local session = sessions[plyId]
    if (not session) then return end

    sessions[plyId] = nil

    local now = os.time()
    local seconds = now - session.startedAt
    if (seconds < minSeconds and session.kills == 0 and session.deaths == 0) then return end

    LobbyStore.insertMatch(session.dbId, {
        kind = session.kind,
        label = session.label,
        kills = math.min(session.kills, 65535),
        deaths = math.min(session.deaths, 65535),
        headshots = math.min(session.headshots, 65535),
        seconds = seconds,
        endedAt = now,
    })
end

local function openSession(plyId, kind, label)
    closeSession(plyId)

    local player = Valex.GetPlayer(plyId)
    if (not player) then return end

    sessions[plyId] = {dbId = player.id, kind = kind, label = label, startedAt = os.time(), kills = 0, deaths = 0, headshots = 0}
end

AddEventHandler("valex_pvp:ArenaJoined", function(plyId, arenaId, label)
    openSession(plyId, "arena", type(label) == "string" and label or tostring(arenaId))
end)

AddEventHandler("valex_core:BucketChanged", function(plyId, bucket)
    if (bucket >= rankedBuckets.min and bucket <= rankedBuckets.max) then
        if (not sessions[plyId] or sessions[plyId].kind ~= "ranked") then openSession(plyId, "ranked", Valex.L("historyRanked")) end

        return
    end

    if (bucket < arenaBuckets.min or bucket > arenaBuckets.max) then closeSession(plyId) end
end)

AddEventHandler("valex_core:PlayerDied", function(plyId, death)
    local victim = sessions[plyId]
    if (victim) then victim.deaths += 1 end

    local killerId = death.killerId
    local killer = killerId and killerId ~= plyId and sessions[killerId]
    if (not killer) then return end

    killer.kills += 1

    if (death.headshot) then killer.headshots += 1 end
end)

AddEventHandler("valex_core:PlayerDropped", function(plyId)
    closeSession(plyId)
end)

AddEventHandler("onResourceStop", function(resource)
    if (resource ~= GetCurrentResourceName()) then return end

    for plyId in pairs(sessions) do
        closeSession(plyId)
    end
end)