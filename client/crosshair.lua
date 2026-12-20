local kvpKey = "valex_lobby:crosshair"

local reticleComponent = 14
local bulletDamage = 3
local sniperGroup = joaat("GROUP_SNIPER")

local defaults = {
    isOn = true,
    onlyAiming = false,
    style = {
        shape = "cross", color = "#42a5f5", opacity = 1.0, width = 6, height = 6, thickness = 2, gap = 3,
        outline = 1, outlineColor = "#000000", outlineOpacity = 0.6, dot = 0, isT = false, isDynamic = false,
    },
}

local fullSpreadSpeed = 7.0
local shotSpread = 0.45
local shotFade = 2.5

local spreadSteps = 10

local isRunning = false
local sentSpread = 0
local isShown = false
local loopId = 0

local function clampNumber(value, low, high, fallback)
    if (type(value) ~= "number" or value ~= value) then return fallback end

    return math.min(high, math.max(low, value))
end

local function clampInteger(value, low, high, fallback)
    return math.floor(clampNumber(value, low, high, fallback) + 0.5)
end

local function cleanStyle(data)
    if (type(data) ~= "table") then data = {} end

    local base = defaults.style
    local color = type(data.color) == "string" and data.color:match("^#%x%x%x%x%x%x$")
    local outlineColor = type(data.outlineColor) == "string" and data.outlineColor:match("^#%x%x%x%x%x%x$")

    local length = data.length

    return {
        shape = data.shape == "circle" and "circle" or "cross",
        color = color and color:lower() or base.color,
        opacity = clampNumber(data.opacity, 0.1, 1.0, base.opacity),
        width = clampInteger(data.width or length, 0, 20, base.width),
        height = clampInteger(data.height or length, 0, 20, base.height),
        outlineColor = outlineColor and outlineColor:lower() or base.outlineColor,
        isDynamic = data.isDynamic == true,
        thickness = clampInteger(data.thickness, 1, 6, base.thickness),
        gap = clampInteger(data.gap, 0, 12, base.gap),
        outline = clampInteger(data.outline, 0, 3, base.outline),
        outlineOpacity = clampNumber(data.outlineOpacity, 0.0, 1.0, base.outlineOpacity),
        dot = clampInteger(data.dot, 0, 6, base.dot),
        isT = data.isT == true,
    }
end

local function clean(data)
    if (type(data) ~= "table") then data = {} end

    return {
        isOn = data.isOn ~= false,
        onlyAiming = data.onlyAiming == true,
        style = cleanStyle(data.style),
    }
end

local saved = GetResourceKvpString(kvpKey)
local settings = clean(saved and json.decode(saved))

local function hasUi()
    return GetResourceState("valex_ui") == "started"
end

local function setShown(shown)
    if (shown == isShown) then return end

    isShown = shown

    if (hasUi()) then exports.valex_ui:showCrosshair(shown) end
end

local function sendStyle()
    if (hasUi()) then exports.valex_ui:setCrosshair(settings.isOn and settings.style or nil) end
end

local function replacesReticle(hash)
    if (not hash) then return false end

    return GetWeaponDamageType(hash) == bulletDamage and GetWeapontypeGroup(hash) ~= sniperGroup
end

local function runFrames(id)
    local playerId = PlayerId()
    local shots = 0.0

    while (id == loopId) do
        HideHudComponentThisFrame(reticleComponent)

        if (settings.onlyAiming) then setShown(IsPlayerFreeAiming(playerId) == true) end

        if (settings.style.isDynamic) then
            local ped = PlayerPedId()

            shots = math.max(0.0, shots - GetFrameTime() * shotFade)
            if (IsPedShooting(ped)) then shots = math.min(1.0, shots + shotSpread) end

            local spread = math.min(1.0, GetEntitySpeed(ped) / fullSpreadSpeed + shots)
            local step = math.floor(spread * spreadSteps + 0.5)

            if (step ~= sentSpread) then
                sentSpread = step

                if (hasUi()) then exports.valex_ui:setCrosshairSpread(step / spreadSteps) end
            end
        end

        Wait(0)
    end
end

local function stopFrames()
    loopId += 1
    isRunning = false

    setShown(false)
end

local function onWeapon(hash)
    if (not replacesReticle(hash) or not settings.isOn) then
        if (isRunning) then stopFrames() end

        return
    end

    if (not settings.onlyAiming) then setShown(true) end
    if (isRunning) then return end

    isRunning = true
    loopId += 1

    local id = loopId

    CreateThread(function()
        runFrames(id)
    end)
end

function GetCrosshair()
    return settings
end

function SetCrosshair(data)
    settings = clean(data)

    SetResourceKvp(kvpKey, json.encode(settings))
    sendStyle()

    stopFrames()
    onWeapon(GetSelectedPedWeapon(PlayerPedId()) & 0xFFFFFFFF)

    return settings
end

AddEventHandler("valex_core:WeaponChanged", onWeapon)

AddEventHandler("onClientResourceStart", function(resource)
    if (resource ~= "valex_ui") then return end

    sendStyle()

    if (isShown) then exports.valex_ui:showCrosshair(true) end
end)

AddEventHandler("onResourceStop", function(resource)
    if (resource == GetCurrentResourceName() and hasUi()) then exports.valex_ui:setCrosshair(nil) end
end)

CreateThread(sendStyle)