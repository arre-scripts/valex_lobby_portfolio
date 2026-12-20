import { Banner } from "@valex/ui";
import "./banner.css";

export function BannerArt({ id, name }: { id: string; name: string }) {
    return (
        <span className="shop-art is-banner">
            <span className="banner-strip v-bannered">
                <Banner id={id} />
                <b className="v-trim">{name}</b>
            </span>
        </span>
    );
}
