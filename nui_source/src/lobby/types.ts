export type Effect = "credits" | "xp" | "featured" | "tournament" | "none";

export interface EventRow {
    key: string;
    title: string;
    description: string;
    subtitle?: string;
    prize?: number;
    effect: Effect;
    value?: string;
    startsAt: number;
    endsAt: number;
    weekly: boolean;
    live: boolean;
    remind: boolean;
    signup: boolean;
    signups?: number;
}

export interface EventsList {
    now: number;
    online: number;
    events: EventRow[];
    credits: number;
    featured: string[];
}

export interface PlayerStats {
    kills: number;
    deaths: number;
    headshots: number;
    bestStreak: number;
    playtime?: number;
}

export interface MeData {
    name: string;
    money: number;
    group: string;
    stats?: PlayerStats;
    inLobby: boolean;
}

export interface ModeCard {
    id: string;
    label: string;
    description: string;
    picture: string;
    players: number;
    tag?: "new" | "popular" | "early";

    featured?: boolean;

    dock?: boolean;

    queue?: string;
}

export interface ModesData {
    modes: ModeCard[];
    current?: string;
}

export interface RankedQueue {
    id: string;
    label: string;
    teamSize: number;
    searching: number;
}

export interface RankedState {
    rating: number;
    tier: string;
    tierColor: string;

    tierMin?: number;
    nextTier?: string;
    nextTierColor?: string;
    nextMin?: number;
    matches: number;
    wins: number;
    losses: number;
    peak: number;
    queued?: string;
    waited?: number;
    party?: number;
    found: boolean;
    cooldown: number;
    inMatch: boolean;
    queues: RankedQueue[];

    hopoutsSizes?: number[];
}

export interface MatchRow {
    kind: "arena" | "ranked";
    label: string;
    kills: number;
    deaths: number;
    headshots: number;
    seconds: number;
    endedAt: number;
}

export interface Profile {
    name: string;
    group: string;
    money: number;
    createdAt?: number;
    stats: PlayerStats;
    clan?: { name: string; tag: string; color: string };
    matches: MatchRow[];
}

export const kd = (kills: number, deaths: number) => (kills / Math.max(1, deaths)).toFixed(2);
