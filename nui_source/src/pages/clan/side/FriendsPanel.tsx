import { useState } from "react";
import { MdPersonAdd } from "react-icons/md";
import { Button, Empty, Hint, IconButton, Search, Tabs, Tag } from "@valex/ui";
import { useAction, type View } from "../api";
import { PlayerSearch } from "../parts/PlayerSearch";
import { strings } from "../strings";
import type { Found, FriendsView } from "../types";
import { FriendRow } from "./FriendRow";
import { PeopleList } from "./PeopleList";

type Section = "friends" | "requests" | "blocked";

interface FriendsPanelProps {
    view: View<FriendsView>;
    canInvite: boolean;
}

export function FriendsPanel({ view, canInvite }: FriendsPanelProps) {
    const { run, error } = useAction(view.reload);
    const [section, setSection] = useState<Section>("friends");
    const [filter, setFilter] = useState("");
    const [isAdding, setAdding] = useState(false);
    const data = view.data;
    const online = data?.friends.filter((friend) => friend.isOnline).length ?? 0;
    const requests = data?.incoming.length ?? 0;
    const onAction = (action: string, body: object) => void run(action, body);
    const shown = data?.friends.filter((friend) => friend.name.toLowerCase().includes(filter.toLowerCase())) ?? [];

    const addAction = (player: Found) => {
        if (player.isFriend) return <Tag>{strings.friends}</Tag>;
        if (player.isAsked) return <Tag>{strings.asked}</Tag>;

        return <Button onClick={() => onAction("friendAdd", { id: player.id })}>{strings.add}</Button>;
    };

    const items = [
        { id: "friends" as const, label: `${strings.friends} ${online}/${data?.friends.length ?? 0}` },
        { id: "requests" as const, label: requests > 0 ? `${strings.requests} ${requests}` : strings.requests },
        { id: "blocked" as const, label: strings.blocked },
    ];

    return (
        <section className="side-card friends v-cut">
            <Tabs items={items} value={section} onChange={setSection} />
            <div className="friends-tools">
                <Search value={filter} onChange={setFilter} placeholder={strings.searchFriends} />
                <IconButton label={strings.addFriend} icon={<MdPersonAdd />} className={isAdding ? "is-on" : ""} onClick={() => setAdding(!isAdding)} />
            </div>
            {error && <Hint kind="error">{error}</Hint>}
            {isAdding && <PlayerSearch action={addAction} />}
            {!data && <Empty title={view.isError ? strings.loadFailed : strings.loading} />}
            {data && section === "friends" && (
                shown.length > 0
                    ? <ul className="friend-list">{shown.map((friend) => <FriendRow key={friend.dbId} friend={friend} canInvite={canInvite} onAction={onAction} />)}</ul>
                    : <Empty title={strings.noFriends} text={strings.noFriendsHint} />
            )}
            {data && section === "requests" && (
                <>
                    <PeopleList title={strings.incoming} people={data.incoming} empty={strings.noRequests} onAction={onAction}
                        actions={[{ label: strings.accept, action: "friendAccept" }, { label: strings.decline, action: "friendDecline", kind: "quiet" }]} />
                    <PeopleList title={strings.outgoing} people={data.outgoing} onAction={onAction} actions={[{ label: strings.cancel, action: "friendDecline", kind: "quiet" }]} />
                </>
            )}
            {data && section === "blocked" && (
                <PeopleList title={strings.blocked} people={data.blocked} empty={strings.noBlocked} onAction={onAction} actions={[{ label: strings.unblock, action: "friendUnblock" }]} />
            )}
        </section>
    );
}
