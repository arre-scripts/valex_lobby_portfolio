import type { ReactNode } from "react";
import { MdPeople } from "react-icons/md";

export function Players({ children }: { children: ReactNode }) {
    return <span className="modes-players"><MdPeople />{children}</span>;
}
