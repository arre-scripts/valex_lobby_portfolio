import { useCallback, useRef, useState } from "react";
import { Button, Keys, Pick, Tag } from "@valex/ui";
import { BuyDialog } from "../shop/BuyDialog";
import type { Item } from "../shop/lib/types";
import { useKeys } from "../shop/lib/useKeys";
import type { Shop, ShopData } from "../shop/lib/useShop";
import { Details } from "../shop/parts/Details";
import { ItemArt } from "../shop/parts/ItemArt";
import { ItemDetails } from "../shop/parts/ItemDetails";
import { OwnedMark } from "../shop/parts/ItemCard";
import { RarityTag } from "../shop/parts/RarityTag";
import { SectionHead } from "../shop/parts/SectionHead";
import { Stage } from "../shop/parts/Stage";
import { strings as shopStrings } from "../shop/strings";
import { weaponPicture } from "../../lobby/pictures";
import { lockerKeys } from "./LockerPage";
import { strings } from "./strings";
import { weaponCategories } from "./weapons";

const rarities = ["legendary", "epic", "rare", "uncommon", "common"];
const byRarity = (a: Item, b: Item) => rarities.indexOf(a.rarity) - rarities.indexOf(b.rarity) || a.label.localeCompare(b.label);

export function WeaponsView({ shop, data }: { shop: Shop; data: ShopData }) {
    const [categoryId, setCategoryId] = useState(weaponCategories[0].id);
    const [weaponId, setWeaponId] = useState(weaponCategories[0].weapons[0].id);

    const [picked, setPicked] = useState<string | null>();
    const [again, setAgain] = useState(0);
    const [isRefunding, setRefunding] = useState(false);
    const root = useRef<HTMLDivElement>(null);

    const category = weaponCategories.find((entry) => entry.id === categoryId) ?? weaponCategories[0];
    const weapon = category.weapons.find((entry) => entry.id === weaponId) ?? category.weapons[0];
    const skinsOf = (id: string) => data.items.filter((item) => item.slot === `finish:${id}` && data.owned[item.id]).sort(byRarity);
    const finishes = skinsOf(weapon.id);

    const equippedId = data.equipped[`finish:${weapon.id}`] ?? null;
    const selectedId = picked === undefined ? equippedId : picked;
    const item = data.itemById.get(selectedId ?? "");
    const ownedCount = data.items.filter((entry) => entry.kind === "finish" && data.owned[entry.id]).length;

    const showCategory = useCallback((id: string) => {
        setCategoryId(id);
        setWeaponId(weaponCategories.find((entry) => entry.id === id)?.weapons[0].id ?? "");
        setPicked(undefined);
    }, []);

    const step = useCallback((by: number) => {
        const at = weaponCategories.findIndex((entry) => entry.id === categoryId);

        showCategory(weaponCategories[(at + by + weaponCategories.length) % weaponCategories.length].id);
    }, [categoryId, showCategory]);
    useKeys(root, step);

    const pick = (id: string | null) => {
        setPicked(id);
        shop.clearError();
    };

    const skin = (entry: Item) => (
        <Pick key={entry.id} title={entry.label} rarity={entry.rarity} isSelected={selectedId === entry.id} tag={<><RarityTag rarity={entry.rarity} /><ItemArt item={entry} name={data.name} /></>} onClick={() => pick(entry.id)}>
            <OwnedMark isEquipped={data.equipped[entry.slot] === entry.id} pass={entry.pass} />
        </Pick>
    );

    return (
        <div className="shop locker locker-weapons" ref={root}>
            <div className="shop-main">
                <SectionHead title={strings.weapons} aside={strings.owned(ownedCount)} />
                <div className="weapon-columns">
                    <nav className="weapon-list">
                        <h2>{strings.categories}</h2>
                        <div className="locker-scroll">
                            {weaponCategories.map((entry) => (
                                <button key={entry.id} type="button" className={`v-cut ${entry.id === category.id ? "is-active" : ""}`} aria-pressed={entry.id === category.id} onClick={() => showCategory(entry.id)}>
                                    <span className="v-caps v-trim">{entry.label}</span>
                                    <small className="v-num">{entry.weapons.length}</small>
                                </button>
                            ))}
                        </div>
                    </nav>
                    <nav className="weapon-list" key={category.id}>
                        <h2>{category.label}</h2>
                        <div className="locker-scroll">
                            {category.weapons.map((entry) => {
                                const count = skinsOf(entry.id).length;

                                return (
                                    <button key={entry.id} type="button" className={`weapon-card v-cut ${entry.id === weapon.id ? "is-active" : ""} ${count ? "" : "is-bare"}`} aria-pressed={entry.id === weapon.id} aria-label={`${entry.label}, ${strings.skins(count)}`} onClick={() => { setWeaponId(entry.id); setPicked(undefined); }}>
                                        <span className="name v-caps v-trim">{entry.label}</span>
                                        <small className="v-caps">{strings.weapon}</small>
                                        <img src={weaponPicture(entry.id)} alt="" loading="lazy" decoding="async" />
                                        <b className="count v-num" title={strings.skins(count)}>{count}</b>
                                        {data.equipped[`finish:${entry.id}`] && <i className="is-on" aria-hidden />}
                                    </button>
                                );
                            })}
                        </div>
                    </nav>
                    <section className="locker-group" key={weapon.id}>
                        <h2>{weapon.label}</h2>
                        <div className="locker-scroll">
                            <h3 className="v-caps">{strings.finishes}</h3>
                            <div className="shop-grid">
                                <Pick title={strings.defaultSkin} isSelected={selectedId === null} tag={<span className="shop-art is-none is-weapon"><img src={weaponPicture(weapon.id)} alt="" /></span>} onClick={() => pick(null)}>{strings.defaultSkinText}</Pick>
                                {finishes.map(skin)}
                            </div>
                            {finishes.length === 0 && <p className="locker-note">{strings.noSkins}. {strings.noSkinsText}</p>}
                        </div>
                    </section>
                </div>
                <Keys items={lockerKeys} />
            </div>
            <Stage itemId={item?.id} playCount={again} fallback={item && <ItemArt item={item} name={data.name} />}>
                {item && data.owned[item.id] && <ItemDetails key={item.id} item={item} shop={shop} data={data} onBuy={() => undefined} onRefund={() => setRefunding(true)} onAgain={() => setAgain(again + 1)} />}
                {!item && equippedId && (
                    <Details tags={<Tag>{weapon.label}</Tag>} title={strings.defaultSkin} text={strings.defaultSkinText} credits={data.credits} error={shop.error}>
                        <div className="actions">
                            <Button kind="primary" isLarge disabled={shop.isBusy} onClick={() => void shop.act("equip", { id: equippedId, isOn: false })}>{shopStrings.unequip}</Button>
                        </div>
                    </Details>
                )}
            </Stage>
            {isRefunding && item && <BuyDialog asked={{ action: "refund", id: item.id, label: item.label, price: 0 }} shop={shop} credits={data.credits} onClose={() => setRefunding(false)} />}
        </div>
    );
}
