import type { ReactNode } from "react";
import { MdGroups, MdSportsEsports, MdGpsFixed } from "react-icons/md";
import { Search, Segments } from "@valex/ui";
import { strings } from "./strings";
import type { ServerStats } from "./types";

export type Tab = keyof typeof strings.tabs;

const tabs = (Object.keys(strings.tabs) as Tab[]).map((id) => ({ id, label: strings.tabs[id] }));

interface FrameProps {
    tab: Tab;
    onTab: (tab: Tab) => void;

    place?: ReactNode;

    side?: ReactNode;

    tools?: ReactNode;
    search: string;
    onSearch: (text: string) => void;
    stats?: ServerStats;
    children: ReactNode;
}

const count = (value?: number) => (value ?? 0).toLocaleString("en-US");

function StatsCard({ stats }: { stats?: ServerStats }) {
    if (!stats) return null;

    const rows = [
        { icon: <MdGroups />, label: strings.serverStats.players, value: count(stats.players) },
        stats.games !== undefined && { icon: <MdSportsEsports />, label: strings.serverStats.games, value: count(stats.games) },
        stats.killsPerGame !== undefined && { icon: <MdGpsFixed />, label: strings.serverStats.killsPerGame, value: stats.killsPerGame.toFixed(1) },
    ].filter((row) => row !== false);

    return (
        <section className="lb-card lb-stats">
            <h2>{strings.serverStats.title}</h2>
            <p>{strings.serverStats.text}</p>
            {rows.map((row) => (
                <div key={row.label} className="lb-stat">
                    <span className="icon">{row.icon}</span>
                    <span><small>{row.label}</small><b className="v-num">{row.value}</b></span>
                </div>
            ))}
        </section>
    );
}

export function BoardFrame({ tab, onTab, place, side, tools, search, onSearch, stats, children }: FrameProps) {
    return (
        <div className="leaderboard">
            <header className="lb-hero">
                <div className="lb-hero-text">
                    <small className="v-caps">{strings.kicker}</small>
                    <h1>{strings.page}</h1>
                    <p>{strings.introLead}<em>{strings.introAccent}</em></p>
                </div>
                {place}
            </header>
            <div className="lb-body">
                <aside className="lb-side">
                    {side}
                    <StatsCard stats={stats} />
                </aside>
                <section className="lb-main">
                    <div className="lb-filters">
                        <Segments items={tabs} value={tab} onChange={onTab} />
                        <Search className="lb-search" value={search} onChange={onSearch} placeholder={tab === "clans" ? strings.searchClan : strings.search} maxLength={32} />
                        {tools}
                    </div>
                    <div className="lb-table">{children}</div>
                </section>
            </div>
        </div>
    );
}

export function PlaceCard({ icon, value, label, detail }: { icon: ReactNode; value: ReactNode; label: string; detail?: ReactNode }) {
    return (
        <div className="lb-place">
            <span className="icon">{icon}</span>
            <span className="what"><b className="v-num">{value}</b><small className="v-caps">{label}</small></span>
            {detail && <span className="detail v-num">{detail}</span>}
        </div>
    );
}

export function Place({ place }: { place: number }) {
    return <span className="place v-num" data-medal={place <= 3 ? place : undefined}>{place}</span>;
}

export const medalRow = (row: { place: number }) => (row.place <= 3 ? `is-medal is-medal-${row.place}` : undefined);

export function filterRows<T extends { place: number }>(rows: T[], search: string, nameOf: (row: T) => string): T[] {
    const text = search.trim().toLowerCase();

    return text ? rows.filter((row) => nameOf(row).toLowerCase().includes(text)) : rows;
}
