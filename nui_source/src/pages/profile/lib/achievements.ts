import type { Family, Progress } from "../types";

export const record = <T>(value: Record<string, T> | unknown[] | undefined): Record<string, T> => (value && !Array.isArray(value) ? value : {});

export const reachedOf = (progress: Progress, family: Family) => record<number[]>(progress.dates)[family.id]?.filter(Boolean).length ?? 0;

export const valueOf = (progress: Progress, family: Family) => record<number>(progress.values)[family.id] ?? 0;

export const isDone = (family: Family, reached: number) => reached >= family.steps.length;

export const isSecret = (family: Family, reached: number) => family.hidden && reached === 0;

export const badgeOf = (family: Family, reached: number) => ({ icon: isSecret(family, reached) ? "secret" : family.icon, tier: reached > 0 ? family.tiers[reached - 1] : 0 });

export function towardNext(progress: Progress, family: Family, reached: number): number {
    if (isDone(family, reached)) return 1;

    return Math.min(1, valueOf(progress, family) / family.steps[reached]);
}

const nearly = 0.75;

export const isNearly = (progress: Progress, family: Family, reached: number) => !isDone(family, reached) && towardNext(progress, family, reached) >= nearly;

export function latestOf(progress: Progress, count: number): { family: Family; step: number; at: number }[] {
    const dates = record<number[]>(progress.dates);
    const list: { family: Family; step: number; at: number }[] = [];

    for (const family of progress.families) {
        (dates[family.id] ?? []).forEach((at, index) => at && list.push({ family, step: index + 1, at }));
    }

    return list.sort((a, b) => b.at - a.at || b.step - a.step).slice(0, count);
}

export const formatCount = (value: number) => value.toLocaleString("en-US");
