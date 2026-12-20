export type Line = "free" | "premium";

export interface Reward {
    credits?: number;
    item?: string;
}

export interface TrackLevel {
    free: Reward;
    premium: Reward;
}

export interface Season {
    id: number;
    name: string;
    state: "preview" | "live";

    endsIn?: number;
    picture: string;

    price: number;
}

export interface Mission {
    id: string;
    text: string;
    goal: number;
    progress: number;
    xp: number;
    isDone: boolean;
}

export interface Missions {
    daily: Mission[];
    weekly: Mission[];
    dailyEndsIn: number;
    weeklyEndsIn: number;

    rerolls: number;
}

export interface PassState {
    season?: Season;
    xp: number;
    level: number;

    done: number;
    size: number;

    extraCredits: number;
    premium: boolean;
    credits: number;

    free: string;
    prem: string;
    missions?: Missions;
    multiplier: number;

    isStale: boolean;
    track?: TrackLevel[];
}

export interface Answer {
    ok: boolean;
    error?: string;
    state?: PassState;
    count?: number;
    credits?: number;
}

export interface Summary {
    isRunning: boolean;
    level: number;
    done: number;
    size: number;
    ready: number;
    premium: boolean;
}

export interface Picked {
    level: number;
    line: Line;
}

export type RewardState = "claimed" | "ready" | "locked" | "premium";
