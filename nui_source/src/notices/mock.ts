import type { EloNotice } from "./types";

const now = Math.floor(Date.now() / 1000);
const all: EloNotice[] = [
    { ref: "ban:12", reason: "cheater", amount: 19, name: "NightOwl", modes: "2v2", matches: 1, at: now - 7200 },
    { ref: "ban:14", reason: "cheater", amount: -18, name: "AimbotAndy", modes: "1v1, 2v2", matches: 2, at: now - 3600 },
    { ref: "lift:9", reason: "lifted", amount: -30, name: "Kestrel", modes: "2v2", matches: 2, at: now - 600 },
    { ref: "match:1797000123001", reason: "staff", amount: 25, name: "", modes: "1v1", matches: 1, at: now - 60 },
];
const choice = new URLSearchParams(location.search).get("elo");
const sets: Record<string, EloNotice[]> = { "1": all.slice(0, 1), "2": all.slice(1, 2), "3": all };

export const resource = "valex_pvp";

export function answer(action: string): unknown {
    if (action === "getEloNotices") return { ok: true, notices: choice ? sets[choice] ?? [] : [] };
    if (action === "seenEloNotices") return { ok: true };

    return undefined;
}
