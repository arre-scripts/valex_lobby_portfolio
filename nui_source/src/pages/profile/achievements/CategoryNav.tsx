import { Progress as Bar } from "@valex/ui";
import { strings } from "../strings";
import type { Progress } from "../types";
import { categories, countSteps, type Shown } from "./filter";

interface CategoryNavProps {
    progress: Progress;
    value: Shown;
    onChange: (shown: Shown) => void;
}

export function CategoryNav({ progress, value, onChange }: CategoryNavProps) {
    return (
        <nav className="ach-nav">
            {categories.map((id) => {
                const [done, total] = countSteps(progress, id);

                return (
                    <button key={id} type="button" className={id === value ? "is-active" : ""} onClick={() => onChange(id)}>
                        <span><b className="v-caps">{strings.categories[id]}</b><small className="v-num">{strings.stepsDone(done, total)}</small></span>
                        <Bar value={done / Math.max(1, total)} />
                    </button>
                );
            })}
        </nav>
    );
}
