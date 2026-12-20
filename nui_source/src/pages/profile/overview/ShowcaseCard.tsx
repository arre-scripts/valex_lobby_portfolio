import { MdEdit } from "react-icons/md";
import { Badge, Button, Empty, Tag } from "@valex/ui";
import { badgeOf, formatCount, reachedOf } from "../lib/achievements";
import { strings } from "../strings";
import type { Family, Progress } from "../types";

function Slot({ family, reached }: { family?: Family; reached: number }) {
    if (!family) return <div className="showcase-slot is-empty"><span className="art"><Badge icon="" size="100%" /></span></div>;

    return (
        <div className="showcase-slot">
            <span className="art"><Badge {...badgeOf(family, reached)} size="100%" /></span>
            <b className="v-caps v-trim">{family.label}</b>
            <small>{family.goals[reached - 1]}</small>
        </div>
    );
}

interface ShowcaseCardProps {
    progress: Progress;
    isMe: boolean;
    onEdit: () => void;
}

export function ShowcaseCard({ progress, isMe, onEdit }: ShowcaseCardProps) {
    const byId = new Map(progress.families.map((family) => [family.id, family]));
    const shown = progress.showcase.map((id) => byId.get(id)).filter((family): family is Family => family !== undefined);
    const slots = Array.from({ length: progress.size }, (_, index) => shown[index]);

    return (
        <section className="showcase v-cut">
            <header>
                <span className="what"><h1>{strings.showcase}</h1><small>{isMe ? strings.showcaseText : strings.showcaseTextOther}</small></span>
                <Tag tone="blue">{strings.points(formatCount(progress.points))}</Tag>
                {isMe && shown.length > 0 && <Button icon={<MdEdit />} onClick={onEdit}>{strings.edit}</Button>}
            </header>
            {shown.length === 0
                ? <Empty title={strings.noBadges} text={isMe ? strings.noBadgesText : strings.noBadgesOther} />
                : <div className="showcase-slots">{slots.map((family, index) => <Slot key={family?.id ?? index} family={family} reached={family ? reachedOf(progress, family) : 0} />)}</div>}
        </section>
    );
}
