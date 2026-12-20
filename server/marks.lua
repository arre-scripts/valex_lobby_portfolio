Marks = {

    byKey = {},

    online = {},
}

local function marksOf(key)
    local marks = Marks.byKey[key]

    if (not marks) then
        marks = {remind = {}, signup = {}}

        Marks.byKey[key] = marks
    end

    return marks
end

function Marks.load(rows)
    for i = 1, #rows do
        local row = rows[i]
        local marks = marksOf(row.event_key)

        if (marks[row.kind]) then marks[row.kind][row.player_id] = row.name end
    end
end

function Marks.has(key, kind, dbId)
    local marks = Marks.byKey[key]

    return marks ~= nil and marks[kind][dbId] ~= nil
end

function Marks.count(key, kind)
    local marks = Marks.byKey[key]
    if (not marks) then return 0 end

    local count = 0

    for _ in pairs(marks[kind]) do
        count += 1
    end

    return count
end

function Marks.set(key, kind, dbId, name, isOn)
    local marks = marksOf(key)[kind]
    if ((marks[dbId] ~= nil) == isOn) then return end

    marks[dbId] = isOn and name or nil

    LobbyStore.setMark(key, dbId, kind, name, isOn)
end

function Marks.onlineWith(key, kind)
    local marks = Marks.byKey[key]
    local plyIds = {}
    if (not marks) then return plyIds end

    for dbId in pairs(marks[kind]) do
        local plyId = Marks.online[dbId]
        if (plyId) then plyIds[#plyIds + 1] = plyId end
    end

    return plyIds
end

function Marks.signups(key)
    local marks = Marks.byKey[key]
    local list = {}
    if (not marks) then return list end

    for dbId, name in pairs(marks.signup) do
        list[#list + 1] = {id = dbId, name = name}
    end

    table.sort(list, function(a, b) return a.name:lower() < b.name:lower() end)

    return list
end