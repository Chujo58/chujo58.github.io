import "../styles/SiteOptions.css";

import { IconButton, Switch } from "material/react";
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { useLocation, useNavigationType } from "react-router";

import { icons } from "../assets/icons";
import { setMode, useThemeMode } from "../theme";
import { getLavaState, setLavaMode } from "../utils/lavaMode";

// Read the Navigation API (Chromium only). Returns null when unsupported.
function readNativeHistory(): {
    canGoBack: boolean;
    canGoForward: boolean;
} | null {
    const navigation = window.navigation;
    return navigation
        ? {
              canGoBack: navigation.canGoBack,
              canGoForward: navigation.canGoForward,
          }
        : null;
}

export default function ContextMenu() {
    const [visible, setVisible] = useState(false);
    const [pos, setPos] = useState({ x: 0, y: 0 });
    const location = useLocation();
    const navigationType = useNavigationType();
    const navigation = window.navigation;
    const historyIndex = window.history.state?.idx;
    const currentHistoryIndex = Number.isInteger(historyIndex) ? historyIndex : 0;
    const [nativeHistoryAvailability, setNativeHistoryAvailability] =
        useState(readNativeHistory);
    const [historyRange, setHistoryRange] = useState(() => ({
        locationKey: location.key,
        max: currentHistoryIndex,
    }));
    const darkMode = useThemeMode() === "dark";
    const [lavaEnabled, setLavaEnabled] = useState(getLavaState);
    const menuRef = useRef<HTMLElement>(null);

    useEffect(() => {
        if (!navigation) return;

        function syncHistoryAvailability() {
            setNativeHistoryAvailability(readNativeHistory());
        }

        navigation.addEventListener("currententrychange", syncHistoryAvailability);
        return () =>
            navigation.removeEventListener(
                "currententrychange",
                syncHistoryAvailability,
            );
    }, [navigation]);

    const openMenu = useCallback((x: number, y: number) => {
        setPos({ x, y });
        setLavaEnabled(getLavaState());
        // Read fresh values every time the menu opens so they are never stale.
        setNativeHistoryAvailability(readNativeHistory());
        setVisible(true);
    }, []);

    let maxHistoryIndex = historyRange.max;
    if (historyRange.locationKey !== location.key) {
        maxHistoryIndex =
            navigationType === "PUSH"
                ? currentHistoryIndex
                : Math.max(historyRange.max, currentHistoryIndex);
        setHistoryRange({ locationKey: location.key, max: maxHistoryIndex });
    }

    useEffect(() => {
        function handleContextMenu(event: MouseEvent) {
            event.preventDefault();
            openMenu(event.clientX, event.clientY);
        }

        function handlePointerDown(event: PointerEvent) {
            if (
                !(event.target instanceof Node) ||
                !menuRef.current?.contains(event.target)
            ) {
                setVisible(false);
            }
        }

        function handleKeyDown(event: KeyboardEvent) {
            if (event.key === "Escape" && visible) {
                setVisible(false);
            }
        }

        function handleScroll() {
            setVisible(false);
        }

        window.addEventListener("contextmenu", handleContextMenu);
        window.addEventListener("pointerdown", handlePointerDown);
        window.addEventListener("keydown", handleKeyDown);
        window.addEventListener("scroll", handleScroll, true);
        window.addEventListener("resize", handleScroll);

        return () => {
            window.removeEventListener("contextmenu", handleContextMenu);
            window.removeEventListener("pointerdown", handlePointerDown);
            window.removeEventListener("keydown", handleKeyDown);
            window.removeEventListener("scroll", handleScroll, true);
            window.removeEventListener("resize", handleScroll);
        };
    }, [openMenu, visible]);

    useLayoutEffect(() => {
        if (!visible || !menuRef.current) return;

        const { width, height } = menuRef.current.getBoundingClientRect();
        const x = Math.max(8, Math.min(pos.x, window.innerWidth - width - 8));
        const y = Math.max(8, Math.min(pos.y, window.innerHeight - height - 8));

        if (x !== pos.x || y !== pos.y) {
            setPos({ x, y });
        }
        menuRef.current.focus({ preventScroll: true });
    }, [visible, pos]);

    function doBack() {
        setVisible(false);
        window.history.back();
    }

    function doForward() {
        setVisible(false);
        window.history.forward();
    }

    function doReload() {
        setVisible(false);
        window.location.reload();
    }

    const canGoBack =
        nativeHistoryAvailability?.canGoBack ?? currentHistoryIndex > 0;
    const canGoForward =
        nativeHistoryAvailability?.canGoForward ??
        currentHistoryIndex < maxHistoryIndex;

    return (
        <>
            {visible && (
                <section
                    ref={menuRef}
                    className="site-options-menu"
                    role="dialog"
                    aria-label="Site options"
                    tabIndex={-1}
                    style={{ left: pos.x, top: pos.y }}
                >
                    <div
                        className="site-options-actions"
                        role="group"
                        aria-label="Page actions"
                    >
                        {/* key forces a remount so the variant is re-read if the
                            underlying web component only reads it on mount */}
                        <IconButton
                            key={`back-${canGoBack}`}
                            variant={canGoBack ? "filled" : "tonal"}
                            disabled={!canGoBack}
                            icon={icons.back.outlined}
                            ariaLabel="Back"
                            title="Back"
                            onClick={doBack}
                        />
                        <IconButton
                            key={`forward-${canGoForward}`}
                            variant={canGoForward ? "filled" : "tonal"}
                            disabled={!canGoForward}
                            icon={icons.forward.outlined}
                            ariaLabel="Forward"
                            title="Forward"
                            onClick={doForward}
                        />
                        <IconButton
                            variant="tonal"
                            icon={icons.reload.outlined}
                            ariaLabel="Reload"
                            title="Reload"
                            onClick={doReload}
                        />
                    </div>
                    <hr className="site-options-divider" />
                    <h2>Site options</h2>
                    <Switch
                        checked={darkMode}
                        onChange={(event) => {
                            const enabled = event.detail.checked;
                            setMode(enabled ? "dark" : "light");
                        }}
                        supportingText="Enable dark mode"
                    >
                        Dark mode
                    </Switch>
                    <Switch
                        checked={lavaEnabled}
                        onChange={(event) => {
                            const enabled = event.detail.checked;
                            setLavaEnabled(enabled);
                            setLavaMode(enabled);
                        }}
                        supportingText="Show the animated background"
                    >
                        Lava background
                    </Switch>
                </section>
            )}
        </>
    );
}