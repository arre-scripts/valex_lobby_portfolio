import { Button, Empty } from "@valex/ui";
import { strings } from "../strings";

export function Loading({ label }: { label: string }) {
    return <div className="modes-loading v-caps">{label}</div>;
}

export function Failed({ title, error, onRetry }: { title: string; error?: string; onRetry: () => void }) {
    return (
        <Empty title={title} text={error ?? strings.offline}>
            <Button onClick={onRetry}>{strings.retry}</Button>
        </Empty>
    );
}
