import { type CSSProperties } from "react";

const flakes = Array.from({ length: 70 }, (_, index) => ({
    id: index,
    left: Math.random() * 100,
    size: 0.25 + Math.random() * 0.45,
    duration: 9 + Math.random() * 12,
    delay: -Math.random() * 20,
    drift: (Math.random() - 0.5) * 8,
    opacity: 0.35 + Math.random() * 0.55,
}));

export function Snow() {
    return (
        <div className="xmas-snow" aria-hidden="true">
            {flakes.map((flake) => (
                <i
                    key={flake.id}
                    style={{
                        left: `${flake.left}%`,
                        width: `${flake.size}rem`,
                        height: `${flake.size}rem`,
                        opacity: flake.opacity,
                        animationDuration: `${flake.duration}s`,
                        animationDelay: `${flake.delay}s`,
                        "--drift": `${flake.drift}rem`,
                    } as CSSProperties}
                />
            ))}
        </div>
    );
}
