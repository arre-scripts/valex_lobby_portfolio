const count = 23;

function makeBars(seed: string): number[] {
    let hash = 0;

    for (const letter of seed) hash = (hash * 31 + letter.charCodeAt(0)) >>> 0;

    return Array.from({ length: count }, (_, index) => {
        hash = (hash * 1103515245 + 12345) >>> 0;

        return Math.max(0.06, (0.35 + ((hash >>> 8) % 100) / 154) * Math.exp(-index / 11) * Math.min(1, (index + 1) / 3));
    });
}

export function Waveform({ seed }: { seed: string }) {
    return (
        <svg className="shop-wave" viewBox={`0 0 ${count * 2 - 1} 24`} aria-hidden>
            {makeBars(seed).map((height, index) => <rect key={index} x={index * 2} y={12 - height * 12} width="1" height={height * 24} />)}
        </svg>
    );
}
