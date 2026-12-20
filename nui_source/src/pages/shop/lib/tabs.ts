import type { Choice } from "@valex/ui";
import { strings } from "../strings";
import type { Item } from "./types";

export type Tab = keyof typeof strings.tabs;
export type Section = keyof typeof strings.sections;

const shownTabs: Tab[] = ["featured", "bundles"];

export const tabs: Choice<Tab>[] = shownTabs.map((id) => ({ id, label: strings.tabs[id] }));

export const tabSections: Partial<Record<Tab, Section[]>> = {
    weapons: ["finish", "tint"],
    effects: ["effect", "sound"],
    clothing: ["mask", "pants", "shoes", "top", "hat", "glasses", "bags"],
    emotes: ["emote"],
    names: ["title", "color"],
    banners: ["banner"],
};

export const sectionOf = (item: Item): Section => (item.part ?? item.kind) as Section;
