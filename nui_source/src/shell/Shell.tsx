import { useCallback, useEffect, useState } from "react";
import { Logo } from "@valex/ui";
import { EloNotice } from "../notices/EloNotice";
import { FriendsDrawer } from "./FriendsDrawer";
import { PageTabs } from "./PageTabs";
import { pages } from "./pages";
import { PopupContext } from "./popup";
import { StatusLine } from "./StatusLine";
import { Snow } from "./themes/Snow";
import { useShell } from "./context";

interface ShellProps {
    current: string;
    onPage: (id: string) => void;
}

const tabs = pages.filter((page) => !page.isTool && !page.tabOf);
const tools = pages.filter((page) => page.isTool);
const half = Math.ceil(tabs.length / 2);

export function Shell({ current, onPage }: ShellProps) {
    const { scene } = useShell();
    const [isFriendsOpen, setFriendsOpen] = useState(false);
    const asked = pages.find((entry) => entry.id === current) ?? pages[0];

    const page = asked.isPopup ? tabs[0] : asked;
    const [popupId, setPopupId] = useState(asked.isPopup ? asked.id : undefined);
    const popup = pages.find((entry) => entry.id === popupId);
    const closeFriends = useCallback(() => setFriendsOpen(false), []);
    const closePopup = useCallback(() => setPopupId(undefined), []);

    useEffect(() => {
        if (asked.isPopup) setPopupId(asked.id);
    }, [asked]);

    useEffect(() => {
        if (!popup) return;

        const onKey = (event: KeyboardEvent) => {
            if (event.key !== "Escape") return;

            event.preventDefault();
            event.stopPropagation();
            closePopup();
        };

        window.addEventListener("keydown", onKey, true);

        return () => window.removeEventListener("keydown", onKey, true);
    }, [popup, closePopup]);

    const pick = (id: string) => {
        const next = pages.find((entry) => entry.id === id);

        if (next?.isPopup) return setPopupId(popupId === id ? undefined : id);

        setPopupId(undefined);
        onPage(id);
    };

    return (
        <div className={`shell ${page.isScene && scene ? "is-scene" : ""}`}>
            <Snow />
            <header className="topbar">
                <PageTabs pages={tabs.slice(0, half)} current={page.tabOf ?? page.id} onPage={pick} />
                <b className="wordmark"><Logo /></b>
                <PageTabs pages={tabs.slice(half)} current={page.tabOf ?? page.id} onPage={pick} />
                <StatusLine tools={tools} current={popup?.id ?? page.id} onPage={pick} isFriendsOpen={isFriendsOpen} onFriends={() => setFriendsOpen(!isFriendsOpen)} />
            </header>
            <main className={`page page-${page.id}`} key={page.id}><page.Page /></main>
            {isFriendsOpen && <FriendsDrawer onClose={closeFriends} />}
            {popup && <PopupContext.Provider value={closePopup}><popup.Page /></PopupContext.Provider>}
            <EloNotice />
        </div>
    );
}
