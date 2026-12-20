let isWanted = false;

export function openRanks(goTo: (page: string) => void) {
    isWanted = true;
    goTo("shop");
}

export function takeRanksTab(): boolean {
    const wanted = isWanted;

    isWanted = false;

    return wanted;
}

let isLobbyWanted = false;

export function openLobby(goTo: (page: string) => void) {
    isLobbyWanted = true;
    goTo("modes");
}

export function takeLobbyTab(): boolean {
    const wanted = isLobbyWanted;

    isLobbyWanted = false;

    return wanted;
}
