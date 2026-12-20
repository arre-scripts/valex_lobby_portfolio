import { post } from "@valex/ui";
import { useCallback, useEffect, useState } from "react";
import { ask } from "../lobby/api";
import { usePush } from "../shell/messages";
import type { EloNotice } from "./types";

export function useEloNotices() {
    const [notices, setNotices] = useState<EloNotice[]>([]);

    const load = useCallback(() => {
        void ask<{ notices: EloNotice[] }>("valex_pvp", "getEloNotices").then((result) => {
            if (result.data) setNotices(result.data.notices);
        });
    }, []);

    useEffect(load, [load]);

    usePush<{ kind: string }>("valex_pvp", (push) => {
        if (push.kind === "eloNotice") load();
    });

    const seen = useCallback(() => {
        void post("valex_pvp", "seenEloNotices", { refs: notices.map((notice) => notice.ref) });
        setNotices([]);
    }, [notices]);

    return { notices, seen };
}
