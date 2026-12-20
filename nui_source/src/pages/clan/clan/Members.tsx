import { useState } from "react";
import { Avatar, Banner, Confirm, Table, Tag, type Column } from "@valex/ui";
import { bannerOf, useBanners } from "../../../lobby/banners";
import { AccountLevel } from "../../../lobby/level/AccountLevel";
import { ProfileLink } from "../../profile/ProfileLink";
import { ago, ratio, whereText } from "../parts/where";
import { strings } from "../strings";
import type { Member, Role } from "../types";
import { MemberActions } from "./MemberActions";

interface MembersProps {
    members: Member[];
    myRole?: Role;
    myDbId: number;
    onAction: (action: string, body: object) => void;
}

export function Members({ members, myRole, myDbId, onAction }: MembersProps) {
    const [transferTo, setTransferTo] = useState<Member>();
    const banners = useBanners();

    const columns: Column<Member>[] = [
        {
            id: "player",
            label: strings.colPlayer,
            className: "v-bannered",
            cell: (member) => (
                <span className={`member-cell ${member.isOnline ? "is-online" : ""}`}>
                    <Banner id={bannerOf(banners, member.id, member.banner)} />
                    <Avatar name={member.name} />
                    <span className="who"><b className="v-trim"><AccountLevel id={member.dbId} /><ProfileLink dbId={member.dbId}>{member.name}</ProfileLink>{member.dbId === myDbId && <em className="v-caps"> {strings.you}</em>}</b><small><i className="dot" />{member.isOnline ? whereText(member.where) : strings.seen.replace("%s", ago(member.lastSeen))}</small></span>
                </span>
            ),
        },
        { id: "role", label: strings.colRole, width: "13rem", cell: (member) => <Tag>{strings.roles[member.role]}</Tag> },
        { id: "kills", label: strings.colKills, width: "9rem", isRight: true, cell: (member) => member.kills },
        { id: "deaths", label: strings.colDeaths, width: "9rem", isRight: true, cell: (member) => member.deaths },
        { id: "ratio", label: strings.colRatio, width: "8rem", isRight: true, cell: (member) => ratio(member.kills, member.deaths) },
        { id: "actions", label: "", width: "14rem", isRight: true, cell: (member) => <MemberActions member={member} myRole={myRole} onAction={onAction} onTransfer={setTransferTo} /> },
    ];

    return (
        <>
            <Table columns={columns} rows={members} rowKey={(member) => member.dbId} selected={myDbId} />
            {transferTo && (
                <Confirm title={strings.transferTitle} text={strings.transferText.replace("%s", transferTo.name)} confirmLabel={strings.transfer} cancelLabel={strings.cancel}
                    isDanger onCancel={() => setTransferTo(undefined)} onConfirm={() => {
                        onAction("clanTransfer", { dbId: transferTo.dbId });
                        setTransferTo(undefined);
                    }} />
            )}
        </>
    );
}
