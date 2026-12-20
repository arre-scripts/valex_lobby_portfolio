import { LevelPlate, Progress, Stat } from "@valex/ui";
import { useAsk } from "../api";
import { formatHours } from "../time";
import { strings } from "./strings";
import type { LevelData } from "./types";
import "./level.css";

function LevelView({ level }: { level: LevelData }) {
    return (
        <section className="level-card v-cut">
            <header>
                <LevelPlate level={level.level} size="l" />
                <span className="what">
                    <h1>{strings.level(level.level)}</h1>
                    <small className="v-num">{strings.toNext(level.size - level.done, level.level + 1)}</small>
                </span>
            </header>
            <Progress value={level.done / Math.max(1, level.size)} />
            <div className="numbers">
                <Stat label={strings.totalXp} value={level.xp.toLocaleString("en-US")} />
                <Stat label={strings.played} value={formatHours(level.played)} />
            </div>
        </section>
    );
}

function MyLevel() {
    const mine = useAsk<LevelData>("valex_level", "mine");

    return mine.data ? <LevelView level={mine.data} /> : null;
}

export function LevelCard({ data }: { data?: LevelData }) {
    return data ? <LevelView level={data} /> : <MyLevel />;
}
