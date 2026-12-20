import { MdStorefront } from "react-icons/md";
import type { LobbyPage } from "../../shell/pages";
import { ShopPage } from "./ShopPage";
import { strings } from "./strings";

const shop: LobbyPage = { id: "shop", label: strings.page, icon: <MdStorefront />, order: 40, isScene: true, Page: ShopPage };

export default shop;
