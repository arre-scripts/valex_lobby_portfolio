import { useCallback, useEffect, useState } from "react";
import { Confirm, Hint } from "@valex/ui";
import { useAction } from "../ask";
import { strings } from "../strings";
import type { LobbyState } from "../types";
import { LobbyActions } from "./LobbyActions";
import { LobbyDetails } from "./LobbyDetails";
import { TeamList } from "./TeamList";

export type LobbyCommand = { action: "start" | "end" } | { action: "kick"; target: number } | { action: "move"; target: number; team: number };

function useEscape(isOn: boolean, onEscape: () => void) {
    useEffect(() => {
        if (!isOn) return;

        const onKey = (event: KeyboardEvent) => {
            if (event.key !== "Escape") return;

            event.preventDefault();
            onEscape();
        };

        window.addEventListener("keydown", onKey, true);

        return () => window.removeEventListener("keydown", onKey, true);
    }, [isOn, onEscape]);
}

export function LobbyView({ lobby, onChanged }: { lobby: LobbyState; onChanged: () => void }) {
    const action = useAction();
    const [isEnding, setEnding] = useState(false);

    const stopEnding = useCallback(() => setEnding(false), []);

    useEscape(isEnding, stopEnding);

    const send = async (command: LobbyCommand) => {
        setEnding(false);
        if (await action.run(command.action, "lobbyAction", command)) onChanged();
    };

    const leave = async () => {
        if (await action.run("leave", "leave")) onChanged();
    };

    return (
        <div className="lobby-view">
            <section className="modes-column">
                <LobbyDetails lobby={lobby} />
                {action.error && <Hint kind="error">{action.error}</Hint>}
                <LobbyActions lobby={lobby} isBusy={action.busy !== undefined} onSend={send} onEnd={() => setEnding(true)} onLeave={leave} />
            </section>
            <TeamList lobby={lobby} isBusy={action.busy !== undefined} onSend={send} />
            {isEnding && (
                <Confirm
                    isDanger
                    title={strings.lobby.endTitle}
                    text={strings.lobby.endText}
                    confirmLabel={strings.lobby.endConfirm}
                    cancelLabel={strings.lobby.cancel}
                    onConfirm={() => send({ action: "end" })}
                    onCancel={stopEnding}
                />
            )}
        </div>
    );
}
