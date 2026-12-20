export interface BoardEvent {
    key: string;
    title: string;
    description: string;
    effect: string;
    value?: string;
    startsAt: number;
    endsAt: number;
    live: boolean;
}

export interface BoardData {
    now: number;
    events: BoardEvent[];
}

const logo = `<svg class="logo" viewBox="30 20 486 454" aria-hidden="true"><defs><linearGradient id="board-logo" x1="0" y1="0" x2="0.35" y2="1"><stop offset="0" stop-color="#84A8EC"/><stop offset="1" stop-color="#1E4AA0"/></linearGradient></defs><path fill="url(#board-logo)" d="M33.40,34.91 Q25.00,20.00 42.11,20.00 L181.08,20.00 Q188.00,20.00 191.46,26.00 L363.17,323.10 Q366.00,328.00 363.26,332.95 L288.20,468.60 Q283.00,478.00 277.73,468.64 Z"/><path fill="url(#board-logo)" d="M340.27,25.66 Q343.00,20.00 349.28,20.00 L503.93,20.00 Q521.00,20.00 512.66,34.89 L410.17,217.78 Q405.00,227.00 399.73,217.84 L323.84,85.89 Q317.00,74.00 322.95,61.64 Z"/></svg>`;

const pad = (value: number) => String(value).padStart(2, "0");

function clock(seconds: number): string {
    const left = Math.max(0, Math.floor(seconds));
    const days = Math.floor(left / 86400);

    if (days > 0) return `${days}d ${pad(Math.floor((left % 86400) / 3600))}h`;

    return `${pad(Math.floor(left / 3600))}:${pad(Math.floor((left % 3600) / 60))}:${pad(left % 60)}`;
}

function effectText(event: BoardEvent): string {
    if (event.effect === "credits") return `${event.value ?? 2}x credits earned`;
    if (event.effect === "xp") return `${event.value ?? 2}x pass XP earned`;
    if (event.effect === "featured") return "Featured mode";
    if (event.effect === "tournament") return "Tournament";

    return "Event";
}

const escape = (text: string) => text.replace(/[&<>"]/g, (char) => `&#${char.charCodeAt(0)};`);

function main(event: BoardEvent, now: number): string {
    const label = event.live ? "Live now" : "Next up";
    const until = event.live ? `Ends in ${clock(event.endsAt - now)}` : `Starts in ${clock(event.startsAt - now)}`;

    return `<section class="main ${event.live ? "is-live" : ""}">
        <span class="label">${label}</span>
        <h1>${escape(event.title)}</h1>
        <b class="effect">${effectText(event)}</b>
        <span class="clock">${until}</span>
    </section>`;
}

const side = (event: BoardEvent, now: number) => `<li><b>${escape(event.title)}</b><span>${event.live ? "Live" : clock(event.startsAt - now)}</span></li>`;

export function render(root: HTMLElement, data: BoardData | undefined, key: string, now: number) {
    const events = (data?.events ?? []).filter((event) => event.endsAt > now);
    const first = events[0];
    const rest = events.slice(1, 3);
    const body = first ? main(first, now) : `<section class="main is-idle"><span class="label">Valex</span><h1>Pick a fight</h1><b class="effect">Arenas, ranked and events</b></section>`;
    const list = rest.length > 0 ? `<ul class="side"><li class="head">Coming up</li>${rest.map((event) => side(event, now)).join("")}</ul>` : "";

    root.innerHTML = `${body}${list}<footer><span class="key">${escape(key)}</span>Type it to open the menu and play<b class="brand">${logo}VALEX</b></footer>`;
}
