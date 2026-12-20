import { useState } from "react";
import { MdAdd, MdVisibility, MdVisibilityOff } from "react-icons/md";
import { Button, Hint, IconButton, Row, Segments, Select, Stepper, Switch, TextInput } from "@valex/ui";
import { SectionHead } from "../parts/SectionHead";
import { strings } from "../strings";
import type { CreateOptions } from "../types";
import type { CreateFormState } from "./useCreateForm";

interface SettingsColumnProps {
    form: CreateFormState;
    options: CreateOptions;
    error?: string;
    isBusy: boolean;
    onCreate: () => void;
}

const text = strings.create;

function PasswordInput({ form }: { form: CreateFormState }) {
    const [isShown, setShown] = useState(false);
    const toggle = <IconButton isQuiet label={isShown ? text.hide : text.show} icon={isShown ? <MdVisibilityOff /> : <MdVisibility />} onClick={() => setShown(!isShown)} />;

    return <TextInput type={isShown ? "text" : "password"} maxLength={24} value={form.password} onChange={form.setPassword} placeholder={text.optional} aria-label={text.password} aside={toggle} />;
}

export function SettingsColumn({ form, options, error, isBusy, onCreate }: SettingsColumnProps) {
    const sizes = form.mode?.teamSizes.map((size) => ({ id: String(size), label: text.versus(size) })) ?? [];
    const roundCount = form.mode?.rounds.length ?? 1;

    return (
        <section className="modes-column create-settings">
            <SectionHead title={text.settings} />
            <div className="modes-scroll">
                <Row label={text.password} text={text.passwordText}><PasswordInput form={form} /></Row>
                <Row label={text.rounds} text={text.roundsText}>
                    <Stepper label={text.rounds} value={form.roundIndex} min={0} max={roundCount - 1} text={String(form.rounds)} onChange={form.setRoundIndex} />
                </Row>
                {sizes.length > 0 && (
                    <Row label={text.teamSize} text={text.teamSizeText}>
                        <Segments items={sizes} value={String(form.size)} onChange={(id) => form.setTeamSize(Number(id))} />
                    </Row>
                )}
                <Row label={text.weapons} text={text.weaponsText}><Select items={options.weapons} value={form.weapons} onChange={form.setWeapons} /></Row>
                <Row label={text.headshots} text={text.headshotsText}><Switch label={text.headshots} isOn={form.headshotsOnly} onChange={form.setHeadshotsOnly} /></Row>
                <Row label={text.party} text={text.partyText}><Switch label={text.party} isOn={form.inviteParty} onChange={form.setInviteParty} /></Row>
            </div>
            {error && <Hint kind="error">{error}</Hint>}
            <Button kind="primary" isLarge isWide icon={<MdAdd />} disabled={!form.body || isBusy} title={form.body ? undefined : text.pickMap} onClick={onCreate}>
                {text.submit}
            </Button>
        </section>
    );
}
