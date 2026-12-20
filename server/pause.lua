RegisterNetEvent("valex_lobby:Quit", function()
    DropPlayer(tostring(source), Valex.L("quitReason"))
end)
