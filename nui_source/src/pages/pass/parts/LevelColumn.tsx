import type { Item } from "../../shop/lib/types";
import { rewardState } from "../lib/rewards";
import type { Line, PassState, Picked, TrackLevel } from "../lib/types";
import { RewardCard } from "./RewardCard";

interface LevelColumnProps {
    level: number;
    entry: TrackLevel;
    state: PassState;
    itemById: Map<string, Item>;
    name: string;
    picked: Picked;
    onPick: (picked: Picked) => void;
}

const fillOf = (state: PassState, level: number) => (level <= state.level ? 1 : level === state.level + 1 ? state.done / Math.max(1, state.size) : 0);

export function LevelColumn({ level, entry, state, itemById, name, picked, onPick }: LevelColumnProps) {
    const isCurrent = level === state.level;

    return (
        <div className={`pass-level ${level <= state.level ? "is-reached" : ""} ${isCurrent ? "is-current" : ""}`}>
            <header>
                <b className="v-num">{level}</b>
                <span className="pass-rail"><i style={{ transform: `scaleX(${fillOf(state, level)})` }} /></span>
            </header>
            {(["free", "premium"] as Line[]).map((line) => (
                <RewardCard
                    key={line}
                    level={level}
                    reward={entry[line]}
                    item={itemById.get(entry[line].item ?? "")}
                    name={name}
                    state={rewardState(state, level, line)}
                    isSelected={picked.level === level && picked.line === line}
                    onPick={() => onPick({ level, line })}
                />
            ))}
        </div>
    );
}
