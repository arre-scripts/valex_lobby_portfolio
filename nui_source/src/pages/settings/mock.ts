import { defaultCrosshair } from "@valex/ui";
import { later, ok, state } from "../../lobby/mockData";
import { defaultOptions } from "./types";

let crosshair = { isOn: true, onlyAiming: false, style: { ...defaultCrosshair } };
let options = { ...defaultOptions };

const renameWait = new URLSearchParams(location.search).get("rename") === "wait" ? 12 * 86400 : 0;

export const answers = {
    valex_lobby: (action: string, body: unknown) => {
        if (action === "getSettings") return later(state === "error" ? undefined : ok({ crosshair, options }));
        if (action === "setCrosshair") return later(ok({ crosshair: (crosshair = body as typeof crosshair) }));
        if (action === "setOptions") return later(ok({ options: (options = body as typeof options) }));
        if (action === "getRename") return later(ok({ name: "Kestrel", wait: renameWait, days: 30, min: 3, max: 16 }));
        if (action === "checkRename") {
            const name = (body as { name: string }).name;

            return later(ok(name.toLowerCase() === "runt" ? { status: "taken", text: "Runt is taken.", suggestions: ["Runt_1", "RuntX"] } : { status: "free" }));
        }
        if (action === "rename") return later(ok({ status: "done", text: (body as { name: string }).name }));

        return undefined;
    },
};
