import type { CSSProperties } from "react";
import { MdCheck } from "react-icons/md";
import { Button, Tag } from "@valex/ui";
import { formatNumber } from "./format";
import { linesOf } from "./perks";
import { strings } from "./strings";
import type { Look, Tier } from "./types";

interface TierCardProps {
    tier: Tier;
    below?: Tier;
    looks: Look[];

    mark?: keyof typeof marks;
    store: { text: string; link: string };
}

const marks = { yours: strings.yours, next: strings.next, waits: strings.waits };

const openLink = (link: string) => (window as unknown as { invokeNative?: (name: string, value: string) => void }).invokeNative?.("openUrl", link);

export function TierCard({ tier, below, looks, mark, store }: TierCardProps) {
    const style = { "--tier": tier.color } as CSSProperties;

    return (
        <article className={`rank-card v-cut ${mark === "yours" ? "is-yours" : ""}`} style={style}>
            <header>
                <h2 className="v-caps">{tier.label}</h2>
                {mark && <Tag tone={mark === "yours" ? "blue" : "grey"}>{marks[mark]}</Tag>}
            </header>
            <p className="credits"><b className="v-num">{formatNumber(tier.perks.credits ?? 0)}</b><span>{strings.perMonth}</span></p>
            {below && <small className="v-caps">{strings.everything(below.label)}</small>}
            <ul>
                {linesOf(tier, looks).map((line) => <li key={line}><MdCheck />{line}</li>)}
            </ul>
            <Button isWide disabled={!store.link} onClick={() => openLink(store.link)}>{store.text}</Button>
        </article>
    );
}
