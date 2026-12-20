import { formatNumber } from "./format";
import type { Look, Perks, Tier } from "./types";

export interface PerkInfo {
    id: keyof Perks | "badge" | "looks" | "effect";
    label: string;
    line: (tier: Tier, looks: Look[]) => string | undefined;
    cell: (tier: Tier | undefined, perDay: number, looks: Look[]) => string | boolean;
}

const own = (tier: Tier, looks: Look[]) => looks.filter((look) => look.rank === tier.id);
const lookOf = (tier: Tier, looks: Look[], kind: Look["kind"]) => own(tier, looks).find((look) => look.kind === kind)?.label;

export const perks: PerkInfo[] = [
    { id: "credits", label: "Monthly credits", line: () => undefined, cell: (tier) => (tier?.perks.credits ? formatNumber(tier.perks.credits) : false) },
    { id: "priority", label: "Join queue", line: () => "Ahead in the queue when the server is full", cell: (tier) => (tier ? "Ahead" : "In order") },
    { id: "badge", label: "Rank tag by your name", line: (tier) => (tier.level === 1 ? "A rank tag by your name in the scoreboard, kill feed and chat" : undefined), cell: (tier) => tier !== undefined },
    { id: "looks", label: "Rank title and colour", line: (tier, looks) => lookOf(tier, looks, "title") && `The title ${lookOf(tier, looks, "title")}, the name colour ${lookOf(tier, looks, "color")}${lookOf(tier, looks, "banner") ? ` and the banner ${lookOf(tier, looks, "banner")}` : ""}`, cell: (tier, _, looks) => (tier ? lookOf(tier, looks, "title") ?? true : false) },
    { id: "nameColors", label: "Every shop name colour", line: () => "Every name colour of the shop", cell: (tier) => tier?.perks.nameColors === true },
    { id: "lobbies", label: "Lobbies you make", line: () => "Make as many lobbies as you like", cell: (tier, perDay) => (tier?.perks.lobbies ? "No limit" : `${perDay} a day`) },
    { id: "earlyAccess", label: "Early access", line: () => "Early access to new playlists", cell: (tier) => tier?.perks.earlyAccess === true },
    { id: "arenaRoom", label: "Full FFA and gun game", line: (tier) => `Into a full free for all or gun game, ${tier.own.arenaRoom} over the limit`, cell: (tier) => (tier?.perks.arenaRoom ? `+${tier.perks.arenaRoom}` : false) },
    { id: "passRerolls", label: "Pass mission rerolls", line: () => "A second mission reroll a day in the pass", cell: (tier) => (tier?.perks.passRerolls ? `+${tier.perks.passRerolls} a day` : false) },
    { id: "passXp", label: "Pass XP", line: (tier) => `${tier.own.passXp}% more pass XP`, cell: (tier) => (tier?.perks.passXp ? `+${tier.perks.passXp}%` : false) },
    { id: "effect", label: "Rank kill effect", line: () => undefined, cell: (tier, _, looks) => (tier ? lookOf(tier, looks, "effect") ?? false : false) },
    { id: "featuredLobby", label: "Lobby on the Play page", line: () => "Your open lobbies on the Play page and first in the list", cell: (tier) => tier?.perks.featuredLobby === true },
];

export const effectOf = (tier: Tier, looks: Look[]) => lookOf(tier, looks, "effect");

export function linesOf(tier: Tier, looks: Look[]): string[] {
    const lines = perks.filter((perk) => perk.id === "badge" || perk.id === "looks" || tier.own[perk.id as keyof Perks] !== undefined).map((perk) => perk.line(tier, looks));
    const effect = effectOf(tier, looks);

    return [...lines, effect && `The kill effect ${effect}`].filter((line): line is string => Boolean(line));
}
