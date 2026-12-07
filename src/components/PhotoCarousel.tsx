import "../styles/carousel.css";

import { Carousel, CarouselItem } from "material/react";
import type { ComponentRef } from "react";
import { useEffect, useRef, useState } from "react";

import { homeHeroSlides } from "../assets/data";
import { icons } from "../assets/icons";
import {
    applyImageTheme,
    createThemeImage,
    getSelectedImageThemeId,
    IMAGE_THEME_CHANGE_EVENT,
} from "../theme";
import HoverExtendedFab from "./HoverExtendedFab";

type PhotoSlide = (typeof homeHeroSlides)[number];

export function DynamicCarousel({ slides }: { slides: PhotoSlide[] }) {
    const [activeSlide, setActiveSlide] = useState(() => {
        const selectedId = getSelectedImageThemeId();
        const selectedIndex = slides.findIndex(
            (slide) => slide.id === selectedId,
        );
        return selectedIndex === -1 ? 0 : selectedIndex;
    });
    const smallImgs = useRef<Record<string, HTMLImageElement>>({});
    const carouselRef = useRef<ComponentRef<typeof Carousel>>(null);

    const active = slides[Number(activeSlide)] ?? slides[0];

    useEffect(() => {
        function selectThemeSlide(event: Event) {
            const { id } = (event as CustomEvent<{ id: string }>).detail;
            const index = slides.findIndex(
                (slide) => slide.id === id,
            );
            if (index !== -1) setActiveSlide(index);
        }

        window.addEventListener(IMAGE_THEME_CHANGE_EVENT, selectThemeSlide);
        return () =>
            window.removeEventListener(
                IMAGE_THEME_CHANGE_EVENT,
                selectThemeSlide,
            );
    }, [slides]);

    // Prepare the small copies once, off the critical path
    useEffect(() => {
        slides.forEach(async (s) => {
            smallImgs.current[s.id] = await createThemeImage(s.src);
        });
    }, [slides]);

    // For each of the slides we need to change the styling of the underlying img.
    useEffect(() => {
        const shadowRoot = carouselRef.current?.shadowRoot;
        if (!shadowRoot) return;

        const updateImagePositions = () => {
            shadowRoot
                .querySelectorAll<HTMLElement>('[part~="image"]')
                .forEach((image, index) => {
                    const yoff = slides[index]?.yoff;
                    if (yoff) image.style.setProperty("--yoff", yoff);
                    else image.style.removeProperty("--yoff");
                });
        };

        updateImagePositions();
        const observer = new MutationObserver(updateImagePositions);
        observer.observe(shadowRoot, { childList: true, subtree: true });

        return () => observer.disconnect();
    }, [slides]);

    // Theme after the slide has settled
    useEffect(() => {
        let cancelled = false;
        const timer = setTimeout(async () => {
            try {
                const img =
                    smallImgs.current[active.id] ??
                    (await createThemeImage(active.src));
                await applyImageTheme(img, active.id, () => !cancelled);
            } catch (err) {
                console.error("Theme failed:", err);
            }
        }, 500); // roughly the slide animation length; tune to taste

        return () => {
            cancelled = true;
            clearTimeout(timer);
        };
    }, [active]);

    return (
        <div style={{ position: "relative", height: "700px" }}>
            <Carousel
                ref={carouselRef}
                index={activeSlide}
                onChange={(e) => setActiveSlide(e.detail.value)}
                ariaLabel="Pictures taken on D70s"
                style={{ height: "100%" }}
                variant="hero-center"
            >
                {slides.map((slide) => (
                    <CarouselItem
                        key={slide.id}
                        src={slide.src}
                        aria-label={slide.title}
                        title={slide.title}
                        description={slide.description}
                    />
                ))}
            </Carousel>
        </div>
    );
}

export function HeroCarousel() {
    return (
        <div style={{position: 'relative'}}>
            <DynamicCarousel slides={homeHeroSlides} />
            <HoverExtendedFab icon={icons.camera.outlined} variant="primary">
                See more images
            </HoverExtendedFab>
        </div>
    );
}
