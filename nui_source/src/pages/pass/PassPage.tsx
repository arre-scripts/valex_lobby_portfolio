import { useEffect, useState } from "react";
import { Empty, Hint, Keys } from "@valex/ui";
import { useShop, type ShopData } from "../shop/lib/useShop";
import { Stage } from "../shop/parts/Stage";
import { Status } from "../shop/parts/Status";
import { readyList, rewardState } from "./lib/rewards";
import type { Line, PassState, Picked, Season } from "./lib/types";
import { usePass, type Pass } from "./lib/usePass";
import { Missions } from "./parts/Missions";
import { PremiumDialog } from "./parts/PremiumDialog";
import { RewardArt } from "./parts/RewardArt";
import { RewardDetails } from "./parts/RewardDetails";
import { SeasonHeader } from "./parts/SeasonHeader";
import { Track } from "./parts/Track";
import { strings } from "./strings";
import "../shop/shop.css";
import "./pass.css";

const keys = [
    { key: "Esc", label: strings.close },
    { key: "Arrows", label: strings.move },
    { key: "Enter", label: strings.claimKey },
];

const firstPicked = (state: PassState): Picked => readyList(state)[0] ?? { level: Math.max(1, Math.min(state.level, state.track?.length ?? 1)), line: "free" };

function useTrackKeys(state: PassState, picked: Picked, onPick: (picked: Picked) => void, onClaim: () => void) {
    useEffect(() => {
        const onKey = (event: KeyboardEvent) => {
            if (event.defaultPrevented || document.activeElement instanceof HTMLInputElement) return;

            const count = state.track?.length ?? 0;
            const step = { ArrowLeft: -1, ArrowRight: 1 }[event.key];
            const line: Line | undefined = { ArrowUp: "free" as const, ArrowDown: "premium" as const }[event.key];

            if (step) onPick({ ...picked, level: Math.min(count, Math.max(1, picked.level + step)) });
            if (line) onPick({ ...picked, line });
            if (event.key === "Enter") onClaim();
            if (step || line || event.key === "Enter") event.preventDefault();
        };

        window.addEventListener("keydown", onKey);

        return () => window.removeEventListener("keydown", onKey);
    }, [state, picked, onPick, onClaim]);
}

interface ContentProps {
    pass: Pass;
    state: PassState;
    season: Season;
    data: ShopData;
}

function Content({ pass, state, season, data }: ContentProps) {
    const [picked, setPicked] = useState(() => firstPicked(state));
    const [again, setAgain] = useState(0);
    const [isAsking, setAsking] = useState(false);

    const reward = state.track?.[picked.level - 1]?.[picked.line] ?? {};
    const item = data.itemById.get(reward.item ?? "");
    const pickedState = rewardState(state, picked.level, picked.line);
    const ready = readyList(state).length;

    const pick = (next: Picked) => {
        setPicked(next);
        pass.clear();
    };

    const claim = () => {
        if (pickedState === "ready" && !pass.isBusy) void pass.act("claim", picked);
    };

    useTrackKeys(state, picked, pick, claim);

    return (
        <div className="shop pass">
            <div className="shop-main pass-main">
                <SeasonHeader state={state} season={season} at={pass.at} ready={ready} isBusy={pass.isBusy} onEnd={pass.load} onPremium={() => setAsking(true)} onClaimAll={() => void pass.act("claimAll")} />
                {season.state === "preview" && <Hint kind="warning">{strings.previewText}</Hint>}
                {state.isStale && <Hint kind="warning">{strings.stale}</Hint>}
                <Track state={state} itemById={data.itemById} name={data.name} picked={picked} onPick={pick} />
                {state.missions && <Missions missions={state.missions} at={pass.at} isBusy={pass.isBusy} onEnd={pass.load} onSwap={(slot) => void pass.act("reroll", { slot })} />}
                <Keys items={keys} />
            </div>
            <Stage playCount={again} itemId={item?.id} fallback={<RewardArt reward={reward} item={item} name={data.name} />}>
                <RewardDetails
                    picked={picked}
                    reward={reward}
                    item={item}
                    state={pickedState}
                    isBusy={pass.isBusy}
                    error={pass.error}
                    notice={pass.notice}
                    onClaim={claim}
                    onPremium={() => setAsking(true)}
                    onAgain={() => setAgain(again + 1)}
                />
            </Stage>
            {isAsking && <PremiumDialog state={state} season={season} itemById={data.itemById} name={data.name} onBuy={() => void pass.act("buyPremium", { price: season.price })} onClose={() => setAsking(false)} />}
        </div>
    );
}

export function PassPage() {
    const pass = usePass();
    const shop = useShop();
    const state = pass.state;

    if (!state || !shop.data) return <Status hasFailed={pass.hasFailed || shop.hasFailed} onRetry={() => { pass.load(); shop.load(); }} />;
    if (!state.season) return <div className="shop-status"><Empty title={strings.noSeason} text={strings.noSeasonText} /></div>;

    return <Content pass={pass} state={state} season={state.season} data={shop.data} />;
}
