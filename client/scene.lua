Scene = {isOn = false}

local cfg = Config.Scene
local femaleModel = joaat("mp_f_freemode_01")

local scanInterval = 250

local camera

local previewCamera
local cameraAt = vec3(0.0, 0.0, 0.0)
local lightAt = vec3(0.0, 0.0, 0.0)

local idle
local wasFrozen = false

local nearby = {}

local function loadDict(dict)
    RequestAnimDict(dict)

    local deadline = GetGameTimer() + 2000

    while (not HasAnimDictLoaded(dict)) do
        if (GetGameTimer() > deadline) then return false end

        Wait(0)
    end

    return true
end

local function playIdle(ped)
    local pick = GetEntityModel(ped) == femaleModel and cfg.idle.female or cfg.idle.male
    if (not loadDict(pick.dict) or not Scene.isOn) then return end

    idle = pick

    TaskPlayAnim(ped, pick.dict, pick.clip, 4.0, -4.0, -1, 1, 0.0, false, false, false)
    RemoveAnimDict(pick.dict)
end

local function faceHall(ped)
    local coords = GetEntityCoords(ped)
    local middle = Config.Place.interior

    SetEntityHeading(ped, GetHeadingFromVector_2d(middle.x - coords.x, middle.y - coords.y))
end

local function makeCamera(ped)
    local at = GetOffsetFromEntityInWorldCoords(ped, cfg.camera.x, cfg.camera.y, cfg.camera.z)
    local target = GetOffsetFromEntityInWorldCoords(ped, cfg.target.x, cfg.target.y, cfg.target.z)

    local made = CreateCamWithParams("DEFAULT_SCRIPTED_CAMERA", at.x, at.y, at.z, 0.0, 0.0, 0.0, cfg.fov, false, 0)

    camera = made
    cameraAt = at

    PointCamAtCoord(made, target.x, target.y, target.z)
    SetCamUseShallowDofMode(made, true)
    SetCamNearDof(made, 0.4)
    SetCamFarDof(made, 7.0)
    SetCamDofStrength(made, 0.7)
    SetCamActive(made, true)
    RenderScriptCams(true, false, 0, true, true)

    lightAt = GetOffsetFromEntityInWorldCoords(ped, cfg.light.offset.x, cfg.light.offset.y, cfg.light.offset.z)
end

local function findNearby()
    local list = {}
    local own = PlayerId()
    local players = GetActivePlayers()

    for i = 1, #players do
        local player = players[i]

        if (player ~= own) then
            local ped = GetPlayerPed(player)

            if (#(GetEntityCoords(ped) - cameraAt) < cfg.hideRadius) then list[#list + 1] = ped end
        end
    end

    return list
end

local function runFrames()
    local light = cfg.light
    local nextScan = 0

    while (Scene.isOn) do
        local now = GetGameTimer()

        if (now >= nextScan) then
            nextScan = now + scanInterval
            nearby = findNearby()
        end

        for i = 1, #nearby do
            SetEntityLocallyInvisible(nearby[i])
        end

        HideHudAndRadarThisFrame()

        if (not previewCamera) then
            SetUseHiDof()
            DrawLightWithRange(lightAt.x, lightAt.y, lightAt.z, light.color[1], light.color[2], light.color[3], light.range, light.intensity)
        end

        Wait(0)
    end
end

function Scene.start()
    if (Scene.isOn) then return true end

    local ped = PlayerPedId()
    if (not Place.isInside or IsPedDeadOrDying(ped, true) or IsPedInAnyVehicle(ped, false)) then return false end

    Scene.isOn = true
    wasFrozen = IsEntityPositionFrozen(ped)

    ClearPedTasksImmediately(ped)
    faceHall(ped)
    FreezeEntityPosition(ped, true)
    makeCamera(ped)

    CreateThread(function()
        playIdle(ped)
    end)

    CreateThread(runFrames)

    return true
end

local function dropPreview()
    if (not previewCamera) then return end

    DestroyCam(previewCamera, false)
    ClearFocus()

    previewCamera = nil
end

function Scene.setPreview(isOn)
    if (not Scene.isOn or isOn == (previewCamera ~= nil)) then return end

    if (not isOn) then
        dropPreview()

        if (camera) then SetCamActive(camera, true) end

        RenderScriptCams(true, false, 0, true, true)

        return
    end

    local view = cfg.preview

    previewCamera = CreateCamWithParams("DEFAULT_SCRIPTED_CAMERA", view.coords.x, view.coords.y, view.coords.z, view.rotation.x, view.rotation.y, view.rotation.z, view.fov, false, 0)

    SetFocusPosAndVel(view.coords.x, view.coords.y, view.coords.z, 0.0, 0.0, 0.0)
    SetCamActive(previewCamera, true)
    RenderScriptCams(true, false, 0, true, true)
end

function Scene.stop()
    if (not Scene.isOn) then return end

    dropPreview()

    Scene.isOn = false
    nearby = {}

    local ped = PlayerPedId()

    RenderScriptCams(false, false, 0, true, true)

    if (camera) then DestroyCam(camera, false) end

    FreezeEntityPosition(ped, wasFrozen)

    if (idle) then StopAnimTask(ped, idle.dict, idle.clip, 2.0) end

    camera = nil
    idle = nil
end

AddEventHandler("onResourceStop", function(resource)
    if (resource == GetCurrentResourceName()) then Scene.stop() end
end)