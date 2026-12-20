import type { Item } from "../lib/types";
import { ItemCard } from "../parts/ItemCard";
import { SectionHead } from "../parts/SectionHead";
import { strings } from "../strings";
import type { ViewProps } from "./Featured";

export function Section({ title, items, data, selectedId, onPick }: ViewProps & { title: string; items: Item[] }) {
    const owned = items.filter((item) => data.owned[item.id]).length;

    return (
        <section className="shop-section">
            <SectionHead title={title} aside={strings.countOwned(owned, items.length)} />
            <div className="shop-grid">
                {[...items].sort((a, b) => a.price - b.price).map((item) => <ItemCard key={item.id} item={item} data={data} isSelected={selectedId === item.id} onPick={onPick} />)}
            </div>
        </section>
    );
}
