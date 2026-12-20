fx_version "cerulean"
game "gta5"
lua54 "yes"
use_experimental_fxv2_oal "yes"

name "valex_lobby"
author "Arre"
version "0.1.0"
description "Valex lobby: the place players start from, the events and the main menu every feature adds its page to"

dependencies {
    "valex_core",
    "oxmysql",
}

shared_scripts {
    "@valex_core/imports.lua",
    "shared/config.lua",
    "locales/en.lua",
}

client_scripts {
    "client/board.lua",
    "client/place.lua",
    "client/scene.lua",
    "client/menu.lua",
    "client/naming.lua",
    "client/crosshair.lua",
    "client/options.lua",
    "client/pages.lua",
    "client/pause.lua",
}

server_scripts {
    "@oxmysql/lib/MySQL.lua",
    "@valex_pvp/shared/ranked.lua",
    "server/storage.lua",
    "server/schedule.lua",
    "server/marks.lua",
    "server/names.lua",
    "server/events.lua",
    "server/api.lua",
    "server/history.lua",
    "server/profile.lua",
    "server/leaderboard_period.lua",
    "server/leaderboard.lua",
    "server/main.lua",
    "server/pause.lua",
}

ui_page "nui/index.html"

files {
    "nui/**/*",
}