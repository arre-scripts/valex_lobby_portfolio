import { MdArrowDownward, MdArrowUpward, MdKey, MdPersonRemove } from "react-icons/md";
import { IconButton } from "@valex/ui";
import { strings } from "../strings";
import type { Member, Role } from "../types";

const rank: Record<Role, number> = { member: 1, officer: 2, owner: 3 };

interface MemberActionsProps {
    member: Member;
    myRole?: Role;
    onAction: (action: string, body: object) => void;
    onTransfer: (member: Member) => void;
}

export function MemberActions({ member, myRole, onAction, onTransfer }: MemberActionsProps) {
    if (!myRole || rank[myRole] <= rank[member.role]) return null;

    const dbId = member.dbId;
    const isOwner = myRole === "owner";

    return (
        <span className="actions">
            {isOwner && member.role === "member" && <IconButton isQuiet label={strings.promote} icon={<MdArrowUpward />} onClick={() => onAction("clanRole", { dbId, role: "officer" })} />}
            {isOwner && member.role === "officer" && <IconButton isQuiet label={strings.demote} icon={<MdArrowDownward />} onClick={() => onAction("clanRole", { dbId, role: "member" })} />}
            {isOwner && <IconButton isQuiet label={strings.transfer} icon={<MdKey />} onClick={() => onTransfer(member)} />}
            <IconButton isQuiet label={strings.kick} icon={<MdPersonRemove />} onClick={() => onAction("clanKick", { dbId })} />
        </span>
    );
}
