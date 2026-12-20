import { frames, symbols } from "./shapes";

export function Emblem({ emblem, color, size = 4 }: { emblem: string; color: string; size?: number }) {
    const [frame, symbol] = emblem.split("-");
    const outline = frames[frame] ?? frames.shield;
    const style = { width: `${size}rem`, height: `${size}rem` };

    return (
        <svg className="clan-emblem" viewBox="0 0 100 100" style={style} aria-hidden>
            <path className="frame" d={outline} stroke={color} />
            <path className="inner" d={outline} stroke={color} transform="translate(50 50) scale(0.8) translate(-50 -50)" />
            <path d={symbols[symbol] ?? symbols.star} fill={color} fillRule="evenodd" transform="translate(50 51) scale(0.5) translate(-50 -50)" />
        </svg>
    );
}
