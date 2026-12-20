import type { CSSProperties } from "react";
import { RankLogo } from "@valex/ui";
import "./lobby.css";

export function TierBadge({ tier, color }: { tier: string; color: string }) {
    return (
        <span className="tier-badge v-caps" style={{ "--tier": color } as CSSProperties}>
            <RankLogo tier={tier} size="3rem" />
            {tier}
        </span>
    );
}
