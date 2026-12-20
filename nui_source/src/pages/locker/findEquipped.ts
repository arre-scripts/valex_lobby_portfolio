import { sectionOf, type Section } from "../shop/lib/tabs";
import type { ShopData } from "../shop/lib/useShop";
import type { Item } from "../shop/lib/types";

export function findEquipped(data: ShopData, group: Section): Item | undefined {
    return data.items.find((item) => sectionOf(item) === group && data.equipped[item.slot] === item.id);
}
