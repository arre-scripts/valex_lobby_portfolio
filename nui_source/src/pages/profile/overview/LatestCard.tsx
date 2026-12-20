import { Badge } from "@valex/ui";
import { ago, useServerNow } from "../../../lobby/time";
import { latestOf } from "../lib/achievements";
import { strings } from "../strings";
import type { Progress } from "../types";

const count = 6;

export function LatestCard({ progress }: { progress: Progress }) {
    const now = useServerNow();
    const latest = latestOf(progress, count);

    return (
        <section className="latest v-cut">
            <h1>{strings.latest}</h1>
            {latest.length === 0 && <small className="latest-none">{strings.noLatest}</small>}
            <ul>
                {latest.map(({ family, step, at }) => (
                    <li key={`${family.id}-${step}`}>
                        <Badge icon={family.icon} tier={family.tiers[step - 1]} size="4.4rem" isSmall />
                        <span><b className="v-trim">{family.label}</b><small className="v-trim">{family.goals[step - 1]}</small></span>
                        <time>{ago(at, now)}</time>
                    </li>
                ))}
            </ul>
        </section>
    );
}
