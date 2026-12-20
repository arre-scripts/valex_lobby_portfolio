import { MdMap } from "react-icons/md";
import { Picture } from "@valex/ui";
import { Players } from "../parts/Players";
import { strings } from "../strings";
import type { ArenaRow as Arena } from "../types";

function JoinCell({ arena, busy, onJoin }: { arena: Arena; busy?: string; onJoin: (id: string) => void }) {
    if (arena.current) return <span className="arena-join is-here v-caps">{strings.arenas.here}</span>;

    const isFull = arena.players >= arena.maxPlayers;

    return (
        <button type="button" className={`arena-join v-caps ${isFull ? "is-full" : ""}`} disabled={isFull || busy !== undefined} onClick={() => onJoin(arena.id)}>
            {isFull ? strings.arenas.full : strings.arenas.join}
        </button>
    );
}

export function ArenaRow({ arena, busy, onJoin }: { arena: Arena; busy?: string; onJoin: (id: string) => void }) {
    return (
        <li className={`arena-row v-cut ${arena.current ? "is-current" : ""}`}>
            <span className="arena-picture"><Picture src={arena.picture} label={arena.mapLabel} /></span>
            <span className="arena-info">
                <h3 className="v-trim">{arena.label}</h3>
                <span className="arena-meta">
                    <Players>{strings.arenas.players(arena.players, arena.maxPlayers)}</Players>
                    <span className="modes-players"><MdMap />{arena.mapLabel}</span>
                </span>
            </span>
            <JoinCell arena={arena} busy={busy} onJoin={onJoin} />
        </li>
    );
}
