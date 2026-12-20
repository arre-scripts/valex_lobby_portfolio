local summarySize = 3

local function toRow(occurrence, now, dbId)
    local key = occurrence.key

    return {
        key = key,
        title = occurrence.title,
        description = occurrence.description,
        subtitle = occurrence.subtitle,
        prize = occurrence.prize,
        effect = occurrence.effect,
        value = occurrence.value,
        startsAt = occurrence.startsAt,
        endsAt = occurrence.endsAt,
        weekly = occurrence.weekly,
        live = occurrence.startsAt <= now,
        remind = dbId ~= nil and Marks.has(key, "remind", dbId),
        signup = dbId ~= nil and Marks.has(key, "signup", dbId),
        signups = occurrence.effect == "tournament" and Marks.count(key, "signup") or nil,
    }
end

local function listFor(limit, dbId)
    local now = os.time()
    local rows = {}

    for i = 1, math.min(limit, #Schedule.list) do
        rows[i] = toRow(Schedule.list[i], now, dbId)
    end

    return {now = now, online = #Valex.GetPlayers(), events = rows, credits = Schedule.effects.credits, featured = Schedule.effects.featured}
end

function Schedule.onSoon(occurrence)
    local plyIds = Marks.onlineWith(occurrence.key, "remind")
    local minutes = math.max(1, math.ceil((occurrence.startsAt - os.time()) / 60))

    for i = 1, #plyIds do
        Valex.Notify(plyIds[i], Valex.L("eventSoon", occurrence.title, minutes), "info", 8000)
    end
end

function Schedule.onStarted(occurrence)
    Valex.Notify(-1, Valex.L("eventStarted", occurrence.title), "info", 8000)

    if (occurrence.effect == "tournament") then
        local plyIds = Marks.onlineWith(occurrence.key, "signup")

        for i = 1, #plyIds do
            Valex.Notify(plyIds[i], Valex.L("tournamentStarted", occurrence.title), "success", 10000)
        end
    end

    TriggerEvent("valex_lobby:EventStarted", toRow(occurrence, os.time()))
end

function Schedule.onEnded(occurrence)
    TriggerEvent("valex_lobby:EventEnded", toRow(occurrence, os.time()))
end

function Schedule.onChanged()
    TriggerClientEvent("valex_lobby:EventsChanged", -1, listFor(summarySize))
end

AddEventHandler("valex_core:PlayerLoaded", function(plyId)
    local player = Valex.GetPlayer(plyId)
    if (not player) then return end

    Marks.online[player.id] = plyId

    TriggerClientEvent("valex_lobby:EventsChanged", plyId, listFor(summarySize))

    for key in pairs(Schedule.live) do
        if (Marks.has(key, "remind", player.id)) then Valex.Notify(plyId, Valex.L("eventLive", Schedule.byKey[key].title), "info", 8000) end
    end
end)

AddEventHandler("valex_core:PlayerDropped", function(plyId)
    for dbId, onlineId in pairs(Marks.online) do
        if (onlineId == plyId) then Marks.online[dbId] = nil end
    end
end)

Valex.RegisterCallback("valex_lobby:GetEvents", function(plyId)
    local player = Valex.GetPlayer(plyId)

    return listFor(Config.Events.listSize, player and player.id)
end, {4, 2000})

Valex.RegisterCallback("valex_lobby:SetMark", function(plyId, key, kind, isOn)
    local occurrence = type(key) == "string" and Schedule.byKey[key]
    if (not occurrence) then return {ok = false, error = Valex.L("eventGone")} end
    if (kind ~= "remind" and kind ~= "signup") then return {ok = false, error = Valex.L("eventGone")} end
    if (type(isOn) ~= "boolean") then return {ok = false, error = Valex.L("eventGone")} end

    local now = os.time()
    if (occurrence.startsAt <= now) then return {ok = false, error = Valex.L("eventStartedAlready")} end
    if (kind == "signup" and occurrence.effect ~= "tournament") then return {ok = false, error = Valex.L("eventNoSignup")} end

    local player = Valex.GetPlayer(plyId)
    if (not player) then return {ok = false, error = Valex.L("eventGone")} end

    Marks.set(occurrence.key, kind, player.id, player.name, isOn)

    return {ok = true, event = toRow(occurrence, now, player.id)}
end, {6, 4000})

exports("getEffects", function()
    return Schedule.effects
end)

AddEventHandler("onResourceStart", function(resource)
    if (resource == GetCurrentResourceName()) then return end

    local effects = Schedule.effects
    if (effects.credits == 1 and effects.xp == 1 and #effects.featured == 0) then return end

    TriggerEvent("valex_lobby:EffectsChanged", effects)
end)

exports("getEvents", function()
    return listFor(Config.Events.listSize).events
end)

exports("getSignups", function(key)
    if (type(key) ~= "string") then return {} end

    return Marks.signups(key)
end)