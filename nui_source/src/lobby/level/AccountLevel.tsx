import { LevelPlate, type LevelPlateSize } from "@valex/ui";
import { useLevel } from "./levels";
import "./level.css";

export function AccountLevel({ id, size = "s" }: { id?: number; size?: LevelPlateSize }) {
    return <LevelPlate level={useLevel(id)} size={size} />;
}
