import { Empty, Hint } from "@valex/ui";
import { refreshMs, useAction, useAsk } from "../ask";
import { SectionHead } from "../parts/SectionHead";
import { Failed, Loading } from "../parts/Status";
import { strings } from "../strings";
import type { ModesData } from "../types";
import { ArenaList } from "./ArenaList";
import { ModeGrid } from "./ModeGrid";

export function Featured({ onPractice }: { onPractice: () => void }) {
    const { data, error, isLoading, reload } = useAsk<ModesData>("getModes", refreshMs);
    const action = useAction();

    const run = async (key: string, name: string, body?: unknown) => {
        if (await action.run(key, name, body)) reload();
    };

    const joinMode = (mode: string) => (mode === "practice" ? onPractice() : run(mode, "joinMode", { mode }));

    if (!data) {
        if (isLoading) return <Loading label={strings.featured.loading} />;

        return <Failed title={strings.featured.failedTitle} error={error} onRetry={reload} />;
    }

    const currentMode = data.arenas.find((arena) => arena.current)?.mode;
    const shown = data.modes.filter((mode) => mode.featured !== false);

    return (
        <div className="featured">
            <section className="modes-column">
                <SectionHead title={strings.featured.title} />
                {action.error && <Hint kind="error">{action.error}</Hint>}
                {shown.length > 0
                    ? <ModeGrid modes={shown} currentMode={currentMode} busy={action.busy} onPick={joinMode} />
                    : <Empty title={strings.featured.emptyTitle} text={strings.featured.emptyText} />}
            </section>
            <ArenaList
                data={data}
                busy={action.busy}
                onJoin={(id) => run(id, "joinArena", { id })}
                onLeave={() => run("leave", "leave")}
            />
        </div>
    );
}
