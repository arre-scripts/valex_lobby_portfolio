import { MdPlayArrow } from "react-icons/md";
import { useAsk } from "../../lobby/api";
import type { MeData, ModesData } from "../../lobby/types";
import { useEvents } from "../../lobby/useEvents";
import { useRanked } from "../../lobby/useRanked";
import type { LobbyPage } from "../../shell/pages";
import { useView } from "../clan/api";
import { PartyPanel } from "../clan/side/PartyPanel";
import { FeaturedLobbies } from "../ranks/FeaturedLobbies";
import type { PartyView } from "../clan/types";
import { PlayDock } from "./PlayDock";
import { PlayerCard } from "./PlayerCard";
import { SelfSlot } from "./SelfSlot";
import { strings } from "./strings";
import "./play.css";

const refreshMs = 5000;

function PlayPage() {
    const me = useAsk<MeData>("valex_lobby", "getMe");
    const modes = useAsk<ModesData>("valex_pvp", "getModes", undefined, refreshMs);
    const { events } = useEvents();
    const party = useView<PartyView>("getParty", "party");
    const ranked = useRanked();
    const featured = events.data?.featured ?? [];

    return (
        <div className="play">
            <div className="play-left">
                <PlayerCard me={me.data} ranked={ranked.state} />
                <PartyPanel view={party} maxEmpty={1} solo={<SelfSlot name={me.data?.name} />} />
            </div>
            <div className="play-right">
                <FeaturedLobbies />
            </div>
            <PlayDock modes={modes} featured={featured} ranked={ranked.state} rankedAt={ranked.receivedAt} />
        </div>
    );
}

const home: LobbyPage = { id: "home", label: strings.page, icon: <MdPlayArrow />, order: 0, isScene: true, Page: PlayPage };

export default home;
