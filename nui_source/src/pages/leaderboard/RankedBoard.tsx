import { useState } from "react";
import { Button, Empty, RankLogo, Table, type Column } from "@valex/ui";
import { useAsk } from "../../lobby/api";
import { common, problem } from "../../lobby/strings";
import { TierBadge } from "../../lobby/TierBadge";
import { tierColor } from "../../lobby/tiers";
import { useRanked } from "../../lobby/useRanked";
import { BoardFrame, filterRows, medalRow, Place, PlaceCard, type Tab } from "./BoardFrame";
import { NameCell } from "./columns";
import { strings } from "./strings";
import type { RankedRow, ServerStats } from "./types";

type Row = RankedRow & { place: number };

const winRate = (row: { wins: number; losses: number }) => `${Math.round((row.wins / Math.max(1, row.wins + row.losses)) * 100)}%`;

const columns: Column<Row>[] = [
    { id: "place", label: strings.place, cell: (row) => <Place place={row.place} />, width: "8rem" },
    { id: "name", label: strings.player, cell: (row) => <NameCell letter={row.name} name={row.name} /> },
    { id: "tier", label: strings.tier, cell: (row) => <TierBadge tier={row.tier} color={tierColor(row.tier)} /> },
    { id: "rating", label: strings.rating, cell: (row) => row.rating.toLocaleString("en-US"), isRight: true, className: "is-main" },
    { id: "wins", label: strings.wins, cell: (row) => row.wins, isRight: true },
    { id: "losses", label: strings.losses, cell: (row) => row.losses, isRight: true },
    { id: "rate", label: strings.winRate, cell: winRate, isRight: true },
];

export function RankedBoard({ onTab, stats }: { onTab: (tab: Tab) => void; stats?: ServerStats }) {
    const top = useAsk<{ rows: RankedRow[] }>("valex_pvp", "getRankedTop");
    const { state } = useRanked();
    const [search, setSearch] = useState("");
    const rows = (top.data?.rows ?? []).map((row, i) => ({ ...row, place: i + 1 }));
    const found = filterRows(rows, search, (row) => row.name);

    const place = state && (
        <PlaceCard
            icon={<RankLogo tier={state.tier} size="100%" />}
            value={<TierBadge tier={state.tier} color={state.tierColor} />}
            label={`${state.wins} ${strings.wins} · ${state.losses} ${strings.losses} · ${winRate(state)}`}
            detail={`${state.rating.toLocaleString("en-US")} ${strings.rating}`}
        />
    );

    return (
        <BoardFrame tab="ranked" onTab={onTab} place={place} search={search} onSearch={setSearch} stats={stats}>
            {found.length > 0 && <Table columns={columns} rows={found} rowKey={(row) => row.place} rowClass={medalRow} />}
            {rows.length > 0 && found.length === 0 && <Empty title={strings.noMatch} text={strings.noMatchText} />}
            {rows.length === 0 && top.error && <Empty title={problem(top.error) ?? common.failed}><Button onClick={top.reload}>{common.retry}</Button></Empty>}
            {rows.length === 0 && !top.error && !top.isLoading && <Empty title={strings.emptyRanked} text={strings.emptyRankedText} />}
        </BoardFrame>
    );
}
