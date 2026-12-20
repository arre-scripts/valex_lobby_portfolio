import { useState } from "react";
import { MdLogout } from "react-icons/md";
import { Button, Empty, Search, Select } from "@valex/ui";
import { SectionHead } from "../parts/SectionHead";
import { strings } from "../strings";
import type { ArenaRow as Arena, ModesData } from "../types";
import { ArenaRow } from "./ArenaRow";

interface ArenaListProps {
    data: ModesData;
    busy?: string;
    onJoin: (id: string) => void;
    onLeave: () => void;
}

const all = "all";

export function ArenaList({ data, busy, onJoin, onLeave }: ArenaListProps) {
    const [mode, setMode] = useState(all);
    const [query, setQuery] = useState("");

    const modes = [{ id: all, label: strings.arenas.allModes }, ...data.modes.filter((card) => card.featured !== false).map((card) => ({ id: card.id, label: card.label }))];
    const needle = query.trim().toLowerCase();
    const matches = (arena: Arena) => (mode === all || arena.mode === mode) && `${arena.label} ${arena.mapLabel} ${arena.modeLabel}`.toLowerCase().includes(needle);
    const arenas = data.arenas.filter(matches);

    return (
        <section className="modes-column arena-column">
            <SectionHead title={strings.arenas.title}>
                <Select items={modes} value={mode} onChange={setMode} />
                <Search value={query} onChange={setQuery} placeholder={strings.arenas.search} />
                {data.current && <Button icon={<MdLogout />} disabled={busy !== undefined} onClick={onLeave}>{strings.arenas.leave}</Button>}
            </SectionHead>
            {data.arenas.length === 0 && <Empty title={strings.arenas.noneTitle} text={strings.arenas.noneText} />}
            {data.arenas.length > 0 && arenas.length === 0 && <Empty title={strings.arenas.emptyTitle} text={strings.arenas.emptyText} />}
            <ul className="arena-list">
                {arenas.map((arena) => <ArenaRow key={arena.id} arena={arena} busy={busy} onJoin={onJoin} />)}
            </ul>
        </section>
    );
}
