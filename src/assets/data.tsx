import { Github, GoogleFonts, MaterialDesign, Npm } from "@thesvg/react";
import type { ReactNode } from "react";

import { icons } from "./icons";
import dsc_0074 from "./photography/DSC_0074_web.jpg";
import catPortraitImg from "./photography/DSC_0198_Web.png";
import dsc_1423 from "./photography/DSC_1423_web.jpg";
import treeImg from "./photography/DSC_4698 - Version Web.jpg";
import moonImg from "./photography/Lune_CP 211119 (6) - Version Web.jpg";
import snowImg from "./photography/winter_web.png";

export interface PhotoSlide {
    id: string;
    src: string;
    title: string;
    description: string;
    yoff?: string;
}

export interface NavigationItem {
    id: string;
    icon: { outlined: string; filled: string };
    title: string;
}

export interface RouteConfig {
    path: string;
    rootObject: ReactNode;
    navId?: string;
}

export interface FooterLink {
    id: string;
    path: string;
    name: string;
    newTab?: boolean;
    logo?: ReactNode;
}

export interface CreditItem {
    title: string;
    link: string;
    logo: ReactNode;
    opacity: string;
    text: ReactNode;
    align?: "left" | "right";
}

export interface CreditSection {
    name: string;
    childObjects: CreditItem[];
}

export type ProjectColorVariant = "primary" | "secondary" | "tertiary";

export interface ProjectData {
    title: string;
    subtitle: string;
    description: string;
    link: string;
    variant: ProjectColorVariant;
    image?: string;
}

export type ProjectLoadStatus = "loading" | "loaded" | "error";

export interface ProjectLanguage {
    name: string;
    percentage: number;
}

export interface ProjectLanguageData {
    status: ProjectLoadStatus;
    languages: ProjectLanguage[];
    error: string;
}

export interface ProjectCommitData {
    status: ProjectLoadStatus;
    date: string | null;
    error: string;
}

export const photosCarousel: PhotoSlide[] = [
    {
        id: "moon",
        src: moonImg,
        title: "Full Moon",
        description: "The Moon, shining bright",
    },
    {
        id: "tree",
        src: treeImg,
        title: "Tree & Leaves",
        description: "Low-angle shot of tree leaves",
    },
    {
        id: "snow",
        src: snowImg,
        title: "Snow Path",
        description: "Sunset and snow",
    },
    {
        id: "fallTrees",
        src: dsc_1423,
        title: "Colorful Leaves",
        description: "October colors on the Mont-Royal",
    },
    {
        id: "portraitCat",
        src: catPortraitImg,
        title: "Yuli",
        description: "My cat posing",
        yoff: "45%",
    },
    {
        id: "athenaTornolia",
        src: dsc_0074,
        title: "Athena",
        description: "Sculpture from the Torlonia exhibition",
        yoff: "25%",
    },
];

export const homeHeroSlides = photosCarousel.slice(0, 4);

export const navigationItems: NavigationItem[] = [
    { id: "home", icon: icons.home, title: "Home" },
    { id: "projects", icon: icons.codeProject, title: "Projects" },
    { id: "photos", icon: icons.camera, title: "Photos" },
    { id: "about", icon: icons.person, title: "About me" },
];

import AboutMePage from "../pages/AboutMe";
import CreditsPage from "../pages/Credits";
import HomePage from "../pages/Home";
import PhotosPage from "../pages/Photos";
import ProjectsPage from "../pages/Projects";

export const routes: RouteConfig[] = [
    { path: "/", rootObject: <HomePage />, navId: "home" },
    { path: "/projects", rootObject: <ProjectsPage />, navId: "projects" },
    { path: "/photos", rootObject: <PhotosPage />, navId: "photos" },
    { path: "/credits", rootObject: <CreditsPage />, navId: "credits" },
    { path: "/about", rootObject: <AboutMePage />, navId: "about" },
];

export const loaderTimeout = 500;

// Footer stuff
export const footerLeftLinks: FooterLink[] = [
    { id: "credits", path: "/credits", name: "Credits" },
];
export const footerRightLinks: FooterLink[] = [
    {
        id: "m3",
        path: "https://m3.material.io",
        name: "Material Design 3",
        newTab: true,
        logo: <MaterialDesign />,
    },
    {
        id: "github",
        path: "https://github.com/Chujo58/chujo58.github.io",
        name: "GitHub",
        newTab: true,
        logo: <Github variant="mono" />,
    },
];

