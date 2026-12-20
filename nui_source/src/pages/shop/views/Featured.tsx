import { MdSchedule } from "react-icons/md";
import { Tag } from "@valex/ui";
import { formatTime } from "../lib/format";
import { useSecondsLeft } from "../lib/useClock";
import type { ShopData } from "../lib/useShop";
import { BundleCard } from "../parts/BundleCard";
import { ItemCard } from "../parts/ItemCard";
import { SectionHead } from "../parts/SectionHead";
import { strings } from "../strings";

export interface ViewProps {
    data: ShopData;
    selectedId?: string;
    onPick: (id: string) => void;
}

function Countdown({ at, seconds, onEnd }: { at: number; seconds: number; onEnd: () => void }) {
    return <><MdSchedule />{strings.newIn(formatTime(useSecondsLeft(at, seconds, onEnd)))}</>;
}

export function Featured({ data, selectedId, onPick, onNewDay }: ViewProps & { onNewDay: () => void }) {
    const bundle = data.bundles.find((entry) => entry.id === data.featured.bundle);
    const item = data.itemById.get(data.featured.item ?? "");

    return (
        <div className="shop-featured">
            <section className="heroes">
                <SectionHead title={strings.featured} aside={<Countdown at={data.at} seconds={data.featured.endsIn} onEnd={onNewDay} />} />
                {bundle && <BundleCard bundle={bundle} data={data} isSelected={selectedId === bundle.id} onPick={onPick} />}
                {item && <ItemCard item={item} data={data} note={strings.spotlight} isSelected={selectedId === item.id} onPick={onPick} />}
            </section>
            <section className="daily">
                <SectionHead
                    title={strings.daily}
                    aside={<>{data.multiplier > 1 && <Tag tone="green">{strings.multiplier(data.multiplier)}</Tag>}<Countdown at={data.at} seconds={data.daily.endsIn} onEnd={onNewDay} /></>}
                />
                {data.daily.items.map((id) => {
                    const entry = data.itemById.get(id);

                    return entry && <ItemCard key={id} item={entry} data={data} isSelected={selectedId === id} onPick={onPick} />;
                })}
            </section>
        </div>
    );
}
