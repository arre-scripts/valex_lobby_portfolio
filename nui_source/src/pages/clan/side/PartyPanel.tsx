import { useState, type ReactNode } from "react";
import { MdLogout } from "react-icons/md";
import { Button, Empty, Hint } from "@valex/ui";
import { useAction, type View } from "../api";
import { PlayerSearch } from "../parts/PlayerSearch";
import { strings } from "../strings";
import type { PartyView } from "../types";
import { PartyInviteBar } from "./PartyInviteBar";
import { EmptySlot, PartySlot } from "./PartySlot";

export function PartyPanel({ view, maxEmpty, solo }: { view: View<PartyView>; maxEmpty?: number; solo?: ReactNode }) {
    const { run, error } = useAction(view.reload);
    const [isInviting, setInviting] = useState(false);
    const party = view.data?.party;
    const members = party?.members ?? [];
    const max = party?.max ?? 5;
    const isLeader = !party || members[0]?.id === view.data?.me;
    const empty = Math.min(maxEmpty ?? max, Math.max(0, max - Math.max(1, members.length)));

    if (!view.data) return <section className="side-card party v-cut"><Empty title={view.isError ? strings.loadFailed : strings.loading} /></section>;

    return (
        <section className="side-card party v-cut">
            <header>
                <h1>{strings.party}</h1>
                <span className="v-num count">{Math.max(1, members.length)}/{max}</span>
                {party && <Button kind="quiet" icon={<MdLogout />} onClick={() => void run("partyLeave")}>{strings.partyLeave}</Button>}
            </header>
            {view.data?.invite && <PartyInviteBar invite={view.data.invite} onAnswer={(accept) => void run("partyAnswer", { accept })} />}
            {error && <Hint kind="error">{error}</Hint>}
            <ul className="party-slots">
                {!party && (solo ?? <li className="party-slot is-solo"><span className="who"><b>{strings.partySolo}</b><small>{strings.partySoloHint}</small></span></li>)}
                {members.map((member) => (
                    <PartySlot key={member.dbId} member={member} me={view.data?.me} canLead={isLeader && !member.isLeader}
                        onLead={() => void run("partyLead", { dbId: member.dbId })} onKick={() => void run("partyKick", { dbId: member.dbId })} />
                ))}
                {Array.from({ length: empty }, (_, i) => <EmptySlot key={i} onInvite={isLeader ? () => setInviting(!isInviting) : undefined} />)}
            </ul>
            {isInviting && isLeader && (
                <PlayerSearch action={(player) => <Button onClick={() => void run("partyInvite", { id: player.id })}>{strings.invite}</Button>} />
            )}
        </section>
    );
}
