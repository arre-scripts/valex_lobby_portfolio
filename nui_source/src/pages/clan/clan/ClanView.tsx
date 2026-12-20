import { useState } from "react";
import { MdChat, MdGroups, MdHistory, MdSettings } from "react-icons/md";
import { Button, Hint, Tabs } from "@valex/ui";
import { useAction } from "../api";
import { PlayerSearch } from "../parts/PlayerSearch";
import { strings } from "../strings";
import type { Clan, ClanPage } from "../types";
import { Activity } from "./Activity";
import { Chat } from "./Chat";
import { ClanHeader } from "./ClanHeader";
import { Members } from "./Members";
import { Settings } from "./Settings";

type Section = "members" | "chat" | "log" | "settings";

const sections = [
    { id: "members" as const, label: strings.tabMembers, icon: <MdGroups /> },
    { id: "chat" as const, label: strings.tabChat, icon: <MdChat /> },
    { id: "log" as const, label: strings.tabLog, icon: <MdHistory /> },
    { id: "settings" as const, label: strings.tabSettings, icon: <MdSettings /> },
];

export function ClanView({ page, clan, onDone }: { page: ClanPage; clan: Clan; onDone: () => void }) {
    const [section, setSection] = useState<Section>("members");
    const [isInviting, setInviting] = useState(false);
    const { run, error } = useAction(onDone);
    const onAction = (action: string, body?: object) => void run(action, body);

    return (
        <section className="clan-view">
            <ClanHeader clan={clan} role={page.me.role} maxMembers={page.maxMembers} isInviting={isInviting} onInvite={() => setInviting(!isInviting)} />
            {isInviting && (
                <PlayerSearch action={(player) => player.hasClan ? <span className="v-dim">{strings.hasClan}</span> : <Button onClick={() => onAction("clanInvite", { id: player.id })}>{strings.invite}</Button>} />
            )}
            <div className="clan-body v-cut">
                <Tabs items={sections} value={section} onChange={setSection} />
                {error && <Hint kind="error">{error}</Hint>}
                <div className="clan-section">
                    {section === "members" && <Members members={clan.members} myRole={page.me.role} myDbId={page.me.dbId} onAction={onAction} />}
                    {section === "chat" && <Chat lines={clan.chat} maxLength={page.limits.chat} onSend={(text) => run("clanChat", { text })} />}
                    {section === "log" && <Activity log={clan.log} />}
                    {section === "settings" && <Settings key={`${clan.color}${clan.emblem}${clan.isOpen}`} page={page} clan={clan} onAction={onAction} />}
                </div>
            </div>
        </section>
    );
}
