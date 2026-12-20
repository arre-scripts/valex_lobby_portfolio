import { useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import { MdRestartAlt, MdVisibility, MdVisibilityOff } from "react-icons/md";
import { Button, Hint, Row, Switch } from "@valex/ui";
import { NumberSlider } from "./NumberSlider";
import { strings } from "./strings";
import { defaultOptions, type HudOptions, type HudPart, type HudPlace, type Options } from "./types";

const parts = Object.keys(strings.parts) as HudPart[];

const sizes: Record<HudPart, { w: number; h: number; left?: number; right?: number; top?: number; bottom?: number }> = {
    vitals: { w: 0.135, h: 0.047, left: 0.158, bottom: 0.044 },
    ammo: { w: 0.083, h: 0.076, right: 0.0125, bottom: 0.044 },
    hotbar: { w: 0.196, h: 0.059, right: 0.0125, bottom: 0.044 },
    feed: { w: 0.145, h: 0.154, right: 0.0125, top: 0.08 },
    minimap: { w: 0.15, h: 0.1889, left: 0, bottom: 0 },
};

const across = [0.01, 0.5, 0.99];
const down = [0.02, 0.5, 0.98];
const places = down.flatMap((y) => across.map((x) => ({ x, y })));

const clamp = (value: number) => Math.min(1, Math.max(0, value));
const round = (value: number) => Math.round(value * 1000) / 1000;

const snap = (value: number) => (Math.abs(value - 0.5) < 0.025 ? 0.5 : value);

function boxOf(part: HudPart, hud: HudOptions) {
    const factor = (hud.parts[part].size ?? 1) * hud.scale;

    return { w: sizes[part].w * factor, h: sizes[part].h * factor };
}

function placeOf(part: HudPart, hud: HudOptions) {
    const { x, y } = hud.parts[part];
    if (x !== undefined && y !== undefined) return { x, y };

    const own = sizes[part];
    const { w, h } = boxOf(part, hud);
    const left = own.left ?? 1 - (own.right ?? 0) * hud.scale - w;
    const top = own.top ?? 1 - (own.bottom ?? 0) * hud.scale - h;

    return { x: clamp(left / (1 - w)), y: clamp(top / (1 - h)) };
}

function Sketch({ part }: { part: HudPart }) {
    if (part === "vitals") return <><i className="sk-vital is-armour" /><i className="sk-vital is-health" /></>;
    if (part === "ammo") return <b className="sk-ammo">24<small> / 210</small></b>;
    if (part === "hotbar") return <>{[0, 1, 2, 3, 4].map((slot) => <i key={slot} className="sk-slot" />)}</>;
    if (part === "minimap") return <><i className="sk-road is-a" /><i className="sk-road is-b" /><i className="sk-blip" /></>;
    if (part === "feed") return <>{[0.9, 0.7, 0.8].map((width, line) => <i key={line} className="sk-line" style={{ width: `${width * 100}%` }} />)}</>;

    return <>{[0, 1, 2, 3].map((stat) => <i key={stat} className="sk-stat" />)}</>;
}

interface Drag {
    part: HudPart;
    startX: number;
    startY: number;
    left: number;
    top: number;
    hasMoved: boolean;
}

interface EditorProps {
    hud: HudOptions;
    selected: HudPart;
    onSelect: (part: HudPart) => void;
    onPlace: (part: HudPart, place: Partial<HudPlace>) => void;
}

function LayoutEditor({ hud, selected, onSelect, onPlace }: EditorProps) {
    const screen = useRef<HTMLDivElement>(null);
    const drag = useRef<Drag>();
    const [guide, setGuide] = useState({ x: false, y: false });

    const start = (part: HudPart) => (event: PointerEvent<HTMLButtonElement>) => {
        const { x, y } = placeOf(part, hud);
        const { w, h } = boxOf(part, hud);

        onSelect(part);
        event.currentTarget.setPointerCapture(event.pointerId);
        drag.current = { part, startX: event.clientX, startY: event.clientY, left: x * (1 - w), top: y * (1 - h), hasMoved: false };
    };

    const move = (event: PointerEvent<HTMLButtonElement>) => {
        const rect = screen.current?.getBoundingClientRect();
        const now = drag.current;
        if (!rect || !now || !event.currentTarget.hasPointerCapture(event.pointerId)) return;
        if (!now.hasMoved && Math.hypot(event.clientX - now.startX, event.clientY - now.startY) < 3) return;

        const { w, h } = boxOf(now.part, hud);
        const x = round(snap(clamp((now.left + (event.clientX - now.startX) / rect.width) / (1 - w))));
        const y = round(snap(clamp((now.top + (event.clientY - now.startY) / rect.height) / (1 - h))));

        now.hasMoved = true;
        setGuide({ x: x === 0.5, y: y === 0.5 });
        onPlace(now.part, { x, y });
    };

    const end = () => {
        drag.current = undefined;
        setGuide({ x: false, y: false });
    };

    const nudge = (part: HudPart) => (event: KeyboardEvent<HTMLButtonElement>) => {
        const steps: Record<string, [number, number]> = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };
        const step = steps[event.key];
        if (!step) return;

        event.preventDefault();
        const by = event.shiftKey ? 0.05 : 0.01;
        const { x, y } = placeOf(part, hud);

        onPlace(part, { x: round(clamp(x + step[0] * by)), y: round(clamp(y + step[1] * by)) });
    };

    return (
        <div className="hud-screen" ref={screen}>
            {guide.x && <i className="hud-guide is-x" />}
            {guide.y && <i className="hud-guide is-y" />}
            {parts.map((part) => {
                const { x, y } = placeOf(part, hud);
                const { w, h } = boxOf(part, hud);
                const classes = ["hud-part", `is-${part}`, hud.parts[part].isOn ? "" : "is-off", part === selected ? "is-selected" : ""];

                return (
                    <button
                        key={part}
                        type="button"
                        aria-label={strings.parts[part]}
                        className={classes.join(" ")}
                        style={{ left: `${x * (1 - w) * 100}%`, top: `${y * (1 - h) * 100}%`, width: `${w * 100}%`, height: `${h * 100}%` }}
                        onPointerDown={start(part)}
                        onPointerMove={move}
                        onPointerUp={end}
                        onPointerCancel={end}
                        onKeyDown={nudge(part)}
                    >
                        <Sketch part={part} />
                        <span className="hud-tag v-caps v-trim">{strings.parts[part]}</span>
                    </button>
                );
            })}
        </div>
    );
}

