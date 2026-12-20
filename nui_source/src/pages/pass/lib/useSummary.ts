import { useEffect, useState } from "react";
import { post } from "@valex/ui";
import { onMessage, usePush } from "../../../shell/messages";
import type { Summary } from "./types";

export function useSummary(): Summary | undefined {
    const [summary, setSummary] = useState<Summary>();

    useEffect(() => {
        const ask = () => void post<Summary>("valex_pass", "summary").then((answer) => answer && setSummary(answer));

        ask();

        return onMessage((message) => {
            if (message.action === "open") ask();
        });
    }, []);

    usePush<{ summary?: Summary }>("valex_pass", (data) => {
        if (data.summary) setSummary(data.summary);
    });

    return summary;
}
