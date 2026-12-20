import type { ReactNode } from "react";

export function SectionHead({ title, aside }: { title: string; aside?: ReactNode }) {
    return <header className="shop-head"><h1>{title}</h1>{aside && <span className="v-num">{aside}</span>}</header>;
}
