local answerTimeout = 10000
local loadingScreenFallback = 2000
local editorTimeout = 10000

local requestId = 0

local pending = {}

local prompt

local isEntering = false
local isLoadingScreenClosed = false

local function setHudVisible(isVisible)
    if (GetResourceState("valex_ui") ~= "started") then return end

    exports.valex_ui:setHudVisible(isVisible)
end

local function closeLoadingScreen()
    if (isLoadingScreenClosed) then return end

    isLoadingScreenClosed = true

    ShutdownLoadingScreen()
    ShutdownLoadingScreenNui()
end

local function show()
    SetNuiFocus(true, true)
    SendNUIMessage({action = "naming", state = "open", prompt = prompt})
end

local function restoreHud()
    Wait(250)

    if (prompt or IsNuiFocused()) then return end

    setHudVisible(true)
end

local function close()
    prompt = nil
    isEntering = false

    SetNuiFocus(false, false)
    SendNUIMessage({action = "naming", state = "closed"})
    CreateThread(restoreHud)
end

local function ask(eventName, name)
    requestId += 1

    local id = requestId
    local request = promise.new()

    pending[id] = request

    TriggerServerEvent(eventName, id, type(name) == "string" and name:sub(1, 32) or "")
    SetTimeout(answerTimeout, function()
        if (pending[id] ~= request) then return end

        pending[id] = nil

        request:resolve({status = "error"})
    end)

    return Citizen.Await(request)
end

local function handOver()
    if (not Valex.PlayerData.skin and GetResourceState("valex_appearance") == "started") then
        local startedAt = GetGameTimer()

        while (GetRenderingCam() == -1 and GetGameTimer() - startedAt < editorTimeout) do
            Wait(100)
        end
    end

    close()
end

RegisterNetEvent("valex_core:NameAnswer", function(id, answer)
    local request = pending[id]
    if (not request) then return end

    pending[id] = nil

    request:resolve(type(answer) == "table" and answer or {status = "error"})
end)

RegisterNetEvent("valex_core:AskName", function(request)
    if (type(request) ~= "table") then return end

    prompt = request
    isEntering = false

    if (request.isLoaded) then
        exports.valex_lobby:closeMenu()
    else
        local ped = PlayerPedId()

        DoScreenFadeOut(0)
        FreezeEntityPosition(ped, true)
        SetEntityVisible(ped, false, false)
        SetTimeout(loadingScreenFallback, closeLoadingScreen)
    end

    setHudVisible(false)
    show()
end)

RegisterNetEvent("valex_core:NameSet", function(name)
    if (not prompt) then return end

    if (Valex.IsLoaded()) then
        close()

        if (Place.isInside) then exports.valex_lobby:openMenu("home") end

        return
    end

    isEntering = true

    SendNUIMessage({action = "naming", state = "entering", name = name})
end)

AddEventHandler("valex_core:Spawned", function(isRespawn)
    if (isRespawn or not isEntering) then return end

    isEntering = false

    CreateThread(handOver)
end)

RegisterNUICallback("namingReady", function(_, cb)
    if (prompt and not isEntering) then show() end

    cb(true)
end)

RegisterNUICallback("namingShown", function(_, cb)
    if (prompt and not prompt.isLoaded) then closeLoadingScreen() end

    cb(true)
end)

RegisterNUICallback("checkName", function(body, cb)
    if (not prompt or type(body) ~= "table") then return cb({status = "error"}) end

    cb(ask("valex_core:CheckName", body.name))
end)

RegisterNUICallback("chooseName", function(body, cb)
    if (not prompt or type(body) ~= "table") then return cb({status = "error"}) end

    cb(ask("valex_core:ChooseName", body.name))
end)

TriggerServerEvent("valex_core:NameReady")