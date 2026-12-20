import { MdMilitaryTech } from "react-icons/md";
import type { LobbyPage } from "../../shell/pages";
import { PassPage } from "./PassPage";
import { ReadyMark } from "./parts/ReadyMark";
import { strings } from "./strings";

const pass: LobbyPage = { id: "pass", label: strings.page, icon: <MdMilitaryTech />, order: 35, isScene: true, Page: PassPage, Mark: ReadyMark };

export default pass;
