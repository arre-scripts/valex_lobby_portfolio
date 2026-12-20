import { MdToll } from "react-icons/md";
import { formatNumber } from "../../shop/lib/format";
import type { Item } from "../../shop/lib/types";
import { ItemArt } from "../../shop/parts/ItemArt";
import type { Reward } from "../lib/types";

export function RewardArt({ reward, item, name }: { reward: Reward; item?: Item; name: string }) {
    if (item) return <ItemArt item={item} name={name} />;

    return <span className="shop-art pass-credits"><MdToll /><b className="v-num">{formatNumber(reward.credits ?? 0)}</b></span>;
}
