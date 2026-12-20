import type { ArenaRow, CreateOptions, Drill, LobbyRow, MapInfo, ModeCard } from "./types";

const modePicture = (id: string) => `/src/pages/modes/dev-images/${id}.webp`;
const mapPicture = (id: string) => `https://cfx-nui-valex_maps/images/${id}.webp`;

export const modes: ModeCard[] = [
    { id: "ffa_pistol", label: "Pistol FFA", description: "Pistols only, everyone for themselves on rotating maps.", picture: modePicture("ffa_pistol"), players: 38, tag: "popular" },
    { id: "ffa_rifle", label: "Rifle FFA", description: "Rifles and armour, first to 40 kills takes the round.", picture: modePicture("ffa_rifle"), players: 24 },
    { id: "tdm", label: "Team deathmatch", description: "Two teams, one score. Even sides every round.", picture: modePicture("tdm"), players: 19 },
    { id: "gungame", label: "Gun game", description: "Every kill gives you the next gun. Finish the ladder to win.", picture: modePicture("gungame"), players: 21, tag: "new" },
    { id: "hopouts", label: "Hopouts", description: "Crews roll up in cars and jump out shooting.", picture: modePicture("hopouts"), players: 12 },
    { id: "wingman", label: "Wingman", description: "Two against two, rounds to five, no respawns.", picture: modePicture("wingman"), players: 8 },
    { id: "carfights", label: "Car fights", description: "Shoot from the window. First to 50 kills wins.", picture: modePicture("carfights"), players: 5 },
];

export const dockModes: ModeCard[] = [
    ...modes.filter((card) => card.id === "hopouts" || card.id === "wingman").map((card) => ({ ...card, featured: false, dock: true })),
    { id: "faceoffs", label: "Face-Offs", description: "One against one, a car each, the hopouts kit.", picture: modePicture("hopouts"), players: 0, featured: false, dock: true, queue: "faceoffs" },
];

export const featuredModes: ModeCard[] = [
    { id: "practice", label: "Practice", description: "Solo drills on your own range to warm up.", picture: modePicture("practice"), players: 3 },
    { id: "freemode", label: "Freemode", description: "The open city, everyone against everyone. No limits, come and go as you like.", picture: modePicture("freemode"), players: 27, tag: "new" },
    modes[6],
    modes[3],
    modes[0],
    modes[1],
];

const arena = (id: string, label: string, mode: string, map: string, mapLabel: string, players: number, maxPlayers: number, phase: ArenaRow["phase"]): ArenaRow => ({
    id, label, mode, modeLabel: [...modes, ...featuredModes].find((card) => card.id === mode)?.label ?? mode, map, mapLabel, picture: modePicture(mode), players, maxPlayers, phase, current: false,
});

export const arenas: ArenaRow[] = [
    arena("pistol_1", "Pistol FFA #1", "ffa_pistol", "legion", "Legion Square", 16, 16, "playing"),
    arena("pistol_2", "Pistol FFA #2", "ffa_pistol", "grove", "Grove Street", 13, 16, "playing"),
    arena("pistol_3", "Pistol FFA #3", "ffa_pistol", "pier", "Del Perro Pier", 9, 12, "voting"),
    arena("rifle_1", "Rifle FFA", "ffa_rifle", "docks", "Port of Los Santos", 24, 24, "playing"),
    arena("tdm_1", "Team deathmatch", "tdm", "sky_foundry", "Foundry", 19, 20, "result"),
    arena("gungame_1", "Gun game", "gungame", "vespucci", "Vespucci Beach", 21, 24, "playing"),
    arena("hopouts_1", "Hopouts", "hopouts", "sky_overpass", "Overpass", 12, 16, "playing"),
    arena("carfights_1", "Car fights", "carfights", "sky_ring", "The Ring", 5, 16, "waiting"),
    arena("freemode", "Freemode", "freemode", "city", "Los Santos", 27, 32, "playing"),
];

const map = (id: string, label: string, kind: MapInfo["kind"], maxPlayers: number, mapModes: string[]): MapInfo => ({ id, label, kind, maxPlayers, modes: mapModes, picture: mapPicture(id) });

