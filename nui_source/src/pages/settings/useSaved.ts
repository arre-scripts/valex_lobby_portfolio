import { useEffect, useRef, useState } from "react";
import { ask } from "../../lobby/api";

const settleMs = 200;

export function useSaved<T>(action: string, key: string, initial: T) {
    const [value, setValue] = useState(initial);
    const [failed, setFailed] = useState(false);
    const timer = useRef<ReturnType<typeof setTimeout>>();

    useEffect(() => () => clearTimeout(timer.current), []);

    const change = (next: T) => {
        setValue(next);
        clearTimeout(timer.current);

        timer.current = setTimeout(async () => {
            const result = await ask<Record<string, T>>("valex_lobby", action, next);

            setFailed(!result.data);
            if (result.data?.[key]) setValue(result.data[key]);
        }, settleMs);
    };

    return { value, change, failed };
}
