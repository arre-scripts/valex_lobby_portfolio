import { useEffect, useState } from "react";

export function useSecondsLeft(at: number, seconds: number, onEnd?: () => void): number {
    const [now, setNow] = useState(Date.now);
    const left = Math.max(0, Math.ceil(seconds - (now - at) / 1000));
    const isOver = left === 0;

    useEffect(() => {
        if (isOver) {
            onEnd?.();

            return;
        }

        const timer = window.setInterval(() => setNow(Date.now()), 1000);

        return () => window.clearInterval(timer);
    }, [isOver, at]);

    return left;
}
