export interface EloNotice {
    ref: string;
    reason: "cheater" | "lifted" | "staff";

    amount: number;

    name: string;

    modes: string;
    matches: number;
    at: number;
}
