import { useEffect, useState } from "react";
import { MdArrowBack, MdPerson } from "react-icons/md";
import { Button, Empty } from "@valex/ui";
import { common, problem } from "../../lobby/strings";
import type { LobbyPage } from "../../shell/pages";
import { AchievementsView } from "./achievements/AchievementsView";
import { useProfile } from "./lib/useProfile";
import { setProfileTarget, useProfileTarget } from "./openProfile";
import { Overview } from "./overview/Overview";
import { ProfileTabs, takeProfileTab, type ProfileTab } from "./ProfileTabs";
import { strings } from "./strings";
import "./profile.css";
import "./achievements/achievements.css";

function Account({ dbId }: { dbId?: number }) {
    const [tab, setTab] = useState<ProfileTab>(takeProfileTab);
    const { profile, progress } = useProfile(dbId);

    if (!profile.data) {
        if (profile.isLoading) return <Empty title={common.loading} />;

        return <Empty title={problem(profile.error) ?? common.failed}><Button onClick={profile.reload}>{common.retry}</Button></Empty>;
    }

    return (
        <div className="profile">
            <header className="profile-top">
                <ProfileTabs value={tab} isMe={profile.data.isMe} onChange={setTab} />
                {!profile.data.isMe && <Button icon={<MdArrowBack />} onClick={() => setProfileTarget(undefined)}>{strings.back}</Button>}
            </header>
            <div className="profile-view" key={tab}>
                {tab === "overview" && <Overview profile={profile.data} progress={progress} />}
                {tab === "achievements" && (progress.data
                    ? <AchievementsView progress={progress.data} />
                    : <Empty title={progress.isLoading ? common.loading : strings.achievementsDown}>{!progress.isLoading && <Button onClick={progress.reload}>{common.retry}</Button>}</Empty>)}
            </div>
        </div>
    );
}

function ProfilePage() {
    const target = useProfileTarget();

    useEffect(() => () => setProfileTarget(undefined), []);

    return <Account key={target ?? "me"} dbId={target} />;
}

const profile: LobbyPage = { id: "profile", label: strings.page, icon: <MdPerson />, order: 60, Page: ProfilePage };

export default profile;
