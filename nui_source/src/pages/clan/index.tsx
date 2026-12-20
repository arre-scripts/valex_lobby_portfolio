import { useState } from "react";
import { MdGroups } from "react-icons/md";
import { Button, Empty, Tabs } from "@valex/ui";
import { usePush } from "../../shell/messages";
import type { LobbyPage } from "../../shell/pages";
import { resource, useView, type View } from "./api";
import { Board } from "./board/Board";
import { ClanView } from "./clan/ClanView";
import { CreateClan } from "./create/CreateClan";
import { JoinList } from "./create/JoinList";
import { strings } from "./strings";
import type { ClanPage as ClanData, Push } from "./types";
import "./clan.css";

type Section = "clan" | "board";

function ClanMain({ view }: { view: View<ClanData> }) {
    const page = view.data;

    if (!page && view.isError) return <Empty title={strings.loadFailed} text={strings.loadFailedHint}><Button onClick={view.reload}>{strings.retry}</Button></Empty>;
    if (!page) return <Empty title={strings.loading} />;
    if (page.clan) return <ClanView page={page} clan={page.clan} onDone={view.reload} />;

    return (
        <div className="clan-start">
            <CreateClan page={page} onDone={view.reload} />
            <JoinList page={page} onDone={view.reload} />
        </div>
    );
}

function ClanPage() {
    const [section, setSection] = useState<Section>("clan");
    const clan = useView<ClanData>("getClan", "clan");

    usePush<Push>(resource, (push) => {
        const data = clan.data;
        if (push.topic !== "chat" || !data?.clan) return;

        clan.set({ ...data, clan: { ...data.clan, chat: [...data.clan.chat, push.data].slice(-50) } });
    });

    const tabs = [{ id: "clan" as const, label: strings.tabClan }, { id: "board" as const, label: strings.tabBoard }];

    return (
        <div className="clan-page">
            <Tabs isHanging items={tabs} value={section} onChange={setSection} />
            <div className="clan-main">{section === "board" ? <Board myClanId={clan.data?.clan?.id} /> : <ClanMain view={clan} />}</div>
        </div>
    );
}

const clan: LobbyPage = { id: "clan", label: strings.tabClan, icon: <MdGroups />, order: 30, Page: ClanPage };

export default clan;
