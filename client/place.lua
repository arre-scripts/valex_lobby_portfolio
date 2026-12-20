Place = {isInside = false}

local cfg = Config.Place
local box = cfg.box

local disableMeleeFlag = 122

local interiorId = 0
local ped = 0

local entities = {}

local function loadModel(name)
    local hash = joaat(name)
    if (not IsModelInCdimage(hash)) then return end

    RequestModel(hash)

    local deadline = GetGameTimer() + 5000

    while (not HasModelLoaded(hash)) do
        if (GetGameTimer() > deadline) then return end

        Wait(0)
    end

    return hash
end

local function prepareInterior()
    local spot = cfg.interior

    interiorId = GetInteriorAtCoords(spot.x, spot.y, spot.z)
    if (interiorId == 0) then return print("^3valex_lobby: no interior at Config.Place.interior^7") end

    PinInteriorInMemory(interiorId)

    for i = 1, #cfg.entitySets do
        local set = cfg.entitySets[i]

        ActivateInteriorEntitySet(interiorId, set)
        SetInteriorEntitySetColor(interiorId, set, cfg.tint)
    end

    RefreshInterior(interiorId)
end

local function isInBox(coords)
    return coords.x >= box.min.x and coords.x <= box.max.x and coords.y >= box.min.y and coords.y <= box.max.y and coords.z >= box.min.z and coords.z <= box.max.z
end

local function hasFallen(coords)
    return coords.x >= box.min.x and coords.x <= box.max.x and coords.y >= box.min.y and coords.y <= box.max.y and coords.z < box.min.z and coords.z > box.min.z - 200.0
end

local function spawnLocal(model, coords, isVehicle)
    local hash = loadModel(model)
    if (not hash or not Place.isInside) then return end

    local entity

    if (isVehicle) then
        entity = CreateVehicle(hash, coords.x, coords.y, coords.z, coords.w, false, false)

        SetVehicleDoorsLocked(entity, 2)
        SetVehicleEngineOn(entity, false, true, true)
    else
        entity = CreateObjectNoOffset(hash, coords.x, coords.y, coords.z, false, false, false)

        SetEntityHeading(entity, coords.w)
    end

    FreezeEntityPosition(entity, true)
    SetEntityInvincible(entity, true)
    SetModelAsNoLongerNeeded(hash)

    entities[#entities + 1] = entity
end

local function spawnProps()
    for i = 1, #cfg.screens.spots do
        spawnLocal(cfg.screens.model, cfg.screens.spots[i], false)
    end

    for i = 1, #cfg.vehicles do
        spawnLocal(cfg.vehicles[i].model, cfg.vehicles[i].coords, true)
    end
end

local function removeProps()
    for i = 1, #entities do
        if (DoesEntityExist(entities[i])) then DeleteEntity(entities[i]) end
    end

    entities = {}
end

local function setPedRules()
    ped = PlayerPedId()

    SetPedConfigFlag(ped, disableMeleeFlag, Place.isInside)
end

local function enter()
    Place.isInside = true

    SetLocalPlayerAsGhost(true, false)
    SetGhostedEntityAlpha(cfg.ghostAlpha)
    setPedRules()

    CreateThread(spawnProps)

    Board.wake()
    TriggerEvent("valex_lobby:PlaceChanged", true)
end

local function leave()
    Place.isInside = false

    SetLocalPlayerAsGhost(false, false)
    setPedRules()
    removeProps()

    Board.sleep()
    TriggerEvent("valex_lobby:PlaceChanged", false)
end

function Place.check()
    local current = PlayerPedId()
    local coords = GetEntityCoords(current)
    local isInside = isInBox(coords)

    if (hasFallen(coords)) then
        SetEntityCoords(current, cfg.interior.x, cfg.interior.y, cfg.interior.z, false, false, false, false)

        isInside = true
    end

    if (isInside ~= Place.isInside) then
        if (isInside) then enter() else leave() end
    elseif (current ~= ped) then
        setPedRules()
    end
end

CreateThread(function()
    prepareInterior()

    while (true) do
        if (Valex.IsLoaded()) then Place.check() end

        Wait(cfg.checkInterval)
    end
end)

AddEventHandler("onResourceStop", function(resource)
    if (resource ~= GetCurrentResourceName()) then return end

    removeProps()

    if (Place.isInside) then
        SetLocalPlayerAsGhost(false, false)
        SetPedConfigFlag(PlayerPedId(), disableMeleeFlag, false)
    end

    if (interiorId ~= 0) then UnpinInterior(interiorId) end
end)