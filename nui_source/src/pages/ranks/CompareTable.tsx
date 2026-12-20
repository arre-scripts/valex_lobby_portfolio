import type { CSSProperties } from "react";
import { MdCheck, MdRemove } from "react-icons/md";
import { perks } from "./perks";
import { strings } from "./strings";
import type { Look, Tier } from "./types";

interface CompareTableProps {
    tiers: Tier[];
    looks: Look[];
    perDay: number;
    current?: string;
}

function Cell({ value }: { value: string | boolean }) {
    if (value === true) return <MdCheck className="yes" />;
    if (value === false) return <MdRemove className="no" />;

    return <span className="v-num">{value}</span>;
}

export function CompareTable({ tiers, looks, perDay, current }: CompareTableProps) {
    return (
        <table className="v-table rank-compare">
            <thead className="v-caps">
                <tr>
                    <th>{strings.perk}</th>
                    <th>{strings.without}</th>
                    {tiers.map((tier) => <th key={tier.id} className={tier.id === current ? "is-yours" : ""} style={{ "--tier": tier.color } as CSSProperties}>{tier.label}</th>)}
                </tr>
            </thead>
            <tbody>
                {perks.map((perk) => (
                    <tr key={perk.id}>
                        <td>{perk.label}</td>
                        <td><Cell value={perk.cell(undefined, perDay, looks)} /></td>
                        {tiers.map((tier) => <td key={tier.id} className={tier.id === current ? "is-yours" : ""}><Cell value={perk.cell(tier, perDay, looks)} /></td>)}
                    </tr>
                ))}
            </tbody>
        </table>
    );
}
