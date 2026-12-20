import { MdCheck, MdSchedule, MdShuffle, MdToday, MdDateRange } from "react-icons/md";
import { IconButton, Progress } from "@valex/ui";
import { formatNumber, formatTime } from "../../shop/lib/format";
import { useSecondsLeft } from "../../shop/lib/useClock";
import type { Mission, Missions as MissionsData } from "../lib/types";
import { strings } from "../strings";

interface MissionListProps {
    title: string;
    list: Mission[];
    endsIn: number;
    at: number;
    onEnd: () => void;

    onSwap?: (slot: number) => void;
    canSwap?: boolean;
}

function MissionRow({ mission, canSwap, onSwap }: { mission: Mission; canSwap: boolean; onSwap?: () => void }) {
    return (
        <li className={mission.isDone ? "is-done" : ""}>
            <span className="text">{mission.text}</span>
            <span className="count v-num">{mission.isDone ? <MdCheck /> : `${formatNumber(mission.progress)} / ${formatNumber(mission.goal)}`}</span>
            <span className="xp v-num">{strings.missionXp(mission.xp)}</span>
            {onSwap && <IconButton isQuiet label={canSwap ? strings.swap : strings.noSwaps} icon={<MdShuffle />} disabled={!canSwap || mission.isDone} onClick={onSwap} />}
            <Progress value={mission.progress / Math.max(1, mission.goal)} />
        </li>
    );
}

function MissionList({ title, list, endsIn, at, onEnd, onSwap, canSwap }: MissionListProps) {
    const left = useSecondsLeft(at, endsIn, onEnd);

    return (
        <section className={`pass-missions-list v-cut ${onSwap ? "" : "is-fixed"}`}>
            <header>
                <h2 className="v-caps">{onSwap ? <MdToday /> : <MdDateRange />}{title}</h2>
                <span className="v-num"><MdSchedule />{strings.newIn(formatTime(left))}</span>
            </header>
            <ul>
                {list.map((mission, index) => <MissionRow key={mission.id} mission={mission} canSwap={canSwap === true} onSwap={onSwap && (() => onSwap(index + 1))} />)}
            </ul>
        </section>
    );
}

interface MissionsProps {
    missions: MissionsData;
    at: number;
    isBusy: boolean;
    onEnd: () => void;
    onSwap: (slot: number) => void;
}

export function Missions({ missions, at, isBusy, onEnd, onSwap }: MissionsProps) {
    return (
        <div className="pass-missions">
            <MissionList title={strings.daily} list={missions.daily} endsIn={missions.dailyEndsIn} at={at} onEnd={onEnd} onSwap={onSwap} canSwap={!isBusy && missions.rerolls > 0} />
            <MissionList title={strings.weekly} list={missions.weekly} endsIn={missions.weeklyEndsIn} at={at} onEnd={onEnd} />
        </div>
    );
}
