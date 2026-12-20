import { MdLogout, MdPlayArrow, MdStop } from "react-icons/md";
import { Button, Hint } from "@valex/ui";
import { strings } from "../strings";
import type { LobbyState } from "../types";
import type { LobbyCommand } from "./LobbyView";

interface LobbyActionsProps {
    lobby: LobbyState;
    isBusy: boolean;
    onSend: (command: LobbyCommand) => void;
    onEnd: () => void;
    onLeave: () => void;
}

const text = strings.lobby;

export function LobbyActions({ lobby, isBusy, onSend, onEnd, onLeave }: LobbyActionsProps) {
    const isWaiting = lobby.phase === "waiting";

    return (
        <div className="lobby-actions">
            {!lobby.isHost && isWaiting && <Hint>{text.waitHost}</Hint>}
            <div className="lobby-buttons">
                <Button isLarge icon={<MdLogout />} disabled={isBusy} onClick={onLeave}>{text.leave}</Button>
                {lobby.isHost && isWaiting && <Button kind="primary" isLarge isWide icon={<MdPlayArrow />} disabled={isBusy} onClick={() => onSend({ action: "start" })}>{text.start}</Button>}
                {lobby.isHost && !isWaiting && <Button kind="danger" isLarge isWide icon={<MdStop />} disabled={isBusy} onClick={onEnd}>{text.end}</Button>}
            </div>
        </div>
    );
}
