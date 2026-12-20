import { useCallback, useEffect, useRef, useState } from "react";
import { post } from "@valex/ui";

export type Answer<T> = ({ ok: true } & T) | { ok: false; error?: string };

export interface Result<T> {
    data?: T;
    error?: string;
}

export async function ask<T>(resource: string, action: string, body?: unknown): Promise<Result<T>> {
    const answer = await post<Answer<T>>(resource, action, body);

    if (!answer || typeof answer !== "object") return { error: "offline" };
    if (!answer.ok) return { error: answer.error || "failed" };

    return { data: answer };
}

export interface Asked<T> {
    data?: T;
    error?: string;
    isLoading: boolean;
    reload: () => void;
    set: (data: T) => void;
}

export function useAsk<T>(resource: string, action: string, body?: unknown, every?: number): Asked<T> {
    const [state, setState] = useState<{ data?: T; error?: string; isLoading: boolean }>({ isLoading: true });
    const isMounted = useRef(true);
    const key = JSON.stringify(body ?? null);

    useEffect(() => () => {
        isMounted.current = false;
    }, []);

    const load = useCallback(async () => {
        const result = await ask<T>(resource, action, JSON.parse(key));

        if (!isMounted.current) return;

        setState((old) => (result.data ? { data: result.data, isLoading: false } : { data: old.data, error: result.error, isLoading: false }));
    }, [resource, action, key]);

    useEffect(() => {
        setState((old) => ({ data: old.data, isLoading: true }));
        void load();

        if (!every) return;

        const timer = setInterval(() => void load(), every);

        return () => clearInterval(timer);
    }, [load, every]);

    const set = useCallback((data: T) => setState({ data, isLoading: false }), []);

    return { ...state, reload: () => void load(), set };
}
