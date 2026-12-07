import "material/styles"
import "./index.css";

import { createRoot } from "react-dom/client";
import { HashRouter } from "react-router";

import { App } from "./App";
import { startLavaShapes } from "./assets/lava-shapes.js";
import { initThemeMode } from "./theme";
import { initLavaMode } from "./utils/lavaMode.js";

initThemeMode();
initLavaMode();
const lava = document.getElementById("lava");
const startLava = () => {
    if (!lava) return;
    try {
        startLavaShapes(lava);
    } catch (e) {
        console.warn("Background shapes unavailable:", e);
    }
};
if ("requestIdleCallback" in window) {
    requestIdleCallback(startLava, { timeout: 800 });
} else {
    setTimeout(startLava, 200);
}

const rootElement = document.getElementById("root");
if (!rootElement) throw new Error("Missing root element.");

createRoot(rootElement).render(
    <HashRouter>
        <App />
    </HashRouter>,
);
