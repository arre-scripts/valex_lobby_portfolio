import { useCallback, useEffect, useState } from "react";
import { post } from "@valex/ui";
import { usePush } from "../../../shell/messages";
import { strings } from "../strings";
import type { Answer, PassState } from "./types";

export interface Pass {

    state?: PassState;

    at: number;
    hasFailed: boolean;

    error?: string;

    notice?: string;
    isBusy: boolean;
    load: () => void;
    clear: () => void;

    act: (action: "claim" | "claimAll" | "buyPremium" | "reroll", body?: object) => Promise<Answer | undefined>;
}

export function usePass(): Pass {
    const [state, setState] = useState<PassState>();
    const [at, setAt] = useState(0);
    const [hasFailed, setFailed] = useState(false);
    const [error, setError] = useState<string>();
    const [notice, setNotice] = useState<string>();
    const [isBusy, setBusy] = useState(false);

    const take = useCallback((next?: PassState) => {
        if (!next) return;

        setState(next);
        setAt(Date.now());
    }, []);

    const load = useCallback(async () => {
        setFailed(false);

        const answer = await post<Answer>("valex_pass", "state");

        if (!answer?.state) return setFailed(true);
        take(answer.state);
    }, [take]);

    const act = useCallback(async (action: string, body?: object) => {
        setBusy(true);
        setError(undefined);
        setNotice(undefined);

        const answer = await post<Answer>("valex_pass", action, body ?? {});

        setBusy(false);
        take(answer?.state);
        if (!answer?.ok) setError(answer?.error ?? strings.failed);
        if (answer?.ok && answer.count) setNotice(strings.claimedCount(answer.count, answer.credits ?? 0));

        return answer;
    }, [take]);

    useEffect(() => void load(), [load]);

    usePush<{ levelUp?: number }>("valex_pass", (topic) => {
        if (topic.levelUp) void load();
    });

    const clear = useCallback(() => {
        setError(undefined);
        setNotice(undefined);
    }, []);

    return { state, at, hasFailed, error, notice, isBusy, load: () => void load(), clear, act };
}
