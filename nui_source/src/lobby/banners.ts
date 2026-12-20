import { useEffect, useSyncExternalStore } from "react";
import { post } from "@valex/ui";
import "./banners.css";

export interface Banners {
    me?: string;
    byId: Record<string, string>;
}

let current: Banners = { byId: {} };
let asking: Promise<void> | undefined;
const listeners = new Set<() => void>();

const subscribe = (listener: () => void) => {
    listeners.add(listener);

    return () => void listeners.delete(listener);
};

function refresh() {
    asking ??= post<Banners>("valex_shop", "banners").then((answer) => {
        asking = undefined;
        if (!answer || typeof answer !== "object") return;

        current = { me: answer.me || undefined, byId: Array.isArray(answer.byId) ? {} : answer.byId ?? {} };
        listeners.forEach((listener) => listener());
    });
}

export function useBanners(): Banners {
    useEffect(refresh, []);

    return useSyncExternalStore(subscribe, () => current);
}

export function bannerOf(banners: Banners, id?: number, saved?: string): string | undefined {
    return id !== undefined ? banners.byId[String(id)] : saved;
}
