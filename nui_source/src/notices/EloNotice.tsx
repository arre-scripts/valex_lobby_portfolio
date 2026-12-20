import { Button, Window } from "@valex/ui";
import { useEffect } from "react";
import { Amount } from "./Amount";
import { NoticeFacts } from "./NoticeFacts";
import { NoticeList } from "./NoticeList";
import { strings } from "./strings";
import { useEloNotices } from "./useEloNotices";
import "./notices.css";

export function EloNotice() {
    const { notices, seen } = useEloNotices();
    const isShown = notices.length > 0;

    useEffect(() => {
        if (!isShown) return;

        const onKey = (event: KeyboardEvent) => {
            if (event.key !== "Enter" && event.key !== "Escape") return;

            event.preventDefault();
            seen();
        };

        window.addEventListener("keydown", onKey, true);

        return () => window.removeEventListener("keydown", onKey, true);
    }, [isShown, seen]);

    if (!isShown) return null;

    const total = notices.reduce((sum, notice) => sum + notice.amount, 0);
    const single = notices.length === 1 ? notices[0] : undefined;
    const footer = <Button kind="primary" isLarge isWide onClick={seen}>{strings.okay}</Button>;

    return (
        <div className={`v-dialog elo-notice ${single ? "" : "is-list"}`}>
            <Window title={total < 0 ? strings.deduction : strings.returned} footer={footer}>
                <p className="elo-lead">{single ? strings.leads[single.reason] : strings.lead}</p>
                <Amount value={total} />
                {single ? <NoticeFacts notice={single} /> : <NoticeList notices={notices} />}
                {notices.some((notice) => notice.reason === "cheater") && <p className="elo-fair">{strings.fair}</p>}
            </Window>
        </div>
    );
}
