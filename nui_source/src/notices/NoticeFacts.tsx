import { strings } from "./strings";
import type { EloNotice } from "./types";

export function NoticeFacts({ notice }: { notice: EloNotice }) {
    const facts = [
        { label: strings.reason, value: strings.reasons[notice.reason] },
        { label: strings.bannedPlayer, value: notice.name },
        { label: strings.mode, value: notice.modes },
        { label: strings.matches, value: notice.matches },
    ].filter((fact) => fact.value !== "" && fact.value !== undefined);

    return (
        <dl className="elo-facts">
            {facts.map((fact) => (
                <div key={fact.label}>
                    <dt>{fact.label}</dt>
                    <dd>{fact.value}</dd>
                </div>
            ))}
        </dl>
    );
}
