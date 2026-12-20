import { MdCheck } from "react-icons/md";
import { Button, Tag } from "@valex/ui";
import type { Shop, ShopData } from "../lib/useShop";
import type { Bundle } from "../lib/types";
import { strings } from "../strings";
import { getFullPrice } from "./BundleCard";
import { Details } from "./Details";
import { ItemArt } from "./ItemArt";
import { Price } from "./Price";

interface BundleDetailsProps {
    bundle: Bundle;
    shop: Shop;
    data: ShopData;

    shownId?: string;
    onShow: (id: string) => void;
    onBuy: (price: number) => void;
}

export function BundleDetails({ bundle, shop, data, shownId, onShow, onBuy }: BundleDetailsProps) {
    const price = data.bundlePrices[bundle.id];
    const shown = data.itemById.get(shownId ?? "");
    const isPartOwned = price > 0 && bundle.items.some((id) => data.owned[id]);

    return (
        <Details
            tags={<Tag>{strings.bundle}</Tag>}
            title={bundle.label}
            text={isPartOwned ? strings.missingOnly : bundle.text}
            price={price > 0 && <Price value={price} before={getFullPrice(bundle, data)} />}
            credits={data.credits}
            error={shop.error}
        >
            {shown && <p className="shop-shown">{shown.label}<small>{strings.kinds[shown.kind]}</small></p>}
            <ul className="shop-parts">
                {bundle.items.map((id) => {
                    const item = data.itemById.get(id);

                    return item && (
                        <li key={id}>
                            <button type="button" className={id === shownId ? "is-active" : ""} title={item.label} aria-label={item.label} onClick={() => onShow(id)}>
                                <ItemArt item={item} name={data.name} />
                                {data.owned[id] && <MdCheck />}
                            </button>
                        </li>
                    );
                })}
            </ul>
            {price > data.credits && <p className="shop-missing">{strings.missing(price - data.credits)}</p>}
            <div className="actions">
                {price > 0
                    ? <Button kind="primary" isLarge disabled={shop.isBusy || price > data.credits} onClick={() => onBuy(price)}>{strings.buy}</Button>
                    : <span className="shop-owned"><MdCheck />{strings.owned}</span>}
            </div>
        </Details>
    );
}
