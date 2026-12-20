import { MdPersonAdd } from "react-icons/md";
import { Button, Stat, Tag } from "@valex/ui";
import { Emblem } from "../parts/Emblem";
import { ratio } from "../parts/where";
import { strings } from "../strings";
import type { Clan, Role } from "../types";

interface ClanHeaderProps {
    clan: Clan;
    role?: Role;
    maxMembers: number;
    isInviting: boolean;
    onInvite: () => void;
}

export function ClanHeader({ clan, role, maxMembers, isInviting, onInvite }: ClanHeaderProps) {
    const canInvite = role === "owner" || role === "officer";

    return (
        <header className="clan-head v-cut">
            <Emblem emblem={clan.emblem} color={clan.color} size={10} />
            <div className="clan-title">
                <span className="v-caps clan-head-tag" style={{ color: clan.color }}>[{clan.tag}]</span>
                <h2 className="v-trim">{clan.name}</h2>
                <span className="clan-head-tags">
                    {role && <Tag tone="blue">{strings.roles[role]}</Tag>}
                    <Tag>{clan.isOpen ? strings.isOpen : strings.isClosed}</Tag>
                </span>
            </div>
            <div className="clan-stats">
                <Stat label={strings.statMembers} value={`${clan.count}/${maxMembers}`} />
                <Stat label={strings.statOnline} value={clan.online} />
                <Stat label={strings.statKills} value={clan.kills.toLocaleString("en-US")} />
                <Stat label={strings.statRatio} value={ratio(clan.kills, clan.deaths)} />
                <Stat label={strings.statRank} value={clan.rank ? `#${clan.rank}` : "-"} />
            </div>
            {canInvite && <Button icon={<MdPersonAdd />} className={isInviting ? "is-on" : ""} onClick={onInvite}>{strings.invitePlayer}</Button>}
        </header>
    );
}
