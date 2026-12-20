import { Tabs } from "@valex/ui";
import { useShell } from "../../shell/context";
import { strings } from "./strings";

export type ProfileTab = keyof typeof strings.tabs;

const lockerTabs = ["weapons", "clothing", "emotes", "outfits", "misc"] as const;

export type LockerTab = (typeof lockerTabs)[number];

const isLockerTab = (tab?: ProfileTab): tab is LockerTab => (lockerTabs as readonly string[]).includes(tab ?? "");

let nextTab: ProfileTab | undefined;

export function takeProfileTab(): ProfileTab {
    const tab = isLockerTab(nextTab) ? undefined : nextTab;

    nextTab = undefined;
    return tab ?? "overview";
}

export function takeLockerTab(): LockerTab {
    const tab = isLockerTab(nextTab) ? nextTab : undefined;

    nextTab = undefined;
    return tab ?? "weapons";
}

export function ProfileTabs<T extends ProfileTab>({ value, isMe, onChange }: { value: T; isMe: boolean; onChange?: (tab: T) => void }) {
    const { goTo } = useShell();
    const items = (Object.keys(strings.tabs) as ProfileTab[]).filter((id) => isMe || !isLockerTab(id)).map((id) => ({ id, label: strings.tabs[id] }));

    const pick = (tab: ProfileTab) => {
        if (tab === value) return;
        if (onChange && isLockerTab(tab) === isLockerTab(value)) return onChange(tab as T);

        nextTab = tab;
        goTo(isLockerTab(tab) ? "locker" : "profile");
    };

    return <Tabs isHanging items={items} value={value as ProfileTab} onChange={pick} />;
}
