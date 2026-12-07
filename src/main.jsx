import "material/styles"
import "./index.css";

import { createRoot } from "react-dom/client";
import { HashRouter } from "react-router";

import { App } from "./App.jsx";
import { startLavaShapes } from "./assets/lava-shapes.js";
import { initThemeMode } from "./theme";
import { initLavaMode } from "./utils/lavaMode.js";

initThemeMode();
initLavaMode();
const lava = document.getElementById("lava");
const startLava = () => {
    try {
        startLavaShapes(lava);
    } catch (e) {
        console.warn("Background shapes unavailable:", e);
    }
};
"requestIdleCallback" in window
    ? requestIdleCallback(startLava, { timeout: 800 })
    : setTimeout(startLava, 200);

createRoot(document.getElementById("root")).render(
    <HashRouter>
        <App />
    </HashRouter>,
);
