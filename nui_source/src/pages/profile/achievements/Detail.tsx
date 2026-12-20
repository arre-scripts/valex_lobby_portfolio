import { Badge, Empty, Progress as Bar, Tag } from "@valex/ui";
import { formatDay } from "../../../lobby/time";
import { badgeOf, formatCount, isSecret, record, reachedOf, towardNext, valueOf } from "../lib/achievements";
import { strings } from "../strings";
import type { Family, Progress } from "../types";

function Step({ progress, family, step }: { progress: Progress; family: Family; step: number }) {
    const at = record<number[]>(progress.dates)[family.id]?.[step];
    const share = record<number[]>(progress.share)[family.id]?.[step];
    const reached = reachedOf(progress, family);
    const isNext = step === reached;

    return (
        <li className={at ? "is-reached" : isNext ? "is-next" : ""}>
            <Badge icon={family.icon} tier={at ? family.tiers[step] : 0} size="4.8rem" isSmall />
            <span className="goal">
                <b>{family.goals[step]}</b>
                <small>{at ? strings.reached(formatDay(at)) : isNext ? `${formatCount(valueOf(progress, family))} / ${formatCount(family.steps[step])}` : strings.notStarted}</small>
                {isNext && <Bar value={towardNext(progress, family, reached)} />}
            </span>
            <span className="facts v-num">
                <b>{strings.pointsShort(family.points[step])}</b>
                {share !== undefined && <small>{strings.share(share)}</small>}
            </span>
        </li>
    );
}

export function Detail({ progress, family }: { progress: Progress; family?: Family }) {
    if (!family) return <aside className="ach-detail v-cut"><Empty title={strings.pick} /></aside>;

    const reached = reachedOf(progress, family);

    if (isSecret(family, reached)) {
        return (
            <aside className="ach-detail v-cut">
                <Badge icon="secret" size="16rem" />
                <h2>{strings.hidden}</h2>
                <p>{strings.hiddenGoal}</p>
            </aside>
        );
    }

    return (
        <aside className="ach-detail v-cut">
            <Badge {...badgeOf(family, reached)} size="16rem" />
            <h2 className="v-trim">{family.label}</h2>
            <span className="tags">
                <Tag>{strings.categories[family.category]}</Tag>
                <Tag tone={reached > 0 ? "blue" : "grey"}>{strings.step(reached, family.steps.length)}</Tag>
                {family.title && <Tag tone={reached === family.steps.length ? "blue" : "grey"}>{strings.titleReward(family.title)}</Tag>}
            </span>
            <ol>{family.steps.map((_, step) => <Step key={step} progress={progress} family={family} step={step} />)}</ol>
        </aside>
    );
}
