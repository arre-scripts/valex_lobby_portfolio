import { useState, type CSSProperties } from "react";
import { MdLogout, MdStop, MdPlayArrow, MdSwapHoriz } from "react-icons/md";
import { Button, Empty, Hint, Picture, RankLogo } from "@valex/ui";
import { ask, type Asked } from "../../lobby/api";
import { common, problem } from "../../lobby/strings";
import { countdown, useServerNow } from "../../lobby/time";
import type { ModesData, RankedState } from "../../lobby/types";
import { useShell } from "../../shell/context";
import { ModePicker } from "./ModePicker";
import { strings } from "./strings";

let remembered: string | undefined;
let rememberedSize: number | undefined;

const hopouts = "hopouts";
const defaultSizes = [3, 5];
const hopoutsQueue = (size: number) => `hopouts_${size}`;

function tierProgress(state: RankedState): number {
    if (state.nextMin === undefined || state.tierMin === undefined) return 1;

    return Math.min(1, Math.max(0, (state.rating - state.tierMin) / Math.max(1, state.nextMin - state.tierMin)));
}

function RankLine({ state }: { state?: RankedState }) {
    const next = state?.nextTier && state.nextMin !== undefined ? strings.toNext(Math.max(0, state.nextMin - state.rating), state.nextTier) : strings.topTier;

    return (
        <div className="dock-rank" style={state && ({ "--tier": state.tierColor } as CSSProperties)}>
            {state ? <RankLogo tier={state.tier} size="4.4rem" /> : <span className="rank-icon" />}
            <div className="info">
                <div className="top">
                    <b className="tier v-caps">{state?.tier ?? "-"}</b>
                    <span className="elo"><b className="v-num">{state?.rating ?? "-"}</b><small className="v-caps">{strings.eloLabel}</small></span>
                </div>
                <span className="bar"><i style={{ width: `${state ? tierProgress(state) * 100 : 0}%` }} /></span>
                <small className="next">{state ? next : ""}</small>
            </div>
        </div>
    );
}

interface PlayDockProps {
    modes: Asked<ModesData>;
    featured: string[];
    ranked?: RankedState;
    rankedAt: number;
}

export function PlayDock({ modes, featured, ranked, rankedAt }: PlayDockProps) {
    const { goTo } = useShell();
    const now = useServerNow();
    const [picked, setPicked] = useState(remembered);
    const sizes = ranked?.hopoutsSizes?.length ? ranked.hopoutsSizes : defaultSizes;
    const [size, setSize] = useState(rememberedSize !== undefined && sizes.includes(rememberedSize) ? rememberedSize : sizes[0]);
    const [isPicking, setPicking] = useState(false);
    const [busy, setBusy] = useState(false);

    const [joinAt, setJoinAt] = useState<number>();
    const [error, setError] = useState<string>();

    const list = (modes.data?.modes ?? []).filter((mode) => mode.dock);
    const chosen = list.find((mode) => mode.id === picked) ?? list[0];

    const isSearching = Boolean(ranked?.queued);

    const run = async (action: string, body?: object) => {
        setBusy(true);

        const result = await ask("valex_pvp", action, body);

        setBusy(false);
        setError(problem(result.error));
        if (action === "leave") modes.reload();
    };

    const pick = (id: string) => {
        remembered = id;
        setPicked(id);
        setPicking(false);
    };

    const isHopouts = chosen?.id === hopouts;
    const isMatchmade = isHopouts || Boolean(chosen?.queue);

    const searchedSize = ranked?.queued?.startsWith("hopouts_") ? Number(ranked.queued.slice(8)) : undefined;

    const pickSize = (value: number) => {
        rememberedSize = value;
        setSize(value);
    };

    const startQueue = async () => {
        if (!chosen) return;

        if (isHopouts) {
            await run("joinRanked", { queue: hopoutsQueue(size) });
            return;
        }

        if (chosen.queue) {
            await run("joinRanked", { queue: chosen.queue });
            return;
        }

        setJoinAt(now);
        await run("joinMode", { mode: chosen.id });
        setJoinAt(undefined);
    };
    const canQueue = !busy && Boolean(chosen);

    if (modes.data?.current) {
        return (
            <section className="play-dock">
                <div className="sq-panel dock-card">
                    <small className="v-caps">{strings.inMatch}</small>
                    <p>{strings.inMatchText}</p>
                </div>
                {error && <Hint kind="error">{error}</Hint>}
                <button type="button" className="sq-action" disabled={busy} onClick={() => void run("leave")}><MdLogout />{strings.backToLobby}</button>
            </section>
        );
    }

    return (
        <section className="play-dock">
            {isPicking && (
                <ModePicker modes={list} featured={featured} selected={chosen?.id} onPick={pick}
                    onAllModes={() => { setPicking(false); goTo("modes"); }} onClose={() => setPicking(false)} />
            )}
            <div className="sq-panel dock-card">
                <div className="dock-head">
                    {chosen?.picture && <span className="art"><Picture src={chosen.picture} label={chosen.label} /></span>}
                    <div className="what">
                        <small className="v-caps">{strings.mode}</small>
                        <b className="mode-name v-trim">{chosen?.label ?? "-"}</b>
                    </div>
                    <button type="button" className={`mode-change ${isPicking ? "is-open" : ""}`} aria-expanded={isPicking} aria-label={strings.changeMode} title={strings.changeMode} disabled={isSearching} onClick={() => setPicking(!isPicking)}>
                        <MdSwapHoriz />
                        <span className="v-caps">{strings.change}</span>
                    </button>
                </div>
                {isHopouts && (
                    <div className={`size-pick ${isSearching ? "is-locked" : ""}`} role="radiogroup" aria-label={strings.teamSize} style={{ "--count": sizes.length, "--at": Math.max(0, sizes.indexOf(searchedSize ?? size)) } as CSSProperties}>
                        <i className="slider" />
                        {sizes.map((value) => {
                            const isOn = (searchedSize ?? size) === value;

                            return (
                                <button type="button" key={value} role="radio" aria-checked={isOn} className={isOn ? "is-on" : ""} disabled={isSearching} onClick={() => pickSize(value)}>
                                    <span className="v-num">{strings.size(value)}</span>
                                </button>
                            );
                        })}
                    </div>
                )}
                <RankLine state={ranked} />
            </div>
            {list.length === 0 && modes.error && <Empty title={problem(modes.error) ?? common.failed}><Button onClick={modes.reload}>{common.retry}</Button></Empty>}
            {error && <Hint kind="error">{error}</Hint>}
            {isSearching && (
                <button type="button" className="sq-action is-searching" disabled={busy} onClick={() => void run("leaveRanked")}>
                    <MdStop />{strings.stop}<span className="queue-time v-num">· {countdown((ranked?.waited ?? 0) + now - rankedAt)}</span>
                </button>
            )}
            {!isSearching && joinAt !== undefined && (
                <button type="button" className="sq-action is-joining" disabled>
                    {strings.queueing}<span className="queue-time v-num">· {countdown(Math.max(0, now - joinAt))}</span>
                </button>
            )}
            {!isSearching && joinAt === undefined && <button type="button" className="sq-action" disabled={!canQueue} onClick={() => void startQueue()}><MdPlayArrow />{isMatchmade ? strings.findMatch : strings.queue}</button>}
        </section>
    );
}
