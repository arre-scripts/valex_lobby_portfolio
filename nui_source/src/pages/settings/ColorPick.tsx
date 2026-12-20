import { useEffect, useState } from "react";
import { TextInput } from "@valex/ui";

const crosshairSwatches = ["#42a5f5", "#ffffff", "#00e5ff", "#76ff03", "#ffeb3b", "#ff9100", "#ff1744", "#e040fb"];

export const outlineSwatches = ["#000000", "#1a1a1a", "#ffffff", "#42a5f5", "#ff1744", "#76ff03"];

export function ColorPick({ value, swatches = crosshairSwatches, onChange }: { value: string; swatches?: string[]; onChange: (color: string) => void }) {
    const [text, setText] = useState(value.toUpperCase());

    useEffect(() => setText(value.toUpperCase()), [value]);

    const type = (next: string) => {
        setText(next);
        if (/^#[0-9a-f]{6}$/i.test(next)) onChange(next.toLowerCase());
    };

    return (
        <span className="color-pick">
            {swatches.map((color) => (
                <button key={color} type="button" aria-label={color} className={color === value ? "is-active" : ""} style={{ background: color }} onClick={() => onChange(color)} />
            ))}
            <TextInput value={text} maxLength={7} onChange={type} />
        </span>
    );
}
