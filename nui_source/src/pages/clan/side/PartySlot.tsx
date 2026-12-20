import { MdAdd, MdClose, MdStar } from "react-icons/md";
import { Avatar, Banner, IconButton, Tag } from "@valex/ui";
import { bannerOf, useBanners } from "../../../lobby/banners";
import { AccountLevel } from "../../../lobby/level/AccountLevel";
import { ProfileLink } from "../../profile/ProfileLink";
import { ClanTag } from "../parts/ClanTag";
import { strings } from "../strings";
import type { PartyMember } from "../types";

interface SlotProps {
    member: PartyMember;

    me?: number;
    canLead: boolean;
    onLead: () => void;
    onKick: () => void;
}

export function PartySlot({ member, me, canLead, onLead, onKick }: SlotProps) {
    const banners = useBanners();

    const banner = member.id !== undefined && member.id === me ? banners.me : bannerOf(banners, member.id) ?? member.banner;

    return (
        <li className={`party-slot v-bannered ${member.isOnline ? "" : "is-away"}`}>
            <Banner id={banner} />
            <Avatar name={member.name} />
            <span className="who">
                <b className="v-trim"><AccountLevel id={member.dbId} /><ClanTag tag={member.tag} color={member.color} /><ProfileLink dbId={member.dbId}>{member.name}</ProfileLink></b>
                <small>{member.isOnline ? strings.partyMember : strings.partyAway}</small>
            </span>
            {member.isLeader && <Tag><MdStar />{strings.partyLeader}</Tag>}
            {canLead && (
                <span className="actions">
                    <IconButton isQuiet label={strings.partyGiveLead} icon={<MdStar />} onClick={onLead} disabled={!member.isOnline} />
                    <IconButton isQuiet label={strings.partyKick} icon={<MdClose />} onClick={onKick} />
                </span>
            )}
        </li>
    );
}

export function EmptySlot({ onInvite }: { onInvite?: () => void }) {
    return (
        <li>
            <button type="button" className="party-slot is-empty" onClick={onInvite} disabled={!onInvite}>
                <span className="plus"><MdAdd /></span>
                <span className="who"><b className="v-caps">{strings.partyEmpty}</b><small>{onInvite ? strings.partyInviteHint : strings.partyLeaderInvites}</small></span>
            </button>
        </li>
    );
}
