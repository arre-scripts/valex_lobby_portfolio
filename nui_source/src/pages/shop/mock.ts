import catalogue from "./mock-catalogue.json";
import type { Answer, Bundle, Item, ShopState } from "./lib/types";

export const resource = "valex_shop";

const items = catalogue.items as Item[];
const bundles = catalogue.bundles as Bundle[];
const view = new URLSearchParams(location.search).get("state");
const ownedIds = view === "empty" ? [] : ["mask_skull", "mask_gaiter", "mask_oni", "hat_top", "shoes_gold", "top_motocross", "finish_carbine", "finish_pistol", "tint_gold", "effect_confetti", "effect_splash", "emote_karate", "emote_clap", "title_deadeye", "color_gold", "sound_medal", "banner_dragon", "banner_flag_se", "banner_neon"];

const state: ShopState = {
    credits: view === "rich" ? 164200 : view === "poor" ? 14350 : 48250,
    multiplier: 2,
    owned: Object.fromEntries(ownedIds.map((id) => [id, { paid: 6000, refundTime: id === "mask_gaiter" ? 151200 : 0, isUsed: id !== "mask_gaiter" }])),
    equipped: view === "empty" ? {} : { mask: "mask_skull", tint: "tint_gold", emote: "emote_karate", color: "color_gold", title: "title_deadeye", banner: "banner_dragon", "finish:WEAPON_CARBINERIFLE": "finish_carbine", top: "top_motocross" },
    daily: { items: ["finish_heavypistol", "effect_banknotes", "shoes_lights", "color_sky", "title_menace", "sound_register"], prices: {}, endsIn: 25036 },
    featured: { item: "mask_luminous", bundle: "bundle_oni", endsIn: 543436 },
    bundlePrices: {},
};

const priceOf = (id: string) => items.find((item) => item.id === id)?.price ?? 0;

for (const id of state.daily.items) state.daily.prices[id] = priceOf(id) * 0.8;

function answer_(ok: boolean, error?: string): Answer {
    for (const bundle of bundles) state.bundlePrices[bundle.id] = bundle.items.reduce((sum, id) => sum + (state.owned[id] ? 0 : priceOf(id) * 0.75), 0);

    return { ok, error, state: structuredClone(state) };
}

interface Body { id: string; price: number; isOn: boolean }

export function answer(action: string, data: unknown): unknown {
    const { id, price, isOn } = data as Body;
    const item = items.find((entry) => entry.id === id);

    if (action === "state") return view === "failed" ? undefined : { ...answer_(true), catalogue: { items, bundles }, name: "Marlow" };
    if (action === "startPreview") return view !== "nopreview";
    if (action === "banners") return { me: state.equipped.banner, byId: { 10: "banner_flag_se", 11: "banner_neon", 13: "banner_skulls" } };

    if (action === "buy") {
        state.credits -= price;
        for (const part of bundles.find((bundle) => bundle.id === id)?.items ?? [id]) state.owned[part] ??= { paid: price, refundTime: 172800, isUsed: false };

        return answer_(true);
    }

    if (action === "refund") {
        state.credits += state.owned[id].paid;
        delete state.owned[id];

        return answer_(true);
    }

    if (action === "equip" && item) {
        if (isOn) state.equipped[item.slot] = id;
        else delete state.equipped[item.slot];

        return answer_(true);
    }

    return true;
}
