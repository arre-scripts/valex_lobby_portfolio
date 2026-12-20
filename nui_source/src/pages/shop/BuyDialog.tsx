import { useEffect } from "react";
import { Confirm } from "@valex/ui";
import type { Shop } from "./lib/useShop";
import { strings } from "./strings";

export interface Asked {
    action: "buy" | "refund";
    id: string;
    label: string;
    price: number;
}

interface BuyDialogProps {
    asked: Asked;
    shop: Shop;
    credits: number;
    onClose: () => void;
}

export function BuyDialog({ asked, shop, credits, onClose }: BuyDialogProps) {
    const { action, id, label, price } = asked;
    const isBuying = action === "buy";

    const confirm = () => {
        onClose();
        void shop.act(action, { id, price });
    };

    useEffect(() => {
        const onKey = (event: KeyboardEvent) => {
            if (event.key === "Enter") confirm();
            if (event.key === "Escape") onClose();
            if (event.key === "Enter" || event.key === "Escape") event.preventDefault();
        };

        window.addEventListener("keydown", onKey, true);

        return () => window.removeEventListener("keydown", onKey, true);
    });

    return (
        <Confirm
            title={isBuying ? strings.buyTitle(label) : strings.refundTitle(label)}
            text={isBuying ? strings.buyText(price, credits - price) : strings.refundText(label)}
            confirmLabel={isBuying ? strings.buy : strings.refund}
            cancelLabel={strings.cancel}
            onConfirm={confirm}
            onCancel={onClose}
        />
    );
}
