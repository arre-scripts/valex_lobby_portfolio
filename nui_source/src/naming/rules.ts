import { fill, strings } from "./strings";
import type { NamePrompt } from "./types";

export function localProblem(name: string, prompt: NamePrompt): string | undefined {
    if (name.length < prompt.min) return fill(strings.tooShort, prompt.min);
    if (name.length > prompt.max) return fill(strings.tooLong, prompt.max);
    if (!/^[A-Za-z0-9_]+$/.test(name)) return strings.chars;
    if (!/[A-Za-z]/.test(name)) return strings.noLetter;

    return undefined;
}
