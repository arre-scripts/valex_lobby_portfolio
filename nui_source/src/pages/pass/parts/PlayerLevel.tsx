import { Progress } from "@valex/ui";
import { useShell } from "../../../shell/context";
import { formatNumber } from "../../shop/lib/format";
import { useSummary } from "../lib/useSummary";
import { strings } from "../strings";

export function PlayerLevel() {
    const summary = useSummary();
    const { goTo } = useShell();

    if (!summary?.isRunning) return null;

    return (
        <button type="button" className="pass-player" title={strings.openPass} onClick={() => goTo("pass")}>
            <span className="v-caps">{strings.passLevel}</span>
            <b className="v-num">{summary.level}</b>
            <small className="v-num">{formatNumber(summary.done)} / {formatNumber(summary.size)}</small>
            <Progress value={summary.done / Math.max(1, summary.size)} />
            {summary.ready > 0 && <i className="pass-mark" />}
        </button>
    );
}
