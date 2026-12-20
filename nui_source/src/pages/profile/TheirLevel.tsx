import { LevelPlate } from "@valex/ui";
import { useAsk } from "../../lobby/api";

export function TheirLevel({ dbId }: { dbId: number }) {
    const asked = useAsk<{ levels: Record<string, number> | unknown[] }>("valex_level", "levels", { ids: [dbId] });
    const levels = asked.data?.levels;

    return <LevelPlate level={levels && !Array.isArray(levels) ? levels[String(dbId)] : undefined} />;
}
