import { useEffect, useState, type ReactNode } from "react";
import { post, Search } from "@valex/ui";
import { resource } from "../api";
import { strings } from "../strings";
import type { Found } from "../types";
import { ClanTag } from "./ClanTag";

interface PlayerSearchProps {

    action: (player: Found) => ReactNode;
}

export function PlayerSearch({ action }: PlayerSearchProps) {
    const [query, setQuery] = useState("");
    const [found, setFound] = useState<Found[]>();

    useEffect(() => {
        const timer = window.setTimeout(() => {
            void post<Found[] | false>(resource, "search", { query }).then((rows) => setFound(rows || []));
        }, 250);

        return () => window.clearTimeout(timer);
    }, [query]);

    return (
        <div className="clan-search">
            <Search value={query} onChange={setQuery} placeholder={strings.searchOnline} autoFocus maxLength={32} />
            <ul className="clan-list">
                {found?.length === 0 && <li className="clan-note">{strings.searchNone}</li>}
                {found?.map((player) => (
                    <li key={player.id} className="clan-line">
                        <span className="name v-trim"><ClanTag tag={player.tag} color={player.color} />{player.name}</span>
                        {action(player)}
                    </li>
                ))}
            </ul>
        </div>
    );
}
