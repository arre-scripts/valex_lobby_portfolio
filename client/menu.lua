local editorTimeout = 10000
local isOpen = false
local hasOpenedOnJoin = false

local function setHudVisible(isVisible)
    if (GetResourceState("valex_ui") ~= "started") then return end

    exports.valex_ui:setHudVisible(isVisible)
end

local function getMe()
    local data = Valex.PlayerData

    return {name = data.name or "", money = data.money or 0, group = data.group or "user"}
end

local function openMenu(page)
    if (isOpen or not Valex.IsLoaded() or IsPedDeadOrDying(PlayerPedId(), true)) then return end

    isOpen = true

    local isScene = Scene.start()

    setHudVisible(false)
    SetNuiFocus(true, true)
    SendNUIMessage({action = "open", page = page, scene = isScene, me = getMe(), theme = Config.Theme or "default"})
    TriggerEvent("valex_lobby:MenuChanged", true)
end

local function closeMenu()
    if (not isOpen) then return end

    isOpen = false

    Scene.stop()
    SetNuiFocus(false, false)
    SendNUIMessage({action = "close"})
    setHudVisible(true)
    TriggerEvent("valex_lobby:MenuChanged", false)
end

local function isMenuOpen()
    return isOpen
end

local function push(topic, data)
    if (not isOpen) then return end

    SendNUIMessage({action = "push", topic = topic, data = data})
end

local function openOnJoin()
    if (hasOpenedOnJoin or not Config.OpenOnJoin) then return end

    hasOpenedOnJoin = true

    Wait(0)

    if (not Valex.PlayerData.skin and GetResourceState("valex_appearance") == "started") then
        local startedAt = GetGameTimer()

        while (not IsNuiFocused() and GetGameTimer() - startedAt < editorTimeout) do
            Wait(100)
        end
    end

    while (IsNuiFocused()) do
        Wait(100)
    end

    Place.check()

    if (Place.isInside) then openMenu("home") end
end

RegisterNUICallback("close", function(_, reply)
    closeMenu()
    reply(true)
end)

AddEventHandler("valex_core:Spawned", function(isRespawn)
    if (isRespawn) then return end

    CreateThread(openOnJoin)
end)

RegisterNetEvent("valex_core:Died", closeMenu)

AddEventHandler("valex_lobby:PlaceChanged", function(isInside)
    if (not isOpen) then return end

    if (isInside) then
        SendNUIMessage({action = "scene", scene = Scene.start()})
    else
        Scene.stop()
        SendNUIMessage({action = "scene", scene = false})
    end
end)

RegisterNetEvent("valex_core:DataChanged", function(key)
    if (isOpen and (key == "money" or key == "name")) then SendNUIMessage({action = "me", me = getMe()}) end
end)

AddEventHandler("onResourceStop", function(resource)
    if (resource ~= GetCurrentResourceName() or not isOpen) then return end

    SetNuiFocus(false, false)
    setHudVisible(true)
end)

exports("openMenu", openMenu)
exports("closeMenu", closeMenu)
exports("isMenuOpen", isMenuOpen)
exports("push", push)
