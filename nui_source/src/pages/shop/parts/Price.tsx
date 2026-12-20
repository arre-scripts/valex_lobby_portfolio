import { MdToll } from "react-icons/md";
import { formatNumber } from "../lib/format";

export function Price({ value, before }: { value: number; before?: number }) {
    return (
        <span className="shop-price v-num">
            <MdToll />{formatNumber(value)}
            {before !== undefined && before > value && <s>{formatNumber(before)}</s>}
        </span>
    );
}
