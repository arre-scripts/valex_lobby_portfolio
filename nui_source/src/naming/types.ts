export interface NamePrompt {
    reason: "first" | "staff";
    isLoaded: boolean;

    current?: string;

    suggestion?: string;
    min: number;
    max: number;
}

export interface NameAnswer {
    status: "free" | "taken" | "invalid" | "current" | "done" | "error";
    text?: string;
    suggestions?: string[];
}

export type NameState =
    | { status: "idle" }
    | { status: "checking"; name: string }
    | ({ name: string } & NameAnswer);

export interface NamingMessage {
    action: "naming";
    state: "open" | "entering" | "closed";
    prompt?: NamePrompt;
    name?: string;
}
