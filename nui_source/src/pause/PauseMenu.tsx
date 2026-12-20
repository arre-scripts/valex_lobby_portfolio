import { useEffect, useState } from "react";
import { MdExitToApp, MdMap, MdPlayArrow, MdPowerSettingsNew, MdSettings, MdTune } from "react-icons/md";
import { Logo, post } from "@valex/ui";
import { pages } from "../shell/pages";
import { PopupContext } from "../shell/popup";
import { strings } from "./strings";
import "./pause.css";

type Action = "resume" | "settings" | "gtaSettings" | "map" | "leave" | "quit";

const resume = () => void post("valex_lobby", "pauseClose");
const settingsPage = pages.find((page) => page.id === "settings");

interface PauseMenuProps {
    inMatch: boolean;
    name: string;
}

export function PauseMenu({ inMatch, name }: PauseMenuProps) {
    const [isSettingsOpen, setSettingsOpen] = useState(false);
    const [isQuitting, setQuitting] = useState(false);

    useEffect(() => {
        const onKey = (event: KeyboardEvent) => {
            if (event.key !== "Escape" || event.defaultPrevented) return;

            event.preventDefault();
            if (isSettingsOpen) return setSettingsOpen(false);
            if (isQuitting) return setQuitting(false);

            resume();
        };

        window.addEventListener("keydown", onKey);

        return () => window.removeEventListener("keydown", onKey);
    }, [isSettingsOpen, isQuitting]);

    const pick = (action: Action) => {
        if (action === "resume") return resume();
        if (action === "settings") return setSettingsOpen(true);
        if (action === "quit" && !isQuitting) return setQuitting(true);

        void post("valex_lobby", "pauseAction", { action });
    };

    const items: { id: Action; label: string; icon: JSX.Element; hidden?: boolean }[] = [
        { id: "resume", label: strings.resume, icon: <MdPlayArrow /> },
        { id: "settings", label: strings.settings, icon: <MdSettings /> },
        { id: "gtaSettings", label: strings.gtaSettings, icon: <MdTune /> },
        { id: "map", label: strings.map, icon: <MdMap /> },
        { id: "leave", label: strings.leave, icon: <MdExitToApp />, hidden: !inMatch },
    ];

    return (
        <div className="pause">
            <aside className="pause-side">
                <b className="pause-logo"><Logo /></b>
                <span className="pause-kicker v-caps">{strings.paused}</span>
                <nav className="pause-list">
                    {items.filter((item) => !item.hidden).map((item, index) => (
                        <button key={item.id} className="pause-item" style={{ animationDelay: `${index * 40}ms` }} onClick={() => pick(item.id)}>
                            {item.icon}
                            <span>{item.label}</span>
                        </button>
                    ))}
                </nav>
                <div className="pause-foot">
                    {isQuitting ? (
                        <div className="pause-quit">
                            <span>{strings.quitAsk}</span>
                            <button className="pause-item is-danger" onClick={() => pick("quit")}>
                                <MdPowerSettingsNew />
                                <span>{strings.quitYes}</span>
                            </button>
                            <button className="pause-item" onClick={() => setQuitting(false)}>
                                <span>{strings.quitNo}</span>
                            </button>
                        </div>
                    ) : (
                        <button className="pause-item is-danger" onClick={() => pick("quit")}>
                            <MdPowerSettingsNew />
                            <span>{strings.quit}</span>
                        </button>
                    )}
                    {name && <span className="pause-name">{strings.signedIn} <b>{name}</b></span>}
                </div>
            </aside>
            <span className="pause-hint v-caps"><kbd>Esc</kbd> {strings.resume}</span>
            {isSettingsOpen && settingsPage && (
                <PopupContext.Provider value={() => setSettingsOpen(false)}>
                    <settingsPage.Page />
                </PopupContext.Provider>
            )}
        </div>
    );
}
