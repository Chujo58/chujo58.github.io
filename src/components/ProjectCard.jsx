import { Card } from "material/react";

import githubIcon from "../assets/github.svg?raw";
import HoverExtendedFab from "./HoverExtendedFab";
import LanguageIcon from "./LanguageIcon";

export default function Project({
    title,
    subtitle,
    description,
    link,
    variant,
    image,
    languageData,
}) {
    const { status, languages, error } = languageData;

    return (
        <Card className="project-card" data-variant={variant} variant={variant}>
            <div slot="media" className="project-card-media">
                {image ? (
                    <img src={image} alt={`${title} project preview`} />
                ) : (
                    <div
                        className="project-card-image-placeholder"
                        aria-hidden="true"
                    />
                )}
                <HoverExtendedFab
                    icon={githubIcon}
                    ariaLabel={`Open ${title} repository`}
                    onClick={() =>
                        window.open(link, "_blank", "noopener,noreferrer")
                    }
                >
                    Open repository
                </HoverExtendedFab>
            </div>
            <h3 slot="headline" className="card-title project-card-title">
                <a href={link} target="_blank" rel="noopener noreferrer">
                    {title}
                </a>
            </h3>
            <span slot="subhead" className="project-card-subtitle">
                {subtitle}
            </span>
            <div className="project-card-content">
                <div className="project-language-section">
                    <h4>Languages</h4>
                    {status === "loading" && (
                        <p role="status">Loading language data from GitHub…</p>
                    )}
                    {status === "error" && (
                        <p role="alert">
                            Could not load languages from GitHub: {error}
                        </p>
                    )}
                    {status === "loaded" && languages.length > 0 && (
                        <ul className="project-language-list">
                            {languages.map(({ name, percentage }) => {
                                return (
                                    <li key={name}>
                                        <span className="project-language-name">
                                            <LanguageIcon name={name} />
                                            {name}
                                        </span>
                                        <span>
                                            {percentage < 0.1
                                                ? "<0.1%"
                                                : `${percentage.toFixed(1)}%`}
                                        </span>
                                    </li>
                                );
                            })}
                        </ul>
                    )}
                    {status === "loaded" && languages.length === 0 && (
                        <p>GitHub reports no languages for this repository.</p>
                    )}
                </div>
                <p className="card-desc project-card-description">
                    {description}
                </p>
            </div>
        </Card>
    );
}
