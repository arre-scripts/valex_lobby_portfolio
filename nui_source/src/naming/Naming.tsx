import { Keys, Logo, post } from "@valex/ui";
import { useCallback, useEffect, useState } from "react";
import { onMessage } from "../shell/messages";
import { NameCard } from "./NameCard";
import { NameForm } from "./NameForm";
import { fill, strings } from "./strings";
import type { NameAnswer, NamePrompt, NamingMessage } from "./types";
import { useNameCheck } from "./useNameCheck";
import "./naming.css";

export function Naming() {
    const [prompt, setPrompt] = useState<NamePrompt>();
    const [entering, setEntering] = useState<string>();
    const [value, setValue] = useState("");
    const [answer, setAnswer] = useState<NameAnswer & { name: string }>();
    const [isSaving, setSaving] = useState(false);
    const [isClosing, setClosing] = useState(false);
    const checked = useNameCheck(value, prompt);
    const state = answer && answer.name === value ? answer : checked;

    useEffect(() => onMessage((raw) => {
        const message = raw as unknown as NamingMessage;
        if (message.action !== "naming") return;

        if (message.state === "open" && message.prompt) {
            setPrompt(message.prompt);
            setEntering(undefined);
            setClosing(false);
        }

        if (message.state === "entering") setEntering(message.name);
        if (message.state === "closed") setClosing(true);
    }), []);

    useEffect(() => {
        if (!isClosing) return;

        const timer = window.setTimeout(() => {
            setPrompt(undefined);
            setValue("");
            setAnswer(undefined);
            setClosing(false);
        }, 160);

        return () => window.clearTimeout(timer);
    }, [isClosing]);

    useEffect(() => void post("valex_lobby", "namingReady"), []);

    useEffect(() => {
        if (prompt && !prompt.isLoaded) requestAnimationFrame(() => void post("valex_lobby", "namingShown"));
    }, [prompt]);

    const confirm = useCallback(async () => {
        if (isSaving || state.status !== "free") return;

        setSaving(true);
        const result = (await post<NameAnswer>("valex_lobby", "chooseName", { name: value })) ?? { status: "error" };
        setSaving(false);

        if (result.status === "done" && prompt?.reason === "first") setEntering(value);
        if (result.status !== "done") setAnswer({ ...result, name: value });
    }, [isSaving, state.status, value, prompt]);

    const onKey = (event: React.KeyboardEvent) => {
        if (event.key === "Escape") event.preventDefault();
        if (event.key === "Enter") void confirm();

        if (event.key === "Tab") {
            event.preventDefault();
            if (!value && prompt?.suggestion) setValue(prompt.suggestion);
        }
    };

    if (!prompt) return null;

    const isStaff = prompt.reason === "staff";
    const keys = [{ key: "Enter", label: strings.keyConfirm }, ...(prompt.suggestion && !value ? [{ key: "Tab", label: strings.keySuggestion }] : [])];

    return (
        <div className={`naming ${isClosing ? "is-closing" : ""}`} onKeyDown={onKey}>
            <div className="naming-stage">
                <Logo />
                <div className="naming-rule"><b /><i /><b /></div>
                <h1 className="v-caps">{isStaff ? strings.titleStaff : strings.titleFirst}</h1>
                <p className="naming-lead">{isStaff ? fill(strings.leadStaff, prompt.current ?? "") : strings.leadFirst}</p>
                <NameForm prompt={prompt} value={value} canConfirm={state.status === "free"} isSaving={isSaving} isLocked={Boolean(entering)} onChange={setValue} onConfirm={() => void confirm()} />
                <NameCard state={state} prompt={prompt} entering={entering} onPick={setValue} />
            </div>
            <footer className="naming-keys"><Keys items={keys} /></footer>
        </div>
    );
}
