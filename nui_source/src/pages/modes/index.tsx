import { useEffect, useRef, useState } from "react";
import { MdSportsEsports } from "react-icons/md";
import { Keys, Tabs, type Choice } from "@valex/ui";
import type { LobbyPage } from "../../shell/pages";
import { CreateTab } from "./create/CreateTab";
import { Featured } from "./featured/Featured";
import { Lobbies } from "./lobbies/Lobbies";
import { useArrowNav } from "./parts/useArrowNav";
import { Practice } from "./practice/Practice";
import { takeLobbyTab } from "../ranks/openRanks";
import { strings } from "./strings";
import "./modes.css";

type Tab = "featured" | "lobbies" | "create";

const tabs: Choice<Tab>[] = (["featured", "lobbies", "create"] as const).map((id) => ({ id, label: strings.tabs[id] }));

const tabKeys = [
    { key: "Esc", label: strings.keys.close },
    { key: "Q", label: strings.keys.previous },
    { key: "E", label: strings.keys.next },
];

const pickKeys = [...tabKeys, { key: "Arrows", label: strings.keys.move }, { key: "Enter", label: strings.keys.pick }];
const drillKeys = [...tabKeys, { key: "Up Down", label: strings.keys.drill }, { key: "Enter", label: strings.keys.start }];

function useTabKeys(tab: Tab, setTab: (tab: Tab) => void) {
    useEffect(() => {
        const onKey = (event: KeyboardEvent) => {
            const step = { q: -1, e: 1 }[event.key.toLowerCase()];

            if (!step || event.defaultPrevented || document.activeElement instanceof HTMLInputElement) return;

            const index = tabs.findIndex((item) => item.id === tab);

            setTab(tabs[(index + step + tabs.length) % tabs.length].id);
        };

        window.addEventListener("keydown", onKey);

        return () => window.removeEventListener("keydown", onKey);
    }, [tab, setTab]);
}

function ModesPage() {
    const [tab, setTabNow] = useState<Tab>(() => (takeLobbyTab() ? "create" : "featured"));
    const [isPractice, setPractice] = useState(false);
    const root = useRef<HTMLDivElement>(null);
    const setTab = (next: Tab) => {
        setPractice(false);
        setTabNow(next);
    };

    useArrowNav(root);
    useTabKeys(tab, setTab);

    return (
        <div className="modes">
            <Tabs isHanging items={tabs} value={tab} onChange={setTab} />
            <div className="modes-body" ref={root} key={isPractice ? "practice" : tab}>
                {tab === "featured" && (isPractice ? <Practice onBack={() => setPractice(false)} /> : <Featured onPractice={() => setPractice(true)} />)}
                {tab === "lobbies" && <Lobbies onLobby={() => setTab("create")} />}
                {tab === "create" && <CreateTab />}
            </div>
            <Keys items={isPractice ? drillKeys : pickKeys} />
        </div>
    );
}

const modes: LobbyPage = { id: "modes", label: strings.page, icon: <MdSportsEsports />, order: 10, Page: ModesPage };

export default modes;