export const maps: MapInfo[] = [
    map("legion", "Legion Square", "ground", 16, ["ffa_pistol", "ffa_rifle", "gungame"]),
    map("grove", "Grove Street", "ground", 12, ["ffa_pistol", "ffa_rifle", "gungame", "wingman"]),
    map("pier", "Del Perro Pier", "ground", 12, ["ffa_pistol", "gungame", "wingman"]),
    map("vespucci", "Vespucci Beach", "ground", 16, ["ffa_pistol", "ffa_rifle", "gungame"]),
    map("docks", "Port of Los Santos", "ground", 16, ["ffa_rifle", "tdm", "gungame", "hopouts"]),
    map("sky_foundry", "Foundry", "sky", 12, ["ffa_pistol", "ffa_rifle", "tdm", "gungame", "wingman"]),
    map("sky_overpass", "Overpass", "sky", 16, ["tdm", "hopouts", "carfights"]),
    map("sky_ring", "The Ring", "sky", 16, ["carfights", "hopouts"]),
    map("sky_crates", "Crates", "sky", 8, ["wingman", "ffa_pistol", "tdm"]),
    map("sky_terrace", "Terrace", "sky", 12, ["tdm", "ffa_rifle", "gungame"]),
];

const sizes: Record<string, number[]> = { tdm: [2, 3, 4, 5], wingman: [2], hopouts: [3, 4], carfights: [1, 2] };

export const createOptions: CreateOptions = {
    modes: modes.map((card) => ({
        id: card.id,
        label: card.label,
        teamSizes: sizes[card.id] ?? [],
        rounds: card.id === "wingman" ? [5, 8, 13] : [1, 3, 5, 7],
        maps: maps.filter((entry) => entry.modes.includes(card.id)).map((entry) => entry.id),
    })),
    maps,
    weapons: [
        { id: "default", label: "Mode default" },
        { id: "pistols", label: "Pistols only" },
        { id: "rifles", label: "Rifles only" },
        { id: "smgs", label: "SMGs only" },
        { id: "shotguns", label: "Shotguns only" },
        { id: "snipers", label: "Snipers only" },
    ],
};

export const lobbies: LobbyRow[] = [
    { id: "l1", name: "Friday night scrims", host: "Runt", mode: "tdm", modeLabel: "Team deathmatch", map: "docks", mapLabel: "Port of Los Santos", picture: mapPicture("docks"), players: 7, maxPlayers: 10, locked: true, phase: "waiting" },
    { id: "l2", name: "Pistols at the pier", host: "alxb", mode: "ffa_pistol", modeLabel: "Pistol FFA", map: "pier", mapLabel: "Del Perro Pier", picture: mapPicture("pier"), players: 5, maxPlayers: 12, locked: false, phase: "playing" },
    { id: "l3", name: "2v2 wingman ladder", host: "BoldCat", mode: "wingman", modeLabel: "Wingman", map: "sky_crates", mapLabel: "Crates", picture: mapPicture("sky_crates"), players: 4, maxPlayers: 4, locked: false, phase: "playing" },
    { id: "l4", name: "Headshots only warmup", host: "Mira", mode: "ffa_rifle", modeLabel: "Rifle FFA", map: "legion", mapLabel: "Legion Square", picture: mapPicture("legion"), players: 3, maxPlayers: 16, locked: false, phase: "waiting" },
    { id: "l5", name: "Clan practice", host: "Sven", mode: "hopouts", modeLabel: "Hopouts", map: "sky_overpass", mapLabel: "Overpass", picture: mapPicture("sky_overpass"), players: 6, maxPlayers: 8, locked: true, phase: "waiting" },
];

export const drills: Drill[] = [
    { id: "flick", label: "Wide flicks", description: "Targets pop up far apart. Snap to each before it drops.", seconds: 60, best: 48 },
    { id: "track", label: "Strafe track", description: "Keep your aim on a target that strafes left and right.", seconds: 45, best: 7210 },
    { id: "peek", label: "Car peek", description: "Shooters peek over a car. Drop them before they fire.", seconds: 60 },
    { id: "reaction", label: "Reaction", description: "Wait for the light, then hit the one target that shows.", seconds: 30, best: 212 },
    { id: "headshot", label: "Head level", description: "Only headshots count. Learn where the head sits at each range.", seconds: 60, best: 31 },
    { id: "spray", label: "Spray control", description: "Hold the trigger and keep a rifle's spray on a plate.", seconds: 30 },
    { id: "moving", label: "Moving cars", description: "Hit drivers in cars that cross the range at speed.", seconds: 90, best: 14 },
];

export const members = [
    { id: 11, name: "You", team: 1, isHost: true },
    { id: 12, name: "Runt", team: 1, isHost: false },
    { id: 13, name: "alxb", team: 1, isHost: false },
    { id: 21, name: "BoldCat", team: 2, isHost: false },
    { id: 22, name: "Mira", team: 2, isHost: false },
];
