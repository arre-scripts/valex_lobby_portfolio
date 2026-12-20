import { useEffect, useRef } from "react";

export interface Me {
    name: string;
    money: number;
    group: string;
}

export interface ShellMessage {
    action: "open" | "close" | "push" | "scene" | "me" | "pause";

    inMatch?: boolean;
    page?: string;

    scene?: boolean;
    me?: Me;

    theme?: string;
    topic?: string;
    data?: unknown;
}

export function onMessage(handler: (message: ShellMessage) => void): () => void {
    const listener = (event: MessageEvent) => handler(event.data as ShellMessage);

    window.addEventListener("message", listener);

    return () => window.removeEventListener("message", listener);
}

export function usePush<T>(topic: string, handler: (data: T) => void): void {
    const latest = useRef(handler);
    latest.current = handler;

    useEffect(() => onMessage((message) => {
        if (message.action === "push" && message.topic === topic) latest.current(message.data as T);
    }), [topic]);
}
