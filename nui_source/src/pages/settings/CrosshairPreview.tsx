import { useEffect, useState } from "react";
import { Crosshair, Segments, type CrosshairStyle } from "@valex/ui";
import { strings } from "./strings";

const zooms = [{ id: "1", label: "1x" }, { id: "2", label: "2x" }, { id: "4", label: "4x" }];

function useBreathing(isOn: boolean) {
    const [spread, setSpread] = useState(0);

    useEffect(() => {
        if (!isOn) return setSpread(0);

        const startedAt = performance.now();
        const timer = setInterval(() => setSpread((1 - Math.cos((performance.now() - startedAt) / 500)) / 2), 50);

        return () => clearInterval(timer);
    }, [isOn]);

    return spread;
}

export function CrosshairPreview({ style, isOn }: { style: CrosshairStyle; isOn: boolean }) {
    const [zoom, setZoom] = useState("2");
    const spread = useBreathing(style.isDynamic);

    return (
        <section className="crosshair-preview">
            <header>
                <h2 className="v-caps">{strings.preview}</h2>
                <Segments items={zooms} value={zoom} onChange={setZoom} />
            </header>
            <div className={`view ${isOn ? "" : "is-off"}`}>
                <span className="centre"><Crosshair style={style} zoom={Number(zoom)} spread={spread} /></span>
            </div>
        </section>
    );
}
