import "../styles/projects.css";

import { Python } from "@thesvg/react";
import { Card, Search } from "material/react";
import { useEffect, useState } from "react";

import { projectList } from "../assets/data";
import { icons } from "../assets/icons";
import screenshot from "../assets/images/screenie_git.png";
import HoverExtendedFab from "../components/HoverExtendedFab";
import LanguageIcon from "../components/LanguageIcon";
import Project from "../components/ProjectCard";

function getGitHubLanguagesApiUrl(repositoryLink) {
    const repositoryUrl = new URL(repositoryLink);
    if (
        repositoryUrl.hostname !== "github.com" &&
        repositoryUrl.hostname !== "www.github.com"
    ) {
        throw new Error("The project link is not a GitHub repository URL.");
    }

    const [owner, repository] = repositoryUrl.pathname
        .split("/")
        .filter(Boolean);
    if (!owner || !repository) {
        throw new Error("The project link does not identify a GitHub repository.");
    }

    return `https://api.github.com/repos/${encodeURIComponent(owner)}/${encodeURIComponent(
        repository.replace(/\.git$/, ""),
    )}/languages`;
}

export default function ProjectsPage() {
    const [languageDataByProject, setLanguageDataByProject] = useState(() =>
        Object.fromEntries(
            projectList.map(({ link }) => [
                link,
                { status: "loading", languages: [], error: "" },
            ]),
        ),
    );
    const [searchTerm, setSearchTerm] = useState("");
    const [selectedLanguages, setSelectedLanguages] = useState([]);

    useEffect(() => {
        const controller = new AbortController();

        projectList.forEach((project) => {
            const loadLanguages = async () => {
                try {
                    const response = await fetch(
                        getGitHubLanguagesApiUrl(project.link),
                        {
                            headers: {
                                Accept: "application/vnd.github+json",
                            },
                            signal: controller.signal,
                        },
                    );
                    if (!response.ok) {
                        throw new Error(
                            `GitHub returned ${response.status} ${response.statusText}.`,
                        );
                    }

                    const bytesByLanguage = await response.json();
                    if (
                        !bytesByLanguage ||
                        typeof bytesByLanguage !== "object" ||
                        Array.isArray(bytesByLanguage)
                    ) {
                        throw new Error("GitHub returned invalid language data.");
                    }

                    const languageEntries = Object.entries(bytesByLanguage)
                        .filter(
                            ([, bytes]) =>
                                Number.isFinite(bytes) && bytes > 0,
                        )
                        .sort(([, bytesA], [, bytesB]) => bytesB - bytesA);
                    const totalBytes = languageEntries.reduce(
                        (total, [, bytes]) => total + bytes,
                        0,
                    );
                    const languages = languageEntries.map(([name, bytes]) => ({
                        name,
                        percentage: (bytes / totalBytes) * 100,
                    }));

                    setLanguageDataByProject((current) => ({
                        ...current,
                        [project.link]: {
                            status: "loaded",
                            languages,
                            error: "",
                        },
                    }));
                } catch (error) {
                    if (controller.signal.aborted) return;

                    setLanguageDataByProject((current) => ({
                        ...current,
                        [project.link]: {
                            status: "error",
                            languages: [],
                            error:
                                error instanceof Error
                                    ? error.message
                                    : "An unexpected error occurred.",
                        },
                    }));
                }
            };

            void loadLanguages();
        });

        return () => controller.abort();
    }, []);

    const availableLanguages = [
        ...new Set(
            Object.values(languageDataByProject).flatMap(({ languages }) =>
                languages.map(({ name }) => name),
            ),
        ),
    ].sort((languageA, languageB) => languageA.localeCompare(languageB));
    const normalizedSearchTerm = searchTerm.trim().toLowerCase();
    const filteredProjects = projectList.filter((project) => {
        const { languages } = languageDataByProject[project.link];
        const searchableText = [
            project.title,
            project.subtitle,
            project.description,
            ...languages.map(({ name }) => name),
        ]
            .filter(Boolean)
            .join(" ")
            .toLowerCase();
        const matchesSearch = searchableText.includes(normalizedSearchTerm);
        const matchesLanguages =
            selectedLanguages.length === 0 ||
            selectedLanguages.some((selectedLanguage) =>
                languages.some(({ name }) => name === selectedLanguage),
            );

        return matchesSearch && matchesLanguages;
    });

    function toggleLanguage(language) {
        setSelectedLanguages((current) =>
            current.includes(language)
                ? current.filter((selected) => selected !== language)
                : [...current, language],
        );
    }

    return (
        <>
            <div className="project-page-header">
                <Card variant="elevated" style={{ margin: "0 0.5rem" }}>
                    <h1 className="display hero" slot="headline">
                        Coding Projects
                    </h1>
                    <h2 className="section" slot="subhead">
                        From GitHub
                    </h2>
                    This page features the coding projects I've contributed to.
                    Projects are open-source codebases in a variety of
                    languages. Some are simple Python{" "}
                    <Python
                        variant="mono"
                        width={"1em"}
                        height={"1em"}
                        style={{ verticalAlign: "middle" }}
                    />{" "}
                    scripts I've made over the years, some are more pushed and
                    published Python{" "}
                    <Python
                        variant="mono"
                        width={"1em"}
                        height={"1em"}
                        style={{ verticalAlign: "middle" }}
                    />{" "}
                    packages. There is also quite the collection of websites and
                    webapps, command lines interfaces and others. Feel free to
                    explore or reach out for more explanations.
                </Card>
                <div className="project-image-panel">
                    <img
                        src={screenshot}
                        alt="Screenshot of my GitHub projects"
                    />
                    <HoverExtendedFab
                        icon={icons.newTab.outlined}
                        variant="primary"
                        ariaLabel="Open GitHub profile in a new tab"
                        onClick={() =>
                            window.open(
                                "https://github.com/Chujo58",
                                "_blank",
                                "noopener,noreferrer",
                            )
                        }
                    >
                        Open on GitHub
                    </HoverExtendedFab>
                </div>
            </div>
            <section className="project-browser" aria-label="Project browser">
                <div className="project-filter-controls">
                    <div className="project-search">
                        <span>Search projects</span>
                        <Search
                            fullWidth
                            ariaLabel="Search by project name, description, or language"
                            placeholder="Search projects"
                            value={searchTerm}
                            onInput={(event) =>
                                setSearchTerm(event.detail.value)
                            }
                        />
                    </div>
                    <div className="project-language-filters">
                        <span className="project-filter-label">
                            Filter by language
                        </span>
                        <div
                            className="project-filter-chips"
                            role="group"
                            aria-label="Filter projects by language"
                        >
                            <button
                                type="button"
                                className="project-filter-chip"
                                aria-pressed={selectedLanguages.length === 0}
                                onClick={() => setSelectedLanguages([])}
                            >
                                All languages
                            </button>
                            {availableLanguages.map((language) => (
                                <button
                                    key={language}
                                    type="button"
                                    className="project-filter-chip"
                                    aria-pressed={selectedLanguages.includes(
                                        language,
                                    )}
                                    onClick={() => toggleLanguage(language)}
                                >
                                    <LanguageIcon name={language} />
                                    {language}
                                </button>
                            ))}
                        </div>
                    </div>
                </div>
                <p className="project-result-count" aria-live="polite">
                    Showing {filteredProjects.length} of {projectList.length}{" "}
                    projects
                </p>
                {filteredProjects.length > 0 ? (
                    <div className="project-grid">
                        {filteredProjects.map((project) => (
                            <Project
                                key={project.link}
                                {...project}
                                languageData={
                                    languageDataByProject[project.link]
                                }
                            />
                        ))}
                    </div>
                ) : (
                    <p className="project-empty-state">
                        No projects match your search and language filters.
                    </p>
                )}
            </section>
        </>
    );
}
