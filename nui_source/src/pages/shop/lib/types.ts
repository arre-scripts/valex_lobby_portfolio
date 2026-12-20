import type { Rarity } from "@valex/ui";

export type Kind = "tint" | "finish" | "effect" | "sound" | "emote" | "clothing" | "title" | "color" | "banner";
export type Part = "mask" | "hat" | "glasses" | "top" | "shoes" | "pants" | "bags";

export interface Item {
    id: string;
    kind: Kind;

    slot: string;
    part?: Part;
    label: string;
    rarity: Rarity;
    price: number;
    color?: string;

    pass?: number;

    award?: string;
}

export interface Bundle {
    id: string;
    label: string;
    text: string;
    items: string[];
}

export interface Owned {
    paid: number;

    refundTime: number;
    isUsed: boolean;
}

export interface ShopState {
    credits: number;
    multiplier: number;
    owned: Record<string, Owned>;

    equipped: Record<string, string>;
    daily: { items: string[]; prices: Record<string, number>; endsIn: number };
    featured: { item?: string; bundle?: string; endsIn: number };

    bundlePrices: Record<string, number>;
}

export interface Answer {
    ok: boolean;
    error?: string;
    state?: ShopState;
    catalogue?: { items: Item[]; bundles: Bundle[] };
    name?: string;
}
