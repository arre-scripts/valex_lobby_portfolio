import { MdBolt, MdSchedule, MdWorkspacePremium } from "react-icons/md";
import { Button, Picture, Progress, Tag } from "@valex/ui";
import { formatNumber, formatTime } from "../../shop/lib/format";
import { useSecondsLeft } from "../../shop/lib/useClock";
import type { PassState, Season } from "../lib/types";
import { strings } from "../strings";

const base = import.meta.env.DEV ? "/@fs/home/fivem/server-data-valex/resources/[valex]/valex_pass/images/" : "https://cfx-nui-valex_pass/images/";

function TimeLeft({ season, at, onEnd }: { season: Season; at: number; onEnd: () => void }) {
    const left = useSecondsLeft(at, season.endsIn ?? 0, onEnd);

    if (season.state === "preview") return <Tag tone="orange">{strings.preview}</Tag>;

    return <span className="pass-time"><MdSchedule />{strings.endsIn(formatTime(left))}</span>;
}

interface SeasonHeaderProps {
    state: PassState;
    season: Season;
    at: number;
    ready: number;
    isBusy: boolean;
    onEnd: () => void;
    onPremium: () => void;
    onClaimAll: () => void;
}

export function SeasonHeader({ state, season, at, ready, isBusy, onEnd, onPremium, onClaimAll }: SeasonHeaderProps) {
    const isMax = state.level >= (state.track?.length ?? 0);

    return (
        <header className="pass-head v-cut">
            <span className="pass-head-art"><Picture src={`${base}${season.picture}.webp`} label="" /></span>
            <div className="pass-title">
                <small className="v-caps">{strings.kicker}</small>
                <h1>{season.name}</h1>
                <TimeLeft season={season} at={at} onEnd={onEnd} />
            </div>
            <div className="pass-level-now">
                <span className="v-caps">{strings.level}</span>
                <b className="v-num">{state.level}</b>
            </div>
            <div className="pass-progress">
                <div className="row">
                    <span className="v-num">{strings.xp(state.done, state.size)}</span>
                    {state.multiplier > 1 && <Tag tone="green"><MdBolt />{strings.multiplier(state.multiplier)}</Tag>}
                </div>
                <Progress value={state.done / Math.max(1, state.size)} />
                <small>{isMax ? strings.past(state.track?.length ?? 0, state.extraCredits) : strings.totalXp(state.xp)}</small>
            </div>
            <div className="pass-actions">
                {state.premium
                    ? <Tag tone="blue"><MdWorkspacePremium />{strings.premiumOn}</Tag>
                    : <Button icon={<MdWorkspacePremium />} disabled={isBusy} onClick={onPremium}>{strings.getPremium}<small className="v-num">{formatNumber(season.price)}</small></Button>}
                <Button disabled={isBusy || ready === 0} onClick={onClaimAll}>{strings.claimAll(ready)}</Button>
            </div>
        </header>
    );
}
