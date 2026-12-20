import { events, later, ok, state } from "../../lobby/mockData";

export const answers = {
    valex_lobby: (action: string, body: unknown) => {
        if (action !== "setMark") return undefined;
        if (state === "error") return later(undefined);

        const { key, kind, isOn } = body as { key: string; kind: "remind" | "signup"; isOn: boolean };
        const event = events.find((row) => row.key === key);

        if (!event) return later({ ok: false, error: "That event is no longer on the schedule." });
        if (kind === "remind") event.remind = isOn;
        if (kind === "signup") {
            event.signup = isOn;
            event.signups = (event.signups ?? 0) + (isOn ? 1 : -1);
        }

        return later(ok({ event: { ...event } }));
    },
};
