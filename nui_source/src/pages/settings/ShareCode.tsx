import { useRef, useState } from "react";
import { MdContentCopy, MdDownload } from "react-icons/md";
import { Button, decodeCrosshair, encodeCrosshair, Hint, TextInput, type CrosshairStyle } from "@valex/ui";
import { strings } from "./strings";

function copyText(text: string) {
    const area = document.createElement("textarea");

    area.value = text;
    document.body.append(area);
    area.select();
    document.execCommand("copy");
    area.remove();
}

export function ShareCode({ style }: { style: CrosshairStyle }) {
    const [isCopied, setCopied] = useState(false);
    const timer = useRef<ReturnType<typeof setTimeout>>();
    const code = encodeCrosshair(style);

    const copy = () => {
        copyText(code);
        setCopied(true);
        clearTimeout(timer.current);
        timer.current = setTimeout(() => setCopied(false), 1500);
    };

    return (
        <div className="share-code">
            <span className="line"><output className="code v-num">{code}</output><Button icon={<MdContentCopy />} onClick={copy}>{isCopied ? strings.copied : strings.copy}</Button></span>
        </div>
    );
}

export function ImportCode({ onImport }: { onImport: (style: CrosshairStyle) => void }) {
    const [pasted, setPasted] = useState("");
    const [isBad, setBad] = useState(false);

    const use = () => {
        const decoded = decodeCrosshair(pasted);

        setBad(!decoded);
        if (decoded) onImport(decoded);
        if (decoded) setPasted("");
    };

    return (
        <div className="share-code">
            <span className="line"><TextInput value={pasted} placeholder={strings.paste} maxLength={32} onChange={setPasted} /><Button icon={<MdDownload />} disabled={!pasted} onClick={use}>{strings.import}</Button></span>
            {isBad && <Hint kind="error">{strings.badCode}</Hint>}
        </div>
    );
}
