import { useEffect, useRef, useState, type PointerEvent, type ReactNode, type WheelEvent } from "react";
import { Md360, MdClose, MdZoomIn, MdZoomOut } from "react-icons/md";
import { Button, Hint, IconButton, post } from "@valex/ui";
import { useShell } from "../../../shell/context";
import { strings } from "../strings";

const degreesPerPixel = 0.4;

const closest = 0.35;
const inspectZoom = 0.45;
const farthest = 1.6;
const zoomStep = 0.12;

function getFrame(stage: HTMLElement | null) {
    const rect = stage?.getBoundingClientRect();
    if (!stage || !rect) return { x: 0.5, y: 0.5, height: 1 };

    const centre = rect.left + rect.width / 2;
    const details = stage.querySelector(".shop-details")?.getBoundingClientRect();
    const bottom = details && details.left < centre && details.right > centre ? details.top : rect.bottom;

    return {
        x: (rect.left + rect.width / 2) / window.innerWidth,
        y: (rect.top + bottom) / 2 / window.innerHeight,
        height: (bottom - rect.top) / window.innerHeight,
    };
}

interface StageProps {

    itemId?: string;

    playCount?: number;

    fallback?: ReactNode;

    children?: ReactNode;

    onClose?: () => void;
}

export function Stage({ itemId, playCount, fallback, children, onClose }: StageProps) {
    const root = useRef<HTMLElement>(null);
    const [isShown, setShown] = useState<boolean>();
    const [zoom, setZoom] = useState(1);
    const { scene } = useShell();

    const zoomTo = (next: number) => {
        const value = Math.min(farthest, Math.max(closest, Math.round(next * 100) / 100));

        setZoom(value);
        void post("valex_shop", "zoom", { zoom: value });
    };

    useEffect(() => {

        if (!scene) return setShown(false);

        void post<boolean>("valex_shop", "startPreview", getFrame(root.current)).then((isStarted) => setShown(isStarted === true));

        return () => void post("valex_shop", "stopPreview");
    }, [scene]);

    useEffect(() => {

        setZoom(1);
        if (isShown !== undefined) void post("valex_shop", "preview", { id: itemId, ...getFrame(root.current) });
    }, [isShown, itemId, playCount]);

    const onWheel = (event: WheelEvent<HTMLElement>) => {
        if (isShown && event.target === event.currentTarget) zoomTo(zoom + Math.sign(event.deltaY) * zoomStep);
    };

    const isClose = zoom < 1;

    const onDown = (event: PointerEvent<HTMLElement>) => {
        if (event.target === event.currentTarget) event.currentTarget.setPointerCapture(event.pointerId);
    };

    const onMove = (event: PointerEvent<HTMLElement>) => {
        if (event.movementX !== 0 && event.currentTarget.hasPointerCapture(event.pointerId)) void post("valex_shop", "turn", { degrees: event.movementX * degreesPerPixel });
    };

    return (
        <aside className={`shop-stage ${isShown ? "is-shown" : ""}`} ref={root} onPointerDown={onDown} onPointerMove={onMove} onWheel={onWheel}>
            {onClose && <IconButton className="shop-close" label={strings.close} icon={<MdClose />} onClick={onClose} />}
            {isShown && (
                <div className="shop-inspect">
                    <span className="shop-turn"><Md360 />{strings.turn}</span>
                    {itemId && <Button kind={isClose ? "primary" : "default"} icon={isClose ? <MdZoomOut /> : <MdZoomIn />} onClick={() => zoomTo(isClose ? 1 : inspectZoom)}>{isClose ? strings.inspectOff : strings.inspect}</Button>}
                </div>
            )}
            {isShown === false && <div className="shop-fallback">{fallback}<Hint>{strings.noPreview}</Hint></div>}
            {children}
        </aside>
    );
}
