import type { BoardRow, Clan, ClanPage, Found, FriendsView, Member, PartyView, Where } from "./types";

export const resource = "valex_clans";

const scene = new URLSearchParams(location.search).get("scene") ?? "owner";
const now = Math.floor(Date.now() / 1000);
const colors = ["#42A5F5", "#26C6DA", "#66BB6A", "#D4E157", "#FFCA28", "#FFA726", "#EF5350", "#EC407A", "#AB47BC", "#7E57C2", "#BDBDBD", "#ECEFF1"];
const frames = ["shield", "hexagon", "diamond", "square", "chevron", "badge"];
const symbols = ["skull", "bolt", "star", "crown", "target", "flame", "wolf", "sword", "wing", "eye"];

const names = ["Runt", "alxb", "BoldCat", "Vern", "Kestrel", "nyx", "Halloway", "ruin", "Mako", "Duster", "pale", "Orbit"];
const wheres: Where[] = [
    { kind: "arena", label: "Legion Square", arenaId: "legion" },
    { kind: "lobby" },
    { kind: "ranked" },
    { kind: "arena", label: "Grove Street", arenaId: "grove" },
];

const members: Member[] = names.map((name, i): Member => ({
    dbId: 100 + i,
    id: i < 5 ? 10 + i : undefined,
    name,
    role: i === 0 ? "owner" : i < 3 ? "officer" : "member",
    isOnline: i < 5,
    where: i < 5 ? wheres[i % wheres.length] : { kind: "offline" },
    kills: 1480 - i * 97,
    deaths: 900 - i * 51,
    joinedAt: now - 86400 * (40 - i),
    lastSeen: now - 3600 * i * 7,
    banner: i === 6 ? "banner_jungle" : undefined,
}));

const base = { price: 500, maxMembers: 30, limits: { name: { min: 3, max: 20 }, tag: { min: 2, max: 5 }, chat: 120 }, colors, frames, symbols };

const clan: Clan = {
    id: 1, name: "Night Shift", tag: "NITE", color: "#42A5F5", emblem: "shield-wolf", isOpen: false, createdAt: now - 86400 * 40,
    kills: 18342, deaths: 12011, rank: 6, count: 12, online: 5, members,
    log: [
        { kind: "joined", actor: "Orbit", at: now - 600 },
        { kind: "promoted", actor: "Runt", target: "BoldCat", at: now - 7200 },
        { kind: "kicked", actor: "alxb", target: "spammer", at: now - 86400 },
        { kind: "invited", actor: "alxb", target: "Orbit", at: now - 90000 },
        { kind: "settings", actor: "Runt", at: now - 86400 * 3 },
        { kind: "created", actor: "Runt", at: now - 86400 * 40 },
    ],
    chat: [
        { name: "alxb", text: "Legion is full of randoms, come grove", at: now - 900, role: "officer", tag: "NITE", color: "#42A5F5" },
        { name: "Runt", text: "omw, party up", at: now - 840, role: "owner", tag: "NITE", color: "#42A5F5" },
        { name: "Vern", text: "n1 on that 12 streak", at: now - 300, role: "member", tag: "NITE", color: "#42A5F5" },
    ],
};

const cards = [
    { clanId: 4, name: "Paper Tigers", tag: "PPR", color: "#FFA726", emblem: "hexagon-flame", members: 18 },
    { clanId: 7, name: "Glass Jaw", tag: "GLSS", color: "#26C6DA", emblem: "diamond-eye", members: 9 },
    { clanId: 9, name: "Low Orbit", tag: "LO", color: "#AB47BC", emblem: "badge-star", members: 4 },
];

function clanPage(): ClanPage {
    if (scene === "none") return { ...base, me: { dbId: 100 }, invites: [{ ...cards[1], from: "Kestrel" }], open: cards };
    if (scene === "empty") return { ...base, me: { dbId: 100 }, invites: [], open: [] };

    return { ...base, me: { dbId: scene === "member" ? 105 : 100, role: scene === "member" ? "member" : "owner" }, clan };
}

function party(): PartyView {
    if (scene === "empty") return { party: null, invite: null, me: 10 };

    return {
        me: 10,
        invite: scene === "none" ? { name: "Kestrel", expiresIn: 40000 } : null,
        party: {
            max: 5,
            members: [
                { id: 10, dbId: 100, name: "Runt", isLeader: true, isOnline: true, tag: "NITE", color: "#42A5F5" },
                { id: 11, dbId: 101, name: "alxb", isLeader: false, isOnline: true, tag: "NITE", color: "#42A5F5" },
                { dbId: 140, name: "Mako", isLeader: false, isOnline: false, banner: "banner_jungle" },
            ],
        },
    };
}

