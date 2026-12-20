import { useState } from "react";
import { MdEvent } from "react-icons/md";
import { Button, Empty, Hint } from "@valex/ui";
import { ask } from "../../lobby/api";
import { common, problem } from "../../lobby/strings";
import { useServerNow } from "../../lobby/time";
import type { EventRow } from "../../lobby/types";
import { useEvents } from "../../lobby/useEvents";
import { useShell } from "../../shell/context";
import type { LobbyPage } from "../../shell/pages";
import { EventCard } from "./EventCard";
import { strings } from "./strings";
import "./events.css";

function EventsPage() {
    const { events, mark, error } = useEvents();
    const { goTo } = useShell();
    const [joinError, setJoinError] = useState<string>();
    const now = useServerNow(events.data?.now);
    const list = (events.data?.events ?? []).filter((event) => event.endsAt > now);

    const onPick = async (event: EventRow) => {
        const mode = event.effect === "featured" || event.effect === "tournament" ? event.value : undefined;

        if (!event.live) return void mark(event, event.effect === "tournament" ? "signup" : "remind");
        if (!mode) return goTo("home");

        setJoinError(problem((await ask("valex_pvp", "joinMode", { mode })).error));
    };

    if (!events.data) {
        if (events.isLoading) return <Empty title={common.loading} />;

        return <Empty title={problem(events.error) ?? common.failed}><Button onClick={events.reload}>{common.retry}</Button></Empty>;
    }

    return (
        <div className="events-page">
            {(error ?? joinError) && <Hint kind="error">{error ?? joinError}</Hint>}
            {list.length === 0
                ? <Empty title={strings.empty} text={strings.emptyText} />
                : <div className="ev-cards">{list.map((event) => <EventCard key={event.key} event={event} now={now} onPick={(picked) => void onPick(picked)} />)}</div>}
        </div>
    );
}

const events: LobbyPage = { id: "events", label: strings.page, icon: <MdEvent />, order: 15, Page: EventsPage };

export default events;
