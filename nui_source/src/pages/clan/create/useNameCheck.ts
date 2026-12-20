import { useEffect, useState } from "react";
import { post } from "@valex/ui";
import { resource } from "../api";

type Problems = { name?: string; tag?: string };

export function useNameCheck(name: string, tag: string): Problems {
    const [problems, setProblems] = useState<Problems>({});

    useEffect(() => {
        if (!name && !tag) return setProblems({});

        const timer = window.setTimeout(() => {
            void post<Problems | false>(resource, "checkClan", { name, tag }).then((answer) => setProblems(answer || {}));
        }, 400);

        return () => window.clearTimeout(timer);
    }, [name, tag]);

    return {
        name: name ? problems.name : undefined,
        tag: tag ? problems.tag : undefined,
    };
}
