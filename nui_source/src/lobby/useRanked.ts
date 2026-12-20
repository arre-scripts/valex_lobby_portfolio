import { useEffect, useState } from "react";
import { usePush } from "../shell/messages";
import { ask } from "./api";
import type { RankedState } from "./types";

type Push = { kind: string; state?: RankedState };

export function useRanked() {
    const [state, setState] = useState<RankedState>();
    const [receivedAt, setReceivedAt] = useState(0);
    const [error, setError] = useState<string>();

    useEffect(() => {
        let isMounted = true;

        void ask<{ state: RankedState }>("valex_pvp", "getRanked").then((result) => {
            if (!isMounted) return;

            if (result.data) {
                setState(result.data.state);
                setReceivedAt(Math.floor(Date.now() / 1000));
            }

            setError(result.error);
        });

        return () => {
            isMounted = false;
        };
    }, []);

    usePush<Push>("valex_pvp", (push) => {
        if (push.kind !== "ranked" || !push.state) return;

        setState(push.state);
        setReceivedAt(Math.floor(Date.now() / 1000));
    });

    return { state, error, receivedAt };
}
