import { MdGpsFixed, MdLocalFireDepartment, MdShield, MdTrendingUp, MdWhatshot } from "react-icons/md";
import type { ReactNode } from "react";
import { kd, type PlayerStats } from "../../lobby/types";
import { strings } from "./strings";

function Number({ icon, label, value }: { icon: ReactNode; label: string; value: ReactNode }) {
    return <div className="number">{icon}<span><small>{label}</small><b className="v-num">{value}</b></span></div>;
}

export function StatsCard({ stats }: { stats: PlayerStats }) {
    const rate = `${Math.round((stats.headshots / Math.max(1, stats.kills)) * 100)}%`;

    return (
        <section className="stats-card v-cut">
            <h1>{strings.stats}</h1>
            <div className="numbers">
                <Number icon={<MdTrendingUp />} label={strings.kd} value={kd(stats.kills, stats.deaths)} />
                <Number icon={<MdGpsFixed />} label={strings.headshots} value={rate} />
                <Number icon={<MdLocalFireDepartment />} label={strings.kills} value={stats.kills.toLocaleString("en-US")} />
                <Number icon={<MdShield />} label={strings.deaths} value={stats.deaths.toLocaleString("en-US")} />
                <Number icon={<MdWhatshot />} label={strings.streak} value={stats.bestStreak} />
            </div>
        </section>
    );
}
