local effects = {credits = true, xp = true, featured = true, tournament = true, none = true}

local maxLength = 14 * 86400
local units = {m = 60, h = 3600, d = 86400}

local function checkValue(effect, value)
    if (effect == "none") then return nil end

    if (effect == "credits" or effect == "xp") then
        local multiplier = tonumber(value)
        if (not multiplier or multiplier <= 1 or multiplier > Config.Events.maxCredits) then return nil, "value" end

        return ("%g"):format(math.floor(multiplier * 100 + 0.5) / 100)
    end

    if (value == nil and effect == "tournament") then return nil end
    if (type(value) ~= "string" or #value > 32 or not value:match("^[%w_%-]+$")) then return nil, "value" end

    return value
end

local function cleanText(text, maxChars)
    if (type(text) ~= "string") then return end

    local clean = text:gsub("%c", ""):match("^%s*(.-)%s*$")
    if (#clean > maxChars) then return end

    return clean
end

local function validate(data, now)
    if (type(data) ~= "table") then return nil, "data" end

    local title = cleanText(data.title, 64)
    if (not title or title == "") then return nil, "title" end

    local description = data.description == nil and "" or cleanText(data.description, 255)
    if (not description) then return nil, "description" end

    local effect = data.effect or "none"
    if (not effects[effect]) then return nil, "effect" end

    local value, problem = checkValue(effect, data.value)
    if (problem) then return nil, problem end

    local startsAt = math.tointeger(data.startsAt)
    if (not startsAt or startsAt < now - 86400) then return nil, "startsAt" end

    local endsAt = math.tointeger(data.endsAt) or (tonumber(data.hours) and startsAt + math.floor(tonumber(data.hours) * 3600))
    if (not endsAt or endsAt <= startsAt or endsAt - startsAt > maxLength) then return nil, "endsAt" end
    if (data.weekly ~= nil and type(data.weekly) ~= "boolean") then return nil, "weekly" end

    return {
        id = 0,
        title = title,
        description = description,
        effect = effect,
        value = value,
        startsAt = startsAt,
        endsAt = endsAt,
        weekly = data.weekly == true,
    }
end

local function createEvent(data, actor)
    local event, problem = validate(data, os.time())
    if (not event) then return nil, problem end

    local id = LobbyStore.insertEvent(event, type(actor) == "string" and actor:sub(1, 64) or "")
    if (not id) then return nil, "database" end

    event.id = id

    Schedule.setStaff(id, event)

    return id
end

local function updateEvent(id, data)
    local current = Schedule.staff[id]
    if (not current) then return false, "id" end
    if (type(data) ~= "table") then return false, "data" end

    local merged = {}

    for key, value in pairs(current) do
        merged[key] = value
    end

    for key, value in pairs(data) do
        merged[key] = value
    end

    if (data.hours and not data.endsAt) then merged.endsAt = nil end

    local event, problem = validate(merged, os.time())
    if (not event) then return false, problem end

    event.id = id

    LobbyStore.updateEvent(event)
    Schedule.setStaff(id, event)

    return true
end

local function removeEvent(id)
    if (not Schedule.staff[id]) then return false end

    LobbyStore.deleteEvent(id)
    Schedule.setStaff(id, nil)

    return true
end

exports("createEvent", createEvent)
exports("updateEvent", updateEvent)
exports("removeEvent", removeEvent)

exports("getStaffEvents", function()
    local list = {}

    for _, event in pairs(Schedule.staff) do
        list[#list + 1] = event
    end

    table.sort(list, function(a, b) return a.startsAt < b.startsAt end)

    return list
end)

local function reply(player, lines)
    for i = 1, #lines do
        if (player) then
            TriggerClientEvent("chat:addMessage", player.source, {args = {Valex.L("chatPrefix"), lines[i]}})
        else
            print(lines[i])
        end
    end
end

local function parseDelay(text)
    if (text == "now" or text == "0") then return 0 end

    local amount, unit = text:match("^(%d+)([mhd])$")
    if (not amount) then return end

    return tonumber(amount) * units[unit]
end

Valex.RegisterCommand("eventadd", "admin", function(player, args)
    local delay = parseDelay(args.start)
    if (not delay) then return reply(player, {Valex.L("eventBadStart")}) end

    local id, problem = createEvent({
        title = args.title,
        effect = args.effect,
        value = args.value ~= "-" and args.value or nil,
        startsAt = os.time() + delay,
        hours = args.hours,
    }, player and player.name or "console")

    if (not id) then return reply(player, {Valex.L("eventRefused", problem)}) end

    reply(player, {Valex.L("eventAdded", id, args.title)})
end, {
    help = Valex.L("helpEventAdd"),
    args = {
        {name = "effect", help = Valex.L("argEffect"), type = "string"},
        {name = "value", help = Valex.L("argValue"), type = "string"},
        {name = "start", help = Valex.L("argStart"), type = "string"},
        {name = "hours", help = Valex.L("argHours"), type = "number"},
        {name = "title", help = Valex.L("argTitle"), type = "rest"},
    },
})

Valex.RegisterCommand("eventremove", "admin", function(player, args)
    local id = math.tointeger(args.id) or -1
    local removed = removeEvent(id)

    reply(player, {Valex.L(removed and "eventRemoved" or "eventUnknown", id)})
end, {help = Valex.L("helpEventRemove"), args = {{name = "id", help = Valex.L("argEventId"), type = "number"}}})

Valex.RegisterCommand("events", "admin", function(player)
    local lines = {}

    for i = 1, #Schedule.list do
        local occurrence = Schedule.list[i]
        local id = occurrence.source == "staff" and ("#" .. occurrence.eventId) or occurrence.eventId

        lines[#lines + 1] = Valex.L("eventLine", id, occurrence.title, os.date("!%a %d %b %H:%M UTC", occurrence.startsAt), occurrence.key)
    end

    reply(player, #lines > 0 and lines or {Valex.L("eventNone")})
end, {help = Valex.L("helpEvents")})

Valex.RegisterCommand("eventsignups", "admin", function(player, args)
    local list = Marks.signups(args.key)
    local names = {}

    for i = 1, #list do
        names[i] = list[i].name
    end

    reply(player, {Valex.L("eventSignups", #names, #names > 0 and table.concat(names, ", ") or "-")})
end, {help = Valex.L("helpEventSignups"), args = {{name = "key", help = Valex.L("argEventKey"), type = "string"}}})