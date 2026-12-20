import { Badge, Progress as Bar } from "@valex/ui";
import { badgeOf, formatCount, isDone, isSecret, reachedOf, towardNext, valueOf } from "../lib/achievements";
import { strings } from "../strings";
import type { Family, Progress } from "../types";

interface FamilyCardProps {
    progress: Progress;
    family: Family;
    isSelected: boolean;
    onPick: () => void;
}

export function FamilyCard({ progress, family, isSelected, onPick }: FamilyCardProps) {
    const reached = reachedOf(progress, family);
    const isSecretNow = isSecret(family, reached);
    const isComplete = isDone(family, reached);
    const next = isComplete ? family.steps.length - 1 : reached;
    const goal = isSecretNow ? strings.hiddenGoal : family.goals[next];
    const count = family.stepLabels ? family.stepLabels[next] : `${formatCount(Math.min(valueOf(progress, family), family.steps[next]))} / ${formatCount(family.steps[next])}`;

    return (
        <button type="button" className={`ach-card v-cut ${isSelected ? "is-selected" : ""} ${isComplete ? "is-complete" : ""}`} onClick={onPick}>
            <Badge {...badgeOf(family, reached)} size="6.4rem" isSmall />
            <span className="ach-card-text">
                <b className="v-caps v-trim">{isSecretNow ? strings.hidden : family.label}</b>
                <small className="v-trim">{isComplete ? strings.complete : goal}</small>
                {!isSecretNow && (
                    <span className="ach-card-bar">
                        <Bar value={towardNext(progress, family, reached)} />
                        <i className="v-num">{isComplete ? strings.step(reached, family.steps.length) : count}</i>
                    </span>
                )}
            </span>
        </button>
    );
}
