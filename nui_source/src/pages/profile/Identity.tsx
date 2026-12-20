import { Avatar, Banner, Stat, Tag } from "@valex/ui";
import { useBanners } from "../../lobby/banners";
import { TierBadge } from "../../lobby/TierBadge";
import { MyLevelPlate } from "../../lobby/level/MyLevelPlate";
import { TheirLevel } from "./TheirLevel";
import { formatDay, formatHours } from "../../lobby/time";
import type { ProfileData } from "./types";
import { strings } from "./strings";

export function Identity({ profile }: { profile: ProfileData }) {
    const group = strings.groups[profile.group] ?? profile.group;
    const { me } = useBanners();

    return (
        <section className="identity v-cut">
            <div className="who v-bannered">
                <Banner id={profile.isMe ? me : profile.banner} />
                <Avatar name={profile.name} />
                <span className="name">
                    <h2 className="v-trim">{profile.name}</h2>
                    {profile.clan
                        ? <b className="clan"><span style={{ color: profile.clan.color }}>[{profile.clan.tag}]</span> {profile.clan.name}</b>
                        : <small>{strings.noClan}</small>}
                </span>
                <span className="tags">
                    {profile.isMe ? <MyLevelPlate /> : <TheirLevel dbId={profile.dbId} />}
                    {profile.rank && <TierBadge tier={profile.rank.name} color={profile.rank.color} />}
                    {profile.group !== "user" && <Tag tone="blue">{group}</Tag>}
                </span>
            </div>
            {profile.createdAt && <small className="since">{strings.memberSince(formatDay(profile.createdAt))}</small>}
            <div className="numbers">
                {profile.money !== undefined && <Stat label={strings.credits} value={profile.money.toLocaleString("en-US")} />}
                {!profile.isMe && <Stat label={strings.playtime} value={formatHours(profile.stats.playtime ?? 0)} />}
            </div>
        </section>
    );
}
