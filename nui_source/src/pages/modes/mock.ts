import { arenas, createOptions, dockModes, drills, featuredModes, lobbies, maps, members, modes } from "./mock-data";
import type { CreateBody, LobbyState } from "./types";

export const resource = "valex_pvp";

const state = new URLSearchParams(location.search).get("mock");
const ok = <T extends object>(data: T) => ({ ok: true, ...data });
const later = <T>(value: T, ms = 250) => new Promise<T>((resolve) => setTimeout(() => resolve(value), ms));

let current: string | undefined = "pistol_2";
let lobby: LobbyState | undefined = state === "member" || state === "host" ? makeLobby({ mode: "tdm", map: "docks", rounds: 5, teamSize: 3, weapons: "rifles", headshotsOnly: false, password: "x", inviteParty: true }, state === "host") : undefined;

function makeLobby(body: CreateBody, isHost = true): LobbyState {
    const map = maps.find((entry) => entry.id === body.map);
    const weapons = createOptions.weapons.find((entry) => entry.id === body.weapons);
    const mode = modes.find((entry) => entry.id === body.mode);
    const people = members.map((member) => ({ ...member, isHost: isHost ? member.id === 11 : member.id === 12, team: body.teamSize > 1 || body.mode === "tdm" ? member.team : undefined }));

    return {
        id: "mine", name: isHost ? "Your lobby" : "Runt's lobby", host: isHost ? "You" : "Runt", mode: body.mode, modeLabel: mode?.label ?? body.mode, map: body.map, mapLabel: map?.label ?? body.map,
        picture: map?.picture ?? "", players: people.length, maxPlayers: body.teamSize * 2, locked: Boolean(body.password), phase: "waiting",
        isHost, teamSize: body.teamSize, rounds: body.rounds, headshotsOnly: body.headshotsOnly, weapons: weapons?.label ?? body.weapons, members: people,
    };
}

function lobbyAction(body: { action: string; target?: number; team?: number }) {
    if (!lobby) return { ok: false, error: "You are not in a lobby." };
    if (body.action === "start") lobby = { ...lobby, phase: "playing" };
    if (body.action === "end") lobby = { ...lobby, phase: "waiting" };
    if (body.action === "kick") lobby = { ...lobby, members: lobby.members.filter((member) => member.id !== body.target) };
    if (body.action === "move") lobby = { ...lobby, members: lobby.members.map((member) => (member.id === body.target ? { ...member, team: body.team } : member)) };

    return ok({});
}

const answers: Record<string, (body: never) => unknown> = {
    getModes: () => ok({ modes: [...featuredModes, ...dockModes], arenas: arenas.filter((entry) => featuredModes.some((card) => card.id === entry.mode)).map((entry) => ({ ...entry, current: entry.id === current })), current }),
    getLobbies: () => ok({ lobbies }),
    getCreateOptions: () => ok(createOptions),
    getLobby: () => ok({ lobby }),
    getPractice: () => ok({ drills }),
    joinMode: () => ok({}),
    joinArena: (body: { id: string }) => {
        current = body.id;

        return ok({});
    },
    leave: () => {
        current = undefined;
        lobby = undefined;

        return ok({});
    },
    createLobby: (body: CreateBody) => {
        lobby = makeLobby(body);

        return ok({ id: lobby.id });
    },
    joinLobby: (body: { id: string; password?: string }) => {
        const row = lobbies.find((entry) => entry.id === body.id);

        if (!row) return { ok: false, error: "That lobby has closed." };
        if (row.locked && body.password !== "valex") return { ok: false, error: "That password is wrong. Ask the host for it." };

        lobby = makeLobby({ mode: row.mode, map: row.map, rounds: 3, teamSize: 3, weapons: "default", headshotsOnly: false, inviteParty: false }, false);

        return ok({});
    },
    lobbyAction,
    startPractice: () => ok({}),
};

const empty: Record<string, unknown> = {
    getModes: ok({ modes: [], arenas: [] }),
    getLobbies: ok({ lobbies: [] }),
    getPractice: ok({ drills: [] }),
};

export function answer(action: string, body: unknown): unknown {
    if (state === "loading") return new Promise(() => undefined);
    if (state === "error") return later(undefined);
    if (state === "empty" && empty[action]) return later(empty[action]);

    return later(answers[action]?.(body as never) ?? { ok: false, error: `No mock for ${action}` });
}
