import { useState, type FormEvent, type KeyboardEvent } from "react";
import { MdClose, MdLock } from "react-icons/md";
import { Button, IconButton, TextInput } from "@valex/ui";
import { strings } from "../strings";
import type { LobbyRow } from "../types";

interface JoinCellProps {
    lobby: LobbyRow;

    isAsking: boolean;
    busy?: string;
    onAsk: (id?: string) => void;
    onJoin: (id: string, password?: string) => void;
}

export function JoinCell({ lobby, isAsking, busy, onAsk, onJoin }: JoinCellProps) {
    const [password, setPassword] = useState("");
    const isFull = lobby.players >= lobby.maxPlayers;

    const submit = (event: FormEvent) => {
        event.preventDefault();
        if (password) onJoin(lobby.id, password);
    };

    const onKey = (event: KeyboardEvent) => {
        if (event.key !== "Escape") return;

        event.preventDefault();
        onAsk(undefined);
    };

    if (!isAsking) {
        const join = () => (lobby.locked ? onAsk(lobby.id) : onJoin(lobby.id));

        return <Button icon={lobby.locked && !isFull ? <MdLock /> : undefined} disabled={isFull || busy !== undefined} onClick={join}>{isFull ? strings.lobbies.full : strings.lobbies.join}</Button>;
    }

    return (
        <form className="join-password" onSubmit={submit} onKeyDown={onKey}>
            <TextInput type="password" autoFocus value={password} onChange={setPassword} placeholder={strings.lobbies.password} aria-label={strings.lobbies.password} />
            <Button type="submit" disabled={!password || busy !== undefined}>{strings.lobbies.join}</Button>
            <IconButton isQuiet label={strings.lobbies.cancel} icon={<MdClose />} onClick={() => onAsk(undefined)} />
        </form>
    );
}
