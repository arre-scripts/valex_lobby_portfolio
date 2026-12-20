import { useState } from "react";
import { Empty, Segments } from "@valex/ui";
import { strings } from "../strings";
import type { Progress } from "../types";
import { CategoryNav } from "./CategoryNav";
import { Detail } from "./Detail";
import { FamilyCard } from "./FamilyCard";
import { filters, groupsOf, type Filter, type Shown } from "./filter";

export function AchievementsView({ progress }: { progress: Progress }) {
    const [shown, setShown] = useState<Shown>("combat");
    const [filter, setFilter] = useState<Filter>("all");
    const [selectedId, setSelected] = useState<string>();
    const groups = groupsOf(progress, shown, filter);
    const selected = progress.families.find((family) => family.id === selectedId) ?? groups[0]?.families[0];

    return (
        <div className="ach">
            <CategoryNav progress={progress} value={shown} onChange={setShown} />
            <section className="ach-list">
                <header><h1>{strings.categories[shown]}</h1><Segments items={filters} value={filter} onChange={setFilter} /></header>
                <div className="ach-scroll">
                    {groups.length === 0 && <Empty title={strings.noneHere} text={strings.noneHereText} />}
                    {groups.map(({ group, families }) => (
                        <div key={group} className="ach-group">
                            {group && <h3 className="v-caps">{group}</h3>}
                            <div className="ach-grid">
                                {families.map((family) => <FamilyCard key={family.id} progress={progress} family={family} isSelected={family.id === selected?.id} onPick={() => setSelected(family.id)} />)}
                            </div>
                        </div>
                    ))}
                </div>
            </section>
            <Detail progress={progress} family={selected} />
        </div>
    );
}
