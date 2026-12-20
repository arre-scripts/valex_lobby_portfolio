import type { NameAnswer } from "./types";

const params = new URLSearchParams(location.search);
const mode = params.get("naming");
const reserved = ["admin", "staff", "valex", "owner", "moderator"];
const key = (name: string) => name.toLowerCase().replace(/[l1]/g, "i").replace(/0/g, "o");
const taken = Object.fromEntries(["Kestrel", "Bill", "Nova"].map((name) => [key(name), name]));

export const resource = "valex_lobby";

function check(name: string): NameAnswer {
    const holder = taken[key(name)];

    if (reserved.some((word) => name.toLowerCase().includes(word))) return { status: "invalid", text: "That sounds like staff or the server. Pick another one." };
    if (!holder) return { status: "free" };
    if (holder.toLowerCase() !== name.toLowerCase()) return { status: "taken", text: `Too close to ${holder}, which is taken.`, suggestions: [`${name}42`, `${name}_7`] };

    return { status: "taken", text: `${holder} is taken.`, suggestions: [`${name}42`, `${name}_7`] };
}

const later = <T>(value: T, ms: number) => new Promise<T | undefined>((resolve) => setTimeout(() => resolve(params.has("offline") ? undefined : value), params.has("slow") ? 600000 : ms));

export function answer(action: string, body: unknown): unknown {
    const name = (body as { name?: string })?.name ?? "";

    if (action === "namingReady" || action === "namingShown") return true;
    if (action === "checkName") return later(check(name), 250);
    if (action === "chooseName") return later(check(name).status === "free" ? { status: "done" } : check(name), 300);

    return undefined;
}

function type(text: string) {
    const input = document.querySelector<HTMLInputElement>(".naming input");
    if (!input) return;

    Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")?.set?.call(input, text);
    input.dispatchEvent(new Event("input", { bubbles: true }));
}

if (mode) {
    const prompt = { reason: mode, isLoaded: mode === "staff", current: mode === "staff" ? "xX_Sn1per_Xx" : undefined, suggestion: params.has("nosuggest") ? undefined : "Kestrel2", min: 3, max: 16 };

    setTimeout(() => window.postMessage({ action: "naming", state: "open", prompt }), 100);
    if (params.has("type")) setTimeout(() => type(params.get("type") ?? ""), 200);
    if (params.has("confirm")) setTimeout(() => document.querySelector<HTMLButtonElement>(".naming .is-primary")?.click(), 900);
}
