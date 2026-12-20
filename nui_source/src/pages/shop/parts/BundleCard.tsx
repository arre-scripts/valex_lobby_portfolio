import { Picture, Tag } from "@valex/ui";
import type { ShopData } from "../lib/useShop";
import type { Bundle } from "../lib/types";
import { strings } from "../strings";
import { pictureOf } from "./ItemArt";
import { OwnedMark } from "./ItemCard";
import { Price } from "./Price";
import { ShopCard } from "./ShopCard";

interface BundleCardProps {
    bundle: Bundle;
    data: ShopData;
    isSelected: boolean;
    onPick: (id: string) => void;
}

export const getFullPrice = (bundle: Bundle, data: ShopData) => bundle.items.reduce((sum, id) => sum + (data.owned[id] ? 0 : data.itemById.get(id)?.price ?? 0), 0);

export function BundleCard({ bundle, data, isSelected, onPick }: BundleCardProps) {
    const price = data.bundlePrices[bundle.id];

    return (
        <ShopCard
            title={bundle.label}
            art={<span className="shop-art is-cover"><Picture src={pictureOf(bundle.id)} label={bundle.label} /></span>}
            tag={<Tag>{`${strings.bundle} · ${strings.bundleHolds(bundle.items.length)}`}</Tag>}
            isCover
            isSelected={isSelected}
            onClick={() => onPick(bundle.id)}
        >
            {price > 0 ? <Price value={price} before={getFullPrice(bundle, data)} /> : <OwnedMark isEquipped={false} />}
        </ShopCard>
    );
}
