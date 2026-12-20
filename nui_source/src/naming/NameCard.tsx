import { Button } from "@valex/ui";
import type { ReactNode } from "react";
import { MdCheckCircle, MdCancel, MdEdit, MdError, MdHourglassTop, MdLogin, MdWarning } from "react-icons/md";
import { fill, strings } from "./strings";
import type { NamePrompt, NameState } from "./types";

interface CardProps {
    state: NameState;
    prompt: NamePrompt;
    entering?: string;
    onPick: (name: string) => void;
}

interface CardView {
    tone: "info" | "ok" | "warn" | "bad" | "wait";
    icon: ReactNode;
    title: string;
    text: string;
}

function viewOf({ state, prompt, entering }: CardProps): CardView {
    if (entering) return { tone: "ok", icon: <MdLogin />, title: strings.enteringTitle, text: fill(strings.enteringText, entering) };

    switch (state.status) {
        case "idle": return { tone: "info", icon: <MdEdit />, title: strings.idleTitle, text: `${fill(strings.rules, prompt.min, prompt.max)} ${strings.later}` };
        case "checking": return { tone: "wait", icon: <MdHourglassTop />, title: strings.checkingTitle, text: fill(strings.checkingText, state.name) };
        case "free": return { tone: "ok", icon: <MdCheckCircle />, title: strings.freeTitle, text: fill(strings.freeText, state.name) };
        case "done": return { tone: "ok", icon: <MdCheckCircle />, title: strings.freeTitle, text: fill(strings.freeText, state.name) };
        case "taken": return { tone: "bad", icon: <MdCancel />, title: strings.takenTitle, text: state.text ?? "" };
        case "current": return { tone: "warn", icon: <MdWarning />, title: strings.currentTitle, text: state.text ?? "" };
        case "invalid": return { tone: "warn", icon: <MdWarning />, title: strings.invalidTitle, text: state.text ?? "" };
        default: return { tone: "bad", icon: <MdError />, title: strings.errorTitle, text: strings.errorText };
    }
}

export function NameCard(props: CardProps) {
    const { state, prompt, entering, onPick } = props;
    const view = viewOf(props);
    const picks = !entering && state.status === "taken" ? state.suggestions ?? [] : [];
    const offer = !entering && state.status === "idle" ? prompt.suggestion : undefined;

    return (
        <div className={`naming-card v-cut is-${view.tone}`} role="status" aria-live="polite">
            <span className="naming-card-icon">{view.icon}</span>
            <div className="naming-card-body">
                <b className="v-caps">{view.title}</b>
                <p>{view.text}</p>
                {(picks.length > 0 || offer) && (
                    <div className="naming-picks">
                        {picks.length > 0 && <span className="v-dim">{strings.tryInstead}</span>}
                        {[...picks, ...(offer ? [offer] : [])].map((name) => (
                            <Button key={name} onClick={() => onPick(name)}>{offer === name ? fill(strings.suggested, name) : name}</Button>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}
