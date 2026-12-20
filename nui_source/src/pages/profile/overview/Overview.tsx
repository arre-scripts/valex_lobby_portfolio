import { useState } from "react";
import { Button, Empty } from "@valex/ui";
import { common } from "../../../lobby/strings";
import { LevelCard } from "../../../lobby/level/LevelCard";
import { useRanked } from "../../../lobby/useRanked";
import { History } from "../History";
import { Identity } from "../Identity";
import { RankedCard } from "../RankedCard";
import { StatsCard } from "../StatsCard";
import { strings } from "../strings";
import type { ProfileData, Progress } from "../types";
import type { Asked } from "../../../lobby/api";
import { LatestCard } from "./LatestCard";
import { ShowcaseCard } from "./ShowcaseCard";
import { ShowcaseEditor } from "./ShowcaseEditor";

function Badges({ progress, isMe }: { progress: Asked<Progress>; isMe: boolean }) {
    const [isEditing, setEditing] = useState(false);

    if (!progress.data) {
        if (progress.isLoading) return null;

        return <section className="showcase v-cut"><Empty title={strings.achievementsDown} text={strings.achievementsDownText}><Button onClick={progress.reload}>{common.retry}</Button></Empty></section>;
    }

    return (
        <>
            <ShowcaseCard progress={progress.data} isMe={isMe} onEdit={() => setEditing(true)} />
            <LatestCard progress={progress.data} />
            {isEditing && <ShowcaseEditor progress={progress.data} onDone={(saved) => {
                setEditing(false);
                if (saved) progress.set(saved);
            }} />}
        </>
    );
}

export function Overview({ profile, progress }: { profile: ProfileData; progress: Asked<Progress> }) {
    const ranked = useRanked();

    return (
        <div className="profile-overview">
            <aside className="profile-side">
                <Identity profile={profile} />
                {profile.isMe && <LevelCard />}
                <StatsCard stats={profile.stats} />
                <RankedCard state={profile.isMe ? ranked.state : profile.ranked} isMe={profile.isMe} />
            </aside>
            <div className="profile-main">
                <Badges progress={progress} isMe={profile.isMe} />
                <History matches={profile.matches} isMe={profile.isMe} />
            </div>
        </div>
    );
}
