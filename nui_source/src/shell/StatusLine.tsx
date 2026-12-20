import { MdPeople } from "react-icons/md";
import { useShell } from "./context";
import type { LobbyPage } from "./pages";
import { strings } from "./strings";

interface StatusLineProps {
    tools: LobbyPage[];
    current: string;
    onPage: (id: string) => void;
    isFriendsOpen: boolean;
    onFriends: () => void;
}

export function StatusLine({ tools, current, onPage, isFriendsOpen, onFriends }: StatusLineProps) {
    const { me } = useShell();

    return (
        <div className="status-line">
            {me && (
                <span className="me">
                    <span className="credits v-num">{me.money.toLocaleString("en-US")}<small className="v-caps">{strings.credits}</small></span>
                </span>
            )}
            {tools.map((tool) => (
                <button key={tool.id} type="button" className={`tool ${tool.id === current ? "is-active" : ""}`} aria-label={tool.label} title={tool.label} onClick={() => onPage(tool.id)}>
                    {tool.icon}
                </button>
            ))}
            <button type="button" className={`tool friends-button ${isFriendsOpen ? "is-active" : ""}`} aria-label={strings.friends} title={strings.friends} aria-pressed={isFriendsOpen} onClick={onFriends}>
                <MdPeople />
            </button>
        </div>
    );
}
