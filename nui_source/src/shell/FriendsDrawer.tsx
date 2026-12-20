import { useEffect, useRef } from "react";
import { useView } from "../pages/clan/api";
import { FriendsPanel } from "../pages/clan/side/FriendsPanel";
import type { FriendsView, PartyView } from "../pages/clan/types";
import "../pages/clan/clan.css";

export function FriendsDrawer({ onClose }: { onClose: () => void }) {
    const friends = useView<FriendsView>("getFriends", "friends");
    const party = useView<PartyView>("getParty", "party");
    const root = useRef<HTMLDivElement>(null);
    const members = party.data?.party?.members;
    const canInvite = !members || members[0]?.id === party.data?.me;

    useEffect(() => {
        const onKey = (event: KeyboardEvent) => {
            if (event.key !== "Escape") return;

            event.preventDefault();
            onClose();
        };

        const onDown = (event: MouseEvent) => {
            const target = event.target as Element;

            if (!root.current?.contains(target) && !target.closest(".friends-button")) onClose();
        };

        window.addEventListener("keydown", onKey, true);
        window.addEventListener("mousedown", onDown);

        return () => {
            window.removeEventListener("keydown", onKey, true);
            window.removeEventListener("mousedown", onDown);
        };
    }, [onClose]);

    return (
        <div className="friends-drawer" ref={root}>
            <FriendsPanel view={friends} canInvite={canInvite} />
        </div>
    );
}
