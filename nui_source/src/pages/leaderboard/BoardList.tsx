import type { ReactNode } from "react";
import { MdAdjust, MdEmojiEvents, MdGpsFixed, MdMilitaryTech, MdSchedule, MdSportsEsports, MdStars, MdTrendingUp, MdWhatshot } from "react-icons/md";
import { strings } from "./strings";
import type { BoardId } from "./types";

const icons: Record<BoardId, ReactNode> = {
    level: <MdMilitaryTech />,
    played: <MdSchedule />,
    kills: <MdGpsFixed />,
    kd: <MdTrendingUp />,
    headshots: <MdAdjust />,
    wins: <MdEmojiEvents />,
    matches: <MdSportsEsports />,
    streak: <MdWhatshot />,
    points: <MdStars />,
};

export function BoardList({ boards, value, onChange }: { boards: BoardId[]; value: BoardId; onChange: (board: BoardId) => void }) {
    return (
        <nav className="board-list">
            <h2>{strings.boardsTitle}</h2>
            {boards.map((board) => (
                <button key={board} type="button" className={board === value ? "is-active" : ""} onClick={() => onChange(board)}>
                    {icons[board]}
                    <span>{strings.boards[board]}</span>
                </button>
            ))}
        </nav>
    );
}
