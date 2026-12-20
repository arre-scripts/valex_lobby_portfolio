import { isDone, isNearly, reachedOf } from "../lib/achievements";
import { strings } from "../strings";
import type { Category, Family, Progress } from "../types";

export type Shown = Category | "all";
export type Filter = keyof typeof strings.filters;

export const categories = Object.keys(strings.categories) as Shown[];
export const filters = (Object.keys(strings.filters) as Filter[]).map((id) => ({ id, label: strings.filters[id] }));

export function matches(progress: Progress, family: Family, filter: Filter): boolean {
    const reached = reachedOf(progress, family);

    if (filter === "done") return isDone(family, reached);
    if (filter === "nearly") return isNearly(progress, family, reached);
    if (filter === "open") return !isDone(family, reached);

    return true;
}

export function groupsOf(progress: Progress, shown: Shown, filter: Filter): { group: string; families: Family[] }[] {
    const groups = new Map<string, Family[]>();

    for (const family of progress.families) {
        if (shown !== "all" && family.category !== shown) continue;
        if (!matches(progress, family, filter)) continue;

        const group = shown === "all" ? strings.categories[family.category] : family.group ?? "";

        groups.set(group, [...(groups.get(group) ?? []), family]);
    }

    return [...groups].map(([group, families]) => ({ group, families }));
}

export function countSteps(progress: Progress, shown: Shown): [number, number] {
    let done = 0;
    let total = 0;

    for (const family of progress.families) {
        if (shown !== "all" && family.category !== shown) continue;

        done += reachedOf(progress, family);
        total += family.steps.length;
    }

    return [done, total];
}
