import type { ComponentType, ReactNode } from "react";

export interface LobbyPage {
    id: string;
    label: string;
    icon: ReactNode;

    order: number;

    isScene?: boolean;

    tabOf?: string;

    isTool?: boolean;

    isPopup?: boolean;
    Page: ComponentType;

    Mark?: ComponentType;
}

const modules = import.meta.glob<{ default: LobbyPage }>("../pages/*/index.tsx", { eager: true });

export const pages = Object.values(modules).map((module) => module.default).sort((a, b) => a.order - b.order);
