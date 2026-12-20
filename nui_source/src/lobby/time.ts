import { useEffect, useState } from "react";

export function useServerNow(serverNow?: number): number {
    const [offset, setOffset] = useState(0);
    const [now, setNow] = useState(() => Math.floor(Date.now() / 1000));

    useEffect(() => {
        if (serverNow) setOffset(serverNow - Math.floor(Date.now() / 1000));
    }, [serverNow]);

    useEffect(() => {
        const timer = setInterval(() => setNow(Math.floor(Date.now() / 1000)), 1000);

        return () => clearInterval(timer);
    }, []);

    return now + offset;
}

const pad = (value: number) => String(value).padStart(2, "0");

export function countdown(seconds: number): string {
    const left = Math.max(0, Math.floor(seconds));
    const days = Math.floor(left / 86400);
    const hours = Math.floor((left % 86400) / 3600);
    const minutes = Math.floor((left % 3600) / 60);

    if (days > 0) return `${days}d ${pad(hours)}h`;
    if (hours > 0) return `${hours}:${pad(minutes)}:${pad(left % 60)}`;

    return `${pad(minutes)}:${pad(left % 60)}`;
}

export function splitTime(seconds: number): [number, number, number, number] {
    const left = Math.max(0, Math.floor(seconds));

    return [Math.floor(left / 86400), Math.floor((left % 86400) / 3600), Math.floor((left % 3600) / 60), left % 60];
}

const dayFormat = new Intl.DateTimeFormat("en-GB", { weekday: "short", day: "numeric", month: "short" });
const timeFormat = new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit" });

export const formatDay = (at: number) => dayFormat.format(at * 1000);

export const formatTime = (at: number) => timeFormat.format(at * 1000);

export function formatHours(seconds: number): string {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);

    return hours > 0 ? `${hours} h ${minutes} min` : `${minutes} min`;
}

export function ago(at: number, now: number): string {
    const seconds = Math.max(0, now - at);

    if (seconds < 3600) return `${Math.max(1, Math.floor(seconds / 60))} min ago`;
    if (seconds < 86400) return `${Math.floor(seconds / 3600)} h ago`;

    const days = Math.floor(seconds / 86400);

    return days === 1 ? "1 day ago" : `${days} days ago`;
}
