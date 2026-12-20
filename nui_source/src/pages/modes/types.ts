export type Answer<T> = ({ ok: true } & T) | { ok: false; error?: string };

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

export interface ArenaRow {
    id: string;
    label: string;
    mode: string;
    modeLabel: string;
    map: string;
    mapLabel: string;
    picture: string;
    players: number;
    maxPlayers: number;
    phase: "playing" | "voting" | "result" | "waiting";
    current: boolean;
}

export interface ModesData {
    modes: ModeCard[];
    arenas: ArenaRow[];
    current?: string;
}

export interface MapInfo {
    id: string;
    label: string;
    picture: string;
    kind: "sky" | "ground";
    modes: string[];
    maxPlayers: number;
}

export interface CreateMode {
    id: string;
    label: string;
    teamSizes: number[];
    rounds: number[];
    maps: string[];
}

export interface CreateOptions {
    modes: CreateMode[];
    maps: MapInfo[];
    weapons: { id: string; label: string }[];
}

export interface LobbyRow {
    id: string;
    name: string;
    host: string;
    mode: string;
    modeLabel: string;
    map: string;
    mapLabel: string;
    picture: string;
    players: number;
    maxPlayers: number;
    locked: boolean;
    phase: "waiting" | "playing";
}

export interface LobbyMember {
    id: number;
    name: string;
    team?: number;
    isHost: boolean;
}

export interface LobbyState extends LobbyRow {
    isHost: boolean;
    teamSize: number;
    rounds: number;
    headshotsOnly: boolean;
    weapons: string;
    members: LobbyMember[];
}

export interface Drill {
    id: string;
    label: string;
    description: string;
    seconds: number;
    best?: number;
}

export interface CreateBody {
    mode: string;
    map: string;
    rounds: number;
    teamSize: number;
    weapons: string;
    headshotsOnly: boolean;
    password?: string;
    inviteParty: boolean;
}
