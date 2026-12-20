import type { EventRow } from "./types";

export const common = {
    offline: "No answer from the server. Try again in a moment.",
    failed: "That did not work. Try again.",
    retry: "Try again",
    loading: "Loading",
    live: "Live",
    startsIn: "Starts in",
    endsIn: "Ends in",
    remind: "Remind me",
    reminded: "Reminder on",
    signUp: "Sign up",
    signedUp: "Signed up",
    join: "Join",
    weekly: "Every week",
    signups: (count: number) => `${count} signed up`,
};

export function effectText(event: Pick<EventRow, "effect" | "value">, modeLabel?: (id: string) => string): string | undefined {
    const mode = event.value ? (modeLabel?.(event.value) ?? event.value) : undefined;

    if (event.effect === "credits") return `${event.value ?? 2}x credits`;
    if (event.effect === "xp") return `${event.value ?? 2}x XP`;
    if (event.effect === "featured") return mode ? `Featured: ${mode}` : "Featured mode";
    if (event.effect === "tournament") return mode ? `Tournament: ${mode}` : "Tournament";

    return undefined;
}

export const problem = (error?: string) => (!error ? undefined : error === "offline" ? common.offline : error === "failed" ? common.failed : error);
