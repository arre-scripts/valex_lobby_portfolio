import { useSyncExternalStore } from "react";

let target: number | undefined;
const listeners = new Set<() => void>();

const subscribe = (listener: () => void) => {
    listeners.add(listener);

    return () => void listeners.delete(listener);
};

export function setProfileTarget(dbId?: number) {
    target = dbId;
    listeners.forEach((listener) => listener());
}

export function openProfile(goTo: (page: string) => void, dbId: number) {
    setProfileTarget(dbId);
    goTo("profile");
}

export const useProfileTarget = () => useSyncExternalStore(subscribe, () => target);
