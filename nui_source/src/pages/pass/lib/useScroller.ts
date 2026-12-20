import { useEffect, useRef, type RefObject } from "react";

const dragStart = 6;

export function useScroller(root: RefObject<HTMLElement>): void {
    const drag = useRef({ x: 0, left: 0, isDown: false, isDragging: false });

    useEffect(() => {
        const element = root.current;
        if (!element) return;

        const onWheel = (event: WheelEvent) => {
            const delta = Math.abs(event.deltaY) > Math.abs(event.deltaX) ? event.deltaY : event.deltaX;

            event.preventDefault();
            element.scrollLeft += delta;
        };

        const onDown = (event: PointerEvent) => {
            drag.current = { x: event.clientX, left: element.scrollLeft, isDown: event.button === 0, isDragging: false };
        };

        const onMove = (event: PointerEvent) => {
            const state = drag.current;
            if (!state.isDown) return;

            const moved = event.clientX - state.x;

            if (!state.isDragging && Math.abs(moved) > dragStart) {
                state.isDragging = true;
                element.setPointerCapture(event.pointerId);
            }

            if (state.isDragging) element.scrollLeft = state.left - moved;
        };

        const onUp = () => {
            drag.current.isDown = false;
        };

        const onClick = (event: MouseEvent) => {
            if (!drag.current.isDragging) return;

            drag.current.isDragging = false;
            event.stopPropagation();
            event.preventDefault();
        };

        element.addEventListener("wheel", onWheel, { passive: false });
        element.addEventListener("pointerdown", onDown);
        element.addEventListener("pointermove", onMove);
        element.addEventListener("pointerup", onUp);
        element.addEventListener("pointercancel", onUp);
        element.addEventListener("click", onClick, true);

        return () => {
            element.removeEventListener("wheel", onWheel);
            element.removeEventListener("pointerdown", onDown);
            element.removeEventListener("pointermove", onMove);
            element.removeEventListener("pointerup", onUp);
            element.removeEventListener("pointercancel", onUp);
            element.removeEventListener("click", onClick, true);
        };
    }, [root]);
}
