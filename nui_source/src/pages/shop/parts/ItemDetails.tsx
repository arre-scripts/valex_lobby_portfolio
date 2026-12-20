import type { ReactNode } from "react";
import { MdRefresh } from "react-icons/md";
import { Button, Tag } from "@valex/ui";
import { formatTime } from "../lib/format";
import { useSecondsLeft } from "../lib/useClock";
import type { Shop, ShopData } from "../lib/useShop";
import type { Item } from "../lib/types";
import { strings } from "../strings";
import { BannerPreview } from "./BannerPreview";
import { Details } from "./Details";
import { Price } from "./Price";
import { RarityTag } from "./RarityTag";

interface ItemDetailsProps {
    item: Item;
    shop: Shop;
    data: ShopData;
    onBuy: (price: number) => void;
    onRefund: () => void;
    onAgain: () => void;

    children?: ReactNode;
}

export function ItemDetails({ item, shop, data, onBuy, onRefund, onAgain, children }: ItemDetailsProps) {
    const owned = data.owned[item.id];
    const price = data.daily.prices[item.id] ?? item.price;
    const isEquipped = data.equipped[item.slot] === item.id;
    const refundTime = useSecondsLeft(data.at, owned?.refundTime ?? 0);
    const isPlayed = item.kind === "emote" || item.kind === "effect" || item.kind === "sound";

    return (
        <Details
            tags={<><RarityTag rarity={item.rarity} /><Tag>{strings.kinds[item.kind]}</Tag>{item.pass && <Tag>{strings.passItem(item.pass)}</Tag>}</>}
            title={item.label}
            text={strings.explains[item.kind]}
            price={!owned && <Price value={price} before={item.price} />}
            credits={data.credits}
            error={shop.error}
        >
            {!owned && price > data.credits && <p className="shop-missing">{strings.missing(price - data.credits)}</p>}
            {owned && refundTime > 0 && <p className="v-dim">{strings.refundUntil(formatTime(refundTime))}</p>}
            {item.kind === "banner" && <BannerPreview id={item.id} name={data.name} />}
            <div className="actions">
                {owned
                    ? <Button kind={isEquipped ? "default" : "primary"} isLarge disabled={shop.isBusy} onClick={() => void shop.act("equip", { id: item.id, isOn: !isEquipped })}>{isEquipped ? strings.unequip : strings.equip}</Button>
                    : <Button kind="primary" isLarge disabled={shop.isBusy || price > data.credits} onClick={() => onBuy(price)}>{strings.buy}</Button>}
                {owned && refundTime > 0 && <Button isLarge disabled={shop.isBusy} onClick={onRefund}>{strings.refund}</Button>}
                {isPlayed && <Button kind="quiet" isLarge icon={<MdRefresh />} onClick={onAgain}>{strings.again}</Button>}
            </div>
            {children}
        </Details>
    );
}
