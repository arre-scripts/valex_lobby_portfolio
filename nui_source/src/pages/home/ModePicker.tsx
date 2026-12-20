import { useEffect, useRef } from "react";
import { MdApps, MdCheck } from "react-icons/md";
import { Picture, Tag } from "@valex/ui";
import type { ModeCard } from "../../lobby/types";
import { strings } from "./strings";

interface ModePickerProps {
    modes: ModeCard[];
    featured: string[];
    selected?: string;
    onPick: (id: string) => void;
    onAllModes: () => void;
    onClose: () => void;
}

function ModeTag({ mode, isFeatured }: { mode: ModeCard; isFeatured: boolean }) {
    if (isFeatured) return <Tag tone="blue">{strings.featured}</Tag>;
    if (mode.tag) return <Tag>{strings[mode.tag]}</Tag>;

    return null;
}

export function ModePicker({ modes, featured, selected, onPick, onAllModes, onClose }: ModePickerProps) {
    const box = useRef<HTMLDivElement>(null);

    useEffect(() => {
        (box.current?.querySelector<HTMLButtonElement>(".mode-option.is-selected") ?? box.current?.querySelector<HTMLButtonElement>(".mode-option"))?.focus();
    }, []);

    useEffect(() => {
        const onKey = (event: KeyboardEvent) => {
            if (event.key === "Escape") {
                event.preventDefault();
                onClose();
                return;
            }

            const step = event.key === "ArrowUp" ? -1 : event.key === "ArrowDown" ? 1 : 0;
            const rows = [...(box.current?.querySelectorAll<HTMLButtonElement>(".mode-option") ?? [])];

            if (!step || rows.length === 0) return;

            event.preventDefault();
            const at = rows.indexOf(document.activeElement as HTMLButtonElement);

            rows[at < 0 ? 0 : Math.min(rows.length - 1, Math.max(0, at + step))].focus();
        };

        const onDown = (event: MouseEvent) => {
            const target = event.target as Node;

            if (!box.current?.contains(target) && !box.current?.parentElement?.querySelector(".mode-change")?.contains(target)) onClose();
        };

        window.addEventListener("keydown", onKey, true);
        window.addEventListener("mousedown", onDown, true);

        return () => {
            window.removeEventListener("keydown", onKey, true);
            window.removeEventListener("mousedown", onDown, true);
        };
    }, [onClose]);

    return (
        <div className="mode-popover" ref={box} role="listbox" aria-label={strings.chooseMode}>
            <ul>
                {modes.map((mode) => {
                    const isSelected = mode.id === selected;

                    return (
                        <li key={mode.id}>
                            <button type="button" role="option" aria-selected={isSelected} className={`mode-option ${isSelected ? "is-selected" : ""}`} onClick={() => onPick(mode.id)}>
                                <span className="thumb"><Picture src={mode.picture} label={mode.label} /></span>
                                <span className="what">
                                    <b className="v-trim">{mode.label}</b>
                                    <small className="players v-num"><i />{mode.id === "ranked" ? strings.searchingCount(mode.players) : strings.playing(mode.players)}</small>
                                </span>
                                <ModeTag mode={mode} isFeatured={featured.includes(mode.id)} />
                                {isSelected && <MdCheck className="check" />}
                            </button>
                        </li>
                    );
                })}
            </ul>
            <button type="button" className="mode-all v-caps" onClick={onAllModes}><MdApps />{strings.allModes}</button>
        </div>
    );
}
