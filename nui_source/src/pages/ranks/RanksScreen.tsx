import { useEffect, useState, type RefObject } from "react";
import { Button, Empty, Hint, Keys, Tabs, type Choice } from "@valex/ui";
import { CompareTable } from "./CompareTable";
import { asList } from "./format";
import { strings } from "./strings";
import { TierCard } from "./TierCard";
import type { RanksState } from "./types";
import { useRanks } from "./useRanks";
import { YourRank } from "./YourRank";
import "./ranks.css";

interface RanksScreenProps<T extends string> {
    tabs: Choice<T>[];
    onTab: (tab: T) => void;

    root: RefObject<HTMLDivElement>;
}

const keys = [{ key: "Esc", label: strings.keys.close }, { key: "Q E", label: strings.keys.tab }];

function useNow(state: RanksState | undefined, at: number) {
    const [, setTick] = useState(0);

    useEffect(() => {
        const timer = window.setInterval(() => setTick((tick) => tick + 1), 60000);

        return () => window.clearInterval(timer);
    }, []);

    return (state?.now ?? 0) + Math.floor((Date.now() - at) / 1000);
}

function markOf(state: RanksState, rank: string) {
    const index = state.stretches.findIndex((stretch) => stretch.rank === rank);

    return index === 0 ? "yours" : index === 1 ? "next" : index > 1 ? "waits" : undefined;
}

export function RanksScreen<T extends string>({ tabs, onTab, root }: RanksScreenProps<T>) {
    const ranks = useRanks();
    const raw = ranks.state;
    const state = raw && { ...raw, stretches: asList(raw.stretches), looks: asList(raw.looks), tiers: asList(raw.tiers) };
    const now = useNow(state, ranks.at);

    return (
        <div className="shop ranks" ref={root}>
            <div className="shop-main">
                <Tabs isHanging items={tabs} value={"ranks" as T} onChange={onTab} />
                {state ? (
                    <div className="ranks-view">
                        <header><h1>{strings.title}</h1><p>{strings.intro}</p>{ranks.error && <Hint kind="error">{ranks.error}</Hint>}</header>
                        <div className="rank-cards">
                            {state.tiers.map((tier, index) => <TierCard key={tier.id} tier={tier} below={state.tiers[index - 1]} looks={state.looks} mark={markOf(state, tier.id)} store={state.store} />)}
                        </div>
                        <CompareTable tiers={state.tiers} looks={state.looks} perDay={state.lobbiesPerDay} current={state.current} />
                    </div>
                ) : (
                    <Empty title={ranks.hasFailed ? strings.failed : strings.loading}>{ranks.hasFailed && <Button onClick={ranks.load}>{strings.retry}</Button>}</Empty>
                )}
                <Keys items={keys} />
            </div>
            {state ? <YourRank state={state} now={now} onWear={ranks.wear} /> : <aside className="rank-mine" />}
        </div>
    );
}
