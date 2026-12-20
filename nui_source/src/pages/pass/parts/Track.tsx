import { useEffect, useRef } from "react";
import { MdLock } from "react-icons/md";
import type { Item } from "../../shop/lib/types";
import type { PassState, Picked } from "../lib/types";
import { useScroller } from "../lib/useScroller";
import { strings } from "../strings";
import { LevelColumn } from "./LevelColumn";

interface TrackProps {
    state: PassState;
    itemById: Map<string, Item>;
    name: string;
    picked: Picked;
    onPick: (picked: Picked) => void;
}

export function Track({ state, itemById, name, picked, onPick }: TrackProps) {
    const scroller = useRef<HTMLDivElement>(null);
    const isPlaced = useRef(false);

    useScroller(scroller);

    useEffect(() => {
        const element = scroller.current;
        const column = element?.children[picked.level - 1] as HTMLElement | undefined;
        if (!element || !column) return;

        const left = column.offsetLeft;
        const isHidden = left < element.scrollLeft || left + column.offsetWidth > element.scrollLeft + element.clientWidth;

        if (!isPlaced.current) element.scrollLeft = left - element.clientWidth / 3;
        else if (isHidden) element.scrollTo({ left: left - element.clientWidth / 2 + column.offsetWidth / 2, behavior: "smooth" });

        isPlaced.current = true;
    }, [picked.level]);

    return (
        <section className="pass-track">
            <div className="pass-lines v-caps">
                <span />
                <b>{strings.free}</b>
                <b className={state.premium ? "is-on" : ""}>{!state.premium && <MdLock />}{strings.premium}</b>
            </div>
            <div className="pass-scroller" ref={scroller}>
                {state.track?.map((entry, index) => (
                    <LevelColumn key={index} level={index + 1} entry={entry} state={state} itemById={itemById} name={name} picked={picked} onPick={onPick} />
                ))}
            </div>
        </section>
    );
}
