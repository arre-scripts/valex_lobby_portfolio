import { later, ok, profile, ranked, state } from "../../lobby/mockData";
import type { Category, Family, Progress } from "./types";

const params = new URLSearchParams(location.search);
const now = Math.floor(Date.now() / 1000);
const day = 86400;
const points = [5, 10, 25, 50, 100];

function family(id: string, category: Category, label: string, icon: string, goal: string, steps: number[], extra: Partial<Family> = {}): Family {
    return {
        id, category, label, icon, steps, hidden: false,
        goals: steps.map((step) => goal.replace("%s", step.toLocaleString("en-US"))),
        tiers: steps.map((_, index) => 5 - steps.length + index + 1),
        points: steps.map((_, index) => points[5 - steps.length + index]),
        ...extra,
    };
}

const families: Family[] = [
    family("first_blood", "combat", "First blood", "skull", "Get your first kill", [1], { tiers: [1], points: [5] }),
    family("kills", "combat", "Killer", "skull", "Get %s kills", [10, 100, 1000, 5000, 10000], { title: "Reaper" }),
    family("headshots", "combat", "Headshots", "headshot", "Get %s headshot kills", [10, 100, 500, 2500, 5000], { title: "Sharpshooter" }),
    family("streak", "combat", "Streak", "flame", "Reach a kill streak of %s", [5, 10, 15, 25]),
    family("longshots", "combat", "Long shot", "scope", "Get %s kills from 60 m or more", [10, 100, 500, 2500]),
    family("doubles", "combat", "Double kill", "double", "Get %s double kills", [10, 50, 250, 1000]),
    family("revenge", "combat", "Revenge", "revenge", "Kill %s players who just killed you", [10, 100, 500]),
    family("cat_pistol", "weapons", "Gunslinger", "pistol", "Get %s pistol kills", [50, 500, 2500, 10000], { group: "Categories", title: "Gunslinger" }),
    family("cat_rifle", "weapons", "Rifleman", "rifle", "Get %s rifle kills", [50, 500, 2500, 10000], { group: "Categories" }),
    family("cat_sniper", "weapons", "Long sight", "sniper", "Get %s sniper kills", [50, 500, 2500, 10000], { group: "Categories" }),
    family("cat_melee", "weapons", "Close quarters", "knife", "Get %s melee kills", [10, 100, 500, 2500], { group: "Categories" }),
    family("w_pistol", "weapons", "Pistol", "pistol", "Get %s kills with the Pistol", [10, 100, 1000, 5000, 10000], { group: "Pistols" }),
    family("w_combatpistol", "weapons", "Combat Pistol", "pistol", "Get %s kills with the Combat Pistol", [10, 100, 1000, 5000, 10000], { group: "Pistols" }),
    family("w_heavypistol", "weapons", "Heavy Pistol", "pistol", "Get %s kills with the Heavy Pistol", [10, 100, 1000, 5000, 10000], { group: "Pistols" }),
    family("w_carbinerifle", "weapons", "Carbine Rifle", "rifle", "Get %s kills with the Carbine Rifle", [10, 100, 1000, 5000, 10000], { group: "Rifles" }),
    family("w_specialcarbine", "weapons", "Special Carbine", "rifle", "Get %s kills with the Special Carbine", [10, 100, 1000, 5000, 10000], { group: "Rifles" }),
    family("w_smg", "weapons", "SMG", "smg", "Get %s kills with the SMG", [10, 100, 1000, 5000, 10000], { group: "SMGs" }),
    family("w_knife", "weapons", "Knife", "knife", "Get %s kills with the Knife", [10, 100, 1000, 5000, 10000], { group: "Melee" }),
    family("matches", "modes", "Regular", "flag", "Play %s matches to the end", [10, 100, 500, 2500, 5000], { group: "All modes", title: "Ironman" }),
    family("wins", "modes", "Winner", "trophy", "Win %s matches", [10, 100, 500, 1000, 2500], { group: "All modes" }),
    family("ffa_wins", "modes", "Free agent", "ffa", "Win %s free-for-all matches", [10, 50, 250, 1000], { group: "Free for all" }),
    family("tdm_wins", "modes", "Team captain", "tdm", "Win %s team deathmatches", [10, 50, 250, 1000], { group: "Team deathmatch" }),
    family("gungame_wins", "modes", "Arms dealer", "gungame", "Win %s gun game matches", [10, 50, 250, 1000], { group: "Gun game" }),
    family("elo", "ranked", "Climber", "elo", "Reach %s", [1100, 1500, 1900, 2100, 2300], { stepLabels: ["Gold 1", "Diamond 1", "Elite 1", "Elite 3", "Global Elite"], title: "Ranked master" }),
    family("duel_wins", "ranked", "Duelist", "duel", "Win %s ranked 1v1 matches", [10, 50, 250, 1000]),
    family("duo_wins", "ranked", "Dynamic duo", "duo", "Win %s ranked 2v2 matches", [10, 50, 250, 1000]),
    family("playtime", "career", "Time served", "clock", "Play for %s hours", [10, 50, 100, 500, 1000]),
    family("level", "career", "Level", "level", "Reach level %s", [10, 25, 50, 100, 200]),
    family("pass", "career", "Season pass", "pass", "Reach pass level %s", [10, 25, 50]),
    family("collector", "career", "Collector", "collector", "Earn %s badges", [10, 50, 100, 250]),
    family("party", "social", "Squad", "party", "Play %s matches in a party", [10, 100, 500, 2500]),
    family("clan", "social", "Clan duty", "clan", "Play %s matches beside clan mates", [10, 100, 500, 2500]),
    family("events", "social", "Event goer", "event", "Play %s matches during events", [10, 50, 250, 1000]),
    family("allrounder", "feats", "All-rounder", "allrounder", "Win a match in every mode", [8], { tiers: [4], points: [50] }),
    family("rampage", "feats", "Rampage", "rampage", "Get five kills within four seconds of each other", [1], { tiers: [5], points: [100], hidden: true }),
    family("surgeon", "feats", "Surgeon", "surgeon", "Get five headshot kills in a row", [1], { tiers: [4], points: [50], hidden: true }),
    family("postcode", "feats", "Different postcode", "postcode", "Get a kill from 150 m or more", [1], { tiers: [3], points: [25], hidden: true }),
    family("insomniac", "feats", "Insomniac", "insomniac", "Finish a match between 3 and 5 at night", [1], { tiers: [3], points: [25], hidden: true }),
];

