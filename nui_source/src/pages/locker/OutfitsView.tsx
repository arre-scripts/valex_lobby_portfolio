import { useCallback, useEffect, useState } from "react";
import { MdAdd, MdCheckroom, MdDelete, MdSave } from "react-icons/md";
import { Button, Empty, Hint, TextInput, post } from "@valex/ui";
import { common } from "../../lobby/strings";
import { SectionHead } from "../shop/parts/SectionHead";
import { Stage } from "../shop/parts/Stage";
import { strings } from "./strings";

interface Outfit {
    id: number;
    name: string;
}

export function OutfitsView() {

    const [outfits, setOutfits] = useState<Outfit[] | null>();
    const [busyId, setBusyId] = useState<number>();
    const [wornId, setWornId] = useState<number>();
    const [askedId, setAskedId] = useState<number>();
    const [error, setError] = useState<string>();
    const [shown, setShown] = useState(0);

    const [newName, setNewName] = useState<string>();
    const [isSaving, setSaving] = useState(false);

    const load = useCallback(() => {
        setOutfits(undefined);
        void post<Outfit[] | false>("valex_appearance", "lobbyOutfits").then((answer) => setOutfits(Array.isArray(answer) ? answer : null));
    }, []);

    useEffect(load, [load]);

    const wear = async (id: number) => {
        setBusyId(id);
        setError(undefined);

        const answer = await post<{ error?: string }>("valex_appearance", "lobbyWearOutfit", { id });

        setBusyId(undefined);
        if (!answer || answer.error) return setError(strings.outfitErrors[answer?.error ?? "failed"] ?? strings.outfitErrors.failed);

        setWornId(id);

        setShown(shown + 1);
    };

    const remove = async (id: number) => {
        if (askedId !== id) return setAskedId(id);

        setAskedId(undefined);
        setBusyId(id);

        const answer = await post<{ error?: string }>("valex_appearance", "lobbyDeleteOutfit", { id });

        setBusyId(undefined);
        if (!answer || answer.error) return setError(strings.outfitErrors.failed);

        setOutfits(outfits?.filter((outfit) => outfit.id !== id));
    };

    const save = async () => {
        if (newName === undefined || isSaving) return;

        setSaving(true);
        setError(undefined);

        const answer = await post<{ id?: number; error?: string }>("valex_appearance", "lobbySaveOutfit", { name: newName.trim() });

        setSaving(false);
        if (!answer || answer.error || answer.id === undefined) return setError(strings.outfitErrors[answer?.error ?? "failed"] ?? strings.outfitErrors.failed);

        setNewName(undefined);
        load();
    };

    const make = (
        <span className="outfit-make">
            <Button kind="primary" icon={<MdSave />} onClick={() => setNewName("")}>{strings.saveOutfit}</Button>
            <Button kind="quiet" icon={<MdAdd />} onClick={() => void post("valex_appearance", "lobbyOpenOutfits")}>{strings.makeOutfit}</Button>
        </span>
    );

    const form = newName !== undefined && (
        <form className="outfit-save v-cut" onSubmit={(event) => { event.preventDefault(); void save(); }}>
            <TextInput value={newName} onChange={setNewName} placeholder={strings.outfitName} maxLength={24} autoFocus aside={<small className="v-num">{newName.length}/24</small>} />
            <Button kind="quiet" onClick={() => setNewName(undefined)}>{strings.cancel}</Button>
            <Button kind="primary" type="submit" disabled={isSaving || newName.trim() === ""}>{isSaving ? strings.saving : strings.save}</Button>
        </form>
    );

    let list;
    if (outfits === undefined) list = <Empty title={common.loading} />;
    else if (outfits === null) list = <Empty title={strings.outfitsDown}><Button onClick={load}>{common.retry}</Button></Empty>;
    else if (outfits.length === 0) list = <Empty title={strings.noOutfits} text={strings.noOutfitsText}>{newName === undefined && make}</Empty>;
    else {
        list = (
            <div className="locker-scroll">
                <ul className="outfit-list">
                    {outfits.map((outfit) => (
                        <li key={outfit.id} className={`v-cut ${outfit.id === wornId ? "is-worn" : ""}`}>
                            <span className="outfit-icon"><MdCheckroom /></span>
                            <b className="v-trim">{outfit.name}</b>
                            {outfit.id === wornId && <small className="v-caps">{strings.worn}</small>}
                            <Button kind={askedId === outfit.id ? "danger" : "quiet"} icon={<MdDelete />} disabled={busyId !== undefined} onClick={() => void remove(outfit.id)} onBlur={() => setAskedId(undefined)}>
                                {askedId === outfit.id ? strings.sure : strings.delete}
                            </Button>
                            <Button kind="primary" disabled={busyId !== undefined} onClick={() => void wear(outfit.id)}>{busyId === outfit.id ? strings.wearing : strings.wear}</Button>
                        </li>
                    ))}
                </ul>
            </div>
        );
    }

    return (
        <div className="shop locker locker-outfits">
            <div className="shop-main">
                <SectionHead title={strings.outfits} aside={outfits ? strings.outfitsCount(outfits.length) : undefined} />
                <div className="outfit-body">
                    {outfits && outfits.length > 0 && newName === undefined && <div className="outfit-tools">{make}</div>}
                    {form}
                    {error && <Hint kind="error">{error}</Hint>}
                    {list}
                </div>
            </div>
            <Stage playCount={shown} />
        </div>
    );
}
