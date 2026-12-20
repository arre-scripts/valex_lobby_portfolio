import { MdCheck } from "react-icons/md";
import type { ShopData } from "../lib/useShop";
import type { Item } from "../lib/types";
import { strings } from "../strings";
import { ItemArt } from "./ItemArt";
import { Price } from "./Price";
import { RarityTag } from "./RarityTag";
import { ShopCard } from "./ShopCard";

interface ItemCardProps {
    item: Item;
    data: ShopData;
    isSelected: boolean;
    onPick: (id: string) => void;

    note?: string;
}

export function ItemCard({ item, data, isSelected, onPick, note }: ItemCardProps) {
    const isOwned = data.owned[item.id] !== undefined;
    const price = data.daily.prices[item.id] ?? item.price;

    return (
        <ShopCard title={item.label} rarity={item.rarity} art={<ItemArt item={item} name={data.name} />} tag={<RarityTag rarity={item.rarity} />} isSelected={isSelected} onClick={() => onPick(item.id)}>
            {note && <small className="shop-note">{note}</small>}
            {isOwned ? <OwnedMark isEquipped={data.equipped[item.slot] === item.id} /> : <Price value={price} before={item.price} />}
        </ShopCard>
    );
}

export function OwnedMark({ isEquipped, pass }: { isEquipped: boolean; pass?: number }) {
    return <span className="shop-owned"><MdCheck />{isEquipped ? strings.equipped : pass ? strings.passItem(pass) : strings.owned}</span>;
}
