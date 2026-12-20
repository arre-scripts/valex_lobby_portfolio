import { useEffect } from "react";
import type { Drill } from "../types";

export function useDrillKeys(drills: Drill[], selected: Drill, onSelect: (id: string) => void, onStart: (drill: Drill) => void) {
    useEffect(() => {
        const onKey = (event: KeyboardEvent) => {
            const step = { ArrowUp: -1, ArrowDown: 1 }[event.key];
            const isOnControl = document.activeElement instanceof HTMLButtonElement || document.activeElement instanceof HTMLInputElement;

            if (event.key === "Enter" && !isOnControl) return onStart(selected);
            if (!step) return;

            const index = drills.indexOf(selected);

            event.preventDefault();
            onSelect(drills[Math.max(0, Math.min(drills.length - 1, index + step))].id);
        };

        window.addEventListener("keydown", onKey, true);

        return () => window.removeEventListener("keydown", onKey, true);
    }, [drills, selected, onSelect, onStart]);
}
