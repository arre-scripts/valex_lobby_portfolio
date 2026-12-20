import { useEffect, useState } from "react";
import { Button, Empty, post, Table, Tag, type Column } from "@valex/ui";
import { common } from "../../lobby/strings";
import { kd } from "../../lobby/types";
import { BoardFrame, filterRows, medalRow, Place, type Tab } from "./BoardFrame";
import { NameCell } from "./columns";
import { strings } from "./strings";
import type { ClanRow, ServerStats } from "./types";

type Row = ClanRow & { place: number };

const ClanName = ({ row }: { row: ClanRow }) => <NameCell letter={row.tag} name={row.name} detail={<span className="clan-tag" style={{ color: row.color }}>[{row.tag}]</span>} />;

const columns: Column<Row>[] = [
    { id: "place", label: strings.place, cell: (row) => <Place place={row.place} />, width: "8rem" },
    { id: "name", label: strings.clan, cell: (row) => <ClanName row={row} /> },
    { id: "open", label: "", cell: (row) => <Tag tone={row.isOpen ? "green" : "grey"}>{row.isOpen ? strings.open : strings.closed}</Tag> },
    { id: "members", label: strings.members, cell: (row) => row.members, isRight: true },
    { id: "kills", label: strings.kills, cell: (row) => row.kills.toLocaleString("en-US"), isRight: true, className: "is-main" },
    { id: "kd", label: strings.kd, cell: (row) => kd(row.kills, row.deaths), isRight: true },
];

function useClanBoard() {
    const [rows, setRows] = useState<ClanRow[]>();
    const [isError, setError] = useState(false);
    const [attempt, setAttempt] = useState(0);

    useEffect(() => {
        let isMounted = true;

        void post<ClanRow[] | false>("valex_clans", "getBoard").then((answer) => {
            if (!isMounted) return;

            setRows(Array.isArray(answer) ? answer : undefined);
            setError(!Array.isArray(answer));
        });

        return () => {
            isMounted = false;
        };
    }, [attempt]);

    return { rows, isError, reload: () => setAttempt((value) => value + 1) };
}

export function ClansBoard({ onTab, stats }: { onTab: (tab: Tab) => void; stats?: ServerStats }) {
    const board = useClanBoard();
    const [search, setSearch] = useState("");
    const rows = (board.rows ?? []).map((row, i) => ({ ...row, place: i + 1 }));
    const found = filterRows(rows, search, (row) => `${row.tag} ${row.name}`);

    return (
        <BoardFrame tab="clans" onTab={onTab} search={search} onSearch={setSearch} stats={stats}>
            {found.length > 0 && <Table columns={columns} rows={found} rowKey={(row) => row.id} rowClass={medalRow} />}
            {rows.length > 0 && found.length === 0 && <Empty title={strings.noMatch} text={strings.noMatchText} />}
            {board.isError && <Empty title={common.offline}><Button onClick={board.reload}>{common.retry}</Button></Empty>}
            {board.rows && rows.length === 0 && <Empty title={strings.emptyClans} text={strings.emptyClansText} />}
        </BoardFrame>
    );
}
