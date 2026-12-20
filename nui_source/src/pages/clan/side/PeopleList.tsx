import { Button, Empty } from "@valex/ui";
import { strings } from "../strings";
import type { Person } from "../types";

interface PeopleListProps {
    title: string;
    people: Person[];
    empty?: string;
    actions: { label: string; action: string; kind?: "default" | "quiet" }[];
    onAction: (action: string, body: object) => void;
}

export function PeopleList({ title, people, empty, actions, onAction }: PeopleListProps) {
    if (people.length === 0 && !empty) return null;

    return (
        <div className="people">
            <h3 className="v-caps">{title}<span className="v-num">{people.length}</span></h3>
            {people.length === 0 && <Empty title={empty ?? strings.nothing} />}
            <ul className="clan-list">
                {people.map((person) => (
                    <li key={person.dbId} className="clan-line">
                        <span className="name v-trim">{person.name}</span>
                        {actions.map((entry) => (
                            <Button key={entry.action} kind={entry.kind} onClick={() => onAction(entry.action, { dbId: person.dbId })}>{entry.label}</Button>
                        ))}
                    </li>
                ))}
            </ul>
        </div>
    );
}
