export const strings = {
    returned: "ELO returned",
    deduction: "ELO deduction",
    elo: "ELO",
    okay: "Okay",
    reason: "Reason",
    bannedPlayer: "Banned player",
    mode: "Mode",
    matches: "Matches",
    reasons: {
        cheater: "A cheater was in your match",
        lifted: "A ban was lifted as a mistake",
        staff: "Staff undid a match",
    },
    leads: {
        cheater: "A player who played ranked with you was banned for cheating.",
        lifted: "A cheating ban was a mistake, so the matches it undid count again.",
        staff: "Staff took back a ranked match you played.",
    },
    lead: "Your ranked ELO was corrected.",
    short: {
        cheater: "Cheater in your match",
        lifted: "Ban lifted as a mistake",
        staff: "Match undone by staff",
    },
    fair: "Matches a banned cheater's side won in the last 30 days are undone: the losers get back what they lost and the cheater's teammates lose what they won.",
    matchCount: (count: number) => (count === 1 ? "1 match" : `${count} matches`),
};
