import { useEffect, useRef, useState } from "react";
import { MdSend } from "react-icons/md";
import { Button, Empty, TextInput } from "@valex/ui";
import { strings } from "../strings";
import type { ChatLine } from "../types";

interface ChatProps {
    lines: ChatLine[];
    maxLength: number;
    onSend: (text: string) => Promise<boolean>;
}

const time = (at: number) => new Date(at * 1000).toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" });

export function Chat({ lines, maxLength, onSend }: ChatProps) {
    const [text, setText] = useState("");
    const list = useRef<HTMLOListElement>(null);

    useEffect(() => {
        list.current?.scrollTo({ top: list.current.scrollHeight });
    }, [lines.length]);

    const send = async () => {
        if (!text.trim()) return;
        if (await onSend(text.trim())) setText("");
    };

    return (
        <div className="clan-chat">
            {lines.length === 0 && <Empty title={strings.chatEmpty} text={strings.chatEmptyHint} />}
            <ol ref={list}>
                {lines.map((line, i) => (
                    <li key={`${line.at}-${i}`} className={`role-${line.role}`}>
                        <time className="v-num">{time(line.at)}</time>
                        <b>{line.name}</b>
                        <span>{line.text}</span>
                    </li>
                ))}
            </ol>
            <form className="chat-input" onSubmit={(event) => { event.preventDefault(); void send(); }}>
                <TextInput value={text} onChange={setText} maxLength={maxLength} placeholder={strings.chatPlaceholder} aside={<span className="v-num count">{text.length}/{maxLength}</span>} />
                <Button type="submit" icon={<MdSend />} disabled={!text.trim()}>{strings.send}</Button>
            </form>
        </div>
    );
}
