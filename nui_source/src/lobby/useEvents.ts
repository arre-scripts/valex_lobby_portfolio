import { useCallback, useState } from "react";
import { ask, useAsk } from "./api";
import { problem } from "./strings";
import type { EventRow, EventsList } from "./types";

export function useEvents() {
    const events = useAsk<EventsList>("valex_lobby", "getEvents");
    const [error, setError] = useState<string>();
    const { data, set } = events;

    const mark = useCallback(async (event: EventRow, kind: "remind" | "signup") => {
        const isOn = kind === "remind" ? !event.remind : !event.signup;
        const result = await ask<{ event: EventRow }>("valex_lobby", "setMark", { key: event.key, kind, isOn });
        const changed = result.data?.event;

        setError(problem(result.error));
        if (changed && data) set({ ...data, events: data.events.map((row) => (row.key === changed.key ? changed : row)) });
    }, [data, set]);

    return { events, mark, error };
}
