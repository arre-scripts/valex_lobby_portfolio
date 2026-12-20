import { MdLock } from "react-icons/md";
import { Tag, type Column } from "@valex/ui";
import { strings } from "../strings";
import type { LobbyRow } from "../types";

const { columns, phases, locked } = strings.lobbies;

function NameCell({ lobby }: { lobby: LobbyRow }) {
    return (
        <span className="lobby-name">
            <b className="v-trim">{lobby.name}</b>
            {lobby.locked && <span title={locked} aria-label={locked}><MdLock /></span>}
        </span>
    );
}

export const lobbyColumns: Column<LobbyRow>[] = [
    { id: "name", label: columns.name, cell: (lobby) => <NameCell lobby={lobby} /> },
    { id: "host", label: columns.host, width: "18%", cell: (lobby) => <span className="v-muted">{lobby.host}</span> },
    { id: "mode", label: columns.mode, width: "14%", cell: (lobby) => lobby.modeLabel },
    { id: "map", label: columns.map, width: "14%", cell: (lobby) => lobby.mapLabel },
    { id: "phase", label: columns.phase, width: "10rem", cell: (lobby) => <Tag tone={lobby.phase === "playing" ? "green" : "grey"}>{phases[lobby.phase]}</Tag> },
    { id: "players", label: columns.players, width: "10rem", isRight: true, cell: (lobby) => `${lobby.players} / ${lobby.maxPlayers}` },
];
