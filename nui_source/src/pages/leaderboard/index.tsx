import { useState } from "react";
import type { ServerStats } from "./types";
import { MdLeaderboard } from "react-icons/md";
import type { LobbyPage } from "../../shell/pages";
import type { Tab } from "./BoardFrame";
import { ClansBoard } from "./ClansBoard";
import { PlayersBoard } from "./PlayersBoard";
import { RankedBoard } from "./RankedBoard";
import { strings } from "./strings";
import "./leaderboard.css";

function LeaderboardPage() {
    const [tab, setTab] = useState<Tab>("players");

    const [stats, setStats] = useState<ServerStats>();

    if (tab === "ranked") return <RankedBoard onTab={setTab} stats={stats} />;
    if (tab === "clans") return <ClansBoard onTab={setTab} stats={stats} />;

    return <PlayersBoard onTab={setTab} stats={stats} onStats={setStats} />;
}

const leaderboard: LobbyPage = { id: "leaderboard", label: strings.page, icon: <MdLeaderboard />, order: 20, Page: LeaderboardPage };

export default leaderboard;
