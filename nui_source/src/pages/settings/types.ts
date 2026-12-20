import type { CrosshairStyle } from "@valex/ui";

export interface CrosshairSettings {
    isOn: boolean;
    onlyAiming: boolean;
    style: CrosshairStyle;
}

export interface HitOptions {
    isOn: boolean;

    isStacking: boolean;

    isSplit: boolean;

    volume: number;

    size: number;
    position: "head" | "body";

    opacity: number;
}

export type HudPart = "vitals" | "ammo" | "hotbar" | "feed" | "minimap";

export interface HudPlace {
    isOn: boolean;
    x?: number;
    y?: number;

    size?: number;
}

export interface HudOptions {

    scale: number;

    opacity: number;
    parts: Record<HudPart, HudPlace>;
}

export interface Options {
    streamer: boolean;
    language: string;

    uiVolume: number;
    crewTag: boolean;
    hit: HitOptions;
    hud: HudOptions;
}

export interface Rename {
    name: string;

    wait: number;
    days: number;
    min: number;
    max: number;
}

export interface SettingsData {
    crosshair: CrosshairSettings;
    options: Options;
}

export const defaultOptions: Options = {
    streamer: false,
    language: "en",
    uiVolume: 0.5,
    crewTag: true,
    hit: { isOn: true, isStacking: true, isSplit: false, volume: 0.5, size: 1, position: "head", opacity: 1 },
    hud: {
        scale: 1,
        opacity: 1,
        parts: { vitals: { isOn: true }, ammo: { isOn: true }, hotbar: { isOn: true }, feed: { isOn: true }, minimap: { isOn: true } },
    },
};
