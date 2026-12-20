import type { ReactNode } from "react";
import { useShell } from "../../shell/context";
import { openProfile } from "./openProfile";

interface ProfileLinkProps {

    dbId?: number;
    children: ReactNode;
}

export function ProfileLink({ dbId, children }: ProfileLinkProps) {
    const { goTo } = useShell();
    if (!dbId) return <>{children}</>;

    return (
        <button type="button" className="profile-link" onClick={(event) => {
            event.stopPropagation();
            openProfile(goTo, dbId);
        }}>
            {children}
        </button>
    );
}