const favorites = new Set([120]);

function friends(): FriendsView {
    if (scene === "empty") return { friends: [], incoming: [], outgoing: [], blocked: [], max: 100 };

    const list: FriendsView["friends"] = [
            { dbId: 101, id: 11, name: "alxb", isOnline: true, where: wheres[0], tag: "NITE", color: "#42A5F5", inParty: true },
            { dbId: 120, id: 20, name: "Kestrel", isOnline: true, where: wheres[3], tag: "GLSS", color: "#26C6DA", inParty: false },
            { dbId: 121, id: 21, name: "fontanelle", isOnline: true, where: wheres[1], inParty: false },
            { dbId: 122, id: 22, name: "Stun", isOnline: true, where: wheres[2], tag: "PPR", color: "#FFA726", inParty: false },
            { dbId: 123, name: "Ludde", isOnline: false, where: { kind: "offline" }, inParty: false },
            { dbId: 124, name: "Sigma", isOnline: false, where: { kind: "offline" }, tag: "LO", color: "#AB47BC", inParty: false },
    ];

    return {
        max: 100,
        friends: list.map((friend) => ({ ...friend, isFavorite: favorites.has(friend.dbId) })).sort((a, b) => Number(Boolean(b.isFavorite)) - Number(Boolean(a.isFavorite))),
        incoming: [{ dbId: 130, name: "dusk" }, { dbId: 131, name: "Porter" }],
        outgoing: [{ dbId: 132, name: "kiwi" }],
        blocked: [{ dbId: 133, name: "spammer" }],
    };
}

const found: Found[] = [
    { id: 30, dbId: 150, name: "Harbor", isFriend: false, isAsked: false, isBlocked: false, hasClan: false },
    { id: 31, dbId: 151, name: "hazel", tag: "PPR", color: "#FFA726", isFriend: false, isAsked: true, isBlocked: false, hasClan: true },
    { id: 20, dbId: 120, name: "Kestrel", tag: "GLSS", color: "#26C6DA", isFriend: true, isAsked: false, isBlocked: false, hasClan: true },
];

const board: BoardRow[] = [
    { id: 11, name: "Paper Tigers", tag: "PPR", color: "#FFA726", emblem: "hexagon-flame", members: 18, kills: 40210, deaths: 30112, isOpen: true },
    { id: 12, name: "Static", tag: "STC", color: "#EF5350", emblem: "chevron-bolt", members: 25, kills: 35987, deaths: 33001, isOpen: false },
    { id: 13, name: "Glass Jaw", tag: "GLSS", color: "#26C6DA", emblem: "diamond-eye", members: 9, kills: 22100, deaths: 15002, isOpen: true },
    { id: 14, name: "Crown Court", tag: "KING", color: "#FFCA28", emblem: "badge-crown", members: 30, kills: 21004, deaths: 24410, isOpen: false },
    { id: 15, name: "Low Orbit", tag: "LO", color: "#AB47BC", emblem: "square-star", members: 4, kills: 19870, deaths: 9050, isOpen: true },
    { id: 1, name: "Night Shift", tag: "NITE", color: "#42A5F5", emblem: "shield-wolf", members: 12, kills: 18342, deaths: 12011, isOpen: false },
    { id: 16, name: "Bone Yard", tag: "BONE", color: "#ECEFF1", emblem: "shield-skull", members: 14, kills: 12001, deaths: 13050, isOpen: false },
    { id: 17, name: "Fern", tag: "FERN", color: "#66BB6A", emblem: "chevron-wing", members: 6, kills: 8020, deaths: 7010, isOpen: true },
];

export function answer(action: string, body: unknown): unknown {
    if (scene === "error") return false;

    if (action === "friendFavorite") {
        const { dbId, isOn } = body as { dbId: number; isOn: boolean };

        if (isOn) favorites.add(dbId); else favorites.delete(dbId);

        return { ok: true };
    }

    const reads: Record<string, () => unknown> = {
        getClan: clanPage,
        getParty: party,
        getFriends: friends,
        getBoard: () => (scene === "empty" ? [] : board),
        search: () => found,
        checkClan: () => ((body as { name?: string }).name === "Night Shift" ? { name: "That name is taken." } : {}),
    };

    return reads[action]?.() ?? { ok: false, error: "That name is taken." };
}
