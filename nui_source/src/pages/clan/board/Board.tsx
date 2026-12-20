import { useEffect, useState } from "react";
import { Empty, post, Table, Tag, type Column } from "@valex/ui";
import { resource } from "../api";
import { ClanTag } from "../parts/ClanTag";
import { Emblem } from "../parts/Emblem";
import { ratio } from "../parts/where";
import { strings } from "../strings";
import type { BoardRow } from "../types";

const columns: Column<BoardRow & { rank: number }>[] = [
    { id: "rank", label: "#", width: "6rem", cell: (row) => <span className="v-num board-rank">{row.rank}</span> },
    {
        id: "clan",
        label: strings.colClan,
        cell: (row) => <span className="board-clan"><Emblem emblem={row.emblem} color={row.color} size={3.6} /><b className="v-trim"><ClanTag tag={row.tag} color={row.color} />{row.name}</b>{row.isOpen && <Tag>{strings.isOpen}</Tag>}</span>,
    },
    { id: "members", label: strings.colMembers, width: "11rem", isRight: true, cell: (row) => row.members },
    { id: "kills", label: strings.colKills, width: "11rem", isRight: true, cell: (row) => row.kills.toLocaleString("en-US") },
    { id: "deaths", label: strings.colDeaths, width: "11rem", isRight: true, cell: (row) => row.deaths.toLocaleString("en-US") },
    { id: "ratio", label: strings.colRatio, width: "9rem", isRight: true, cell: (row) => ratio(row.kills, row.deaths) },
];

export function Board({ myClanId }: { myClanId?: number }) {
    const [rows, setRows] = useState<BoardRow[] | false>();

    useEffect(() => {
        void post<BoardRow[] | false>(resource, "getBoard").then((answer) => setRows(answer ?? false));
    }, []);

    return (
        <section className="clan-board">
            <h1>{strings.boardTitle}</h1>
            <p className="v-muted">{strings.boardText}</p>
            {rows === undefined && <Empty title={strings.loading} />}
            {rows === false && <Empty title={strings.loadFailed} text={strings.loadFailedHint} />}
            {rows && rows.length === 0 && <Empty title={strings.boardEmpty} text={strings.boardEmptyHint} />}
            {rows && rows.length > 0 && <Table columns={columns} rows={rows.map((row, i) => ({ ...row, rank: i + 1 }))} rowKey={(row) => row.id} selected={myClanId} />}
        </section>
    );
}
