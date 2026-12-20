export type BoardId = "level" | "played" | "kills" | "kd" | "headshots" | "wins" | "matches" | "streak" | "points";

export type Period = "all" | "month" | "week";

export interface LeaderRow {

    id: number;
    name: string;
    level?: number;
    kills: number;
    deaths: number;
    headshots?: number;
    bestStreak?: number;

    played?: number;
    wins?: number;
    matches?: number;
    xp?: number;
    points?: number;
    isMe?: boolean;

    banner?: string;

    clanTag?: string;
    clanColor?: string;
}

export type Numbers = Omit<LeaderRow, "id" | "name" | "isMe" | "banner" | "clanTag" | "clanColor">;

export interface ServerStats {
    players: number;
    games?: number;
    killsPerGame?: number;
}

export interface Board {
    board: BoardId;
    period: Period;

    boards: BoardId[];
    hasPeriods: boolean;
    rows: LeaderRow[];
    me: Numbers & { place?: number };
    stats?: ServerStats;
}

export interface RankedRow {
    name: string;
    rating: number;
    tier: string;
    wins: number;
    losses: number;
    banner?: string;
}

export interface ClanRow {
    id: number;
    name: string;
    tag: string;
    color: string;
    members: number;
    kills: number;
    deaths: number;
    isOpen: boolean;
}
