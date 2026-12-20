import type { ReactNode } from "react";
import { Button, Hint } from "@valex/ui";
import { useAction } from "../api";
import { ClanTag } from "../parts/ClanTag";
import { Emblem } from "../parts/Emblem";
import { strings } from "../strings";
import type { ClanCard, ClanPage } from "../types";

function ClanLine({ card, children }: { card: ClanCard; children: ReactNode }) {
    return (
        <li className="clan-card-line">
            <Emblem emblem={card.emblem} color={card.color} size={4.4} />
            <span className="who">
                <b className="v-trim"><ClanTag tag={card.tag} color={card.color} />{card.name}</b>
                <small>{card.from ? strings.invitedBy.replace("%s", card.from) : strings.memberCount.replace("%d", String(card.members))}</small>
            </span>
            {children}
        </li>
    );
}

export function JoinList({ page, onDone }: { page: ClanPage; onDone: () => void }) {
    const { run, error } = useAction(onDone);
    const invites = page.invites ?? [];

    if (invites.length === 0) return error ? <Hint kind="error">{error}</Hint> : null;

    return (
        <section className="clan-join">
            {error && <Hint kind="error">{error}</Hint>}
            <h1>{strings.invites}</h1>
            <ul className="clan-cards">
                {invites.map((card) => (
                    <ClanLine key={card.clanId} card={card}>
                        <Button onClick={() => void run("clanAnswer", { clanId: card.clanId, accept: true })}>{strings.accept}</Button>
                        <Button kind="quiet" onClick={() => void run("clanAnswer", { clanId: card.clanId, accept: false })}>{strings.decline}</Button>
                    </ClanLine>
                ))}
            </ul>
        </section>
    );
}
