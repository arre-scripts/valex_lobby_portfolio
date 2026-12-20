Config = {}

Config.Theme = "christmas"

Config.OpenOnJoin = true

Config.Place = {
    interior = vec3(-1266.802, -3014.837, -48.49),

    entitySets = {
        "set_tint_shell",
        "set_floor_2",
        "set_floor_decal_1",
        "set_lighting_hangar_b",
        "set_lighting_wall_neutral",
        "set_lighting_tint_props",
        "set_crane_tint",
        "set_office_modern",
        "set_bedroom_modern",
        "set_bedroom_tint",
        "set_bedroom_blinds_closed",
    },
    tint = 1,

    box = {min = vec3(-1314.4, -3070.6, -54.0), max = vec3(-1218.1, -2958.4, -22.0)},
    floorZ = -49.49,

    checkInterval = 1000,

    ghostAlpha = 210,

    screens = {
        model = "ba_prop_battle_club_screen",

        spots = {
            vec4(-1267.802, -3014.897, -43.09, 0.0),
            vec4(-1267.802, -3010.777, -43.09, 180.0),
            vec4(-1265.742, -3012.837, -43.09, 90.0),
            vec4(-1269.862, -3012.837, -43.09, 270.0),
        },

        txd = "ba_prop_battle_club_projector",
        txn = "script_rt_club_projector",
        width = 1280,
        height = 546,
    },
    vehicles = {
        {model = "lazer", coords = vec4(-1267.802, -2978.837, -48.99, 180.0)},
    },
}

Config.Scene = {
    camera = vec3(0.0, 2.4, 0.5),
    target = vec3(0.2, 0.0, 0.2),
    fov = 42.0,

    idle = {
        male = {dict = "anim@heists@heist_corona@team_idles@male_a", clip = "idle"},
        female = {dict = "anim@heists@heist_corona@team_idles@female_a", clip = "idle"},
    },

    hideRadius = 6.0,

    light = {offset = vec3(-0.6, 1.6, 1.2), color = {205, 220, 255}, range = 5.0, intensity = 2.2},

    preview = {coords = vec3(300.0, -2400.0, 85.0), rotation = vec3(-4.0, 0.0, 10.0), fov = 50.0},
}

Config.Events = {

    utcOffset = 60,

    weekly = {
        {
            id = "cash-cup",
            title = "Cash Cup",
            subtitle = "Season Start",
            description = "Sign up and play Hopouts for the season's first cash prize.",
            effect = "tournament",
            value = "hopouts",
            prize = 10000,
            day = 6,
            at = "18:00",
            hours = 3,
        },
    },

    remindBefore = 600,

    maxCredits = 3,

    listSize = 12,
    lookAheadDays = 14,
}

Config.History = {
    keep = 20,
    days = 60,
}