import type { CSSProperties } from "react";
import { MdSportsEsports } from "react-icons/md";
import { Picture, Tag } from "@valex/ui";
import { strings } from "../strings";
import type { ModeCard } from "../types";

interface ModeGridProps {
    modes: ModeCard[];

    currentMode?: string;
    busy?: string;
    onPick: (mode: string) => void;
}

const tagTone = { new: "green", popular: "blue", early: "orange" } as const;

export function ModeGrid({ modes, currentMode, busy, onPick }: ModeGridProps) {
    const style = { "--columns": Math.max(1, Math.ceil(modes.length / 2)) } as CSSProperties;

    return (
        <div className="mode-cards" style={style}>
            {modes.map((mode) => (
                <button
                    key={mode.id}
                    type="button"
                    className={`mode-card v-cut ${mode.id === currentMode ? "is-current" : ""}`}
                    disabled={busy !== undefined}
                    onClick={() => onPick(mode.id)}
                >
                    <span className="picture"><Picture src={mode.picture} label={mode.label} /></span>
                    {mode.tag && <Tag tone={tagTone[mode.tag]}>{strings.featured.tags[mode.tag]}</Tag>}
                    <span className="body">
                        <span className="mark"><MdSportsEsports /></span>
                        <h3>{mode.label}</h3>
                        <span className="mode-text">{mode.description}</span>
                    </span>
                </button>
            ))}
        </div>
    );
}
