import { useEffect, useRef, useState } from "react";
import { Button, Hint, Row, TextInput } from "@valex/ui";
import { ask, useAsk } from "../../lobby/api";
import { strings } from "./strings";
import type { Rename } from "./types";

interface Check {
    status: "free" | "taken" | "invalid" | "current" | "done" | "error";
    text?: string;
    suggestions?: string[];
}

const checkDelay = 350;

export function UsernameRow() {
    const info = useAsk<Rename>("valex_lobby", "getRename");
    const [name, setName] = useState("");
    const [check, setCheck] = useState<Check>();
    const [isBusy, setBusy] = useState(false);
    const [done, setDone] = useState<string>();
    const timer = useRef<ReturnType<typeof setTimeout>>();

    useEffect(() => () => clearTimeout(timer.current), []);

    const data = info.data;
    const days = data ? Math.ceil(data.wait / 86400) : 0;
    const canChange = data !== undefined && data.wait === 0;

    const type = (next: string) => {
        setName(next);
        setCheck(undefined);
        setDone(undefined);
        clearTimeout(timer.current);

        if (next.trim().length < (data?.min ?? 3)) return;

        timer.current = setTimeout(async () => {
            const answer = await ask<Check>("valex_lobby", "checkRename", { name: next.trim() });

            setCheck(answer.data ?? { status: "error" });
        }, checkDelay);
    };

    const change = async () => {
        setBusy(true);

        const answer = await ask<Check>("valex_lobby", "rename", { name: name.trim() });
        const result = answer.data ?? { status: "error" };

        setBusy(false);

        if (result.status !== "done") return setCheck(result);

        setDone(result.text);
        setName("");
        setCheck(undefined);
        info.reload();
    };

    const note = !data ? undefined : canChange ? strings.usernameFree(data.days) : strings.usernameWait(days);

    return (
        <>
            <Row label={strings.username} text={note}>
                <span className="username-change">
                    <TextInput value={name} placeholder={data?.name ?? strings.usernamePlaceholder} maxLength={data?.max ?? 16} disabled={!canChange || isBusy} onChange={type} />
                    <Button kind="primary" disabled={!canChange || isBusy || check?.status !== "free"} onClick={() => void change()}>{isBusy ? strings.changing : strings.change}</Button>
                </span>
            </Row>
            {info.error && <Hint kind="error">{strings.usernameDown}</Hint>}
            {done && <Hint>{strings.usernameDone(done)}</Hint>}
            {check?.status === "free" && <Hint>{strings.usernameFreeName}</Hint>}
            {check && check.status !== "free" && check.text && (
                <Hint kind="error">{check.text}{check.suggestions?.length ? ` ${check.suggestions.join(", ")}` : ""}</Hint>
            )}
        </>
    );
}
