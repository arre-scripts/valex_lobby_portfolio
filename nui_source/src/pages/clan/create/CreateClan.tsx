import { useState } from "react";
import { MdEdit, MdSell } from "react-icons/md";
import { Button, Hint, TextInput } from "@valex/ui";
import { useAction } from "../api";
import { LookPicker } from "../parts/LookPicker";
import { strings } from "../strings";
import type { ClanPage } from "../types";
import { Preview } from "./Preview";
import { useNameCheck } from "./useNameCheck";

export function CreateClan({ page, onDone }: { page: ClanPage; onDone: () => void }) {
    const [name, setName] = useState("");
    const [tag, setTag] = useState("");
    const [color, setColor] = useState(page.colors[0]);
    const [emblem, setEmblem] = useState(`${page.frames[0]}-${page.symbols[0]}`);
    const problems = useNameCheck(name, tag);
    const { run, error, isBusy } = useAction(onDone);
    const { limits } = page;
    const isReady = name.trim().length >= limits.name.min && tag.length >= limits.tag.min && !problems.name && !problems.tag;

    return (
        <section className="clan-create v-cut">
            <div className="create-head">
                <h1>{strings.createTitle}</h1>
                <p className="v-muted">{strings.createText}</p>
            </div>
            <div className="create-body">
                <div className="create-fields">
                    <Preview name={name} tag={tag} color={color} emblem={emblem} />
                    <label className="field-label v-caps">{strings.fieldName}</label>
                    <TextInput icon={<MdEdit />} value={name} onChange={setName} maxLength={limits.name.max} placeholder={strings.namePlaceholder}
                        aside={<span className="v-num count">{name.length}/{limits.name.max}</span>} />
                    {problems.name && <Hint kind="error">{problems.name}</Hint>}
                    <label className="field-label v-caps">{strings.fieldTag}</label>
                    <TextInput icon={<MdSell />} value={tag} onChange={(value) => setTag(value.toUpperCase().replace(/[^A-Z0-9]/g, ""))} maxLength={limits.tag.max}
                        placeholder={strings.tagPlaceholder} aside={<span className="v-num count">{tag.length}/{limits.tag.max}</span>} />
                    {problems.tag && <Hint kind="error">{problems.tag}</Hint>}
                </div>
                <LookPicker colors={page.colors} frames={page.frames} symbols={page.symbols} color={color} emblem={emblem} onColor={setColor} onEmblem={setEmblem} />
            </div>
            {error && <Hint kind="error">{error}</Hint>}
            <footer className="create-foot">
                <span className="cost"><small className="v-caps">{strings.cost}</small><b className="v-num">{page.price} {strings.credits}</b></span>
                <Button kind="primary" isLarge disabled={!isReady || isBusy} onClick={() => void run("clanCreate", { name: name.trim(), tag, color, emblem })}>{strings.createButton}</Button>
            </footer>
        </section>
    );
}
