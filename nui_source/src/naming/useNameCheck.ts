import { useEffect, useRef, useState } from "react";
import { post } from "@valex/ui";
import { localProblem } from "./rules";
import type { NameAnswer, NamePrompt, NameState } from "./types";

const delay = 350;

export function useNameCheck(name: string, prompt: NamePrompt | undefined): NameState {
    const [state, setState] = useState<NameState>({ status: "idle" });
    const latest = useRef(name);
    const inFlight = useRef<Promise<unknown>>(Promise.resolve());

    latest.current = name;

    useEffect(() => {
        if (!prompt || !name) return setState({ status: "idle" });

        const problem = localProblem(name, prompt);
        if (problem) return setState({ status: "invalid", name, text: problem });

        setState({ status: "checking", name });

        const timer = window.setTimeout(() => {
            const ask = inFlight.current.then(async () => {
                if (latest.current !== name) return;

                const answer = await post<NameAnswer>("valex_lobby", "checkName", { name });
                if (latest.current === name) setState({ ...(answer ?? { status: "error" }), name });
            });

            inFlight.current = ask;
        }, delay);

        return () => window.clearTimeout(timer);
    }, [name, prompt]);

    return state;
}