const values: Record<string, number> = {
    first_blood: 1, kills: 1842, headshots: 612, streak: 23, longshots: 141, doubles: 46, revenge: 88,
    cat_pistol: 702, cat_rifle: 611, cat_sniper: 160, cat_melee: 77, w_pistol: 391, w_combatpistol: 211, w_heavypistol: 100,
    w_carbinerifle: 455, w_specialcarbine: 92, w_smg: 33, w_knife: 61,
    matches: 412, wins: 131, ffa_wins: 44, tdm_wins: 61, gungame_wins: 8, elo: 1530, duel_wins: 19, duo_wins: 5,
    playtime: 55, level: 88, pass: 31, collector: 46, party: 97, clan: 160, events: 22, allrounder: 6, rampage: 0, surgeon: 1, postcode: 0, insomniac: 1,
};

function datesOf(scale: number): Record<string, number[]> {
    const dates: Record<string, number[]> = {};
    let seed = 1;

    for (const each of families) {
        const reached = each.steps.filter((step) => (values[each.id] ?? 0) * scale >= step).length;

        if (reached > 0) dates[each.id] = Array.from({ length: reached }, (_, index) => now - day * ((seed++ * 7) % 90) - index * 3600 - 600);
    }

    return dates;
}

function shareOf(): Record<string, number[]> {
    return Object.fromEntries(families.map((each) => [each.id, each.steps.map((_, index) => Math.max(0.1, Math.round(60 / (index * 3 + 1)) / (each.hidden ? 8 : 1)))]));
}

function progressOf(dbId: number, isOther: boolean): Progress {
    const isEmpty = !isOther && params.get("badges") === "none";
    const dates = isEmpty ? {} : datesOf(isOther ? 1.6 : 1);
    const showcase = isOther ? ["kills", "elo", "cat_pistol", "headshots", "surgeon"] : ["kills", "elo", "matches", "headshots", "wins"];

    return {
        dbId, points: isEmpty ? 0 : isOther ? 2840 : 1615, showcase: isEmpty ? [] : showcase, isPicked: isOther, size: 5,
        values: isEmpty ? {} : values, dates, share: shareOf(), families,
    };
}

const other = {
    ...profile, dbId: 42, isMe: false, name: "Viper", money: undefined, banner: "chrome", createdAt: now - day * 211,
    clan: { name: "Red Dawn", tag: "RDWN", color: "#EF5350" }, rank: { id: "pro", name: "Pro", color: "#AB47BC", level: 2 },
    ranked: { rating: 1688, peak: 1745, wins: 88, losses: 51, matches: 139, tier: "Diamond", tierColor: "#4FC3F7" },
};

export const answers = {
    valex_lobby: (action: string, body: unknown) => {
        if (action !== "getProfile") return undefined;
        if (state === "error") return later(undefined);

        const dbId = (body as { dbId?: number } | undefined)?.dbId;

        return later(ok(dbId ? other : { ...profile, dbId: 7, isMe: true, rank: { id: "plus", name: "Plus", color: "#42A5F5", level: 1 }, ranked }));
    },
    valex_achievements: (action: string, body: unknown) => {
        const dbId = (body as { dbId?: number } | undefined)?.dbId;

        if (action === "progress") return later(ok(progressOf(dbId ?? 7, dbId !== undefined)));
        if (action !== "setShowcase") return undefined;

        const ids = (body as { ids: string[] }).ids;

        return later(ok({ showcase: ids.length > 0 ? ids : progressOf(7, false).showcase, isPicked: ids.length > 0 }));
    },
};
