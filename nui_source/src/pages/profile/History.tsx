import { Empty, Table, Tag, type Column } from "@valex/ui";
import { ago, useServerNow } from "../../lobby/time";
import { kd, type MatchRow } from "../../lobby/types";
import { strings } from "./strings";

type Row = MatchRow & { index: number };

const minutes = (seconds: number) => `${Math.max(1, Math.round(seconds / 60))} min`;

function columns(now: number): Column<Row>[] {
    return [
        { id: "kind", label: "", cell: (row) => <Tag tone={row.kind === "ranked" ? "blue" : "grey"}>{row.kind === "ranked" ? strings.rankedKind : strings.arena}</Tag>, width: "10rem" },
        { id: "match", label: strings.match, cell: (row) => <b className="match-name">{row.label}</b> },
        { id: "kills", label: strings.kills, cell: (row) => row.kills, isRight: true },
        { id: "deaths", label: strings.deaths, cell: (row) => row.deaths, isRight: true },
        { id: "kd", label: strings.kd, cell: (row) => <span className={row.kills >= row.deaths ? "is-up" : "is-down"}>{kd(row.kills, row.deaths)}</span>, isRight: true },
        { id: "headshots", label: strings.headshots, cell: (row) => `${Math.round((row.headshots / Math.max(1, row.kills)) * 100)}%`, isRight: true },
        { id: "length", label: strings.length, cell: (row) => minutes(row.seconds), isRight: true },
        { id: "when", label: strings.when, cell: (row) => ago(row.endedAt, now), isRight: true },
    ];
}

export function History({ matches, isMe }: { matches: MatchRow[]; isMe: boolean }) {
    const now = useServerNow();
    const rows = matches.map((match, index) => ({ ...match, index }));

    return (
        <section className="history">
            <header><h1>{strings.history}</h1><small>{isMe ? strings.historyText : strings.historyTextOther}</small></header>
            {rows.length > 0 ? <Table columns={columns(now)} rows={rows} rowKey={(row) => row.index} /> : <Empty title={strings.noMatches} text={isMe ? strings.noMatchesText : strings.noMatchesOther} />}
        </section>
    );
}
