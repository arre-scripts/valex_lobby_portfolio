import { MdCheck, MdLock } from "react-icons/md";
import { Pick } from "@valex/ui";
import type { Item } from "../../shop/lib/types";
import { RarityTag } from "../../shop/parts/RarityTag";
import type { Reward, RewardState } from "../lib/types";
import { strings } from "../strings";
import { RewardArt } from "./RewardArt";

interface RewardCardProps {
    level: number;
    reward: Reward;
    item?: Item;
    name: string;
    state: RewardState;
    isSelected: boolean;
    onPick: () => void;
}

function StateLine({ state, level }: { state: RewardState; level: number }) {
    if (state === "claimed") return <span className="pass-state"><MdCheck />{strings.claimed}</span>;
    if (state === "ready") return <span className="pass-state is-ready">{strings.ready}</span>;

    return <span className="pass-state is-locked"><MdLock />{state === "premium" ? strings.premium : strings.reachLevel(level)}</span>;
}

export function RewardCard({ level, reward, item, name, state, isSelected, onPick }: RewardCardProps) {
    const title = item?.label ?? strings.credits(reward.credits ?? 0);

    return (
        <div className={`pass-card is-${state}`} data-level={level}>
            <Pick title={title} rarity={item?.rarity} isSelected={isSelected} tag={<>{item && <RarityTag rarity={item.rarity} />}<RewardArt reward={reward} item={item} name={name} /></>} onClick={onPick}>
                <StateLine state={state} level={level} />
            </Pick>
        </div>
    );
}
