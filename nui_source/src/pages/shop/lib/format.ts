export const formatNumber = (value: number) => value.toLocaleString("en-US");

const two = (value: number) => String(value).padStart(2, "0");

export function formatTime(seconds: number): string {
    const days = Math.floor(seconds / 86400);
    const hours = Math.floor((seconds % 86400) / 3600);

    if (days > 0) return `${days} d ${two(hours)} h`;

    return `${two(hours)}:${two(Math.floor(seconds / 60) % 60)}:${two(seconds % 60)}`;
}
