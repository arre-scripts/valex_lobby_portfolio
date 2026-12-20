const day = 86400;

export const formatNumber = (value: number) => value.toLocaleString("en-US");

export const formatDate = (unix: number) => new Date(unix * 1000).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });

export function formatLeft(seconds: number): string {
    if (seconds >= 2 * day) return `${Math.floor(seconds / day)} days`;
    if (seconds >= 2 * 3600) return `${Math.floor(seconds / 3600)} hours`;

    return seconds > 3600 ? "1 hour" : "under an hour";
}

export const asList = <T,>(value: T[] | Record<string, never> | undefined): T[] => (Array.isArray(value) ? value : []);
