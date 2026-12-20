import type { ReactNode } from "react";
import { MdPlayArrow } from "react-icons/md";
import { Button, Hint, Picture, Stat } from "@valex/ui";
import { strings } from "../strings";
import type { Drill } from "../types";

const text = strings.practice;
const picture = "https://cfx-nui-valex_pvp/images/modes/practice.webp";

interface DrillDetailProps {
    drill: Drill;
    isBusy: boolean;
    onStart: () => void;
    children?: ReactNode;
}

export function DrillDetail({ drill, isBusy, onStart, children }: DrillDetailProps) {
    return (
        <section className="drill-detail v-cut">
            <div className="drill-picture"><Picture src={picture} label={drill.label} /></div>
            <div className="drill-body">
                <h2>{drill.label}</h2>
                <p className="v-muted">{drill.description}</p>
                <div className="drill-stats">
                    <Stat label={text.length} value={text.seconds(drill.seconds)} />
                    <Stat label={text.best} value={drill.best ?? text.noBest} />
                </div>
                <Hint>{text.hint}</Hint>
                {children}
            </div>
            <Button kind="primary" isLarge isWide icon={<MdPlayArrow />} disabled={isBusy} onClick={onStart}>{text.start}</Button>
        </section>
    );
}
