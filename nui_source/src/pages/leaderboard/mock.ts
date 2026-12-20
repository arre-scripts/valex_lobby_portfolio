import { later, ok, state } from "../../lobby/mockData";
import type { BoardId, LeaderRow, RankedRow } from "./types";

const names = ["Halloway", "ruin", "Kestrel", "Mako", "Duster", "pale", "Orbit", "Runt", "alxb", "BoldCat", "Vern", "nyx", "Static", "Fern", "Glass", "Bone", "Crown", "Night", "Low", "Tarmac"];
const params = new URLSearchParams(location.search);

const banners: Record<string, string> = { Halloway: "banner_dragon", Kestrel: "banner_whiteout", Mako: "banner_flag_us", pale: "banner_neon", Runt: "banner_flag_se", BoldCat: "banner_wildfire", nyx: "banner_chrome", Glass: "banner_flag_gb" };
const clans: Record<string, [string, string]> = { ruin: ["SASSY", "#4caf50"], Kestrel: ["MUD", "#ab47bc"], Mako: ["JETSKI", "#e53935"], Duster: ["FRL", "#1e88e5"], pale: ["SASSY", "#4caf50"], Orbit: ["JETSKI", "#e53935"], Runt: ["FRL", "#1e88e5"], Vern: ["JETSKI", "#e53935"], Static: ["SASSY", "#4caf50"] };
const levels = [134, 97, 88, 76, 64, 58, 51, 47, 42, 39, 33, 28, 24, 19, 15, 12, 9, 7, 4, 2];
const players: LeaderRow[] = names.map((name, i) => ({
    id: 1000 + i,
    name,
    level: levels[i],
    kills: 4210 - i * 173,
    deaths: 2100 - i * 61,
    headshots: 1630 - i * 70,
    bestStreak: 41 - i,
    played: Math.round((420 - i * 19.5) * 3600),
    wins: 610 - i * 27,
    matches: 1480 - i * 61,
    xp: 980000 - i * 47000,
    points: 2450 - i * 105,
    isMe: name === "Kestrel",
    banner: banners[name],
    clanTag: clans[name]?.[0],
    clanColor: clans[name]?.[1],
}));
const tiers = ["Diamond 3", "Diamond 3", "Diamond 2", "Diamond 2", "Diamond 1", "Diamond 1", "Gold 3", "Gold 3", "Gold 3", "Gold 3"];
const ranked: RankedRow[] = names.slice(0, 10).map((name, i) => ({ name, rating: 1812 - i * 47, tier: tiers[i], wins: 60 - i * 4, losses: 18 + i * 2, banner: banners[name] }));

const value: Record<BoardId, (row: LeaderRow) => number> = {
    level: (row) => row.xp ?? 0,
    played: (row) => row.played ?? 0,
    kills: (row) => row.kills,
    kd: (row) => row.kills / Math.max(1, row.deaths),
    headshots: (row) => row.headshots ?? 0,
    wins: (row) => row.wins ?? 0,
    matches: (row) => row.matches ?? 0,
    streak: (row) => row.bestStreak ?? 0,
    points: (row) => row.points ?? 0,
};

const slice = (row: LeaderRow, part: number, i: number): LeaderRow => ({ id: row.id, name: row.name, level: row.level, banner: row.banner, isMe: row.isMe, clanTag: row.clanTag, clanColor: row.clanColor, kills: Math.round(row.kills * part * (1 + (i % 4) / 5)), deaths: Math.round(row.deaths * part), played: Math.round((row.played ?? 0) * part * (1 + (i % 3) / 4)), wins: Math.round((row.wins ?? 0) * part), matches: Math.round((row.matches ?? 0) * part), xp: Math.round((row.xp ?? 0) * part * (1 + (i % 5) / 6)) });

function boardOf(board: BoardId, period: string) {
    const part = period === "week" ? 0.03 : period === "month" ? 0.12 : 1;
    const rows = (part === 1 ? players : players.map((row, i) => slice(row, part, i))).sort((a, b) => value[board](b) - value[board](a));

    return state === "empty" ? [] : rows;
}

const boards: BoardId[] = ["level", "played", "kills", "kd", "headshots", "wins", "matches", "streak", ...(params.has("nopoints") ? [] : ["points" as const])];
const periodBoards = new Set(["level", "played", "kills", "kd", "wins", "matches"]);

export const answers = {
    valex_lobby: (action: string, body: unknown) => {
        if (action !== "getLeaderboard") return undefined;
        if (state === "error") return later(undefined);

        const asked = body as { board?: BoardId; period?: string };
        const board = params.get("board") as BoardId ?? asked.board ?? "level";
        const hasPeriods = periodBoards.has(board);
        const period = hasPeriods ? params.get("period") ?? asked.period ?? "all" : "all";
        const rows = boardOf(board, period);
        const me = rows.find((row) => row.isMe) ?? players[2];
        const place = state === "empty" ? undefined : rows.indexOf(me) + 1;

        return later(ok({ board, period, boards, hasPeriods, rows, me: { ...me, place }, stats: { players: 12826, games: 150443, killsPerGame: 4.2 } }));
    },
    valex_pvp: (action: string) => {
        if (action !== "getRankedTop") return undefined;

        return later(state === "error" ? undefined : ok({ rows: state === "empty" ? [] : ranked }));
    },
    valex_level: (action: string, body: unknown) => {
        if (action === "mine") return later(ok({ level: 88, xp: 512340, done: 4120, size: 11650, played: 361 * 3600 + 1240 }));
        if (action !== "levels") return undefined;

        const ids = (body as { ids: number[] }).ids;

        return later(ok({ levels: Object.fromEntries(ids.map((id) => [String(id), 1 + ((id * 37) % 120)])) }));
    },
};
