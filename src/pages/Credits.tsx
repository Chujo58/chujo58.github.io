// Design: rows with icon in a big m3 shape that rotates with varying background opacities to make it look like sections
// one on the left one on the right alternating (should be picked randomly)

import "../styles/credits.css";
import "../styles/shapes.css";

import type { CSSProperties, ReactNode } from "react";
// import { MaterialDesign, Npm } from "@thesvg/react";
import { Fragment, useState } from "react";

import { credits } from "../assets/data";
import { SHAPES } from "../assets/shape-paths";
import { AutoFitSvg } from "../utils/svg";

const shapeValues = [
    SHAPES.Square,
    SHAPES.Slanted,
    SHAPES.Oval,
    SHAPES.Triangle,
    SHAPES.Diamond,
    SHAPES.ClamShell,
    SHAPES.Pentagon,
    SHAPES.Gem,
    SHAPES.Sunny,
    SHAPES.VerySunny,
    SHAPES.Cookie4Sided,
    SHAPES.Cookie6Sided,
    SHAPES.Cookie7Sided,
    SHAPES.Cookie9Sided,
    SHAPES.Cookie12Sided,
    SHAPES.Clover4Leaf,
    SHAPES.Clover8Leaf,
    SHAPES.SoftBurst,
    SHAPES.SoftBoom,
    SHAPES.Flower,
    SHAPES.PuffyDiamond,
    SHAPES.Bun,
];
// const shapeValues = Object.values(SHAPES);

interface CreditProps {
    title: string;
    logo: ReactNode;
    link: string;
    children?: ReactNode;
    align?: "left" | "right";
    backgroundOpacity?: string;
}

function Credit({
    title,
    logo,
    link,
    children,
    align = "left",
    backgroundOpacity = "0%",
}: CreditProps) {
    const [shapePicked] = useState(
        () => shapeValues[Math.floor(Math.random() * shapeValues.length)],
    );

    return (
        <div
            className={`credit-block${align === "right" ? " credit-block-right" : ""}`}
            style={{ "--opacity": backgroundOpacity } as CSSProperties}
        >
            {align === "left" && (
                <div className="credit-logo-block">
                    <AutoFitSvg
                        d={shapePicked}
                        className="credit-logo-bg m3-shape-spin credit-logo-base"
                    ></AutoFitSvg>
                    {logo}
                </div>
            )}
            <div className="credit-block-content">
                <h4 className="card-title credit-block-title">
                    <a href={link} target="_blank" rel="noopener noreferrer">
                        {title}
                        <svg
                            className=""
                            aria-hidden="true"
                            viewBox="0 -960 960 960"
                        >
                            <path d="M180-120q-24 0-42-18t-18-42v-600q0-24 18-42t42-18h279v60H180v600h600v-279h60v279q0 24-18 42t-42 18H180Zm202-219-42-43 398-398H519v-60h321v321h-60v-218L382-339Z" />
                        </svg>{" "}
                    </a>
                </h4>
                <div className="card-desc">{children}</div>
                {/* <p>{children}</p> */}
            </div>
            {align === "right" && (
                <div className="credit-logo-block">
                    <AutoFitSvg
                        d={shapePicked}
                        className="credit-logo-bg m3-shape-spin credit-logo-base"
                    ></AutoFitSvg>
                    {logo}
                </div>
            )}
        </div>
    );
}

// Credits required: md3.io & material design 3, DiM's kitte shell website, material icons, svg app
export default function CreditsPage() {
    return (
        <>
            <h1 className="display hero">Credits</h1>
            {credits.map((section) => (
                <Fragment key={section.name}>
                    <h2 className="section">{section.name}</h2>
                    {section.childObjects.map((credit) => (
                        <Credit
                            key={credit.title}
                            title={credit.title}
                            link={credit.link}
                            logo={credit.logo}
                            backgroundOpacity={credit.opacity}
                            align={credit.align}
                        >
                            {credit.text}
                        </Credit>
                    ))}
                </Fragment>
            ))}
        </>
    );
}
