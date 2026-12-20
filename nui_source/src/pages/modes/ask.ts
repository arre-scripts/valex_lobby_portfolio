import { useCallback, useEffect, useRef, useState } from "react";
import { post } from "@valex/ui";
import { strings } from "./strings";
import type { Answer } from "./types";

export const resource = "valex_pvp";

export const refreshMs = 5000;

interface Result<T> {
    data?: T;
    error?: string;
}

export async function ask<T>(action: string, body?: unknown): Promise<Result<T>> {
    const answer = await post<Answer<T>>(resource, action, body);

    if (!answer) return { error: strings.offline };
    if (!answer.ok) return { error: answer.error || strings.failed };

    return { data: answer };
}

function useIsMounted() {
    const isMounted = useRef(true);

    useEffect(() => () => {
        isMounted.current = false;
    }, []);

    return isMounted;
}

export interface Asked<T> {
    data?: T;
    error?: string;
    isLoading: boolean;
    reload: () => void;
}

export function useAsk<T>(action: string, every?: number): Asked<T> {
    const [state, setState] = useState<Omit<Asked<T>, "reload">>({ isLoading: true });
    const isMounted = useIsMounted();

    const load = useCallback(async () => {
        const result = await ask<T>(action);

        if (!isMounted.current) return;

        setState((old) => (result.data ? { data: result.data, isLoading: false } : { data: old.data, error: result.error, isLoading: false }));
    }, [action, isMounted]);

    useEffect(() => {
        void load();
    }, [load]);

    useEffect(() => {
        if (!every) return;

        const timer = setInterval(() => void load(), every);

        return () => clearInterval(timer);
    }, [every, load]);

    const reload = useCallback(() => {
        setState((old) => ({ data: old.data, isLoading: true }));
        void load();
    }, [load]);

    return { ...state, reload };
}

export function useAction() {
    const [busy, setBusy] = useState<string>();
    const [error, setError] = useState<string>();
    const isMounted = useIsMounted();

    const run = useCallback(async <T = object>(key: string, action: string, body?: unknown): Promise<T | undefined> => {
        setBusy(key);
        setError(undefined);

        const result = await ask<T>(action, body);

        if (!isMounted.current) return;

        setBusy(undefined);
        setError(result.error);

        return result.data;
    }, [isMounted]);

    return { busy, error, run, clearError: () => setError(undefined) };
}
