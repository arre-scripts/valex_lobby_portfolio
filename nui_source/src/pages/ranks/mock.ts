import { lobbies } from "../modes/mock-data";
import { openRanks } from "./openRanks";
import type { Look, RanksState, Tier } from "./types";

export const resource = "valex_ranks";

Object.assign(lobbies[3], { featured: true });

const params = new URLSearchParams(location.search);

if (params.has("ranks")) openRanks(() => undefined);

const view = params.get("rank") ?? "elite";
const now = Math.floor(Date.now() / 1000);
const day = 86400;

const plus = { credits: 10000, priority: true, lobbies: true, nameColors: true, earlyAccess: true };
const pro = { credits: 25000, arenaRoom: 2, passRerolls: 1 };
const elite = { credits: 50000, arenaRoom: 4, passXp: 10, featuredLobby: true };

const tiers: Tier[] = [
    { id: "plus", label: "Plus", color: "#4dd0b4", level: 1, perks: plus, own: plus },
    { id: "pro", label: "Pro", color: "#a58bff", level: 2, perks: { ...plus, ...pro }, own: pro },
    { id: "elite", label: "Elite", color: "#ffd54f", level: 3, perks: { ...plus, ...pro, ...elite }, own: elite },
];

const looks: Look[] = [
    { id: "rank_title_plus", label: "Supporter", kind: "title", rank: "plus", isWorn: false },
    { id: "rank_color_plus", label: "Plus teal", kind: "color", color: "#4dd0b4", rank: "plus", isWorn: false },
    { id: "rank_banner_plus", label: "Plus glass", kind: "banner", rank: "plus", isWorn: false },
    { id: "rank_title_pro", label: "Vanguard", kind: "title", rank: "pro", isWorn: false },
    { id: "rank_color_pro", label: "Pro violet", kind: "color", color: "#a58bff", rank: "pro", isWorn: false },
    { id: "rank_banner_pro", label: "Pro nebula", kind: "banner", rank: "pro", isWorn: false },
    { id: "rank_title_elite", label: "Paragon", kind: "title", rank: "elite", isWorn: true },
    { id: "rank_color_elite", label: "Elite gold", kind: "color", color: "#ffd54f", rank: "elite", isWorn: true },
    { id: "rank_banner_elite", label: "Elite gilded", kind: "banner", rank: "elite", isWorn: true },
    { id: "rank_effect_elite", label: "Gold rain", kind: "effect", rank: "elite", isWorn: false },
];

const isNone = view === "none";

const state: RanksState = {
    ok: true,
    now,
    current: isNone ? undefined : "elite",
    stretches: isNone ? [] : [
        { rank: "elite", startsAt: now - 9 * day, endsAt: now + 21 * day + 5 * 3600 },
        { rank: "pro", startsAt: now + 21 * day + 5 * 3600, endsAt: now + 51 * day + 5 * 3600 },
    ],
    nextCredits: isNone || view === "off" ? undefined : now + 21 * day + 5 * 3600,
    creditsOn: view !== "off",
    lobbiesLeft: isNone ? 2 : undefined,
    lobbiesPerDay: 3,
    looks,
    tiers,
    store: { text: "Not for sale yet", link: "" },
};

export function answer(action: string, body: unknown): unknown {
    if (action === "state") return view === "failed" ? { ok: false } : structuredClone(state);
    if (action !== "wear") return undefined;

    const { id, isOn } = body as { id: string; isOn: boolean };
    const look = state.looks.find((each) => each.id === id);

    for (const each of state.looks) if (look && each.kind === look.kind && isOn) each.isWorn = false;
    if (look) look.isWorn = isOn;

    return structuredClone(state);
}
