import { useState } from "react";
import { MdAdd } from "react-icons/md";
import { Button, Empty, Hint, Search, Table } from "@valex/ui";
import { refreshMs, useAction, useAsk } from "../ask";
import { SectionHead } from "../parts/SectionHead";
import { Failed, Loading } from "../parts/Status";
import { strings } from "../strings";
import type { LobbyRow } from "../types";
import { lobbyColumns } from "./columns";
import { JoinCell } from "./JoinCell";

export function Lobbies({ onLobby }: { onLobby: () => void }) {
    const { data, error, isLoading, reload } = useAsk<{ lobbies: LobbyRow[] }>("getLobbies", refreshMs);
    const action = useAction();
    const [query, setQuery] = useState("");
    const [asking, setAsking] = useState<string>();

    const join = async (id: string, password?: string) => {
        if (await action.run(id, "joinLobby", { id, password })) onLobby();
    };

    const createButton = <Button icon={<MdAdd />} onClick={onLobby}>{strings.lobbies.create}</Button>;

    if (!data) {
        if (isLoading) return <Loading label={strings.lobbies.loading} />;

        return <Failed title={strings.lobbies.failedTitle} error={error} onRetry={reload} />;
    }

    const needle = query.trim().toLowerCase();
    const lobbies = data.lobbies.filter((lobby) => `${lobby.name} ${lobby.host} ${lobby.mapLabel} ${lobby.modeLabel}`.toLowerCase().includes(needle));
    const joinColumn = {
        id: "join",
        label: "",
        isRight: true,
        width: "30rem",
        cell: (lobby: LobbyRow) => <JoinCell lobby={lobby} isAsking={asking === lobby.id} busy={action.busy} onAsk={setAsking} onJoin={join} />,
    };

    return (
        <section className="modes-column lobbies">
            <SectionHead title={strings.lobbies.title} text={strings.lobbies.text}>
                <Search value={query} onChange={setQuery} placeholder={strings.lobbies.search} />
                {createButton}
            </SectionHead>
            {action.error && <Hint kind="error">{action.error}</Hint>}
            {data.lobbies.length === 0
                ? <Empty title={strings.lobbies.emptyTitle} text={strings.lobbies.emptyText}>{createButton}</Empty>
                : <div className="modes-scroll"><Table columns={[...lobbyColumns, joinColumn]} rows={lobbies} rowKey={(lobby) => lobby.id} /></div>}
        </section>
    );
}
