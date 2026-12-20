import { Empty } from "@valex/ui";
import { useAction, useAsk } from "../ask";
import { Failed, Loading } from "../parts/Status";
import { strings } from "../strings";
import type { CreateOptions } from "../types";
import { MapsColumn } from "./MapsColumn";
import { SettingsColumn } from "./SettingsColumn";
import { useCreateForm, type CreateFormState } from "./useCreateForm";

function Form({ options, onCreated }: { options: CreateOptions; onCreated: () => void }) {
    const form: CreateFormState = useCreateForm(options);
    const action = useAction();

    const create = async () => {
        if (form.body && (await action.run("create", "createLobby", form.body))) onCreated();
    };

    return (
        <div className="create">
            <SettingsColumn form={form} options={options} error={action.error} isBusy={action.busy !== undefined} onCreate={create} />
            <MapsColumn form={form} options={options} />
        </div>
    );
}

export function CreateForm({ onCreated }: { onCreated: () => void }) {
    const { data, error, isLoading, reload } = useAsk<CreateOptions>("getCreateOptions");

    if (!data) {
        if (isLoading) return <Loading label={strings.create.loading} />;

        return <Failed title={strings.create.failedTitle} error={error} onRetry={reload} />;
    }

    if (data.modes.length === 0) return <Empty title={strings.create.failedTitle} text={strings.offline} />;

    return <Form options={data} onCreated={onCreated} />;
}
