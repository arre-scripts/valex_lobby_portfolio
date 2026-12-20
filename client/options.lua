local kvpKey = "valex_lobby:options"

local languages = {en = true}

local hudParts = {"vitals", "ammo", "hotbar", "feed", "minimap"}

local defaults = {
    streamer = false,
    language = "en",
    uiVolume = 0.5,
    crewTag = true,
    hit = {isOn = true, isStacking = true, isSplit = false, volume = 0.5, size = 1.0, position = "head", opacity = 1.0},
    hud = {scale = 1.0, opacity = 1.0},
}

local function clamp(value, low, high, fallback)
    if (type(value) ~= "number" or value ~= value) then return fallback end

    return math.min(high, math.max(low, value))
end

local function cleanHud(data)
    if (type(data) ~= "table") then data = {} end

    local raw = type(data.parts) == "table" and data.parts or {}
    local parts = {}

    for i = 1, #hudParts do
        local name = hudParts[i]
        local part = type(raw[name]) == "table" and raw[name] or {}
        local hasPlace = type(part.x) == "number" and type(part.y) == "number"

        parts[name] = {
            isOn = part.isOn ~= false,
            x = hasPlace and clamp(part.x, 0, 1, 0) or nil,
            y = hasPlace and clamp(part.y, 0, 1, 0) or nil,
            size = clamp(part.size, 0.5, 1.5, 1.0),
        }
    end

    return {
        scale = clamp(data.scale, 0.6, 1.25, defaults.hud.scale),
        opacity = clamp(data.opacity, 0.3, 1, defaults.hud.opacity),
        parts = parts,
    }
end

local function clean(data)
    if (type(data) ~= "table") then data = {} end

    local hit = type(data.hit) == "table" and data.hit or {}
    local base = defaults.hit

    return {
        streamer = data.streamer == true,
        language = languages[data.language] and data.language or defaults.language,
        uiVolume = clamp(data.uiVolume, 0, 1, defaults.uiVolume),
        crewTag = data.crewTag ~= false,
        hit = {
            isOn = hit.isOn ~= false,
            isStacking = hit.isStacking ~= false,
            isSplit = hit.isSplit == true,
            volume = clamp(hit.volume, 0, 1, base.volume),
            size = clamp(hit.size, 0.5, 2, base.size),
            position = hit.position == "body" and "body" or "head",
            opacity = clamp(hit.opacity, 0.1, 1, base.opacity),
        },
        hud = cleanHud(data.hud),
    }
end

local saved = GetResourceKvpString(kvpKey)
local options = clean(saved and json.decode(saved))

local function send()
    SendNUIMessage({action = "uiVolume", volume = options.uiVolume})

    if (GetResourceState("valex_ui") ~= "started") then return end

    exports.valex_ui:setOptions(options)
    exports.valex_ui:setHudScale(options.hud.scale)
end

function GetOptions()
    return options
end

function SetOptions(data)
    options = clean(data)

    SetResourceKvp(kvpKey, json.encode(options))
    send()

    return options
end

AddEventHandler("onClientResourceStart", function(resource)
    if (resource == "valex_ui") then send() end
end)

CreateThread(send)
