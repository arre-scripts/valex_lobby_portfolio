const now = Math.floor(Date.now() / 1000);
const isEmpty = new URLSearchParams(location.search).get("state") === "empty";

const events = isEmpty ? [] : [
    { key: "a", title: "Double credits weekend", description: "", effect: "credits", value: "2", startsAt: now - 600, endsAt: now + 7200, live: true },
    { key: "b", title: "Friday pistol cup", description: "", effect: "tournament", startsAt: now + 26 * 3600, endsAt: now + 29 * 3600, live: false },
    { key: "c", title: "Team night", description: "", effect: "featured", value: "tdm", startsAt: now + 50 * 3600, endsAt: now + 53 * 3600, live: false },
];

window.postMessage({ action: "summary", summary: { now, events }, key: "/leave" });
window.postMessage({ action: "wake" });

export {};
