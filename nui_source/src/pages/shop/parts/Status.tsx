import { Button, Empty } from "@valex/ui";
import { strings } from "../strings";

export function Status({ hasFailed, onRetry }: { hasFailed: boolean; onRetry: () => void }) {
    if (!hasFailed) return <div className="shop-status"><Empty title={strings.loading} /></div>;

    return <div className="shop-status"><Empty title={strings.notLoaded} text={strings.notLoadedText}><Button kind="primary" onClick={onRetry}>{strings.retry}</Button></Empty></div>;
}
