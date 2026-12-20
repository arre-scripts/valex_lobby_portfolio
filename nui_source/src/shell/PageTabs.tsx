import type { LobbyPage } from "./pages";

interface PageTabsProps {
    pages: LobbyPage[];
    current: string;
    onPage: (id: string) => void;
}

export function PageTabs({ pages, current, onPage }: PageTabsProps) {
    return (
        <nav>
            {pages.map((page) => (
                <button key={page.id} type="button" className={`v-caps ${page.id === current ? "is-active" : ""}`} onClick={() => onPage(page.id)}>
                    {page.icon}{page.label}{page.Mark && <page.Mark />}
                </button>
            ))}
        </nav>
    );
}
