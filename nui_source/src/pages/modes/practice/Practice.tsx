import { useState } from "react";
import { MdArrowBack } from "react-icons/md";
import { Button, Empty, Hint, Table, type Column } from "@valex/ui";
import { useAction, useAsk } from "../ask";
import { SectionHead } from "../parts/SectionHead";
import { Failed, Loading } from "../parts/Status";
import { strings } from "../strings";
import type { Drill } from "../types";
import { DrillDetail } from "./DrillDetail";
import { useDrillKeys } from "./useDrillKeys";

const text = strings.practice;

const columns: Column<Drill>[] = [
    { id: "drill", label: text.columns.drill, cell: (drill) => <span className="drill-name"><b>{drill.label}</b><small className="v-trim">{drill.description}</small></span> },
    { id: "seconds", label: text.columns.seconds, width: "12rem", isRight: true, cell: (drill) => text.seconds(drill.seconds) },
    { id: "best", label: text.columns.best, width: "14rem", isRight: true, cell: (drill) => drill.best ?? "-" },
];

function DrillList({ drills, onBack }: { drills: Drill[]; onBack: () => void }) {
    const [selectedId, setSelected] = useState(drills[0].id);
    const action = useAction();
    const selected = drills.find((drill) => drill.id === selectedId) ?? drills[0];
    const start = (drill: Drill) => void action.run(drill.id, "startPractice", { drill: drill.id });

    useDrillKeys(drills, selected, setSelected, start);

    return (
        <div className="practice">
            <section className="modes-column">
                <SectionHead title={text.title} text={text.text}><Button kind="quiet" icon={<MdArrowBack />} onClick={onBack}>{text.back}</Button></SectionHead>
                <div className="modes-scroll"><Table columns={columns} rows={drills} rowKey={(drill) => drill.id} selected={selected.id} onRow={(drill) => setSelected(drill.id)} /></div>
            </section>
            <DrillDetail drill={selected} isBusy={action.busy !== undefined} onStart={() => start(selected)}>
                {action.error && <Hint kind="error">{action.error}</Hint>}
            </DrillDetail>
        </div>
    );
}

export function Practice({ onBack }: { onBack: () => void }) {
    const { data, error, isLoading, reload } = useAsk<{ drills: Drill[] }>("getPractice");

    if (!data) {
        if (isLoading) return <Loading label={text.loading} />;

        return <Failed title={text.failedTitle} error={error} onRetry={reload} />;
    }

    if (data.drills.length === 0) return <Empty title={text.emptyTitle} text={text.emptyText} />;

    return <DrillList drills={data.drills} onBack={onBack} />;
}
