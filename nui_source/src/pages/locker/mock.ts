const view = new URLSearchParams(location.search).get("outfits");

let outfits = [
    { id: 1, name: "Night raid", model: "mp_m_freemode_01" },
    { id: 2, name: "Ranked fit", model: "mp_m_freemode_01" },
    { id: 3, name: "Summer", model: "mp_m_freemode_01" },
    { id: 4, name: "Dress up", model: "mp_f_freemode_01" },
];

export const resource = "valex_appearance";

export function answer(action: string, body: unknown): unknown {
    const id = (body as { id?: number }).id;

    if (action === "lobbyOutfits") return view === "error" ? false : view === "empty" ? [] : outfits;
    if (action === "lobbyWearOutfit") return outfits.find((outfit) => outfit.id === id)?.model === "mp_f_freemode_01" ? { error: "model" } : {};
    if (action === "lobbyDeleteOutfit") {
        outfits = outfits.filter((outfit) => outfit.id !== id);
        return {};
    }
    if (action === "lobbyOpenOutfits") return true;
    if (action === "lobbySaveOutfit") {
        const name = String((body as { name?: string }).name ?? "").trim();
        if (!name) return { error: "name" };
        const outfit = { ...outfits[0], id: Date.now(), name };
        outfits = [...outfits, outfit];
        return { id: outfit.id };
    }

    return undefined;
}
