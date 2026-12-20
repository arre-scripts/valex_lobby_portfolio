import { MdLock, MdLockOpen } from "react-icons/md";
import { Picture, Stat, Tag } from "@valex/ui";
import { SectionHead } from "../parts/SectionHead";
import { strings } from "../strings";
import type { LobbyState } from "../types";

const text = strings.lobby;

export function LobbyDetails({ lobby }: { lobby: LobbyState }) {
    const phase = strings.lobbies.phases[lobby.phase];

    return (
        <>
            <SectionHead title={lobby.name}>
                <Tag tone={lobby.phase === "playing" ? "green" : "grey"}>{phase}</Tag>
                <Tag>{lobby.locked ? <MdLock /> : <MdLockOpen />}{lobby.locked ? text.locked : text.open}</Tag>
            </SectionHead>
            <div className="lobby-picture">
                <Picture src={lobby.picture} label={lobby.mapLabel} />
                <span className="lobby-picture-label"><h2>{lobby.mapLabel}</h2><span className="v-muted">{lobby.modeLabel}</span></span>
            </div>
            <div className="lobby-stats">
                <Stat label={text.details.mode} value={lobby.modeLabel} />
                <Stat label={text.details.rounds} value={lobby.rounds} />
                {lobby.teamSize > 0 && <Stat label={text.details.teamSize} value={strings.create.versus(lobby.teamSize)} />}
                <Stat label={text.details.weapons} value={lobby.weapons} />
                <Stat label={text.details.headshots} value={lobby.headshotsOnly ? text.yes : text.no} />
                <Stat label={text.players} value={`${lobby.players} / ${lobby.maxPlayers}`} />
            </div>
        </>
    );
}
