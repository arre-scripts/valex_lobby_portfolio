import type { ReactNode } from "react";
import { Hint } from "@valex/ui";
import { formatNumber } from "../lib/format";
import { strings } from "../strings";

interface DetailsProps {
    tags: ReactNode;
    title: string;
    text: string;

    price?: ReactNode;
    credits: number;
    error?: string;
    children?: ReactNode;
}

export function Details({ tags, title, text, price, credits, error, children }: DetailsProps) {
    return (
        <section className="shop-details v-cut">
            <div className="tags">{tags}</div>
            <h2>{title}</h2>
            <p className="v-muted">{text}</p>
            {price && (
                <dl>
                    <div><dt>{strings.price}</dt><dd>{price}</dd></div>
                    <div><dt>{strings.youHave}</dt><dd className="v-num">{formatNumber(credits)}</dd></div>
                </dl>
            )}
            {error && <Hint kind="error">{error}</Hint>}
            {children}
        </section>
    );
}
