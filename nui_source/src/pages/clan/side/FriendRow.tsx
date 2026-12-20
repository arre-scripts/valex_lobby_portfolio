import { MdBlock, MdGroupAdd, MdLogin, MdPersonRemove, MdStar, MdStarBorder } from "react-icons/md";
import { Avatar, IconButton, Tag } from "@valex/ui";
import { AccountLevel } from "../../../lobby/level/AccountLevel";
import { ProfileLink } from "../../profile/ProfileLink";
import { ClanTag } from "../parts/ClanTag";
import { whereText } from "../parts/where";
import { strings } from "../strings";
import type { Friend } from "../types";

interface FriendRowProps {
    friend: Friend;
    canInvite: boolean;
    onAction: (action: string, body: object) => void;
}

const joinable = new Set(["lobby", "arena"]);

export function FriendRow({ friend, canInvite, onAction }: FriendRowProps) {
    const dbId = { dbId: friend.dbId };

    return (
        <li className={`friend-row ${friend.isOnline ? "is-online" : ""} ${friend.isFavorite ? "is-favorite" : ""}`}>
            <Avatar name={friend.name} />
            <span className="who">
                <b className="v-trim"><AccountLevel id={friend.dbId} /><ClanTag tag={friend.tag} color={friend.color} /><ProfileLink dbId={friend.dbId}>{friend.name}</ProfileLink></b>
                <small className="v-trim"><i className="dot" />{whereText(friend.where)}</small>
            </span>
            {friend.inParty && <Tag>{strings.inParty}</Tag>}
            <span className="actions">
                <IconButton isQuiet className="favorite" label={friend.isFavorite ? strings.unfavorite : strings.favorite} icon={friend.isFavorite ? <MdStar /> : <MdStarBorder />}
                    onClick={() => onAction("friendFavorite", { dbId: friend.dbId, isOn: !friend.isFavorite })} />
                {friend.isOnline && joinable.has(friend.where.kind) && <IconButton isQuiet label={strings.friendJoin} icon={<MdLogin />} onClick={() => onAction("friendJoin", dbId)} />}
                {friend.isOnline && canInvite && !friend.inParty && <IconButton isQuiet label={strings.friendInvite} icon={<MdGroupAdd />} onClick={() => onAction("partyInvite", { id: friend.id })} />}
                <IconButton isQuiet className="more" label={strings.friendRemove} icon={<MdPersonRemove />} onClick={() => onAction("friendRemove", dbId)} />
                <IconButton isQuiet className="more" label={strings.friendBlock} icon={<MdBlock />} onClick={() => onAction("friendBlock", dbId)} />
            </span>
        </li>
    );
}
