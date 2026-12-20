import "./lobby/sounds";
import { useEffect, useMemo, useState } from "react";
import { post } from "@valex/ui";
import { ShellContext } from "./shell/context";
import { onMessage, type Me } from "./shell/messages";
import { pages } from "./shell/pages";
import { Shell } from "./shell/Shell";
import { PauseMenu } from "./pause/PauseMenu";

const close = () => void post("valex_lobby", "close");

export function App() {
    const [isOpen, setOpen] = useState(false);
    const [current, setCurrent] = useState(pages[0].id);
    const [scene, setScene] = useState(false);
    const [me, setMe] = useState<Me>();
    const [pause, setPause] = useState<{ inMatch: boolean; name: string } | null>(null);

    useEffect(() => onMessage((message) => {
        if (message.action === "close") {
            setPause(null);

            return setOpen(false);
        }

        if (message.action === "pause") {
            document.documentElement.dataset.theme = message.theme ?? "default";
            setPause({ inMatch: Boolean(message.inMatch), name: message.me?.name ?? "" });

            return setOpen(false);
        }

        if (message.action === "scene") return setScene(Boolean(message.scene));
        if (message.action === "me") return setMe(message.me);
        if (message.action !== "open") return;

        document.documentElement.dataset.theme = message.theme ?? "default";
        if (message.page && pages.some((page) => page.id === message.page)) setCurrent(message.page);
        setScene(Boolean(message.scene));
        setMe(message.me);
        setPause(null);
        setOpen(true);
    }), []);

    useEffect(() => {
        if (!isOpen) return;

        const onKey = (event: KeyboardEvent) => {
            if (event.key === "Escape" && !event.defaultPrevented) close();
        };

        window.addEventListener("keydown", onKey);

        return () => window.removeEventListener("keydown", onKey);
    }, [isOpen]);

    const shell = useMemo(() => ({ me, scene, goTo: setCurrent, close }), [me, scene]);

    if (pause) return <ShellContext.Provider value={shell}><PauseMenu inMatch={pause.inMatch} name={pause.name} /></ShellContext.Provider>;
    if (!isOpen) return null;

    return <ShellContext.Provider value={shell}><Shell current={current} onPage={setCurrent} /></ShellContext.Provider>;
}
