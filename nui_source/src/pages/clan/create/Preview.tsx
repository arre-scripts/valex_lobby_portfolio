import { Emblem } from "../parts/Emblem";
import { strings } from "../strings";

export function Preview({ name, tag, color, emblem }: { name: string; tag: string; color: string; emblem: string }) {
    return (
        <div className="clan-preview">
            <Emblem emblem={emblem} color={color} size={11} />
            <div className="clan-preview-text">
                <span className="v-caps preview-tag" style={{ color }}>[{tag || strings.tagPlaceholder}]</span>
                <h2 className="v-trim">{name || strings.namePlaceholder}</h2>
                <span className="preview-line"><b style={{ color }}>[{tag || strings.tagPlaceholder}]</b> {strings.previewPlayer}</span>
            </div>
        </div>
    );
}
