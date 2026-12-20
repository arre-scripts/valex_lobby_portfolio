import { Tag, type Rarity, type Tone } from "@valex/ui";
import { strings } from "../strings";

const tones: Record<Rarity, Tone> = { common: "grey", uncommon: "green", rare: "blue", epic: "purple", legendary: "orange" };

export function RarityTag({ rarity }: { rarity: Rarity }) {
    return <Tag tone={tones[rarity]}>{strings.rarities[rarity]}</Tag>;
}
