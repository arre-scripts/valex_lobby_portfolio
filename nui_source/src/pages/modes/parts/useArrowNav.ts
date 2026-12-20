import { useEffect, type RefObject } from "react";

const directions: Record<string, [number, number]> = {
    ArrowUp: [0, -1],
    ArrowDown: [0, 1],
    ArrowLeft: [-1, 0],
    ArrowRight: [1, 0],
};

const centre = (element: Element) => {
    const rect = element.getBoundingClientRect();

    return [rect.left + rect.width / 2, rect.top + rect.height / 2];
};

function nearest(items: HTMLElement[], from: Element, [dx, dy]: [number, number]): HTMLElement | undefined {
    const [fx, fy] = centre(from);
    let best: HTMLElement | undefined;
    let bestScore = Infinity;

    for (const item of items) {
        const [x, y] = centre(item);
        const along = (x - fx) * dx + (y - fy) * dy;
        const across = Math.abs((x - fx) * dy) + Math.abs((y - fy) * dx);
        const score = along + across * 2;

        if (item !== from && along > 1 && score < bestScore) {
            best = item;
            bestScore = score;
        }
    }

    return best;
}

export function useArrowNav(root: RefObject<HTMLElement>): void {
    useEffect(() => {
        const onKey = (event: KeyboardEvent) => {
            const direction = directions[event.key];
            const container = root.current;

            if (!direction || event.defaultPrevented || !container) return;

            const active = document.activeElement;
            const isTyping = active instanceof HTMLInputElement;

            if (isTyping && direction[0] !== 0) return;

            const items = [...container.querySelectorAll<HTMLElement>("button:not(:disabled), input")].filter((item) => item.offsetParent !== null);
            const next = active && container.contains(active) ? nearest(items, active, direction) : items[0];

            event.preventDefault();
            next?.focus();
            next?.scrollIntoView({ block: "nearest" });
        };

        window.addEventListener("keydown", onKey);

        return () => window.removeEventListener("keydown", onKey);
    }, [root]);
}
