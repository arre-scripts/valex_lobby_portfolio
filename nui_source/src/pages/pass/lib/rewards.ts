import type { Line, PassState, Picked, RewardState } from "./types";

export const isClaimed = (line: string, level: number) => line.charAt(level - 1) === "1";

export function rewardState(state: PassState, level: number, line: Line): RewardState {
    if (isClaimed(line === "free" ? state.free : state.prem, level)) return "claimed";
    if (line === "premium" && !state.premium) return "premium";

    return level <= state.level ? "ready" : "locked";
}

export function readyList(state: PassState): Picked[] {
    const list: Picked[] = [];

    for (let level = 1; level <= Math.min(state.level, state.track?.length ?? 0); level++) {
        for (const line of ["free", "premium"] as Line[]) if (rewardState(state, level, line) === "ready") list.push({ level, line });
    }

    return list;
}

export function unlockedByPremium(state: PassState): number[] {
    const levels: number[] = [];

    for (let level = 1; level <= Math.min(state.level, state.track?.length ?? 0); level++) {
        if (!isClaimed(state.prem, level)) levels.push(level);
    }

    return levels;
}
