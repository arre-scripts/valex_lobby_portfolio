import { Banner, Switch, Tag } from "@valex/ui";
import { strings } from "./strings";
import type { Look, Tier } from "./types";

interface LookListProps {
    looks: Look[];
    tiers: Tier[];

    level: number;
    onWear: (id: string, isOn: boolean) => void;
}

export function LookList({ looks, tiers, level, onWear }: LookListProps) {
    const tierOf = (look: Look) => tiers.find((tier) => tier.id === look.rank);

    return (
        <ul className="rank-looks">
            {looks.map((look) => {
                const tier = tierOf(look);
                const isOpen = tier !== undefined && tier.level <= level;

                return (
                    <li key={look.id} className={`${isOpen ? "" : "is-locked"} ${look.kind === "banner" ? "v-bannered" : ""}`}>
                        {look.kind === "banner" && <Banner id={look.id} />}
                        <span>
                            <b style={look.kind === "color" ? { color: look.color } : undefined}>{look.label}</b>
                            <small>{strings.kinds[look.kind]}</small>
                        </span>
                        {isOpen ? <Switch label={strings.wear} isOn={look.isWorn} onChange={(isOn) => onWear(look.id, isOn)} /> : tier && <Tag>{tier.label}</Tag>}
                    </li>
                );
            })}
        </ul>
    );
}
