import { useCallback, useEffect, useMemo, useState } from "react";
import { post } from "@valex/ui";
import { usePush } from "../../../shell/messages";
import { strings } from "../strings";
import type { Answer, Bundle, Item, ShopState } from "./types";

export interface ShopData extends ShopState {
    items: Item[];
    itemById: Map<string, Item>;
    bundles: Bundle[];

    name: string;

    at: number;
}

export interface Shop {

    data?: ShopData;
    hasFailed: boolean;

    error?: string;
    isBusy: boolean;
    load: () => void;
    clearError: () => void;

    act: (action: "buy" | "refund" | "equip", body: object) => Promise<boolean>;
}

interface Loaded { state: ShopState; catalogue: NonNullable<Answer["catalogue"]>; name: string; at: number }

export function useShop(): Shop {
    const [loaded, setLoaded] = useState<Loaded>();
    const [hasFailed, setFailed] = useState(false);
    const [error, setError] = useState<string>();
    const [isBusy, setBusy] = useState(false);

    const load = useCallback(async () => {
        setFailed(false);

        const answer = await post<Answer>("valex_shop", "state");

        if (!answer?.state || !answer.catalogue) return setFailed(true);
        setLoaded({ state: answer.state, catalogue: answer.catalogue, name: answer.name ?? "", at: Date.now() });
    }, []);

    const act = useCallback(async (action: string, body: object) => {
        setBusy(true);
        setError(undefined);

        const answer = await post<Answer>("valex_shop", action, body);
        const state = answer?.state;

        setBusy(false);
        if (state) setLoaded((current) => current && { ...current, state, at: Date.now() });
        if (!answer?.ok) setError(answer?.error ?? strings.failed);

        return answer?.ok === true;
    }, []);

    useEffect(() => void load(), [load]);

    usePush<{ credits: number }>("valex_shop", ({ credits }) => setLoaded((current) => current && { ...current, state: { ...current.state, credits } }));

    const data = useMemo<ShopData | undefined>(() => loaded && {
        ...loaded.state,
        items: loaded.catalogue.items,
        itemById: new Map(loaded.catalogue.items.map((item) => [item.id, item])),
        bundles: loaded.catalogue.bundles,
        name: loaded.name,
        at: loaded.at,
    }, [loaded]);

    const clearError = useCallback(() => setError(undefined), []);

    return { data, hasFailed, error, isBusy, load: () => void load(), clearError, act };
}
