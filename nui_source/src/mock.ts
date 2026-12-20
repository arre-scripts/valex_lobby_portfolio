import { setMock, type Mock } from "@valex/ui";

type Answer = (action: string, body: unknown) => unknown;
type MockModule = { resource?: string; answer?: Answer; answers?: Record<string, Answer> };

const modules = Object.values(import.meta.glob<MockModule>(["./pages/*/mock.ts", "./naming/mock.ts", "./notices/mock.ts"], { eager: true }));
const byResource = new Map<string, Answer[]>();

const add = (resource: string, answer: Answer) => byResource.set(resource, [...(byResource.get(resource) ?? []), answer]);

for (const module of modules) {
    if (module.resource && module.answer) add(module.resource, module.answer);

    for (const [resource, answer] of Object.entries(module.answers ?? {})) add(resource, answer);
}

const answer: Mock = (resource, action, body) => {
    for (const each of byResource.get(resource) ?? []) {
        const result = each(action, body);

        if (result !== undefined) return result;
    }

    return undefined;
};

setMock(answer);
document.body.style.background = "#8fb4d4";

const params = new URLSearchParams(location.search);
const page = params.get("page") ?? undefined;
const scene = !params.has("noscene");
const theme = params.get("theme") ?? "christmas";

const action = params.has("pause") ? "pause" : "open";

setTimeout(() => window.postMessage({ action, page, scene, theme, inMatch: true, me: { name: "Kestrel", money: 48250, group: "user" } }), 50);
