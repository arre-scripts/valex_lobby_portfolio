import { Empty } from "@valex/ui";
import { ago } from "../parts/where";
import { strings } from "../strings";
import type { LogLine } from "../types";

function lineText(line: LogLine): string {
    const template = strings.log[line.kind as keyof typeof strings.log] ?? strings.log.settings;

    return template.replace("%s", line.actor).replace("%t", line.target ?? "");
}

export function Activity({ log }: { log: LogLine[] }) {
    if (log.length === 0) return <Empty title={strings.logEmpty} />;

    return (
        <ol className="clan-log">
            {log.map((line, i) => (
                <li key={`${line.at}-${i}`} data-kind={line.kind}>
                    <i />
                    <span>{lineText(line)}</span>
                    <time className="v-dim">{ago(line.at)}</time>
                </li>
            ))}
        </ol>
    );
}
