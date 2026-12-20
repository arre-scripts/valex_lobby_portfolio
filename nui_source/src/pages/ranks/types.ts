export interface Perks {
    credits?: number;
    priority?: boolean;
    lobbies?: boolean;
    nameColors?: boolean;
    earlyAccess?: boolean;
    arenaRoom?: number;
    passRerolls?: number;
    passXp?: number;
    featuredLobby?: boolean;
}

export interface Tier {
    id: string;
    label: string;
    color: string;
    level: number;
    perks: Perks;

    own: Perks;
}

export interface Stretch {
    rank: string;
    startsAt: number;
    endsAt?: number;
}

export interface Look {
    id: string;
    label: string;
    kind: "title" | "color" | "effect" | "banner";
    color?: string;
    rank: string;
    isWorn: boolean;
}

export interface RanksState {
    ok: boolean;
    error?: string;

    now: number;
    current?: string;
    stretches: Stretch[];
    nextCredits?: number;
    creditsOn: boolean;

    lobbiesLeft?: number;
    lobbiesPerDay: number;
    looks: Look[];
    tiers: Tier[];
    store: { text: string; link: string };
}
