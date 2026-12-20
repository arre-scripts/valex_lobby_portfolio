import { useState } from "react";
import { MdClose, MdSettings } from "react-icons/md";
import { Button, Empty, IconButton, Tabs } from "@valex/ui";
import { useAsk } from "../../lobby/api";
import { common, problem } from "../../lobby/strings";
import { usePopup } from "../../shell/popup";
import type { LobbyPage } from "../../shell/pages";
import { CrosshairTab } from "./CrosshairTab";
import { HudTab } from "./HudTab";
import { OptionsTab } from "./OptionsTab";
import { strings } from "./strings";
import type { CrosshairSettings, Options, SettingsData } from "./types";
import { useSaved } from "./useSaved";
import "./settings.css";

type Tab = keyof typeof strings.tabs;

const tabs = (Object.keys(strings.tabs) as Tab[]).map((id) => ({ id, label: strings.tabs[id] }));

const askedTab = new URLSearchParams(location.search).get("tab") as Tab;
const firstTab: Tab = import.meta.env.DEV && askedTab in strings.tabs ? askedTab : "settings";

function Loaded({ data }: { data: SettingsData }) {
    const [tab, setTab] = useState<Tab>(firstTab);
    const crosshair = useSaved<CrosshairSettings>("setCrosshair", "crosshair", data.crosshair);
    const options = useSaved<Options>("setOptions", "options", data.options);

    return (
        <>
            <Tabs items={tabs} value={tab} onChange={setTab} />
            <div className={`settings-body is-${tab}`} key={tab}>
                {tab === "settings" && <OptionsTab value={options.value} failed={options.failed} onChange={options.change} />}
                {tab === "crosshair" && <CrosshairTab value={crosshair.value} failed={crosshair.failed} onChange={crosshair.change} />}
                {tab === "hud" && <HudTab value={options.value} failed={options.failed} onChange={options.change} />}
            </div>
        </>
    );
}

function SettingsPopup() {
    const settings = useAsk<SettingsData>("valex_lobby", "getSettings");
    const close = usePopup();

    let body;
    if (settings.data) body = <Loaded data={settings.data} />;
    else if (settings.isLoading) body = <Empty title={common.loading} />;
    else body = <Empty title={problem(settings.error) ?? common.failed}><Button onClick={settings.reload}>{common.retry}</Button></Empty>;

    return (
        <div className="settings-layer" onPointerDown={(event) => event.target === event.currentTarget && close()}>
            <section className="settings-popup" role="dialog" aria-label={strings.page}>
                <header className="settings-head">
                    <h1 className="v-caps">{strings.page}</h1>
                    <IconButton label={strings.close} icon={<MdClose />} onClick={close} />
                </header>
                {body}
            </section>
        </div>
    );
}

const settings: LobbyPage = { id: "settings", label: strings.page, icon: <MdSettings />, order: 90, isTool: true, isPopup: true, Page: SettingsPopup };

export default settings;
