import type { CSSProperties } from "react";
import { MdPayments, MdSchedule } from "react-icons/md";
import { Empty, Hint } from "@valex/ui";
import { LookList } from "./LookList";
import { strings } from "./strings";
import type { RanksState } from "./types";

interface YourRankProps {
    state: RanksState;

    now: number;
    onWear: (id: string, isOn: boolean) => void;
}

export function YourRank({ state, now, onWear }: YourRankProps) {
    const tierOf = (id?: string) => state.tiers.find((tier) => tier.id === id);
    const [running, ...later] = state.stretches;
    const tier = tierOf(running?.rank);
    const lines = [
        ...later.map((stretch) => strings.after(tierOf(stretch.rank)?.label ?? stretch.rank, stretch.endsAt && stretch.endsAt - stretch.startsAt)),
        state.lobbiesLeft === undefined ? strings.lobbiesFree : strings.lobbiesLeft(state.lobbiesLeft, state.lobbiesPerDay),
    ];

    return (
        <aside className="rank-mine">
            <h1>{strings.yourRank}</h1>
            {tier ? (
                <section className="rank-now v-cut" style={{ "--tier": tier.color } as CSSProperties}>
                    <h2 className="v-caps">{tier.label}</h2>
                    <p><MdSchedule />{running.endsAt ? `${strings.until(running.endsAt)} · ${strings.left(running.endsAt - now)}` : strings.forGood}</p>
                    {state.nextCredits && <p><MdPayments />{strings.nextCredits(tier.perks.credits ?? 0, state.nextCredits - now)}</p>}
                    {!state.creditsOn && <p className="is-dim"><MdPayments />{strings.creditsOff}</p>}
                </section>
            ) : (
                <Empty title={strings.noRank} text={strings.noRankText} />
            )}
            <ul className="rank-lines">{lines.map((line) => <li key={line}>{line}</li>)}</ul>
            <h1>{strings.looks}</h1>
            <LookList looks={state.looks} tiers={state.tiers} level={tier?.level ?? 0} onWear={onWear} />
            <Hint>{strings.fair}</Hint>
        </aside>
    );
}