export function HudTab({ value, failed, onChange }: { value: Options; failed: boolean; onChange: (value: Options) => void }) {
    const { hud } = value;
    const [selected, setSelected] = useState<HudPart>("vitals");
    const setHud = (next: HudOptions) => onChange({ ...value, hud: next });
    const setPart = (part: HudPart, change: Partial<HudPlace>) => setHud({ ...hud, parts: { ...hud.parts, [part]: { ...hud.parts[part], ...change } } });

    const picked = hud.parts[selected];
    const at = placeOf(selected, hud);
    const isMoved = picked.x !== undefined && picked.y !== undefined;

    return (
        <div className="settings-hud">
            <section className="hud-stage">
                <header>
                    <h3 className="v-caps">{strings.layout}</h3>
                    <small>{strings.layoutText}</small>
                </header>
                <LayoutEditor hud={hud} selected={selected} onSelect={setSelected} onPlace={setPart} />
                <div className="hud-chips">
                    {parts.map((part) => (
                        <span key={part} className={`hud-chip ${part === selected ? "is-selected" : ""} ${hud.parts[part].isOn ? "" : "is-off"}`}>
                            <button type="button" className="pick v-caps" onClick={() => setSelected(part)}>{strings.parts[part]}</button>
                            <button
                                type="button"
                                className="eye"
                                aria-label={`${strings.show} ${strings.parts[part]}`}
                                onClick={() => setPart(part, { isOn: !hud.parts[part].isOn })}
                            >
                                {hud.parts[part].isOn ? <MdVisibility /> : <MdVisibilityOff />}
                            </button>
                        </span>
                    ))}
                </div>
            </section>
            <div className="settings-rows is-dense">
                {failed && <Hint kind="error">{strings.saveFailed}</Hint>}
                <h3 className="group v-caps">{strings.parts[selected]}</h3>
                <Row label={strings.show}><Switch label={strings.show} isOn={picked.isOn} onChange={(isOn) => setPart(selected, { isOn })} /></Row>
                <Row label={strings.partSize}>
                    <NumberSlider label={strings.partSize} unit="%" value={Math.round((picked.size ?? 1) * 100)} min={50} max={150} step={5} onChange={(next) => setPart(selected, { size: next / 100 })} />
                </Row>
                <div className="hud-place">
                    <span>{strings.place}</span>
                    <div className="grid">
                        {places.map((place, index) => (
                            <button
                                key={strings.places[index]}
                                type="button"
                                aria-label={strings.places[index]}
                                title={strings.places[index]}
                                className={isMoved && Math.abs(at.x - place.x) < 0.005 && Math.abs(at.y - place.y) < 0.005 ? "is-active" : ""}
                                onClick={() => setPart(selected, place)}
                            >
                                <i />
                            </button>
                        ))}
                    </div>
                </div>
                <Button kind="quiet" icon={<MdRestartAlt />} onClick={() => setPart(selected, { ...defaultOptions.hud.parts[selected], x: undefined, y: undefined, size: undefined })}>{strings.resetPart}</Button>
                <h3 className="group v-caps">{strings.wholeHud}</h3>
                <Row label={strings.hudScale}><NumberSlider label={strings.hudScale} unit="%" value={Math.round(hud.scale * 100)} min={60} max={125} step={5} onChange={(next) => setHud({ ...hud, scale: next / 100 })} /></Row>
                <Row label={strings.hudOpacity}><NumberSlider label={strings.hudOpacity} unit="%" value={Math.round(hud.opacity * 100)} min={30} max={100} step={10} onChange={(next) => setHud({ ...hud, opacity: next / 100 })} /></Row>
                <Button kind="quiet" icon={<MdRestartAlt />} onClick={() => setHud({ ...hud, parts: defaultOptions.hud.parts })}>{strings.resetLayout}</Button>
                <Button kind="quiet" icon={<MdRestartAlt />} onClick={() => setHud(defaultOptions.hud)}>{strings.reset}</Button>
            </div>
        </div>
    );
}
