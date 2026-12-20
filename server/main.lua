CreateThread(function()
    LobbyStore.createTables()
    LobbyStore.prune(os.time())

    Marks.load(LobbyStore.loadMarks())

    local plyIds = Valex.GetPlayers()

    for i = 1, #plyIds do
        local player = Valex.GetPlayer(plyIds[i])
        if (player) then Marks.online[player.id] = plyIds[i] end
    end

    Schedule.load(LobbyStore.loadEvents())
end)

Valex.RegisterCallback("valex_lobby:GetWorld", function()
    if (GetResourceState("valex_core") ~= "started") then return end

    return exports.valex_core:getWorld()
end, {2, 5000})