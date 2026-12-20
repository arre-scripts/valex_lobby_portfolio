import { useState } from "react";
import { refreshMs, useAsk } from "../ask";
import { Failed, Loading } from "../parts/Status";
import { strings } from "../strings";
import type { LobbyState } from "../types";
import { CreateForm } from "./CreateForm";
import { LobbyView } from "./LobbyView";

export function CreateTab() {
    const [isInLobby, setInLobby] = useState(false);
    const { data, error, isLoading, reload } = useAsk<{ lobby?: LobbyState }>("getLobby", isInLobby ? refreshMs : undefined);
    const lobby = data?.lobby;

    if (Boolean(lobby) !== isInLobby) setInLobby(Boolean(lobby));

    if (!data) {
        if (isLoading) return <Loading label={strings.create.loading} />;

        return <Failed title={strings.create.failedTitle} error={error} onRetry={reload} />;
    }

    return lobby ? <LobbyView lobby={lobby} onChanged={reload} /> : <CreateForm onCreated={reload} />;
}
