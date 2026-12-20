import { useState, type CSSProperties } from "react";
import { MdStar } from "react-icons/md";
import { Button, Hint } from "@valex/ui";
import { ask, useAsk } from "../../lobby/api";
import { problem } from "../../lobby/strings";
import { useShell } from "../../shell/context";
import { asList } from "./format";
import { openLobby } from "./openRanks";
import { strings } from "./strings";
import { useRanks } from "./useRanks";
import "./chips.css";

interface FeaturedRow { id: string; name: string; host: string; modeLabel: string; mapLabel: string; players: number; maxPlayers: number; locked: boolean; featured?: boolean }

const shown = 3;
const refreshMs = 5000;

function LobbyList({ list }: { list: FeaturedRow[] }) {
    const { goTo } = useShell();
    const { state } = useRanks();
    const [busy, setBusy] = useState<string>();
    const [error, setError] = useState<string>();
    const top = state && asList(state.tiers).find((tier) => tier.perks.featuredLobby);

    const join = async (id: string) => {
        setBusy(id);
        const result = await ask("valex_pvp", "joinLobby", { id });

        setBusy(undefined);
        if (!result.error) return openLobby(goTo);
        setError(problem(result.error) ?? result.error);
    };

    return (
        <section className="featured-lobbies scene-panel v-cut" style={top && ({ "--tier": top.color } as CSSProperties)}>
            <h1><MdStar />{strings.featuredLobbies(top?.label ?? "")}</h1>
            <ul>
                {list.map((lobby) => (
                    <li key={lobby.id}>
                        <span><b className="v-trim">{lobby.name}</b><small className="v-trim">{strings.lobbyLine(lobby.modeLabel, lobby.mapLabel, lobby.host)}</small></span>
                        <span className="v-num">{lobby.players}/{lobby.maxPlayers}</span>
                        <Button disabled={busy !== undefined} onClick={() => void join(lobby.id)}>{strings.join}</Button>
                    </li>
                ))}
            </ul>
            {error && <Hint kind="error">{error}</Hint>}
        </section>
    );
}

export function FeaturedLobbies() {
    const lobbies = useAsk<{ lobbies: FeaturedRow[] }>("valex_pvp", "getLobbies", undefined, refreshMs);
    const list = asList(lobbies.data?.lobbies).filter((lobby) => lobby.featured && !lobby.locked && lobby.players < lobby.maxPlayers).slice(0, shown);

    return list.length > 0 ? <LobbyList list={list} /> : null;
}
