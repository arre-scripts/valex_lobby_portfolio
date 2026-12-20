import { MdRestartAlt } from "react-icons/md";
import { Button, defaultCrosshair, Hint, Row, Segments, Switch, type CrosshairStyle } from "@valex/ui";
import { ColorPick, outlineSwatches } from "./ColorPick";
import { CrosshairPreview } from "./CrosshairPreview";
import { NumberSlider } from "./NumberSlider";
import { ImportCode, ShareCode } from "./ShareCode";
import { strings } from "./strings";
import type { CrosshairSettings } from "./types";

const shapes = (Object.keys(strings.shapes) as CrosshairStyle["shape"][]).map((id) => ({ id, label: strings.shapes[id] }));

interface CrosshairTabProps {
    value: CrosshairSettings;
    failed: boolean;
    onChange: (value: CrosshairSettings) => void;
}

export function CrosshairTab({ value, failed, onChange }: CrosshairTabProps) {
    const { style } = value;
    const setStyle = (next: Partial<CrosshairStyle>) => onChange({ ...value, style: { ...style, ...next } });
    const isCross = style.shape === "cross";

    const number = (key: "width" | "height" | "thickness" | "gap" | "dot" | "outline", label: string, min: number, max: number) => (
        <Row label={label}><NumberSlider label={label} value={style[key]} min={min} max={max} onChange={(next) => setStyle({ [key]: next })} /></Row>
    );

    const percent = (key: "opacity" | "outlineOpacity", label: string, min: number) => (
        <Row label={label}><NumberSlider label={label} unit="%" value={Math.round(style[key] * 100)} min={min} max={100} step={10} onChange={(next) => setStyle({ [key]: next / 100 })} /></Row>
    );

    return (
        <div className="settings-crosshair">
            <div className="settings-rows is-dense">
                {failed && <Hint kind="error">{strings.saveFailed}</Hint>}
                <Row label={strings.useMine} text={strings.useMineText}><Switch label={strings.useMine} isOn={value.isOn} onChange={(isOn) => onChange({ ...value, isOn })} /></Row>
                <Row label={strings.onlyAiming}><Switch label={strings.onlyAiming} isOn={value.onlyAiming} onChange={(onlyAiming) => onChange({ ...value, onlyAiming })} /></Row>

                <h3 className="group v-caps">{strings.look}</h3>
                <Row label={strings.shape}><Segments items={shapes} value={style.shape} onChange={(shape) => setStyle({ shape })} /></Row>
                <Row label={strings.color}><ColorPick value={style.color} onChange={(color) => setStyle({ color })} /></Row>
                {isCross && <Row label={strings.tShape}><Switch label={strings.tShape} isOn={style.isT} onChange={(isT) => setStyle({ isT })} /></Row>}
                {isCross && number("width", strings.width, 0, 20)}
                {isCross && number("height", strings.height, 0, 20)}
                {number("thickness", strings.thickness, 1, 6)}
                {number("gap", isCross ? strings.gap : strings.radius, 0, 12)}
                {number("dot", strings.dot, 0, 6)}
                {percent("opacity", strings.opacity, 10)}
                <Row label={strings.dynamic} text={strings.dynamicText}><Switch label={strings.dynamic} isOn={style.isDynamic} onChange={(isDynamic) => setStyle({ isDynamic })} /></Row>

                <h3 className="group v-caps">{strings.outline}</h3>
                {number("outline", strings.outlineThickness, 0, 3)}
                <Row label={strings.outlineColor}><ColorPick value={style.outlineColor} swatches={outlineSwatches} onChange={(outlineColor) => setStyle({ outlineColor })} /></Row>
                {percent("outlineOpacity", strings.opacity, 0)}

                <h3 className="group v-caps">{strings.importTitle}</h3>
                <small className="group-text">{strings.importText}</small>
                <ImportCode onImport={(next) => onChange({ ...value, style: next })} />
                <h3 className="group v-caps">{strings.share}</h3>
                <small className="group-text">{strings.shareText}</small>
                <ShareCode style={style} />
                <Button kind="quiet" icon={<MdRestartAlt />} onClick={() => onChange({ ...value, style: defaultCrosshair })}>{strings.reset}</Button>
            </div>
            <CrosshairPreview style={style} isOn={value.isOn} />
        </div>
    );
}
