import { BundleCard } from "../parts/BundleCard";
import { SectionHead } from "../parts/SectionHead";
import { strings } from "../strings";
import type { ViewProps } from "./Featured";

export function Bundles({ data, selectedId, onPick }: ViewProps) {
    return (
        <section className="shop-section">
            <SectionHead title={strings.tabs.bundles} aside={strings.missingOnly} />
            <div className="shop-bundles">
                {data.bundles.map((bundle) => <BundleCard key={bundle.id} bundle={bundle} data={data} isSelected={selectedId === bundle.id} onPick={onPick} />)}
            </div>
        </section>
    );
}
