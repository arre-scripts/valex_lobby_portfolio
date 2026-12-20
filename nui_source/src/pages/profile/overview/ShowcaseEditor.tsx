import { useState } from "react";
import { MdChevronLeft, MdChevronRight, MdClose } from "react-icons/md";
import { Badge, Button, Hint, IconButton, Window } from "@valex/ui";
import { ask } from "../../../lobby/api";
import { badgeOf, reachedOf } from "../lib/achievements";
import { strings } from "../strings";
import type { Family, Progress } from "../types";

interface EditorProps {
    progress: Progress;

    onDone: (saved?: Progress) => void;
}

function Picked({ family, progress, onMove, onRemove }: { family: Family; progress: Progress; onMove: (by: number) => void; onRemove: () => void }) {
    return (
        <li>
            <Badge {...badgeOf(family, reachedOf(progress, family))} size="7.2rem" />
            <b className="v-trim">{family.label}</b>
            <span className="tools">
                <IconButton isQuiet label={strings.moveLeft} icon={<MdChevronLeft />} onClick={() => onMove(-1)} />
                <IconButton isQuiet label={strings.remove} icon={<MdClose />} onClick={onRemove} />
                <IconButton isQuiet label={strings.moveRight} icon={<MdChevronRight />} onClick={() => onMove(1)} />
            </span>
        </li>
    );
}

export function ShowcaseEditor({ progress, onDone }: EditorProps) {

    const [ids, setIds] = useState(progress.showcase);
    const [error, setError] = useState<string>();
    const [isSaving, setSaving] = useState(false);
    const earned = progress.families.filter((family) => reachedOf(progress, family) > 0);
    const byId = new Map(earned.map((family) => [family.id, family]));

    const toggle = (id: string) => setIds((list) => (list.includes(id) ? list.filter((each) => each !== id) : list.length < progress.size ? [...list, id] : list));
    const move = (index: number, by: number) => setIds((list) => {
        const next = [...list];
        const to = Math.max(0, Math.min(list.length - 1, index + by));

        [next[index], next[to]] = [next[to], next[index]];

        return next;
    });

    const save = async () => {
        setSaving(true);

        const result = await ask<{ showcase: string[]; isPicked: boolean }>("valex_achievements", "setShowcase", { ids });

        setSaving(false);
        if (!result.data) return setError(result.error);

        onDone({ ...progress, showcase: Array.isArray(result.data.showcase) ? result.data.showcase : [], isPicked: result.data.isPicked });
    };

    const footer = <><Button onClick={() => onDone()}>{strings.cancel}</Button><Button kind="primary" disabled={isSaving} onClick={() => void save()}>{isSaving ? strings.saving : strings.save}</Button></>;

    return (
        <div className="v-dialog showcase-editor">
            <Window title={strings.editTitle} onClose={() => onDone()} footer={footer}>
                <p>{strings.editText(progress.size)} <b className="v-num">{strings.picked(ids.length, progress.size)}</b></p>
                <ol className="picked">
                    {ids.map((id, index) => byId.has(id) && <Picked key={id} family={byId.get(id) as Family} progress={progress} onMove={(by) => move(index, by)} onRemove={() => toggle(id)} />)}
                    {Array.from({ length: Math.max(0, progress.size - ids.length) }, (_, index) => <li key={`empty-${index}`} className="is-empty"><Badge icon="" size="7.2rem" /></li>)}
                </ol>
                <h3 className="v-caps">{strings.earned}</h3>
                <div className="earned">
                    {earned.map((family) => (
                        <button key={family.id} type="button" className={ids.includes(family.id) ? "is-picked" : ""} title={family.label} onClick={() => toggle(family.id)}>
                            <Badge {...badgeOf(family, reachedOf(progress, family))} size="5.6rem" isSmall />
                        </button>
                    ))}
                </div>
                {error && <Hint kind="error">{error}</Hint>}
            </Window>
        </div>
    );
}
