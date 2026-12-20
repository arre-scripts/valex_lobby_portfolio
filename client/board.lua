Board = {}

local cfg = Config.Place.screens
local url = ("nui://%s/nui/board.html"):format(GetCurrentResourceName())
local txdName = "valex_lobby_board"

local dui
local isReady = false
local isAwake = false

local summary

local function send(message)
    if (not dui or not isReady) then return end

    SendDuiMessage(dui, json.encode(message))
end

local menuHint = "/leave"

local function sendAll()
    send({action = "summary", summary = summary, key = menuHint})
    send({action = isAwake and "wake" or "sleep"})
end

local function create()
    dui = CreateDui(url, cfg.width, cfg.height)

    local txd = CreateRuntimeTxd(txdName)

    CreateRuntimeTextureFromDuiHandle(txd, "board", GetDuiHandle(dui))
    AddReplaceTexture(cfg.txd, cfg.txn, txdName, "board")

    CreateThread(function()
        local deadline = GetGameTimer() + 10000

        while (not IsDuiAvailable(dui)) do
            if (GetGameTimer() > deadline) then return end

            Wait(100)
        end

        Wait(500)

        if (not summary) then summary = Valex.Await("valex_lobby:GetEvents") end

        isReady = true

        sendAll()
    end)
end

function Board.wake()
    isAwake = true

    if (not dui) then return create() end

    sendAll()
end

function Board.sleep()
    isAwake = false

    send({action = "sleep"})
end

function Board.getSummary()
    return summary
end

RegisterNetEvent("valex_lobby:EventsChanged", function(data)
    if (type(data) ~= "table") then return end

    summary = data

    if (isAwake) then send({action = "summary", summary = summary, key = menuHint}) end

    TriggerEvent("valex_lobby:SummaryChanged", summary)
end)

AddEventHandler("onResourceStop", function(resource)
    if (resource ~= GetCurrentResourceName() or not dui) then return end

    RemoveReplaceTexture(cfg.txd, cfg.txn)
    DestroyDui(dui)
end)