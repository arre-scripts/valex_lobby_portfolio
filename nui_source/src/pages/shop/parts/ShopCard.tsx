import type { ReactNode } from "react";
import type { Rarity } from "@valex/ui";

interface ShopCardProps {
    title: string;

    rarity?: Rarity;
    art: ReactNode;

    tag?: ReactNode;

    isCover?: boolean;
    isSelected: boolean;
    onClick: () => void;
    children?: ReactNode;
}

export function ShopCard({ title, rarity, art, tag, isCover, isSelected, onClick, children }: ShopCardProps) {
    return (
        <button type="button" className={`shop-card ${isCover ? "is-cover" : ""} ${isSelected ? "is-selected" : ""}`} data-rarity={rarity} aria-pressed={isSelected} onClick={onClick}>
            <span className="art">{art}</span>
            {tag && <span className="tag">{tag}</span>}
            <span className="info"><h3 className="v-trim">{title}</h3>{children}</span>
        </button>
    );
}
