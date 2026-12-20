import type { CSSProperties } from "react";
import { Avatar, Banner, RankLogo } from "@valex/ui";
import { useBanners } from "../../lobby/banners";
import type { MeData, RankedState } from "../../lobby/types";
import { useShell } from "../../shell/context";

export function PlayerCard({ me, ranked }: { me?: MeData; ranked?: RankedState }) {
    const shell = useShell();
    const name = me?.name ?? shell.me?.name;
    const banners = useBanners();

    return (
        <section className="player-card sq-panel v-bannered">
            <Banner id={banners.me} />
            <Avatar name={name ?? "?"} />
            <span className="name">
                <b className="v-trim">{name ?? ""}</b>
                <span className="line">
                    {ranked && (
                        <small className="tier v-caps" style={{ "--tier": ranked.tierColor } as CSSProperties}>
                            <RankLogo tier={ranked.tier} size="3rem" />
                            {ranked.tier}
                        </small>
                    )}
                </span>
            </span>
        </section>
    );
}
