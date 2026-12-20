import { strings } from "../strings";
import { Emblem } from "./Emblem";

interface LookPickerProps {
    colors: string[];
    frames: string[];
    symbols: string[];
    color: string;
    emblem: string;
    onColor: (color: string) => void;
    onEmblem: (emblem: string) => void;
}

export function LookPicker({ colors, frames, symbols, color, emblem, onColor, onEmblem }: LookPickerProps) {
    const [frame, symbol] = emblem.split("-");

    return (
        <div className="look-picker">
            <label className="field-label v-caps">{strings.fieldColor}</label>
            <div className="swatches">
                {colors.map((entry) => (
                    <button key={entry} type="button" aria-label={entry} aria-pressed={entry === color} className={entry === color ? "is-active" : ""} style={{ background: entry }} onClick={() => onColor(entry)} />
                ))}
            </div>
            <label className="field-label v-caps">{strings.fieldFrame}</label>
            <div className="shape-picks">
                {frames.map((entry) => (
                    <button key={entry} type="button" aria-label={entry} className={entry === frame ? "is-active" : ""} onClick={() => onEmblem(`${entry}-${symbol}`)}>
                        <Emblem emblem={`${entry}-${symbol}`} color={entry === frame ? color : "rgb(140, 142, 144)"} size={3.2} />
                    </button>
                ))}
            </div>
            <label className="field-label v-caps">{strings.fieldSymbol}</label>
            <div className="shape-picks">
                {symbols.map((entry) => (
                    <button key={entry} type="button" aria-label={entry} className={entry === symbol ? "is-active" : ""} onClick={() => onEmblem(`${frame}-${entry}`)}>
                        <Emblem emblem={`${frame}-${entry}`} color={entry === symbol ? color : "rgb(140, 142, 144)"} size={3.2} />
                    </button>
                ))}
            </div>
        </div>
    );
}
