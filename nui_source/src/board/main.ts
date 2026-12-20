import "@valex/ui/styles/fonts.css";
import "@valex/ui/styles/tokens.css";
import "./board.css";
import { render, type BoardData } from "./render";

type Message = { action: "summary"; summary?: BoardData; key?: string } | { action: "wake" } | { action: "sleep" };

const root = document.getElementById("board") as HTMLElement;

let data: BoardData | undefined;
let key = "/leave";
let offset = 0;
let timer: ReturnType<typeof setInterval> | undefined;

const now = () => Math.floor(Date.now() / 1000) + offset;
const draw = () => render(root, data, key, now());

function wake() {
    draw();
    if (!timer) timer = setInterval(draw, 1000);
}

function sleep() {
    clearInterval(timer);
    timer = undefined;
}

window.addEventListener("message", (event: MessageEvent<Message>) => {
    const message = event.data;

    if (message.action === "sleep") return sleep();
    if (message.action === "wake") return wake();

    data = message.summary;
    key = message.key ?? key;
    if (data) offset = data.now - Math.floor(Date.now() / 1000);
    draw();
});

if (import.meta.env.DEV) void import("./mock");
