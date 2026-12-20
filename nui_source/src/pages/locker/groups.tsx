import type { ReactNode } from "react";
import { GiBackpack, GiBalaclava, GiBilledCap, GiRunningShoe, GiSunglasses, GiTShirt, GiTripleNeedle, GiTrousers } from "react-icons/gi";
import type { Section } from "../shop/lib/tabs";

export interface Group {
    id: Section;

    example?: string;

    icon?: ReactNode;
}

export const clothingGroups: Group[] = [
    { id: "mask", icon: <GiBalaclava /> },
    { id: "pants", icon: <GiTrousers /> },
    { id: "shoes", icon: <GiRunningShoe /> },
    { id: "top", icon: <GiTShirt /> },
    { id: "hat", icon: <GiBilledCap /> },
    { id: "glasses", icon: <GiSunglasses /> },
    { id: "bags", icon: <GiBackpack /> },
    { id: "tattoo", icon: <GiTripleNeedle /> },
];

export const emoteGroups: Group[] = [{ id: "emote", example: "emote_karate" }];

export const miscGroups: Group[] = [
    { id: "banner", example: "banner_dusk" },
    { id: "title", example: "title_wall" },
    { id: "color", example: "color_mint" },
    { id: "effect", example: "effect_confetti" },
    { id: "sound", example: "sound_medal" },
    { id: "tint", example: "tint_pink" },
];
