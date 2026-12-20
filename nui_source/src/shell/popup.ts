import { createContext, useContext } from "react";

export const PopupContext = createContext<() => void>(() => undefined);

export const usePopup = () => useContext(PopupContext);
