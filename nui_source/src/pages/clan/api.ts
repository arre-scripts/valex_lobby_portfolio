import { useCallback, useEffect, useState } from "react";
import { post } from "@valex/ui";
import { usePush } from "../../shell/messages";
import { strings } from "./strings";
import type { Answer, Push } from "./types";

export const resource = "valex_clans";

export async function act(action: string, body: object = {}): Promise<Answer> {
    const answer = await post<Answer>(resource, action, body);

    return answer && typeof answer === "object" ? answer : { ok: false, error: strings.noAnswer };
}

export type View<T> = { data?: T; isError: boolean; reload: () => void; set: (data: T) => void };

export function useView<T>(action: string, topic: Push["topic"]): View<T> {
    const [data, setData] = useState<T>();
    const [isError, setError] = useState(false);

    const reload = useCallback(() => {
        void post<T | false>(resource, action).then((answer) => {
            if (answer) setData(answer);
            setError(!answer);
        });
    }, [action]);

    useEffect(reload, [reload]);

    usePush<Push>(resource, (push) => {
        if (push.topic === topic) setData(push.data as T);
    });

    return { data, isError, reload, set: setData };
}

export function useAction(after?: () => void) {
    const [error, setError] = useState<string>();
    const [isBusy, setBusy] = useState(false);

    const run = useCallback(async (action: string, body?: object) => {
        setBusy(true);

        const answer = await act(action, body);

        setBusy(false);
        setError(answer.ok ? undefined : answer.error);
        if (answer.ok) after?.();

        return answer.ok;
    }, [after]);

    return { run, error, isBusy, clearError: () => setError(undefined) };
}