// Credits stuff
export const credits: CreditSection[] = [
    {
        name: "Site Design",
        childObjects: [
            {
                title: "md3.io",
                link: "https://md3.io",
                logo: <Npm variant="mono" className="credit-logo-overlay" />,
                opacity: "100%",
                text: (
                    <p>
                        md3.io is an independent material design library. They
                        are not affiliated with or endorsed by Google. Project
                        development is thanks to{" "}
                        <a
                            href="https://floor.io"
                            target="_blank"
                            rel="noopener noreferrer"
                        >
                            Floor IO
                        </a>
                        .
                    </p>
                ),
                align: "left",
            },
            {
                title: "Material Design 3",
                link: "https://m3.material.io/",
                logo: (
                    <MaterialDesign
                        variant="mono"
                        className="credit-logo-overlay"
                    />
                ),
                opacity: "0%",
                text: (
                    <p>
                        Material Design 3 is Google’s open-source design system
                        for building beautiful, usable products. Material Design
                        is a trademark of Google.
                    </p>
                ),
                align: "right",
            },
            {
                title: "Kiite Shell Website",
                link: "https://kiite-org.github.io/site/",
                logo: <Github variant="mono" className="credit-logo-overlay" />,
                opacity: "50%",
                text: (
                    <p>
                        The M3 shapes lava lamp background comes from the Kiite
                        Shell website. The original code was slightly modified
                        to account for dynamic color changes without needing a
                        full reload of the shapes, keeping the animation alive
                        while changing colors. Code is credit of{" "}
                        <a href="https://github.com/dim-ghub" target="_blank">
                            DiM
                        </a>
                        .
                    </p>
                ),
                align: "left",
            },
        ],
    },
    {
        name: "Fonts",
        childObjects: [
            {
                title: "Google Sans",
                link: "https://github.com/googlefonts/googlesans",
                logo: (
                    <GoogleFonts
                        variant="mono"
                        className="credit-logo-overlay"
                    />
                ),
                opacity: "75%",
                text: (
                    <p>
                        Google Sans, the site's text and headings. Copyright
                        2025 The Google Sans Project Authors (
                        <a
                            href="https://github.com/googlefonts/googlesans"
                            target="_blank"
                            rel="noopener noreferrer"
                        >
                            googlefonts/googlesans
                        </a>
                        ), licensed under the SIL Open Font License 1.1 (
                        <a
                            href="/fonts/GoogleSans.txt"
                            target="_blank"
                            rel="noopener noreferrer"
                        >
                            license
                        </a>
                        ).
                    </p>
                ),
            },
        ],
    },
    {
        name: "Icons & Logos",
        childObjects: [
            {
                title: "theSVG",
                link: "https://github.com/glincker/thesvg",
                logo: <Npm variant="mono" className="credit-logo-overlay" />,
                opacity: "100%",
                text: (
                    <p>
                        The React SVG components used for brand marks come from{" "}
                        <a
                            href="https://github.com/glincker/thesvg"
                            target="_blank"
                            rel="noopener noreferrer"
                        >
                            @thesvg/react
                        </a>
                        , which is licensed under the{" "}
                        <a
                            href="https://opensource.org/license/mit/"
                            target="_blank"
                            rel="noopener noreferrer"
                        >
                            MIT License
                        </a>
                        . The GitHub, Google Fonts, npm, and Material Design
                        marks shown here are components from this package. Those
                        names and marks are trademarks of their respective
                        owners.
                    </p>
                ),
                align: "left",
            },
            {
                title: "Material Symbols",
                link: "https://github.com/google/material-design-icons",
                logo: (
                    <MaterialDesign
                        variant="mono"
                        className="credit-logo-overlay"
                    />
                ),
                opacity: "50%",
                text: (
                    <p>
                        Interface icons are Material Symbols by Google (
                        <a
                            href="https://github.com/google/material-design-icons"
                            target="_blank"
                            rel="noopener noreferrer"
                        >
                            google/material-design-icons
                        </a>
                        ), licensed under the{" "}
                        <a
                            href="https://www.apache.org/licenses/LICENSE-2.0"
                            target="_blank"
                            rel="noopener noreferrer"
                        >
                            Apache License 2.0
                        </a>
                        .
                    </p>
                ),
                align: "right",
            },
        ],
    },
];

