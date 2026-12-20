import type { Answer, Mission, PassState, Reward, Summary, TrackLevel } from "./lib/types";

export const resource = "valex_pass";

const view = new URLSearchParams(location.search).get("pass");
const reward = (value: string | number): Reward => (typeof value === "number" ? { credits: value } : { item: value });

const raw: [string | number, string | number][] = [
    ["title_recruit", "emote_synth"],
    [300, 400],
    [300, 400],
    [300, "title_headhunter"],
    ["emote_roof", 400],
    [300, 400],
    [300, "effect_starburst"],
    [300, 400],
    ["color_ice", 400],
    [1000, 1000],
    [400, "sound_hack"],
    [400, 500],
    [400, 500],
    ["effect_bigtop", 500],
    [400, "finish_bodyguard"],
    ["banner_aurora", 500],
    [400, 500],
    [400, "color_toxic"],
    ["sound_unlock", 500],
    [1000, 1500],
    [500, 600],
    [500, "emote_disco"],
    [500, "banner_riptide"],
    [500, 600],
    ["title_grinder", 600],
    [500, "title_relentless"],
    [500, 600],
    [500, 600],
    [500, 600],
    [1500, "effect_halo"],
    [600, 700],
    ["emote_heartbeat", 700],
    [600, 700],
    [600, "sound_pass"],
    [600, 700],
    [600, "banner_venom"],
    [600, 700],
    [600, "color_crimson"],
    [600, 700],
    ["color_ember", 2000],
    [700, 800],
    [700, "emote_dj"],
    [700, 800],
    [700, "banner_magma"],
    [2000, 800],
    [700, "effect_disintegrate"],
    [700, 800],
    [700, "title_apex"],
    [700, 800],
    ["title_seasoned", "banner_phoenix"],
];

const track: TrackLevel[] = raw.map(([free, premium]) => ({ free: reward(free), premium: reward(premium) }));
const totals = [0];

for (let level = 1; level <= track.length; level++) totals.push(totals[level - 1] + Math.min(2800, 350 + 150 * level));

const mission = (id: string, text: string, goal: number, progress: number, xp: number): Mission => ({ id, text, goal, progress, xp, isDone: progress >= goal });

const level = { fresh: 2, premium: 23, max: 50 }[view ?? ""] ?? 14;
const state: PassState = {
    season: view === "none" ? undefined : { id: 1, name: "Season 1", state: view === "preview" ? "preview" : "live", endsIn: 3628800 + 22000, picture: "season_1", price: 45000 },
    xp: totals[level] + (level < 50 ? 420 : 0),
    level,
    done: level < 50 ? 420 : 2800,
    size: Math.min(2800, 350 + 150 * (level + 1)),
    extraCredits: 250,
    premium: view === "premium" || view === "max",
    credits: view === "fresh" ? 6200 : 48250,
    free: "1".repeat(Math.max(0, level - 4)).padEnd(50, "0"),
    prem: (view === "premium" ? "1".repeat(level - 3) : "").padEnd(50, "0"),
    missions: {
        daily: [mission("d_win2", "Win 2 matches", 2, 1, 300), mission("d_heads10", "Get 10 headshot kills", 10, 10, 300), mission("d_pistol15", "Get 15 pistol kills", 15, 6, 300)],
        weekly: [mission("w_kills150", "Get 150 kills", 150, 87, 1500), mission("w_ranked5", "Play 5 ranked matches", 5, 2, 1500), mission("w_streak10", "Reach a streak of 10", 1, 0, 1500)],
        dailyEndsIn: 31000,
        weeklyEndsIn: 290000,
        rerolls: 1,
    },
    multiplier: view === "fresh" ? 1 : 2,
    isStale: view === "stale",
    track,
};

const setAt = (line: "free" | "prem", level: number) => {
    state[line] = state[line].slice(0, level - 1) + "1" + state[line].slice(level);
};

const done = (ok: boolean, error?: string, extra?: Partial<Answer>): Answer => ({ ok, error, state: structuredClone(state), ...extra });

export function answer(action: string, data: unknown): unknown {
    const body = data as { level: number; line: "free" | "premium"; slot: number };

    if (action === "state") return view === "failed" ? undefined : done(true);
    if (action === "summary") return { isRunning: view !== "none", level: state.level, done: state.done, size: state.size, ready: 3, premium: state.premium } satisfies Summary;

    if (action === "claim") {
        setAt(body.line === "free" ? "free" : "prem", body.level);

        return done(true);
    }

    if (action === "claimAll") {
        let count = 0;

        for (let level = 1; level <= state.level; level++) {
            for (const line of ["free", "prem"] as const) {
                if (state[line][level - 1] === "1" || (line === "prem" && !state.premium)) continue;

                setAt(line, level);
                count++;
            }
        }

        return done(true, undefined, { count, credits: 6400 });
    }

    if (action === "buyPremium") {
        state.premium = true;
        state.credits -= 45000;

        return done(true);
    }

    if (action === "reroll") {
        state.missions!.rerolls = 0;
        state.missions!.daily[body.slot - 1] = mission("d_smg15", "Get 15 SMG kills", 15, 0, 300);

        return done(true);
    }

    return undefined;
}
