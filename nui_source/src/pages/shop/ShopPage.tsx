import { useCallback, useEffect, useRef, useState } from "react";
import { MdChevronLeft, MdChevronRight } from "react-icons/md";
import { Button, IconButton, Keys, Tabs } from "@valex/ui";
import { BuyDialog, type Asked } from "./BuyDialog";
import { sectionOf, tabs, tabSections, type Tab } from "./lib/tabs";
import { useKeys } from "./lib/useKeys";
import { useShop, type Shop, type ShopData } from "./lib/useShop";
import { BundleDetails } from "./parts/BundleDetails";
import { ItemArt } from "./parts/ItemArt";
import { ItemDetails } from "./parts/ItemDetails";
import { Stage } from "./parts/Stage";
import { Status } from "./parts/Status";
import { strings } from "./strings";
import { Bundles } from "./views/Bundles";
import { Featured } from "./views/Featured";
import { RanksScreen } from "../ranks/RanksScreen";
import { Section } from "./views/Section";
import "./shop.css";

const keys = [
    { key: "Esc", label: strings.close },
    { key: "Q E", label: strings.switchTab },
    { key: "Arrows", label: strings.move },
    { key: "Enter", label: strings.pick },
];

const shownFirst = ["clothing", "finish", "tint", "emote", "effect", "sound", "title", "color"];

const firstShown = (ids: string[], data: ShopData) => {
    const rank = (id: string) => shownFirst.indexOf(data.itemById.get(id)?.kind ?? "color");

    return [...ids].sort((a, b) => rank(a) - rank(b))[0];
};

function Content({ shop, data }: { shop: Shop; data: ShopData }) {
    const [tab, setTab] = useState<Tab>("featured");
    const [selectedId, setSelected] = useState<string>();
    const [shownId, setShown] = useState<string>();
    const [again, setAgain] = useState(0);
    const [asked, setAsked] = useState<Asked>();
    const root = useRef<HTMLDivElement>(null);

    const step = useCallback((by: number) => setTab((current) => tabs[(tabs.findIndex((entry) => entry.id === current) + by + tabs.length) % tabs.length].id), []);
    useKeys(root, step);

    const bundle = data.bundles.find((entry) => entry.id === selectedId);
    const item = data.itemById.get(selectedId ?? "");
    const onPed = bundle ? shownId ?? firstShown(bundle.items, data) : item?.id;
    const onPedItem = data.itemById.get(onPed ?? "");
    const view = { data, selectedId, onPick: (id: string) => { setSelected(id); setShown(undefined); shop.clearError(); } };
    const close = useCallback(() => setSelected(undefined), []);

    useEffect(() => {
        if (!selectedId || asked) return;

        const onKey = (event: KeyboardEvent) => {
            if (event.key !== "Escape") return;

            event.preventDefault();
            close();
        };

        window.addEventListener("keydown", onKey, true);

        return () => window.removeEventListener("keydown", onKey, true);
    }, [selectedId, asked, close]);

    if (tab === "ranks") return <RanksScreen tabs={tabs} onTab={setTab} root={root} />;

    const order = tab === "bundles"
        ? data.bundles.map((entry) => entry.id)
        : (tabSections[tab] ?? []).flatMap((section) => data.items.filter((entry) => sectionOf(entry) === section && !entry.pass && !entry.award).sort((a, b) => a.price - b.price).map((entry) => entry.id));
    const at = selectedId ? order.indexOf(selectedId) : -1;
    const stepTo = (by: number) => view.onPick(order[(at + by + order.length) % order.length]);

    if (selectedId) {
        return (
            <div className="shop shop-showcase" ref={root}>
                <aside className="showcase-info">
                    <Button kind="quiet" icon={<MdChevronLeft />} onClick={close}>{strings.back}</Button>
                    {bundle && <BundleDetails bundle={bundle} shop={shop} data={data} shownId={onPed} onShow={setShown} onBuy={(price) => setAsked({ action: "buy", id: bundle.id, label: bundle.label, price })} />}
                    {item && (
                        <ItemDetails
                            key={item.id}
                            item={item}
                            shop={shop}
                            data={data}
                            onBuy={(price) => setAsked({ action: "buy", id: item.id, label: item.label, price })}
                            onRefund={() => setAsked({ action: "refund", id: item.id, label: item.label, price: 0 })}
                            onAgain={() => setAgain(again + 1)}
                        />
                    )}
                </aside>
                <Stage playCount={again} itemId={onPed} fallback={onPedItem && <ItemArt item={onPedItem} name={data.name} />}>
                    {at >= 0 && order.length > 1 && (
                        <>
                            <IconButton className="showcase-step is-previous" label={strings.previous} icon={<MdChevronLeft />} onClick={() => stepTo(-1)} />
                            <IconButton className="showcase-step is-next" label={strings.next} icon={<MdChevronRight />} onClick={() => stepTo(1)} />
                            <span className="showcase-count v-num">{at + 1} / {order.length}</span>
                        </>
                    )}
                </Stage>
                {asked && <BuyDialog asked={asked} shop={shop} credits={data.credits} onClose={() => setAsked(undefined)} />}
            </div>
        );
    }

    return (
        <div className="shop shop-store" ref={root}>
            <div className="shop-main">
                <Tabs isHanging items={tabs} value={tab} onChange={setTab} />
                <div className="shop-view" key={tab}>
                    {tab === "featured" && <Featured {...view} onNewDay={shop.load} />}
                    {tab === "bundles" && <Bundles {...view} />}
                    {tabSections[tab]?.map((section) => <Section key={section} {...view} title={strings.sections[section]} items={data.items.filter((entry) => sectionOf(entry) === section && !entry.pass && !entry.award)} />)}
                </div>
                <Keys items={keys} />
            </div>
            {asked && <BuyDialog asked={asked} shop={shop} credits={data.credits} onClose={() => setAsked(undefined)} />}
        </div>
    );
}

export function ShopPage() {
    const shop = useShop();

    return shop.data ? <Content shop={shop} data={shop.data} /> : <Status hasFailed={shop.hasFailed} onRetry={shop.load} />;
}
