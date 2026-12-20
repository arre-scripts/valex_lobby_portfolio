import { Table, type Column } from "@valex/ui";
import { strings } from "./strings";
import type { EloNotice } from "./types";

const columns: Column<EloNotice>[] = [
    { id: "reason", label: strings.reason, cell: (row) => strings.short[row.reason] },
    { id: "player", label: strings.bannedPlayer, cell: (row) => row.name, width: "18rem" },
    { id: "mode", label: strings.mode, cell: (row) => row.modes, width: "11rem" },
    { id: "matches", label: strings.matches, cell: (row) => row.matches, isRight: true, width: "9rem" },
    { id: "elo", label: strings.elo, cell: (row) => <b className={`v-num ${row.amount < 0 ? "is-loss" : "is-gain"}`}>{row.amount > 0 ? `+${row.amount}` : row.amount}</b>, isRight: true, width: "9rem" },
];

export function NoticeList({ notices }: { notices: EloNotice[] }) {
    return <div className="elo-list"><Table columns={columns} rows={notices} rowKey={(row) => row.ref} /></div>;
}
