import {
    applyScheme,
    createScheme,
    type Hct,
    type SchemeMode,
} from "material/theme";
import { sourceColorFromImage } from "material/theme/image";
import { useEffect, useState } from "react";

// Dark mode flipper
const KEY = "theme-mode";
const IMAGE_THEME_SEED_KEY = "theme-image-seed";
const IMAGE_THEME_ID_KEY = "theme-image-id";
const DEFAULT_SEED = "#6750A4";
const root = document.documentElement;
const systemDark = matchMedia("(prefers-color-scheme: dark)");
const THEME_MODE_CHANGE_EVENT = "theme-mode-change";
export const IMAGE_THEME_CHANGE_EVENT = "image-theme-change";

let currentSeed: string | Hct = DEFAULT_SEED;
const themeImageCache = new Map<string, Promise<HTMLImageElement>>();

function saved() {
    try {
        return localStorage.getItem(KEY); // "light" | "dark" | null
    } catch {
        return null;
    }
}

function savedImageSeed() {
    try {
        const seed = localStorage.getItem(IMAGE_THEME_SEED_KEY);
        return /^#[\da-f]{6}$/i.test(seed ?? "") ? seed : null;
    } catch {
        return null;
    }
}

export function getSelectedImageThemeId() {
    if (!savedImageSeed()) return null;
    try {
        return localStorage.getItem(IMAGE_THEME_ID_KEY);
    } catch {
        return null;
    }
}

export function getMode(): SchemeMode {
    return root.dataset.themeMode === "dark" ? "dark" : "light";
}

export function setMode(mode: SchemeMode) {
    root.dataset.themeMode = mode;
    try {
        localStorage.setItem(KEY, mode);
    } catch {
        // Applying the mode still works when storage is unavailable.
    }
    applyCurrentScheme();
    root.dispatchEvent(new Event(THEME_MODE_CHANGE_EVENT));
}

// Call once at startup, before React renders
export function initThemeMode() {
    const savedMode = saved();
    root.dataset.themeMode =
        savedMode === "dark" || savedMode === "light"
            ? savedMode
            : systemDark.matches
              ? "dark"
              : "light";
    const imageSeed = savedImageSeed();
    if (imageSeed) {
        currentSeed = imageSeed;
    }
    applyCurrentScheme();

    // Follow the OS only while the user hasn't picked a mode themselves
    systemDark.addEventListener("change", () => {
        if (!saved()) {
            root.dataset.themeMode = systemDark.matches ? "dark" : "light";
            root.dispatchEvent(new Event(THEME_MODE_CHANGE_EVENT));
        }
    });
}

export async function applyImageTheme(
    image: HTMLImageElement,
    id: string,
    isCurrent: () => boolean = () => true,
) {
    const seed = await sourceColorFromImage(image);
    if (!isCurrent()) return;
    currentSeed = seed;
    saveImageTheme(seed, id);
    applyCurrentScheme();
    window.dispatchEvent(
        new CustomEvent(IMAGE_THEME_CHANGE_EVENT, { detail: { id } }),
    );
}

export async function selectImageTheme(image: HTMLImageElement, id: string) {
    const seed = await sourceColorFromImage(image);
    currentSeed = seed;
    saveImageTheme(seed, id);
    applyCurrentScheme();
    window.dispatchEvent(
        new CustomEvent(IMAGE_THEME_CHANGE_EVENT, { detail: { id } }),
    );
}

function saveImageTheme(seed: Hct, id: string) {
    const argb = seed.toInt() >>> 0;
    try {
        localStorage.setItem(
            IMAGE_THEME_SEED_KEY,
            `#${argb.toString(16).slice(-6)}`,
        );
        localStorage.setItem(IMAGE_THEME_ID_KEY, id);
    } catch {
        // The selected theme still applies when storage is unavailable.
    }
}

export function createThemeImage(
    src: string,
    size = 128,
): Promise<HTMLImageElement> {
    const key = `${src}:${size}`;
    const cachedImage = themeImageCache.get(key);
    if (cachedImage) return cachedImage;

    const imagePromise = (async () => {
        const image = new Image();
        image.src = src;
        await image.decode();

        const scale = size / Math.max(image.naturalWidth, image.naturalHeight);
        const canvas = document.createElement("canvas");
        canvas.width = Math.round(image.naturalWidth * scale);
        canvas.height = Math.round(image.naturalHeight * scale);
        const context = canvas.getContext("2d");
        if (!context) throw new Error("Could not create theme image canvas");
        context.drawImage(image, 0, 0, canvas.width, canvas.height);

        const smallImage = new Image();
        smallImage.src = canvas.toDataURL();
        await smallImage.decode();
        return smallImage;
    })();
    themeImageCache.set(key, imagePromise);
    imagePromise.catch(() => themeImageCache.delete(key));
    return imagePromise;
}

function applyCurrentScheme() {
    applyScheme(createScheme(currentSeed, {mode: getMode()}));
}

export function useThemeMode() {
    const [mode, setCurrentMode] = useState(getMode);

    useEffect(() => {
        function syncMode() {
            setCurrentMode(getMode());
        }

        root.addEventListener(THEME_MODE_CHANGE_EVENT, syncMode);
        return () => root.removeEventListener(THEME_MODE_CHANGE_EVENT, syncMode);
    }, []);

    return mode;
}

export function useIsDesktop(breakpoint = 1024): boolean {
    const [isDesktop, setIsDesktop] = useState(
        () => window.innerWidth >= breakpoint,
    );

    useEffect(() => {
        const mediaQuery = window.matchMedia(`(min-width: ${breakpoint}px)`);

        // Update state whenever the viewport crosses the breakpoint
        const handleChange = (event: MediaQueryListEvent) =>
            setIsDesktop(event.matches);

        mediaQuery.addEventListener("change", handleChange);
        return () => mediaQuery.removeEventListener("change", handleChange);
    }, [breakpoint]);

    return isDesktop;
}
