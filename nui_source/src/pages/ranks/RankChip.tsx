import type { CSSProperties } from "react";
import { MdWorkspacePremium } from "react-icons/md";
import { useShell } from "../../shell/context";
import { asList } from "./format";
import { openRanks } from "./openRanks";
import { strings } from "./strings";
import { useRanks } from "./useRanks";
import "./chips.css";

export function RankChip() {
    const { goTo } = useShell();
    const { state } = useRanks();
    const tier = state && asList(state.tiers).find((entry) => entry.id === state.current);

    if (!state) return null;

    return (
        <button type="button" className={`rank-chip v-caps ${tier ? "is-held" : ""}`} style={tier && ({ "--tier": tier.color } as CSSProperties)} onClick={() => openRanks(goTo)}>
            <MdWorkspacePremium />{tier ? tier.label : strings.chip}
        </button>
    );
}
