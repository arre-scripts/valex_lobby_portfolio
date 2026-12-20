import { useEffect, useState } from "react";
import { MdMilitaryTech } from "react-icons/md";
import { Button, Empty, Segments, Table } from "@valex/ui";
import { useAsk } from "../../lobby/api";
import { common, problem } from "../../lobby/strings";
import { BoardFrame, filterRows, medalRow, PlaceCard, type Tab } from "./BoardFrame";
import { BoardList } from "./BoardList";
import { columnsOf } from "./columns";
import { boardStats, statLabel, statText } from "./stats";
import { strings } from "./strings";
import type { Board, BoardId, Period, ServerStats } from "./types";

const periods = (["all", "month", "week"] as const).map((id) => ({ id, label: strings.periods[id] }));
const allBoards = Object.keys(strings.boards) as BoardId[];

function YourPlace({ board }: { board: Board }) {
    const [main] = boardStats[board.board];

    return (
        <PlaceCard
            icon={<MdMilitaryTech />}
            value={board.me.place ? `#${board.me.place.toLocaleString("en-US")}` : strings.unranked}
            label={`${strings.yourPlace} · ${strings.boards[board.board]}`}
            detail={`${statText(main, board.me)} ${statLabel(main, board.period)}`}
        />
    );
}

interface PlayersBoardProps {
    onTab: (tab: Tab) => void;
    stats?: ServerStats;

    onStats: (stats: ServerStats) => void;
}

export function PlayersBoard({ onTab, stats, onStats }: PlayersBoardProps) {
    const [board, setBoard] = useState<BoardId>("level");
    const [period, setPeriod] = useState<Period>("all");
    const [search, setSearch] = useState("");
    const asked = useAsk<Board>("valex_lobby", "getLeaderboard", { board, period });
    const data = asked.data;
    const shown = data?.board ?? board;
    const shownPeriod = data?.period ?? period;
    const rows = (data?.rows ?? []).map((row, i) => ({ ...row, place: i + 1 }));
    const found = filterRows(rows, search, (row) => row.name);

    useEffect(() => {
        if (data?.stats) onStats(data.stats);
    }, [data?.stats, onStats]);

    return (
        <BoardFrame
            tab="players"
            onTab={onTab}
            place={data && <YourPlace board={data} />}
            side={<BoardList boards={data?.boards ?? allBoards} value={shown} onChange={setBoard} />}
            tools={data?.hasPeriods && <Segments items={periods} value={shownPeriod} onChange={setPeriod} />}
            search={search}
            onSearch={setSearch}
            stats={data?.stats ?? stats}
        >
            {found.length > 0 && <Table columns={columnsOf(shown, shownPeriod)} rows={found} rowKey={(row) => row.id} selected={found.find((row) => row.isMe)?.id} rowClass={medalRow} />}
            {rows.length > 0 && found.length === 0 && <Empty title={strings.noMatch} text={strings.noMatchText} />}
            {rows.length === 0 && asked.error && <Empty title={problem(asked.error) ?? common.failed}><Button onClick={asked.reload}>{common.retry}</Button></Empty>}
            {rows.length === 0 && data && !asked.isLoading && <Empty title={shownPeriod === "all" ? strings.emptyPlayers : strings.emptyPeriod} text={shownPeriod === "all" ? strings.emptyPlayersText : strings.emptyPeriodText} />}
        </BoardFrame>
    );
}
