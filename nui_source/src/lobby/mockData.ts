import type { EventRow, EventsList, MatchRow, MeData, Profile, RankedState } from "./types";

export const state = new URLSearchParams(location.search).get("state") ?? "";
export const later = <T>(value: T, ms = 200) => new Promise<T>((resolve) => setTimeout(() => resolve(value), ms));
export const ok = <T extends object>(data: T) => ({ ok: true, ...data });

const now = Math.floor(Date.now() / 1000);
const hour = 3600;

function event(key: string, title: string, description: string, effect: EventRow["effect"], value: string | undefined, startsIn: number, hours: number, extra: Partial<EventRow> = {}): EventRow {
    const startsAt = now + startsIn;

    return { key, title, description, effect, value, startsAt, endsAt: startsAt + hours * hour, weekly: false, live: startsAt <= now, remind: false, signup: false, ...extra };
}

export const events: EventRow[] = [
    event("w:cash-cup:1", "Cash Cup", "Sign up and play Hopouts for the season's first cash prize.", "tournament", "hopouts", 26 * hour + 600, 3, { weekly: true, subtitle: "Season Start", prize: 10000, signups: 23 }),
];

export function eventsList(): EventsList {
    const shown = state === "empty" ? [] : state === "live" ? events : events.filter((row) => !row.live);
    const isLive = shown.some((row) => row.live);

    return { now, online: 87, events: shown, credits: 1, featured: isLive ? ["gungame"] : [] };
}

export const me: MeData = { name: "Kestrel", money: 48250, group: "user", inLobby: true, stats: { kills: 1842, deaths: 1203, headshots: 612, bestStreak: 23 } };

export const ranked: RankedState = {
    rating: 1482, tier: "Gold 3", tierColor: "#f2b233", tierMin: 1300, nextTier: "Diamond 1", nextTierColor: "#3f9bff", nextMin: 1500, matches: 41, wins: 24, losses: 17, peak: 1530,
    queued: state === "queued" ? "duel" : undefined, waited: state === "queued" ? 42 : undefined, found: false, cooldown: 0, inMatch: false,
    queues: [{ id: "duel", label: "1v1", teamSize: 1, searching: 6 }, { id: "duo", label: "2v2", teamSize: 2, searching: 4 }],
};

const labels = ["Legion Square", "Grove Street", "Docks", "Mirror Park", "Vinewood Bowl", "Pier"];

export const matches: MatchRow[] = Array.from({ length: 10 }, (_, i) => ({
    kind: i % 4 === 1 ? "ranked" : "arena",
    label: i % 4 === 1 ? "Ranked" : labels[i % labels.length],
    kills: [24, 7, 15, 31, 4, 18, 22, 9, 13, 27][i],
    deaths: [11, 9, 14, 12, 8, 17, 10, 12, 13, 15][i],
    headshots: [9, 3, 4, 12, 1, 6, 8, 2, 5, 11][i],
    seconds: [1260, 610, 940, 1830, 320, 1105, 1400, 700, 880, 1500][i],
    endedAt: now - (i + 1) * 5400,
}));

export const profile: Profile = {
    name: "Kestrel", group: "user", money: 48250, createdAt: now - 86400 * 94,
    stats: { kills: 1842, deaths: 1203, headshots: 612, bestStreak: 23, playtime: 86400 * 2 + 3600 * 7 },
    clan: { name: "Night Shift", tag: "NITE", color: "#42A5F5" },
    matches: state === "empty" ? [] : matches,
};
