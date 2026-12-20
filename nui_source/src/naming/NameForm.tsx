import { Button, TextInput } from "@valex/ui";
import { useEffect, useRef } from "react";
import { MdEdit } from "react-icons/md";
import { strings } from "./strings";
import type { NamePrompt } from "./types";

interface FormProps {
    prompt: NamePrompt;
    value: string;
    canConfirm: boolean;
    isSaving: boolean;
    isLocked: boolean;
    onChange: (value: string) => void;
    onConfirm: () => void;
}

export function NameForm({ prompt, value, canConfirm, isSaving, isLocked, onChange, onConfirm }: FormProps) {
    const box = useRef<HTMLDivElement>(null);

    useEffect(() => box.current?.querySelector("input")?.focus(), [isSaving, isLocked]);

    return (
        <div className="naming-form" ref={box}>
            <TextInput
                className="naming-input"
                value={value}
                maxLength={prompt.max}
                disabled={isLocked}
                placeholder={prompt.suggestion ?? strings.placeholder}
                aria-label={strings.placeholder}
                icon={<MdEdit />}
                aside={<span className="v-num naming-count">{`${value.length}/${prompt.max}`}</span>}
                onChange={onChange}
                onBlur={(event) => { const input = event.target; if (!isLocked) requestAnimationFrame(() => input.focus()); }}
            />
            <Button kind="primary" isLarge isWide disabled={!canConfirm || isSaving || isLocked} onClick={onConfirm}>
                {isSaving ? strings.saving : strings.confirm}
            </Button>
        </div>
    );
}
