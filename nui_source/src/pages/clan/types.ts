export type Answer = { ok: boolean; error?: string };

export type Where = { kind: "offline" | "lobby" | "arena" | "ranked" | "game" | "editor"; label?: string; arenaId?: string };

export type Role = "owner" | "officer" | "member";

export type PartyMember = { id?: number; dbId: number; name: string; isLeader: boolean; isOnline: boolean; tag?: string; color?: string; banner?: string };
export type Party = { members: PartyMember[]; max: number };
export type PartyInvite = { name: string; expiresIn: number };

export type PartyView = { party: Party | null; invite: PartyInvite | null; me?: number };

export type Person = { dbId: number; name: string };
export type Friend = Person & { id?: number; isOnline: boolean; where: Where; tag?: string; color?: string; inParty: boolean; isFavorite?: boolean };
export type FriendsView = { friends: Friend[]; incoming: Person[]; outgoing: Person[]; blocked: Person[]; max: number };
export type Found = { id: number; dbId: number; name: string; tag?: string; color?: string; isFriend: boolean; isAsked: boolean; isBlocked: boolean; hasClan: boolean };

export type ChatLine = { name: string; text: string; at: number; role: Role; tag: string; color: string };
export type LogLine = { kind: string; actor: string; target?: string; at: number };

export type Member = { dbId: number; id?: number; name: string; role: Role; isOnline: boolean; where: Where; kills: number; deaths: number; joinedAt: number; lastSeen: number; banner?: string };

export type Clan = {
    id: number;
    name: string;
    tag: string;
    color: string;
    emblem: string;
    isOpen: boolean;
    createdAt: number;
    kills: number;
    deaths: number;
    rank?: number;
    count: number;
    online: number;
    members: Member[];
    log: LogLine[];
    chat: ChatLine[];
};

export type ClanCard = { clanId: number; name: string; tag: string; color: string; emblem: string; members: number; from?: string };

export type ClanPage = {
    me: { dbId: number; role?: Role };
    price: number;
    maxMembers: number;
    limits: { name: { min: number; max: number }; tag: { min: number; max: number }; chat: number };
    colors: string[];
    frames: string[];
    symbols: string[];
    clan?: Clan;
    invites?: ClanCard[];
    open?: ClanCard[];
};

export type BoardRow = { id: number; name: string; tag: string; color: string; emblem: string; members: number; kills: number; deaths: number; isOpen: boolean };

export type Push = { topic: "party"; data: PartyView } | { topic: "friends"; data: FriendsView } | { topic: "clan"; data: ClanPage } | { topic: "chat"; data: ChatLine };
