import type { CSSProperties, ReactNode } from "react";
import { LevelPlate, type Column } from "@valex/ui";
import { ProfileLink } from "../profile/ProfileLink";
import { Place } from "./BoardFrame";
import { boardStats, statLabel, statText } from "./stats";
import { strings } from "./strings";
import type { BoardId, LeaderRow, Period } from "./types";

export type PlacedRow = LeaderRow & { place: number };

export function NameCell({ letter, name, detail, isMe }: { letter: string; name: ReactNode; detail?: ReactNode; isMe?: boolean }) {
    return (
        <span className="lb-name">
            <span className="avatar">{letter.slice(0, 1).toUpperCase()}</span>
            <span className="text">
                <b className="v-trim">{name}{isMe && <small className="you v-caps">{strings.you}</small>}</b>
                {detail && <small className="v-trim">{detail}</small>}
            </span>
        </span>
    );
}

export function ClanChip({ tag, color }: { tag?: string; color?: string }) {
    if (!tag) return <span className="v-dim">-</span>;

    return <span className="clan-chip v-caps" style={{ "--clan": color ?? "#90a4ae" } as CSSProperties}>{tag}</span>;
}

export function PlayerCell({ row }: { row: LeaderRow }) {
    return <NameCell letter={row.name} name={<ProfileLink dbId={row.id}>{row.name}</ProfileLink>} detail={strings.id(row.id)} isMe={row.isMe} />;
}

export function columnsOf(board: BoardId, period: Period): Column<PlacedRow>[] {
    const stats = boardStats[board].map((stat, i): Column<PlacedRow> => ({
        id: stat,
        label: statLabel(stat, period),
        cell: (row) => statText(stat, row),
        isRight: true,
        width: "14rem",
        className: i === 0 ? "is-main" : undefined,
    }));

    return [
        { id: "place", label: strings.place, cell: (row) => <Place place={row.place} />, width: "8rem" },
        { id: "name", label: strings.player, cell: (row) => <PlayerCell row={row} /> },
        { id: "level", label: strings.level, cell: (row) => <LevelPlate level={row.level} size="s" />, width: "10rem" },
        { id: "clan", label: strings.clan, cell: (row) => <ClanChip tag={row.clanTag} color={row.clanColor} />, width: "12rem" },
        ...stats,
    ];
}
