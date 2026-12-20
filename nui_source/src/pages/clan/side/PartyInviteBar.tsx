import { Button, Kbd } from "@valex/ui";
import { strings } from "../strings";
import type { PartyInvite } from "../types";

export function PartyInviteBar({ invite, onAnswer }: { invite: PartyInvite; onAnswer: (accept: boolean) => void }) {
    return (
        <div className="party-invite">
            <span><b>{invite.name}</b> {strings.partyInvitedYou}</span>
            <Kbd>Y</Kbd>
            <Button onClick={() => onAnswer(true)}>{strings.accept}</Button>
            <Button kind="quiet" onClick={() => onAnswer(false)}>{strings.decline}</Button>
        </div>
    );
}
