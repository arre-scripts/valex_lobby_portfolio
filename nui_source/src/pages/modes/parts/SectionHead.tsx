import type { ReactNode } from "react";

interface SectionHeadProps {
    title: string;
    text?: string;

    children?: ReactNode;
}

export function SectionHead({ title, text, children }: SectionHeadProps) {
    return (
        <header className="modes-head">
            <h1>{title}</h1>
            {text && <p className="v-trim">{text}</p>}
            {children && <div className="modes-head-tools">{children}</div>}
        </header>
    );
}
