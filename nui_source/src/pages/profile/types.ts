import type { MatchRow, PlayerStats, RankedState } from "../../lobby/types";

export interface ProfileData {
    dbId: number;
    isMe: boolean;
    name: string;
    group: string;
    money?: number;
    createdAt?: number;

    banner?: string;
    stats: PlayerStats;
    clan?: { name: string; tag: string; color: string };

    rank?: { id: string; name: string; color: string; level: number };

    ranked?: Pick<RankedState, "rating" | "peak" | "wins" | "losses" | "matches" | "tier" | "tierColor">;
    matches: MatchRow[];
}

export type Category = "combat" | "weapons" | "modes" | "ranked" | "career" | "social" | "feats";

export interface Family {
    id: string;
    category: Category;
    group?: string;
    label: string;
    icon: string;
    goals: string[];
    steps: number[];

    tiers: number[];
    points: number[];
    stepLabels?: string[];

    title?: string;
    hidden: boolean;
}

export interface Progress {
    dbId: number;
    points: number;

    showcase: string[];

    isPicked: boolean;
    size: number;
    values: Record<string, number>;

    dates: Record<string, number[]>;

    share: Record<string, number[]>;
    families: Family[];
}
