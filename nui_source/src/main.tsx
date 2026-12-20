import { createRoot } from "react-dom/client";
import "@valex/ui";
import "./shell/shell.css";
import "./shell/themes/christmas.css";
import { App } from "./App";
import { Naming } from "./naming/Naming";

if (import.meta.env.DEV) await import("./mock");

createRoot(document.getElementById("root")!).render(<><App /><Naming /></>);
