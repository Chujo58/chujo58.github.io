import "../styles/home.css";

import { Button } from "material/react";
import { useNavigate } from "react-router";

import photo from "../assets/ely_music.jpg";
import { icons } from "../assets/icons";
import { SHAPES } from "../assets/shape-paths";
import { AutoFitClipSvg, AutoFitSvg } from "../utils/svg";

// H1 with the hi my name is  then paragraph with the details ish and on the right the softburst + 9-side cookie with my picture?
export default function AboutMe() {
    const navigate = useNavigate();
    return (
        <div className="hero-about-me">
            <div>
                <h1 className="display hero">
                    Hi there! I'm{" "}
                    <span
                        style={{
                            fontStyle: "italic",
                            color: "var(--mtrl-sys-color-primary)",
                        }}
                    >
                        Chloé Legué
                    </span>
                </h1>
                <p className="hero-about-me-copy">
                    I'm a Master student in astrophysics at McGill University. I
                    study Fast Radio bursts, super bright flashes of radio light
                    coming from a galaxy far far away...
                </p>
                <div style={{ gap: "1rem", display: "flex" }}>
                    <Button
                        icon={icons.person.filled}
                        onClick={(event) => {
                            event.preventDefault();
                            navigate("/about");
                        }}
                    >
                        More about me!
                    </Button>
                    <Button
                        icon={icons.codeProject.outlined}
                        variant="tonal"
                        onClick={(event) => {
                            event.preventDefault();
                            navigate("/projects");
                        }}
                    >
                        My projects!
                    </Button>
                </div>
            </div>
            <div className="pfp-block">
                <AutoFitSvg
                    d={SHAPES.SoftBurst}
                    className="m3-shape-spin pfp-bg"
                    style={{ width: "75%", maxWidth: "none", height: "auto" }}
                ></AutoFitSvg>
                <AutoFitClipSvg id="pfp-clip" d={SHAPES.Cookie9Sided} />
                <img
                    src={photo}
                    alt="Portrait of Chloé"
                    className="pfp-image"
                />
            </div>
        </div>
    );
}
