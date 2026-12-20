import { strings } from "./strings";

export function Amount({ value }: { value: number }) {
    return (
        <b className={`elo-amount v-num ${value < 0 ? "is-loss" : "is-gain"}`}>
            {value > 0 ? `+${value}` : value}<small>{strings.elo}</small>
        </b>
    );
}
