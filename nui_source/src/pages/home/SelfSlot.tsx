import { Avatar, Banner } from "@valex/ui";
import { useBanners } from "../../lobby/banners";
import { useShell } from "../../shell/context";
import { strings } from "./strings";

export function SelfSlot({ name }: { name?: string }) {
    const shell = useShell();
    const banners = useBanners();
    const shown = name ?? shell.me?.name ?? "";

    return (
        <li className="party-slot is-self v-bannered">
            <Banner id={banners.me} />
            <Avatar name={shown || "?"} />
            <span className="who">
                <b className="v-trim">{shown}</b>
                <small>{strings.you}</small>
            </span>
        </li>
    );
}
