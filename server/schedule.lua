local week = 604800
local day = 86400

local maxWait = 3600

local timerToken = 0

Schedule = {

    staff = {},

    list = {},

    byKey = {},

    live = {},

    soon = {},
    effects = {credits = 1, xp = 1, featured = {}},
}

local function weeklyStart(entry, now)
    local offset = Config.Events.utcOffset * 60
    local localNow = now + offset
    local clock = os.date("!*t", localNow)
    local weekday = (clock.wday + 5) % 7 + 1
    local midnight = localNow - (clock.hour * 3600 + clock.min * 60 + clock.sec)
    local hour, minute = tostring(entry.at):match("^(%d+):(%d+)$")

    return midnight + (entry.day - weekday) * day + (tonumber(hour) or 0) * 3600 + (tonumber(minute) or 0) * 60 - offset
end

local function makeOccurrence(event, source, startsAt, length)
    return {
        key = ("%s:%s:%d"):format(source == "config" and "w" or "s", event.id, startsAt),
        eventId = event.id,
        source = source,
        title = event.title,
        description = event.description or "",
        subtitle = event.subtitle,
        prize = tonumber(event.prize),
        effect = event.effect or "none",
        value = event.value ~= nil and tostring(event.value) or nil,
        startsAt = startsAt,
        endsAt = startsAt + length,
        weekly = source == "config" or event.weekly == true,
    }
end

local function addIfShown(list, occurrence, now)
    if (occurrence.endsAt <= now) then return end
    if (occurrence.startsAt > now + Config.Events.lookAheadDays * day) then return end

    list[#list + 1] = occurrence
end

local function buildList(now)
    local list = {}
    local weekly = Config.Events.weekly

    for i = 1, #weekly do
        local entry = weekly[i]
        local thisWeek = weeklyStart(entry, now)

        for k = -1, 2 do
            addIfShown(list, makeOccurrence(entry, "config", thisWeek + k * week, math.floor(entry.hours * 3600)), now)
        end
    end

    for _, event in pairs(Schedule.staff) do
        local length = event.endsAt - event.startsAt

        if (event.weekly) then
            local passed = math.max(0, math.floor((now - event.startsAt) / week))

            for k = math.max(0, passed - 1), passed + 2 do
                addIfShown(list, makeOccurrence(event, "staff", event.startsAt + k * week, length), now)
            end
        else
            addIfShown(list, makeOccurrence(event, "staff", event.startsAt, length), now)
        end
    end

    table.sort(list, function(a, b)
        if (a.startsAt ~= b.startsAt) then return a.startsAt < b.startsAt end

        return a.key < b.key
    end)

    return list
end

local function buildEffects(now)
    local effects = {credits = 1, xp = 1, featured = {}}

    for i = 1, #Schedule.list do
        local occurrence = Schedule.list[i]

        if (occurrence.startsAt <= now) then
            if (occurrence.effect == "credits") then effects.credits = math.max(effects.credits, tonumber(occurrence.value) or 1) end
            if (occurrence.effect == "xp") then effects.xp = math.max(effects.xp, tonumber(occurrence.value) or 1) end
            if (occurrence.effect == "featured" and occurrence.value) then effects.featured[#effects.featured + 1] = occurrence.value end
        end
    end

    return effects
end

local function sameEffects(a, b)
    if (a.credits ~= b.credits or a.xp ~= b.xp or #a.featured ~= #b.featured) then return false end

    for i = 1, #a.featured do
        if (a.featured[i] ~= b.featured[i]) then return false end
    end

    return true
end

local function changeOf(occurrence, now)
    local remindAt = occurrence.startsAt - Config.Events.remindBefore
    if (remindAt > now) then return remindAt end
    if (occurrence.startsAt > now) then return occurrence.startsAt end

    return occurrence.endsAt
end

local function nextChange(now)
    local soonest

    for i = 1, #Schedule.list do
        local at = changeOf(Schedule.list[i], now)

        if (not soonest or at < soonest) then soonest = at end
    end

    return soonest and soonest - now
end

local function armTimer()
    timerToken += 1

    local token = timerToken
    local wait = math.min(maxWait, math.max(1, nextChange(os.time()) or maxWait))

    SetTimeout(wait * 1000, function()
        if (token ~= timerToken) then return end

        Schedule.refresh(true)
    end)
end

function Schedule.refresh(announce)
    local now = os.time()
    local list = buildList(now)
    local byKey, live, soon = {}, {}, {}

    for i = 1, #list do
        local occurrence = list[i]

        byKey[occurrence.key] = occurrence

        if (occurrence.startsAt <= now) then
            live[occurrence.key] = true
        elseif (occurrence.startsAt - Config.Events.remindBefore <= now) then
            soon[occurrence.key] = true
        end
    end

    local previous, wasLive, wasSoon = Schedule.byKey, Schedule.live, Schedule.soon

    Schedule.list, Schedule.byKey, Schedule.live, Schedule.soon = list, byKey, live, soon

    local effects = buildEffects(now)
    local effectsChanged = not sameEffects(effects, Schedule.effects)

    Schedule.effects = effects

    if (announce) then
        for key in pairs(soon) do
            if (not wasSoon[key]) then Schedule.onSoon(byKey[key]) end
        end

        for key in pairs(live) do
            if (not wasLive[key]) then Schedule.onStarted(byKey[key]) end
        end

        for key in pairs(wasLive) do
            if (not live[key] and previous[key]) then Schedule.onEnded(previous[key]) end
        end
    end

    if (effectsChanged) then TriggerEvent("valex_lobby:EffectsChanged", effects) end

    Schedule.onChanged()

    armTimer()
end

function Schedule.setStaff(id, event)
    Schedule.staff[id] = event

    Schedule.refresh(true)
end

function Schedule.load(rows)
    for i = 1, #rows do
        local row = rows[i]

        Schedule.staff[row.id] = {
            id = row.id,
            title = row.title,
            description = row.description,
            effect = row.effect,
            value = row.value,
            startsAt = row.starts_at,
            endsAt = row.ends_at,
            weekly = row.weekly == 1 or row.weekly == true,
        }
    end

    Schedule.refresh(false)
end