import { MdRestartAlt } from "react-icons/md";
import { Button, Hint, Row, Segments, Select, Switch } from "@valex/ui";
import { NumberSlider } from "./NumberSlider";
import { strings } from "./strings";
import { defaultOptions, type HitOptions, type Options } from "./types";
import { UsernameRow } from "./UsernameRow";

const positions = (Object.keys(strings.positions) as HitOptions["position"][]).map((id) => ({ id, label: strings.positions[id] }));
const languages = Object.keys(strings.languages).map((id) => ({ id, label: strings.languages[id] }));

export function OptionsTab({ value, failed, onChange: change }: { value: Options; failed: boolean; onChange: (value: Options) => void }) {
    const set = <K extends keyof Options>(key: K, next: Options[K]) => change({ ...value, [key]: next });
    const setHit = <K extends keyof HitOptions>(key: K, next: HitOptions[K]) => change({ ...value, hit: { ...value.hit, [key]: next } });
    const { hit } = value;

    const percent = (key: "volume" | "size" | "opacity", label: string, min: number, max: number) => (
        <Row label={label}><NumberSlider label={label} unit="%" value={Math.round(hit[key] * 100)} min={min} max={max} step={10} onChange={(next) => setHit(key, next / 100)} /></Row>
    );

    return (
        <div className="settings-rows">
            {failed && <Hint kind="error">{strings.saveFailed}</Hint>}

            <h3 className="group v-caps">{strings.profile}</h3>
            <UsernameRow />
            <Row label={strings.streamer} text={strings.streamerText}><Switch label={strings.streamer} isOn={value.streamer} onChange={(isOn) => set("streamer", isOn)} /></Row>

            <h3 className="group v-caps">{strings.gameplay}</h3>
            <Row label={strings.hitmarkers} text={strings.hitmarkersText}><Switch label={strings.hitmarkers} isOn={hit.isOn} onChange={(isOn) => setHit("isOn", isOn)} /></Row>
            {hit.isOn && (
                <>
                    <Row label={strings.stacking} text={strings.stackingText}><Switch label={strings.stacking} isOn={hit.isStacking} onChange={(isOn) => setHit("isStacking", isOn)} /></Row>
                    {hit.isStacking && <Row label={strings.split} text={strings.splitText}><Switch label={strings.split} isOn={hit.isSplit} onChange={(isOn) => setHit("isSplit", isOn)} /></Row>}
                    {percent("volume", strings.hitVolume, 0, 100)}
                    {percent("size", strings.hitSize, 50, 200)}
                    <Row label={strings.hitPosition}><Segments items={positions} value={hit.position} onChange={(position) => setHit("position", position)} /></Row>
                    {percent("opacity", strings.markerOpacity, 10, 100)}
                </>
            )}

            <h3 className="group v-caps">{strings.general}</h3>
            <Row label={strings.language} text={strings.languageText}><Select items={languages} value={value.language} onChange={(id) => set("language", id)} /></Row>
            <Row label={strings.uiVolume} text={strings.uiVolumeText}>
                <NumberSlider label={strings.uiVolume} unit="%" value={Math.round(value.uiVolume * 100)} min={0} max={100} step={10} onChange={(next) => set("uiVolume", next / 100)} />
            </Row>
            <Row label={strings.crewTag} text={strings.crewTagText}><Switch label={strings.crewTag} isOn={value.crewTag} onChange={(isOn) => set("crewTag", isOn)} /></Row>

            <Button kind="quiet" icon={<MdRestartAlt />} onClick={() => change({ ...defaultOptions, hud: value.hud })}>{strings.resetAll}</Button>
        </div>
    );
}
