import { createContext, useContext } from "react";
import type { Me } from "./messages";

export interface ShellState {
    me?: Me;

    scene: boolean;
    goTo: (page: string) => void;
    close: () => void;
}

export const ShellContext = createContext<ShellState>({ scene: false, goTo: () => undefined, close: () => undefined });

export const useShell = () => useContext(ShellContext);
