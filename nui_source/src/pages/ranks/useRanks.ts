import { useCallback, useEffect, useState } from "react";
import { post } from "@valex/ui";
import { usePush } from "../../shell/messages";
import { strings } from "./strings";
import type { RanksState } from "./types";

export interface Ranks {

    state?: RanksState;
    hasFailed: boolean;
    error?: string;

    at: number;
    load: () => void;
    wear: (id: string, isOn: boolean) => void;
}

export function useRanks(): Ranks {
    const [state, setState] = useState<RanksState>();
    const [hasFailed, setFailed] = useState(false);
    const [error, setError] = useState<string>();
    const [at, setAt] = useState(Date.now());

    const take = useCallback((answer?: RanksState) => {
        if (!answer?.tiers || !answer.ok) return setFailed(true);

        setFailed(false);
        setState(answer);
        setAt(Date.now());
        setError(undefined);
    }, []);

    const load = useCallback(async () => take(await post<RanksState>("valex_ranks", "state")), [take]);

    const wear = useCallback(async (id: string, isOn: boolean) => {
        const answer = await post<RanksState>("valex_ranks", "wear", { id, isOn });

        if (answer?.tiers && answer.ok) return take(answer);
        setError(answer?.error ?? strings.failed);
    }, [take]);

    useEffect(() => void load(), [load]);
    usePush<{ kind: string }>("valex_ranks", () => void load());

    return { state, hasFailed, error, at, load: () => void load(), wear: (id, isOn) => void wear(id, isOn) };
}
