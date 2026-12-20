import { eventsList, later, me, ok, ranked, state } from "../../lobby/mockData";
import { arenas, dockModes, featuredModes } from "../modes/mock-data";

const featuredArenas = arenas.filter((entry) => featuredModes.some((card) => card.id === entry.mode));

export const answers = {
    valex_lobby: (action: string) => {
        if (state === "error" && action.startsWith("get")) return later(undefined);
        if (action === "getMe") return later(ok(me));
        if (action === "getEvents") return later(ok(eventsList()));

        return undefined;
    },
    valex_pvp: (action: string) => {
        if (action === "getModes") return later(state === "error" ? undefined : ok({ modes: [...featuredModes, ...dockModes], arenas: state === "empty" ? [] : featuredArenas, current: state === "inmatch" ? "pistol_2" : undefined }));
        if (action === "getRanked") return later(state === "error" ? undefined : ok({ state: ranked }));
        if (action === "joinRanked" || action === "leaveRanked") return later(ok({}));

        return undefined;
    },
};
