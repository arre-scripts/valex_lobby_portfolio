import { MdPersonRemove, MdSwapHoriz } from "react-icons/md";
import { Avatar, IconButton, Tag } from "@valex/ui";
import { SectionHead } from "../parts/SectionHead";
import { strings } from "../strings";
import type { LobbyMember, LobbyState } from "../types";
import type { LobbyCommand } from "./LobbyView";

interface TeamListProps {
    lobby: LobbyState;
    isBusy: boolean;
    onSend: (command: LobbyCommand) => void;
}

const text = strings.lobby;

function MemberRow({ member, lobby, isBusy, onSend }: TeamListProps & { member: LobbyMember }) {
    const canManage = lobby.isHost && !member.isHost;
    const otherTeam = member.team === 1 ? 2 : 1;

    return (
        <li className="member-row">
            <Avatar name={member.name} />
            <b className="v-trim">{member.name}</b>
            {member.isHost && <Tag tone="blue">{text.host}</Tag>}
            {canManage && member.team !== undefined && (
                <IconButton isQuiet label={text.move(member.name)} icon={<MdSwapHoriz />} disabled={isBusy} onClick={() => onSend({ action: "move", target: member.id, team: otherTeam })} />
            )}
            {canManage && <IconButton isQuiet label={text.kick(member.name)} icon={<MdPersonRemove />} disabled={isBusy} onClick={() => onSend({ action: "kick", target: member.id })} />}
        </li>
    );
}

function Team({ title, members, slots, ...props }: TeamListProps & { title?: string; members: LobbyMember[]; slots: number }) {
    const open = Math.max(0, slots - members.length);

    return (
        <div className="team">
            {title && <h2 className="team-title">{title}<span className="v-num v-dim">{members.length} / {slots}</span></h2>}
            <ul>
                {members.map((member) => <MemberRow key={member.id} member={member} {...props} />)}
                {Array.from({ length: open }, (_, index) => <li key={index} className="member-row is-open" aria-hidden />)}
            </ul>
        </div>
    );
}

export function TeamList(props: TeamListProps) {
    const { lobby } = props;
    const hasTeams = lobby.members.some((member) => member.team !== undefined);

    return (
        <section className="modes-column">
            <SectionHead title={text.players} text={`${lobby.players} / ${lobby.maxPlayers}`} />
            <div className={`teams modes-scroll ${hasTeams ? "has-teams" : ""}`}>
                {hasTeams
                    ? [1, 2].map((team) => <Team key={team} title={text.team(team)} members={lobby.members.filter((member) => member.team === team)} slots={lobby.teamSize} {...props} />)
                    : <Team members={lobby.members} slots={lobby.maxPlayers} {...props} />}
            </div>
        </section>
    );
}
