import { strings } from "../strings";
import type { Where } from "../types";

export function whereText(where: Where): string {
    if (where.kind === "arena") return where.label ? strings.whereArenaNamed.replace("%s", where.label) : strings.whereArena;

    return strings.where[where.kind];
}

export function ago(at: number): string {
    const seconds = Math.max(0, Math.floor(Date.now() / 1000) - at);

    if (seconds < 60) return strings.agoNow;
    if (seconds < 3600) return strings.agoMinutes.replace("%d", String(Math.floor(seconds / 60)));
    if (seconds < 86400) return strings.agoHours.replace("%d", String(Math.floor(seconds / 3600)));

    return strings.agoDays.replace("%d", String(Math.floor(seconds / 86400)));
}

export function ratio(kills: number, deaths: number): string {
    return (kills / Math.max(1, deaths)).toFixed(2);
}
