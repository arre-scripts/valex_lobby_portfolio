import { useCallback, useRef, useState } from "react";
import { Button, Keys, post, Tag } from "@valex/ui";
import { MdPalette } from "react-icons/md";
import { BuyDialog } from "../shop/BuyDialog";
import { sectionOf, type Section } from "../shop/lib/tabs";
import { useKeys } from "../shop/lib/useKeys";
import { useShop, type Shop, type ShopData } from "../shop/lib/useShop";
import { Details } from "../shop/parts/Details";
import { ItemArt } from "../shop/parts/ItemArt";
import { ItemDetails } from "../shop/parts/ItemDetails";
import { SectionHead } from "../shop/parts/SectionHead";
import { Stage } from "../shop/parts/Stage";
import { Status } from "../shop/parts/Status";
import { strings as shopStrings } from "../shop/strings";
import type { LockerTab } from "../profile/ProfileTabs";
import { strings as profileStrings } from "../profile/strings";
import { clothingGroups, emoteGroups, miscGroups, type Group } from "./groups";
import { GroupTiles } from "./GroupTiles";
import { LockerGrid } from "./LockerGrid";
import { findEquipped } from "./findEquipped";
import { OutfitsView } from "./OutfitsView";
import { strings } from "./strings";
import { WeaponsView } from "./WeaponsView";
import "../shop/shop.css";
import "./locker.css";

export const lockerKeys = [
    { key: "Esc", label: shopStrings.close },
    { key: "Q E", label: shopStrings.switchTab },
    { key: "Arrows", label: shopStrings.move },
    { key: "Enter", label: shopStrings.pick },
];

export function OwnedDetails({ shop, data, section, selectedId, onAgain }: { shop: Shop; data: ShopData; section: Section; selectedId: string | null; onAgain: () => void }) {
    const [isRefunding, setRefunding] = useState(false);
    const item = data.itemById.get(selectedId ?? "");
    const equipped = findEquipped(data, section);

    return (
        <>
            {item && data.owned[item.id] && (
                <ItemDetails key={item.id} item={item} shop={shop} data={data} onBuy={() => undefined} onRefund={() => setRefunding(true)} onAgain={onAgain}>
                    {item.kind === "clothing" && data.equipped[item.slot] === item.id && <Button icon={<MdPalette />} onClick={() => void post("valex_shop", "editor")}>{strings.editor}</Button>}
                </ItemDetails>
            )}
            {!item && equipped && (
                <Details tags={<Tag>{strings.groups[section]}</Tag>} title={strings.none} text={strings.noneText} credits={data.credits} error={shop.error}>
                    <div className="actions">
                        <Button kind="primary" isLarge disabled={shop.isBusy} onClick={() => void shop.act("equip", { id: equipped.id, isOn: false })}>{shopStrings.unequip}</Button>
                    </div>
                </Details>
            )}
            {isRefunding && item && <BuyDialog asked={{ action: "refund", id: item.id, label: item.label, price: 0 }} shop={shop} credits={data.credits} onClose={() => setRefunding(false)} />}
        </>
    );
}

function GroupsView({ shop, data, title, groups }: { shop: Shop; data: ShopData; title: string; groups: Group[] }) {
    const [group, setGroup] = useState<Section>(groups[0].id);
    const [picked, setPicked] = useState<string | null>();
    const [again, setAgain] = useState(0);
    const root = useRef<HTMLDivElement>(null);

    const equipped = findEquipped(data, group);
    const selectedId = picked === undefined ? equipped?.id ?? null : picked;
    const item = data.itemById.get(selectedId ?? "");
    const ids = new Set(groups.map((entry) => entry.id));
    const ownedCount = data.items.filter((entry) => ids.has(sectionOf(entry)) && data.owned[entry.id]).length;

    const show = useCallback((id: Section) => {
        setGroup(id);
        setPicked(undefined);
    }, []);

    const step = useCallback((by: number) => show(groups[(groups.findIndex((entry) => entry.id === group) + by + groups.length) % groups.length].id), [group, groups, show]);
    useKeys(root, step);

    return (
        <div className="shop locker" ref={root}>
            <div className="shop-main">
                <SectionHead title={title} aside={strings.owned(ownedCount)} />
                <div className={`locker-columns ${groups.length === 1 ? "is-single" : ""}`}>
                    {groups.length > 1 && <GroupTiles data={data} groups={groups} value={group} onChange={show} />}
                    <section className="locker-group" key={group}>
                        {groups.length > 1 && <h2>{strings.groups[group]}</h2>}
                        <LockerGrid data={data} group={group} selectedId={selectedId} onPick={(id) => { setPicked(id); shop.clearError(); }} />
                    </section>
                </div>
                <Keys items={lockerKeys} />
            </div>
            <Stage itemId={item?.id} playCount={again} fallback={item && <ItemArt item={item} name={data.name} />}>
                <OwnedDetails shop={shop} data={data} section={group} selectedId={selectedId} onAgain={() => setAgain(again + 1)} />
            </Stage>
        </div>
    );
}

function ShopTabs({ tab }: { tab: Exclude<LockerTab, "outfits"> }) {
    const shop = useShop();

    if (!shop.data) return <Status hasFailed={shop.hasFailed} onRetry={shop.load} />;
    if (tab === "weapons") return <WeaponsView shop={shop} data={shop.data} />;

    const groups = { clothing: clothingGroups, emotes: emoteGroups, misc: miscGroups }[tab];

    return <GroupsView key={tab} shop={shop} data={shop.data} title={profileStrings.tabs[tab]} groups={groups} />;
}

export function LockerPage({ tab }: { tab: LockerTab }) {
    return tab === "outfits" ? <OutfitsView /> : <ShopTabs tab={tab} />;
}
