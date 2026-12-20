local function ask(name, cb, ...)
    local answer = Valex.Await(name, ...)
    if (type(answer) ~= "table") then return cb({ok = false}) end

    if (answer.ok == nil) then answer.ok = true end

    cb(answer)
end

RegisterNUICallback("getMe", function(_, cb)
    local data = Valex.PlayerData

    cb({ok = true, name = data.name, money = data.money or 0, group = data.group, stats = data.stats, inLobby = Place.isInside})
end)

RegisterNUICallback("getEvents", function(_, cb)
    ask("valex_lobby:GetEvents", cb)
end)

RegisterNUICallback("setMark", function(body, cb)
    if (type(body) ~= "table") then return cb({ok = false}) end

    ask("valex_lobby:SetMark", cb, body.key, body.kind, body.isOn)
end)

RegisterNUICallback("getProfile", function(body, cb)
    ask("valex_lobby:GetProfile", cb, type(body) == "table" and math.tointeger(body.dbId) or nil)
end)

RegisterNUICallback("getLeaderboard", function(body, cb)
    if (type(body) ~= "table") then body = {} end

    ask("valex_lobby:GetLeaderboard", cb, body.board, body.period)
end)

RegisterNUICallback("getSettings", function(_, cb)
    cb({ok = true, crosshair = GetCrosshair(), options = GetOptions()})
end)

RegisterNUICallback("setCrosshair", function(body, cb)
    cb({ok = true, crosshair = SetCrosshair(body)})
end)

RegisterNUICallback("setOptions", function(body, cb)
    cb({ok = true, options = SetOptions(body)})
end)

RegisterNUICallback("getRename", function(_, cb)
    ask("valex_core:GetRename", cb)
end)

RegisterNUICallback("checkRename", function(body, cb)
    local name = type(body) == "table" and type(body.name) == "string" and body.name:sub(1, 32) or ""

    ask("valex_core:CheckRename", cb, name)
end)

RegisterNUICallback("rename", function(body, cb)
    local name = type(body) == "table" and type(body.name) == "string" and body.name:sub(1, 32) or ""

    ask("valex_core:Rename", cb, name)
end)

RegisterNUICallback("preview", function(body, cb)
    Scene.setPreview(type(body) == "table" and body.isOn == true)
    cb({ok = true})
end)