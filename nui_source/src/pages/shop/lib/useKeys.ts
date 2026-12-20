import { useEffect, type RefObject } from "react";

const directions: Record<string, [number, number]> = {
    ArrowUp: [0, -1],
    ArrowDown: [0, 1],
    ArrowLeft: [-1, 0],
    ArrowRight: [1, 0],
};

function findNext(controls: HTMLElement[], from: Element, [dx, dy]: [number, number]): HTMLElement | undefined {
    const start = from.getBoundingClientRect();
    let next: HTMLElement | undefined;
    let lowest = Infinity;

    for (const control of controls) {
        const rect = control.getBoundingClientRect();
        const x = rect.left + rect.width / 2 - start.left - start.width / 2;
        const y = rect.top + rect.height / 2 - start.top - start.height / 2;
        const ahead = x * dx + y * dy;
        const cost = ahead + (Math.abs(x * dy) + Math.abs(y * dx)) * 2;

        if (control === from || ahead <= 1 || cost >= lowest) continue;

        next = control;
        lowest = cost;
    }

    return next;
}

export function useKeys(root: RefObject<HTMLElement>, onStep: (step: number) => void): void {
    useEffect(() => {
        const onKey = (event: KeyboardEvent) => {
            if (!root.current || event.defaultPrevented || document.activeElement instanceof HTMLInputElement) return;

            const step = { q: -1, e: 1 }[event.key.toLowerCase()];
            const direction = directions[event.key];

            if (step) onStep(step);
            if (!direction) return;

            const active = document.activeElement;
            const controls = [...root.current.querySelectorAll<HTMLElement>("button:not(:disabled)")];
            const next = active && root.current.contains(active) ? findNext(controls, active, direction) : controls[0];

            event.preventDefault();
            next?.focus();
            next?.scrollIntoView({ block: "nearest" });
        };

        window.addEventListener("keydown", onKey);

        return () => window.removeEventListener("keydown", onKey);
    }, [root, onStep]);
}
