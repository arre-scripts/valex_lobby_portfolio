import { useEffect, useSyncExternalStore } from "react";
import { post } from "@valex/ui";

const known = new Map<number, number>();
const listeners = new Set<() => void>();
const pending = new Set<number>();
let version = 0;
let flushTimer = 0;

const maxAsked = 100;

const subscribe = (listener: () => void) => {
    listeners.add(listener);

    return () => void listeners.delete(listener);
};

function flush() {
    const ids = [...pending].slice(0, maxAsked);

    flushTimer = 0;
    ids.forEach((id) => pending.delete(id));

    if (pending.size > 0) flushTimer = window.setTimeout(flush, 0);

    void post<{ ok: boolean; levels?: Record<string, number> }>("valex_level", "levels", { ids }).then((answer) => {
        if (!answer?.ok || !answer.levels) return;

        for (const [id, level] of Object.entries(answer.levels)) known.set(Number(id), level);

        version++;
        listeners.forEach((listener) => listener());
    });
}

function request(id?: number) {
    if (!id || id < 1) return;

    pending.add(id);
    flushTimer ||= window.setTimeout(flush, 0);
}

export function useLevel(id?: number): number | undefined {
    useEffect(() => request(id), [id]);
    useSyncExternalStore(subscribe, () => version);

    return id === undefined ? undefined : known.get(id);
}

export function rememberLevel(id: number, level: number) {
    known.set(id, level);
}
