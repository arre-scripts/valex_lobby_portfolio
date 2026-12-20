import { useEffect } from "react";
import { Button, Window } from "@valex/ui";
import type { Item } from "../../shop/lib/types";
import { unlockedByPremium } from "../lib/rewards";
import type { PassState, Season } from "../lib/types";
import { strings } from "../strings";
import { RewardArt } from "./RewardArt";

interface PremiumDialogProps {
    state: PassState;
    season: Season;
    itemById: Map<string, Item>;
    name: string;
    onBuy: () => void;
    onClose: () => void;
}

export function PremiumDialog({ state, season, itemById, name, onBuy, onClose }: PremiumDialogProps) {
    const levels = unlockedByPremium(state);
    const track = state.track ?? [];
    const credits = levels.reduce((sum, level) => sum + (track[level - 1]?.premium.credits ?? 0), 0);
    const later = track.length - state.level;
    const left = state.credits - season.price;
    const canBuy = left >= 0;

    const confirm = () => {
        if (!canBuy) return;

        onClose();
        onBuy();
    };

    useEffect(() => {
        const onKey = (event: KeyboardEvent) => {
            if (event.key === "Enter") confirm();
            if (event.key === "Escape") onClose();
            if (event.key === "Enter" || event.key === "Escape") event.preventDefault();
        };

        window.addEventListener("keydown", onKey, true);

        return () => window.removeEventListener("keydown", onKey, true);
    });

    const footer = (
        <>
            <Button onClick={onClose}>{strings.cancel}</Button>
            <Button kind="primary" disabled={!canBuy} onClick={confirm}>{strings.buy}</Button>
        </>
    );

    return (
        <div className="v-dialog">
            <Window title={strings.buyTitle} onClose={onClose} footer={footer} style={{ width: "76rem" }}>
                <p>{canBuy ? strings.buyText(season.price, left) : strings.buyMissing(-left)}</p>
                <p className="v-muted">{strings.unlocksNow(levels.length)} {credits > 0 && strings.unlocksCredits(credits)}</p>
                {levels.length > 0 && (
                    <ul className="pass-unlocks">
                        {levels.map((level) => {
                            const reward = track[level - 1].premium;
                            const item = itemById.get(reward.item ?? "");

                            return <li key={level} title={item?.label ?? strings.credits(reward.credits ?? 0)}><RewardArt reward={reward} item={item} name={name} /><b className="v-num">{level}</b></li>;
                        })}
                    </ul>
                )}
                {later > 0 && <p className="v-dim">{strings.unlocksLater(later)}</p>}
            </Window>
        </div>
    );
}
