import type { Item } from "../lib/types";
import { BannerArt } from "./BannerArt";
import { Waveform } from "./Waveform";

const base = import.meta.env.DEV ? "/@fs/home/fivem/server-data-valex/resources/[valex]/valex_shop/images/" : "https://cfx-nui-valex_shop/images/";

export const pictureOf = (id: string) => `${base}${id}.webp`;

export function ItemArt({ item, name }: { item: Item; name: string }) {
    if (item.kind === "title") return <span className="shop-art is-title"><i>{name}</i><b className="v-caps">{item.label}</b></span>;
    if (item.kind === "color") return <span className="shop-art is-name" style={{ color: item.color }}>{name || item.label}</span>;
    if (item.kind === "banner") return <BannerArt id={item.id} name={name || item.label} />;
    if (item.kind === "sound") return <span className="shop-art"><Waveform seed={item.id} /></span>;

    return <span className="shop-art"><img src={pictureOf(item.id)} alt="" /></span>;
}
