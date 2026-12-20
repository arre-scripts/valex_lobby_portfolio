import { useState } from "react";
import { MdDeleteForever, MdLogout } from "react-icons/md";
import { Button, Card, Confirm, Row, Switch } from "@valex/ui";
import { LookPicker } from "../parts/LookPicker";
import { strings } from "../strings";
import type { Clan, ClanPage } from "../types";

interface SettingsProps {
    page: ClanPage;
    clan: Clan;
    onAction: (action: string, body?: object) => void;
}

export function Settings({ page, clan, onAction }: SettingsProps) {
    const [isOpen, setOpen] = useState(clan.isOpen);
    const [color, setColor] = useState(clan.color);
    const [emblem, setEmblem] = useState(clan.emblem);
    const [confirm, setConfirm] = useState<"leave" | "disband">();
    const isOwner = page.me.role === "owner";
    const isChanged = isOpen !== clan.isOpen || color !== clan.color || emblem !== clan.emblem;

    return (
        <div className="clan-settings">
            {isOwner && (
                <Card title={strings.settingsLook}>
                    <Row label={strings.openToJoin} text={strings.openToJoinHint}><Switch label={strings.openToJoin} isOn={isOpen} onChange={setOpen} /></Row>
                    <LookPicker colors={page.colors} frames={page.frames} symbols={page.symbols} color={color} emblem={emblem} onColor={setColor} onEmblem={setEmblem} />
                    <div className="settings-save"><Button kind="primary" disabled={!isChanged} onClick={() => onAction("clanSettings", { isOpen, color, emblem })}>{strings.save}</Button></div>
                </Card>
            )}
            <Card title={strings.settingsDanger}>
                <Row label={isOwner ? strings.disband : strings.leave} text={isOwner ? strings.disbandHint : strings.leaveHint}>
                    <Button kind="danger" icon={isOwner ? <MdDeleteForever /> : <MdLogout />} onClick={() => setConfirm(isOwner ? "disband" : "leave")}>{isOwner ? strings.disband : strings.leave}</Button>
                </Row>
            </Card>
            {confirm && (
                <Confirm title={confirm === "disband" ? strings.disbandTitle : strings.leaveTitle} text={(confirm === "disband" ? strings.disbandText : strings.leaveText).replace("%s", clan.name)}
                    confirmLabel={confirm === "disband" ? strings.disband : strings.leave} cancelLabel={strings.cancel} isDanger
                    onCancel={() => setConfirm(undefined)} onConfirm={() => { onAction(confirm === "disband" ? "clanDisband" : "clanLeave"); setConfirm(undefined); }} />
            )}
        </div>
    );
}
