import { useState } from "react";
import { MdCheckroom } from "react-icons/md";
import type { LobbyPage } from "../../shell/pages";
import { ProfileTabs, takeLockerTab, type LockerTab } from "../profile/ProfileTabs";
import { LockerPage } from "./LockerPage";
import { strings } from "./strings";
import "../profile/profile.css";

function ProfileLocker() {
    const [tab, setTab] = useState<LockerTab>(takeLockerTab);

    return (
        <div className="profile-locker">
            <header className="profile-top"><ProfileTabs value={tab} isMe onChange={setTab} /></header>
            <LockerPage tab={tab} />
        </div>
    );
}

const locker: LobbyPage = { id: "locker", label: strings.page, icon: <MdCheckroom />, order: 50, isScene: true, tabOf: "profile", Page: ProfileLocker };

export default locker;
