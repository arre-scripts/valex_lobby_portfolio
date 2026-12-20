import { useAsk } from "../../../lobby/api";
import { usePush } from "../../../shell/messages";
import type { ProfileData, Progress } from "../types";

export function useProfile(dbId?: number) {
    const body = dbId ? { dbId } : undefined;
    const profile = useAsk<ProfileData>("valex_lobby", "getProfile", body);
    const progress = useAsk<Progress>("valex_achievements", "progress", body);

    usePush<{ kind: string }>("valex_achievements", () => {
        if (!dbId || dbId === profile.data?.dbId) progress.reload();
    });

    return { profile, progress };
}
