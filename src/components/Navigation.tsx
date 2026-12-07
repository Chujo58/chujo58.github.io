import "../styles/navbar.css";

import { IconButton,NavigationRail, NavigationRailItem } from "material/react";
import { useEffect, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router";

import type { PhotoSlide } from "../assets/data";
import { homeHeroSlides, navigationItems, routes } from "../assets/data";
import { icons } from "../assets/icons";
import {
    createThemeImage,
    getSelectedImageThemeId,
    IMAGE_THEME_CHANGE_EVENT,
    selectImageTheme,
    setMode,
    useIsDesktop,
    useThemeMode,
} from "../theme";

function ThemeModeButton() {
    const dark = useThemeMode() === "dark";
    return (
        <IconButton
            variant="tonal"
            toggle
            selected={dark}
            onChange={(e: { detail: { selected: boolean } }) => {
                const isDark = e.detail.selected;
                setMode(isDark ? "dark" : "light");
            }}
            icon={icons.darkMode.outlined}
            selectedIcon={icons.lightMode.outlined}
            ariaLabel={dark ? "Switch to light mode" : "Switch to dark mode"}
            className="theme-mode-button"
        />
    );
}

function ThemeImageSelector() {
    const [open, setOpen] = useState(false);
    const [selectedImageId, setSelectedImageId] = useState(
        getSelectedImageThemeId,
    );
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const selectorRef = useRef<HTMLDivElement>(null);
    const panelRef = useRef<HTMLElement>(null);

    useEffect(() => {
        function syncSelectedImage(event: Event) {
            const { id } = (event as CustomEvent<{ id: string }>).detail;
            setSelectedImageId(id);
        }

        window.addEventListener(IMAGE_THEME_CHANGE_EVENT, syncSelectedImage);
        return () =>
            window.removeEventListener(IMAGE_THEME_CHANGE_EVENT, syncSelectedImage);
    }, []);

    useEffect(() => {
        if (!open) return;

        function handlePointerDown(event: PointerEvent) {
            if (
                !(event.target instanceof Node) ||
                !selectorRef.current?.contains(event.target)
            ) {
                setOpen(false);
            }
        }

        function handleKeyDown(event: KeyboardEvent) {
            if (event.key === "Escape") {
                setOpen(false);
                document.getElementById("theme-selector-trigger")?.focus();
            }
        }

        document.addEventListener("pointerdown", handlePointerDown);
        document.addEventListener("keydown", handleKeyDown);
        panelRef.current?.focus();
        return () => {
            document.removeEventListener("pointerdown", handlePointerDown);
            document.removeEventListener("keydown", handleKeyDown);
        };
    }, [open]);

    async function chooseImageTheme(slide: PhotoSlide) {
        setLoading(true);
        setError("");
        try {
            const image = await createThemeImage(slide.src);
            await selectImageTheme(image, slide.id);
            setSelectedImageId(slide.id);
            setOpen(false);
            document.getElementById("theme-selector-trigger")?.focus();
        } catch (themeError) {
            console.error("Could not apply image theme:", themeError);
            setError("Could not create a theme from that photo.");
        } finally {
            setLoading(false);
        }
    }

    return (
        <div className="theme-image-selector" ref={selectorRef}>
            <IconButton
                id="theme-selector-trigger"
                variant="tonal"
                icon={icons.palette.outlined}
                selectedIcon={icons.palette.filled}
                ariaLabel="Choose a photo theme"
                aria-expanded={open}
                aria-controls="theme-image-selector-panel"
                selected={open}
                toggle
                onChange={(event: { detail: { selected: boolean } }) =>
                    setOpen(event.detail.selected)
                }
            />
            {open && (
                <section
                    id="theme-image-selector-panel"
                    ref={panelRef}
                    className="theme-image-selector-panel"
                    role="dialog"
                    aria-label="Choose a photo theme"
                    aria-busy={loading}
                    tabIndex={-1}
                >
                    <h2>Choose a hero photo</h2>
                    <div className="theme-image-options">
                        {homeHeroSlides.map((slide) => (
                            <button
                                type="button"
                                className="theme-image-option"
                                key={slide.id}
                                aria-label={`Use ${slide.title} as the color theme`}
                                aria-pressed={selectedImageId === slide.id}
                                disabled={loading}
                                onClick={() => chooseImageTheme(slide)}
                            >
                                <img src={slide.src} alt="" loading="lazy" />
                                <span>{slide.title}</span>
                            </button>
                        ))}
                    </div>
                    {error && <p role="alert">{error}</p>}
                    {loading && <p role="status">Applying photo theme…</p>}
                </section>
            )}
        </div>
    );
}

interface NavigationSelectionEvent {
    detail: { value: string };
}

interface NavigationRailProps {
    value: string;
    onChange: (event: NavigationSelectionEvent) => void;
}

function NavigationRailItems({ value, onChange }: NavigationRailProps) {
    return (
        <NavigationRail
            value={value}
            onChange={onChange}
            expandedWidth={320}
            ariaLabel="Primary navigation"
            noToggle
            className="navigation-bar"
        >
            {navigationItems.map((item) => (
                <NavigationRailItem
                    value={item.id}
                    icon={item.icon.outlined}
                    selectedIcon={item.icon.filled}
                    key={item.id}
                >
                    {item.title}
                </NavigationRailItem>
            ))}
        </NavigationRail>
    );
}

function MobileNavBar({ value, onChange }: NavigationRailProps) {
    const [open, setOpen] = useState(false);

    return (
        <>
            <IconButton
                variant="tonal"
                icon={icons.menu.outlined}
                ariaLabel="Open navigation"
                aria-expanded={open}
                className="mobile-nav-toggle"
                onClick={() => setOpen(true)}
            />
            <NavigationRail
                className="mobile-navigation-rail"
                layout="modal"
                expanded={open}
                value={value}
                onChange={(event: NavigationSelectionEvent) => {
                    onChange(event);
                    setOpen(false);
                }}
                onCollapse={() => setOpen(false)}
                expandedWidth={320}
                noToggle
                header={
                    <div className="mobile-rail-header">
                        <IconButton
                            variant="tonal"
                            icon={icons.close.outlined}
                            ariaLabel="Close navigation"
                            className="mobile-rail-close"
                            onClick={() => setOpen(false)}
                        />
                    </div>
                }
                ariaLabel="Primary navigation"
            >
                {navigationItems.map((item) => (
                    <NavigationRailItem
                        value={item.id}
                        icon={item.icon.outlined}
                        selectedIcon={item.icon.filled}
                        key={item.id}
                    >
                        {item.title}
                    </NavigationRailItem>
                ))}
            </NavigationRail>
        </>
    );
}

export function Navigation() {
    const isDesktop = useIsDesktop();
    const location = useLocation();
    const navigate = useNavigate();
    const value =
        routes.find((route) => route.path === location.pathname)?.navId ?? "";

    function handleNavigationChange(event: NavigationSelectionEvent) {
        const route = routes.find((item) => item.navId === event.detail.value);
        if (route) navigate(route.path);
    }

    return (
        <div className="navbar">
            {isDesktop ? (
                <NavigationRailItems
                    value={value}
                    onChange={handleNavigationChange}
                />
            ) : (
                <MobileNavBar value={value} onChange={handleNavigationChange} />
            )}
            <div className="theme-controls">
                <ThemeImageSelector />
                <ThemeModeButton />
            </div>
        </div>
    );
}
