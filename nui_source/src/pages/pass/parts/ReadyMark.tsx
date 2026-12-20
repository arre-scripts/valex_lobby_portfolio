import { useSummary } from "../lib/useSummary";
import { strings } from "../strings";

export function ReadyMark() {
    const summary = useSummary();
    const ready = summary?.isRunning ? summary.ready : 0;

    if (ready === 0) return null;

    return <i className="pass-mark" title={strings.readyMark(ready)} />;
}
