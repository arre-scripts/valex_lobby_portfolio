import { kd } from "../../lobby/types";
import { strings } from "./strings";
import type { BoardId, Numbers, Period } from "./types";

export type StatId = keyof typeof strings.stats;

const count = (value?: number) => (value ?? 0).toLocaleString("en-US");
const share = (part = 0, whole = 0) => `${Math.round((part / Math.max(1, whole)) * 100)}%`;

export function hours(seconds = 0): string {
    const value = seconds / 3600;

    if (value < 1) return `${Math.floor(seconds / 60)} min`;

    return `${value < 100 ? value.toFixed(1) : Math.floor(value).toLocaleString("en-US")} h`;
}

export function statText(stat: StatId, numbers: Numbers): string {
    switch (stat) {
        case "xp": return count(numbers.xp);
        case "played": return hours(numbers.played);
        case "kd": return kd(numbers.kills, numbers.deaths);
        case "headshots": return count(numbers.headshots);
        case "rate": return share(numbers.headshots, numbers.kills);
        case "winRate": return share(numbers.wins, numbers.matches);
        case "streak": return count(numbers.bestStreak);
        default: return count(numbers[stat]);
    }
}

export const boardStats: Record<BoardId, StatId[]> = {
    level: ["xp", "played", "matches"],
    played: ["played", "matches", "wins"],
    kills: ["kills", "deaths", "kd"],
    kd: ["kd", "kills", "deaths"],
    headshots: ["headshots", "rate", "kills"],
    wins: ["wins", "matches", "winRate"],
    matches: ["matches", "wins", "played"],
    streak: ["streak", "kills", "kd"],
    points: ["points", "kills", "kd"],
};

export const statLabel = (stat: StatId, period: Period) => (stat === "xp" && period !== "all" ? strings.periodXp : strings.stats[stat]);
