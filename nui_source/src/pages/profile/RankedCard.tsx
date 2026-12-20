import { Stat } from "@valex/ui";
import { TierBadge } from "../../lobby/TierBadge";
import type { ProfileData } from "./types";
import { strings } from "./strings";

export function RankedCard({ state, isMe }: { state?: ProfileData["ranked"]; isMe: boolean }) {
    if (!state) return null;

    return (
        <section className="ranked-card v-cut">
            <header><h1>{strings.ranked}</h1><TierBadge tier={state.tier} color={state.tierColor} /></header>
            {state.matches === 0 && <small>{isMe ? strings.unranked : strings.unrankedOther}</small>}
            <div className="numbers">
                <Stat label={strings.rating} value={state.rating} />
                <Stat label={strings.peak} value={state.peak} />
                <Stat label={strings.record} value={`${state.wins} / ${state.losses}`} />
                <Stat label={strings.matches} value={state.matches} />
            </div>
        </section>
    );
}
