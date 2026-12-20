local pauseControl = 200
local afterFocusMs = 400

local isOpen = false

local function setHudVisible(isVisible)
    if (GetResourceState("valex_ui") ~= "started") then return end

    exports.valex_ui:setHudVisible(isVisible)
end

local function isInMatch()
    return not Place.isInside
end

local function openPause()
    if (isOpen or not Valex.IsLoaded() or exports.valex_lobby:isMenuOpen()) then return end

    isOpen = true

    setHudVisible(false)
    SetNuiFocus(true, true)
    SendNUIMessage({action = "pause", inMatch = isInMatch(), me = {name = Valex.PlayerData.name or ""}, theme = Config.Theme or "default"})
end

local function closePause()
    if (not isOpen) then return end

    isOpen = false

    SetNuiFocus(false, false)
    SendNUIMessage({action = "close"})
    setHudVisible(true)
end

RegisterNUICallback("pauseClose", function(_, reply)
    closePause()
    reply(true)
end)

RegisterNUICallback("pauseAction", function(body, reply)
    reply(true)

    local action = type(body) == "table" and body.action

    if (action == "gtaSettings") then

        closePause()
        ActivateFrontendMenu(joaat("FE_MENU_VERSION_LANDING_MENU"), false, -1)
    elseif (action == "map") then
        closePause()
        ActivateFrontendMenu(joaat("FE_MENU_VERSION_MP_PAUSE"), false, -1)
    elseif (action == "leave") then
        closePause()
        if (GetResourceState("valex_pvp") == "started") then TriggerServerEvent("valex_pvp:LeaveArena") end
    elseif (action == "quit") then
        TriggerServerEvent("valex_lobby:Quit")
    end
end)

AddEventHandler("valex_lobby:MenuChanged", function(isMenuOpen)
    if (isMenuOpen) then isOpen = false end
end)

RegisterNetEvent("valex_core:Died", function()
    closePause()
end)

CreateThread(function()
    local blockedUntil = 0

    while (true) do
        local now = GetGameTimer()

        if (IsNuiFocused() or IsPauseMenuActive()) then
            blockedUntil = now + afterFocusMs
            Wait(50)
        else
            DisableControlAction(0, pauseControl, true)

            if (now >= blockedUntil and IsDisabledControlJustReleased(0, pauseControl)) then openPause() end

            Wait(0)
        end
    end
end)

AddEventHandler("onResourceStop", function(resource)
    if (resource ~= GetCurrentResourceName() or not isOpen) then return end

    SetNuiFocus(false, false)
    setHudVisible(true)
end)
