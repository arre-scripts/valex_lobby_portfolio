import { Empty, Pick, Row, Select, Tag } from "@valex/ui";
import { SectionHead } from "../parts/SectionHead";
import { strings } from "../strings";
import type { CreateOptions } from "../types";
import type { CreateFormState } from "./useCreateForm";

const text = strings.create;

export function MapsColumn({ form, options }: { form: CreateFormState; options: CreateOptions }) {
    return (
        <section className="modes-column create-maps">
            <SectionHead title={text.maps} />
            <Row label={text.mode} text={text.modeText}>
                <Select items={options.modes} value={form.mode?.id ?? ""} onChange={form.setMode} />
            </Row>
            {form.maps.length === 0 && <Empty title={text.noMaps} text={text.noMapsText} />}
            <div className="map-grid modes-scroll">
                {form.maps.map((map) => (
                    <Pick
                        key={map.id}
                        title={map.label}
                        picture={map.picture}
                        tag={<Tag>{text.kinds[map.kind]}</Tag>}
                        isSelected={map.id === form.map?.id}
                        onClick={() => form.setMap(map.id)}
                    >
                        {text.maxPlayers(map.maxPlayers)}
                    </Pick>
                ))}
            </div>
        </section>
    );
}
