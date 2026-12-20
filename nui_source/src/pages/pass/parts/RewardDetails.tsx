import { MdRefresh } from "react-icons/md";
import { Button, Hint, Tag } from "@valex/ui";
import type { Item } from "../../shop/lib/types";
import { RarityTag } from "../../shop/parts/RarityTag";
import { strings as shopStrings } from "../../shop/strings";
import type { Picked, Reward, RewardState } from "../lib/types";
import { strings } from "../strings";

interface RewardDetailsProps {
    picked: Picked;
    reward: Reward;
    item?: Item;
    state: RewardState;
    isBusy: boolean;
    error?: string;
    notice?: string;
    onClaim: () => void;
    onPremium: () => void;
    onAgain: () => void;
}

const stateText = (state: RewardState, level: number) => ({ claimed: strings.claimed, ready: strings.ready, locked: strings.reachLevel(level), premium: strings.needsPremium })[state];

export function RewardDetails({ picked, reward, item, state, isBusy, error, notice, onClaim, onPremium, onAgain }: RewardDetailsProps) {
    const isPlayed = item?.kind === "emote" || item?.kind === "effect" || item?.kind === "sound";

    return (
        <section className="shop-details v-cut">
            <div className="tags">
                <Tag tone={picked.line === "premium" ? "blue" : "grey"}>{picked.line === "premium" ? strings.premium : strings.free}</Tag>
                <Tag>{strings.levelShort(picked.level)}</Tag>
                {item && <RarityTag rarity={item.rarity} />}
                {item && <Tag>{shopStrings.kinds[item.kind]}</Tag>}
            </div>
            <h2>{item?.label ?? strings.credits(reward.credits ?? 0)}</h2>
            <p className="v-muted">{item ? shopStrings.explains[item.kind] : strings.creditsText}</p>
            <p className={`pass-detail-state is-${state}`}>{stateText(state, picked.level)}</p>
            {error && <Hint kind="error">{error}</Hint>}
            {notice && <Hint>{notice}</Hint>}
            <div className="actions">
                {state === "premium"
                    ? <Button kind="primary" isLarge disabled={isBusy} onClick={onPremium}>{strings.getPremium}</Button>
                    : <Button kind="primary" isLarge disabled={isBusy || state !== "ready"} onClick={onClaim}>{state === "claimed" ? strings.claimed : strings.claim}</Button>}
                {isPlayed && <Button kind="quiet" isLarge icon={<MdRefresh />} onClick={onAgain}>{strings.again}</Button>}
            </div>
        </section>
    );
}