import bbflow_png from "./images/bbflow.png";
import godot_gamejam from "./images/godot_gamejam.png";
import hi3db_png from "./images/hi3_bot.png";
import readroot_png from "./images/readroot.png";
import website_png from "./images/website.png";

export const projectList: ProjectData[] = [
    {
        title: "ReadROOT",
        subtitle: "A Python GUI tool to go along CAEN CoMPASS software",
        description:
            "ReadROOT is an easy GUI made to read ROOT files created by the CoMPASS software distributed by CAEN. This GUI will also allow the user to plot the different graphs from the CoMPASS software.",
        link: "https://github.com/Chujo58/ReadROOT/",
        variant: "primary",
        image: readroot_png,
    },
    {
        title: "basebandflow",
        subtitle:
            "A Python CLI tool to submit jobs for the CHIME baseband pipeline",
        description:
            "Some scripts and utilities to submit jobs to workflow for the CHIME baseband-analysis pipeline. This can be expanded to work on any workflow based job that uses YAML files for job configuration.",
        link: "https://github.com/Chujo58/basebandflow",
        variant: "secondary",
        image: bbflow_png,
    },
    {
        title: "This website!",
        subtitle: "My most up to date website!",
        description:
            "This project has been on my todo-list for a long while, but I believe it has come along nicely! I'll keep on adding new things to it and update my photos as I take more!",
        link: "https://github.com/Chujo58/chujo58.github.io",
        variant: "primary",
        image: website_png,
    },
    {
        title: "sheettrack",
        subtitle:
            "Google Sheets API call bundled into a practical Python package",
        description:
            "Lightweight Google Sheets helpers for tracking pipeline/job status, one row per ID. Your sheet needs an ID in column A and headers in row 1 (e.g. EID, Status, Runtime).",
        link: "https://github.com/Chujo58/sheettrack",
        variant: "tertiary",
    },
    {
        title: "oscfar",
        subtitle: "OSCFAR, a bundle of peak finding methods",
        description:
            "OSCFAR (Order Statistic Constant False Alarm Rate) is a radar signal processing technique used for target detection. It adaptively estimates the noise or clutter power in the vicinity of a potential target and sets a detection threshold accordingly, maintaining a constant false alarm rate regardless of the background noise characteristics.",
        link: "https://github.com/Chujo58/oscfar",
        variant: "primary",
    },
    {
        title: "Honkai Impact DB Bot",
        subtitle: "A database fetching Discord bot for Hoyoverse game",
        description:
            "This bot used HTML scrapping with bs4 for an existing database website, allowing game users to find information about in-game items without having to login. This bot got deprecated more than once due to HTML scrapping failling multiple times.",
        link: "https://github.com/Chujo58/Honkai-Discord-Bot",
        variant: "secondary",
        image: hi3db_png,
    },
    {
        title: "McGill COMP307",
        subtitle: "Final project for Web Dev course",
        description:
            "Website for the Fall 2024 semester Web Dev competition. The goal was to create a booking site for TAs and professors to use for office hours. The website was coded from scratch and uses a XAMPP based server.",
        link: "https://github.com/Chujo58/COMP-307-Project",
        variant: "tertiary",
    },
    {
        title: "McGill GameJam 2025",
        subtitle: "A Titled Lobster Game",
        description: "A Titled Lobster Game: made by sleep deprived devs over a weekend... will be updated when sleep schedule is fixed",
        link: "https://github.com/Chujo58/GameJam2025",
        variant: "secondary",
        image: godot_gamejam,
    },
    {
        title: "Valid Inputs",
        subtitle: "Validated inputs for various coding languages",
        description: "ValidInputs is a custom class I made a few years back when I was taking a C# class in CEGEP. The original code was made by my teacher, Philippe Miquelon, and was made with C# (obviously). It was during that class that I made a \"translation\", if you can even call it that, of the SaisiesConsoleValides.cs that was given to us into a Python version called ValidInputs.",
        link: "https://github.com/Chujo58/ValidInputs",
        variant: "tertiary"
    }
];
