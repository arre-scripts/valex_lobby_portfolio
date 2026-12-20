import { Picture } from "@valex/ui";
import { eventPicture, modePicture } from "../../lobby/pictures";
import { countdown } from "../../lobby/time";
import type { EventRow } from "../../lobby/types";
import { strings } from "./strings";

const pictureOf = (event: EventRow) => (event.value && event.effect !== "credits" && event.effect !== "xp" ? modePicture(event.value) : eventPicture(event.effect === "xp" ? "credits" : event.effect));

const credits = (amount: number) => amount.toLocaleString("en-US").replace(/,/g, " ");

function actionOf(event: EventRow): string {
    if (event.live) return strings.join;
    if (event.effect === "tournament") return event.signup ? strings.leave : strings.signUp;

    return event.remind ? strings.reminded : strings.remind;
}

interface CardProps {
    event: EventRow;
    now: number;
    onPick: (event: EventRow) => void;
}

export function EventCard({ event, now, onPick }: CardProps) {
    const isMarked = event.signup || event.remind;

    return (
        <article className={`ev-card ${isMarked ? "is-marked" : ""} ${event.live ? "is-live" : ""}`}>
            <span className="ev-card-picture"><Picture src={pictureOf(event)} label="" /></span>
            <span className="ev-card-when v-caps">{event.live ? strings.live : `${strings.startsIn} ${countdown(event.startsAt - now)}`}</span>
            <div className="ev-card-body">
                <h2 className="v-caps">{event.title}</h2>
                {event.subtitle && <h3 className="v-caps">{event.subtitle}</h3>}
                {event.prize !== undefined && (
                    <div className="ev-card-prize">
                        <small className="v-caps">{strings.prize}</small>
                        <b className="v-num">{credits(event.prize)} <small>{strings.credits}</small></b>
                    </div>
                )}
                {event.signups !== undefined && <span className="ev-card-count">{strings.players(event.signups)}</span>}
                <button type="button" className="ev-card-action v-caps" onClick={() => onPick(event)}>{actionOf(event)}</button>
            </div>
        </article>
    );
}
