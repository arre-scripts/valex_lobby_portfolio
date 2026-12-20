import { Avatar, Banner } from "@valex/ui";
import { strings } from "../strings";
import "./banner.css";

export function BannerPreview({ id, name }: { id: string; name: string }) {
    return (
        <div className="banner-preview">
            <small className="v-caps">{strings.bannerPreview}</small>
            <div className="banner-profile v-bannered">
                <Banner id={id} />
                <Avatar name={name} />
                <b className="v-trim">{name}</b>
            </div>
            <div className="banner-row v-bannered">
                <Banner id={id} />
                <span className="v-num v-dim">1</span>
                <b className="v-trim">{name}</b>
                <span className="you v-caps">{strings.you}</span>
                <span className="v-num">24</span>
                <span className="v-num v-dim">11</span>
                <span className="v-num v-dim">38</span>
            </div>
        </div>
    );
}
