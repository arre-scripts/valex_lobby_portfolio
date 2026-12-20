import { LevelPlate } from "@valex/ui";
import { useAsk } from "../api";
import type { LevelData } from "./types";
import "./level.css";

export function MyLevelPlate() {
    const mine = useAsk<LevelData>("valex_level", "mine");

    return <LevelPlate level={mine.data?.level} />;
}
