import { useState } from "react";
import type { CreateBody, CreateOptions } from "../types";

const middle = (list: unknown[]) => Math.floor((list.length - 1) / 2);

export function useCreateForm(options: CreateOptions) {
    const [modeId, setModeId] = useState(options.modes[0]?.id);
    const [mapId, setMap] = useState<string>();
    const [roundIndex, setRoundIndex] = useState(middle(options.modes[0]?.rounds ?? []));
    const [teamSize, setTeamSize] = useState<number>();
    const [weapons, setWeapons] = useState(options.weapons[0]?.id ?? "");
    const [headshotsOnly, setHeadshotsOnly] = useState(false);
    const [inviteParty, setInviteParty] = useState(true);
    const [password, setPassword] = useState("");

    const mode = options.modes.find((entry) => entry.id === modeId) ?? options.modes[0];
    const maps = options.maps.filter((map) => mode?.maps.includes(map.id));
    const map = maps.find((entry) => entry.id === mapId) ?? maps[0];
    const rounds = mode?.rounds[Math.min(roundIndex, mode.rounds.length - 1)] ?? 1;
    const size = teamSize !== undefined && mode?.teamSizes.includes(teamSize) ? teamSize : mode?.teamSizes[0] ?? 1;

    const setMode = (id: string) => {
        const next = options.modes.find((entry) => entry.id === id);

        setModeId(id);
        setMap(undefined);
        setTeamSize(undefined);
        setRoundIndex(middle(next?.rounds ?? []));
    };

    const body: CreateBody | undefined = mode && map && {
        mode: mode.id,
        map: map.id,
        rounds,
        teamSize: size,
        weapons,
        headshotsOnly,
        password: password || undefined,
        inviteParty,
    };

    return {
        mode, maps, map, rounds, roundIndex, size, weapons, headshotsOnly, inviteParty, password, body,
        setMode, setMap, setRoundIndex, setTeamSize, setWeapons, setHeadshotsOnly, setInviteParty, setPassword,
    };
}

export type CreateFormState = ReturnType<typeof useCreateForm>;
