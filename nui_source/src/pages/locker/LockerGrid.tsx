import { useState } from "react";
import { MdBlock } from "react-icons/md";
import { Empty, Pick, Search, Select } from "@valex/ui";
import { sectionOf, type Section } from "../shop/lib/tabs";
import type { ShopData } from "../shop/lib/useShop";
import { ItemArt } from "../shop/parts/ItemArt";
import { OwnedMark } from "../shop/parts/ItemCard";
import { RarityTag } from "../shop/parts/RarityTag";
import { strings } from "./strings";

type Sort = keyof typeof strings.sort;

const sorts = (Object.keys(strings.sort) as Sort[]).map((id) => ({ id, label: strings.sort[id] }));
const rarities = ["legendary", "epic", "rare", "uncommon", "common"];

interface LockerGridProps {
    data: ShopData;
    group: Section;

    selectedId: string | null;
    onPick: (id: string | null) => void;
}

export function LockerGrid({ data, group, selectedId, onPick }: LockerGridProps) {
    const [sort, setSort] = useState<Sort>("rarity");
    const [word, setWord] = useState("");

    const owned = data.items.filter((item) => sectionOf(item) === group && data.owned[item.id]);
    const found = owned
        .filter((item) => item.label.toLowerCase().includes(word.trim().toLowerCase()))
        .sort((a, b) => (sort === "name" ? 0 : rarities.indexOf(a.rarity) - rarities.indexOf(b.rarity)) || a.label.localeCompare(b.label));

    if (owned.length === 0) return <Empty title={strings.emptyTitle} text={strings.emptyText} />;

    return (
        <>
            <div className="locker-tools">
                <Select items={sorts} value={sort} onChange={setSort} />
                <Search value={word} onChange={setWord} placeholder={strings.search} />
            </div>
            <div className="locker-scroll">
                {found.length === 0 && <Empty title={strings.noMatch} text={strings.noMatchText} />}
                <div className="shop-grid">
                    {!word && group !== "finish" && (
                        <Pick title={strings.none} isSelected={selectedId === null} tag={<span className="shop-art is-none"><MdBlock /></span>} onClick={() => onPick(null)}>{strings.noneText}</Pick>
                    )}
                    {found.map((item) => (
                        <Pick
                            key={item.id}
                            title={item.label}
                            rarity={item.rarity}
                            isSelected={selectedId === item.id}
                            tag={<><RarityTag rarity={item.rarity} /><ItemArt item={item} name={data.name} /></>}
                            onClick={() => onPick(item.id)}
                        >
                            <OwnedMark isEquipped={data.equipped[item.slot] === item.id} pass={item.pass} />
                        </Pick>
                    ))}
                </div>
            </div>
        </>
    );
}
