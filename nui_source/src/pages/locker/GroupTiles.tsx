import { sectionOf, type Section } from "../shop/lib/tabs";
import type { ShopData } from "../shop/lib/useShop";
import { ItemArt } from "../shop/parts/ItemArt";
import type { Group } from "./groups";
import { strings } from "./strings";

interface GroupTilesProps {
    data: ShopData;
    groups: Group[];
    value: Section;
    onChange: (id: Section) => void;
}

export function GroupTiles({ data, groups, value, onChange }: GroupTilesProps) {
    return (
        <nav className="locker-tiles">
            {groups.map(({ id, example, icon }) => {
                const items = data.items.filter((item) => sectionOf(item) === id);
                const equipped = items.find((item) => data.equipped[item.slot] === item.id);
                const shown = equipped ?? (example ? data.itemById.get(example) : undefined);

                return (
                    <button key={id} type="button" className={`v-cut ${id === value ? "is-active" : ""} ${equipped || icon ? "" : "is-bare"} ${icon ? "is-icon" : ""}`} aria-pressed={id === value} onClick={() => onChange(id)}>
                        {icon ? <span className="tile-icon">{icon}</span> : shown && <ItemArt item={shown} name={data.name} />}
                        <span className="v-caps v-trim">{strings.groups[id]}</span>
                        <small className="v-num">{items.filter((item) => data.owned[item.id]).length}</small>
                    </button>
                );
            })}
        </nav>
    );
}
