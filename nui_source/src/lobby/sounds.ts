let volume = 0.5;
let audio: AudioContext | undefined;

window.addEventListener("message", (event: MessageEvent<{ action?: string; volume?: number }>) => {
    if (event.data?.action === "uiVolume" && typeof event.data.volume === "number") volume = Math.min(1, Math.max(0, event.data.volume));
});

function click() {
    if (volume <= 0) return;

    audio ??= new AudioContext();

    const now = audio.currentTime;
    const tone = audio.createOscillator();
    const gain = audio.createGain();

    tone.type = "sine";
    tone.frequency.setValueAtTime(1150, now);
    tone.frequency.exponentialRampToValueAtTime(700, now + 0.05);
    gain.gain.setValueAtTime(0.12 * volume, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.06);
    tone.connect(gain).connect(audio.destination);
    tone.start(now);
    tone.stop(now + 0.06);
}

document.addEventListener("pointerdown", (event) => {
    const button = (event.target as Element | null)?.closest?.("button");

    if (button && !button.disabled) click();
}, true);
