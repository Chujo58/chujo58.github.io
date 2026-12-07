import "../styles/projects.css";

import { Python } from "@thesvg/react";
import { Card, Search, SearchSuggestion } from "material/react";
import { useEffect, useMemo, useState } from "react";

import {
    type ProjectCommitData,
    type ProjectData,
    type ProjectLanguageData,
    projectList,
} from "../assets/data";
import { icons } from "../assets/icons";
import screenshot from "../assets/images/screenie_git.png";
import HoverExtendedFab from "../components/HoverExtendedFab";
import LanguageIcon from "../components/LanguageIcon";
import Project from "../components/ProjectCard";

interface SearchSuggestionData {
    text: string;
    value: string;
    group: string;
}

type LanguageDataByProject = Record<string, ProjectLanguageData>;
type CommitDataByProject = Record<string, ProjectCommitData>;

function isRecord(value: unknown): value is Record<string, unknown> {
    return typeof value === "object" && value !== null;
}

function getGitHubApiRepositoryPath(repositoryLink: string): string {
    if (typeof repositoryLink !== "string") {
        throw new Error("Missing GitHub repository URL.");
    }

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

    return `/repos/${encodeURIComponent(owner)}/${encodeURIComponent(
        repository.replace(/\.git$/, ""),
    )}`;
}

async function fetchGitHubApiJson(
    endpoint: string,
    signal: AbortSignal,
): Promise<unknown> {
    const response = await fetch(`https://api.github.com${endpoint}`, {
        headers: {
            Accept: "application/vnd.github+json",
        },
        signal,
    });
    if (!response.ok) {
        throw new Error(
            `GitHub returned ${response.status} ${response.statusText}.`,
        );
    }

    return response.json();
}

function getSearchSnippet(text: string, query: string): string {
    const matchIndex = text.toLowerCase().indexOf(query);
    if (matchIndex === -1) return text.slice(0, 60);

    const start = Math.max(0, matchIndex - 20);
    const end = Math.min(text.length, matchIndex + query.length + 40);
    return `${start > 0 ? "…" : ""}${text.slice(start, end)}${
        end < text.length ? "…" : ""
    }`;
}

function getProjectSearchSuggestions(
    query: string,
    languageDataByProject: LanguageDataByProject,
    availableLanguages: string[],
    projects: ProjectData[],
): SearchSuggestionData[] {
    const projectSuggestions = projects.flatMap((project) => {
        const languages = languageDataByProject[project.link].languages.map(
            ({ name }) => name,
        );
        const searchableFields = [
            project.title,
            project.subtitle,
            project.description,
            ...languages,
        ].filter(Boolean);
        const matchingField = query
            ? searchableFields.find((field) =>
                  field.toLowerCase().includes(query),
              )
            : project.title;

        if (!matchingField) return [];

        const titleMatches = project.title.toLowerCase().includes(query);
        const suggestionText =
            query && !titleMatches
                ? `${project.title} — ${getSearchSnippet(matchingField, query)}`
                : project.title;

        return [
            {
                text: suggestionText,
                value: project.title,
                group: "Projects",
            },
        ];
    });
    const languageSuggestions = availableLanguages
        .filter((language) => language.toLowerCase().includes(query))
        .map((language) => ({
            text: language,
            value: language,
            group: "Languages",
        }));

    return [...projectSuggestions, ...languageSuggestions];
}

export default function ProjectsPage() {
    const [languageDataByProject, setLanguageDataByProject] =
        useState<LanguageDataByProject>(() =>
            Object.fromEntries(
            projectList.map(({ link }) => [
                link,
                { status: "loading", languages: [], error: "" },
            ]),
            ),
        );
    const [lastCommitDataByProject, setLastCommitDataByProject] = useState(
        (): CommitDataByProject =>
            Object.fromEntries(
                projectList.map(({ link }) => [
                    link,
                    { status: "loading", date: null, error: "" },
                ]),
            ),
    );
    const [searchTerm, setSearchTerm] = useState("");
    const [selectedLanguages, setSelectedLanguages] = useState<string[]>([]);

    useEffect(() => {
        const controller = new AbortController();

        projectList.forEach((project) => {
            const loadLanguages = async () => {
                try {
                    const bytesByLanguage = await fetchGitHubApiJson(
                        `${getGitHubApiRepositoryPath(project.link)}/languages`,
                        controller.signal,
                    );
                    if (
                        !bytesByLanguage ||
                        typeof bytesByLanguage !== "object" ||
                        Array.isArray(bytesByLanguage)
                    ) {
                        throw new Error("GitHub returned invalid language data.");
                    }

                    const languageEntries = Object.entries(
                        bytesByLanguage as Record<string, unknown>,
                    )
                        .filter(
                            (entry): entry is [string, number] =>
                                typeof entry[1] === "number" &&
                                Number.isFinite(entry[1]) &&
                                entry[1] > 0,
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

            const loadLatestCommit = async () => {
                try {
                    const commitResponse = await fetchGitHubApiJson(
                        `${getGitHubApiRepositoryPath(project.link)}/commits?per_page=1`,
                        controller.signal,
                    );
                    if (!Array.isArray(commitResponse)) {
                        throw new Error("GitHub returned invalid commit data.");
                    }

                    const firstCommit = commitResponse[0];
                    const commitEntry = isRecord(firstCommit) ? firstCommit : null;
                    const latestCommit =
                        commitEntry && isRecord(commitEntry.commit)
                            ? commitEntry.commit
                            : null;
                    if (commitResponse.length > 0 && !latestCommit) {
                        throw new Error("GitHub returned invalid commit data.");
                    }
                    const author = latestCommit
                        ? isRecord(latestCommit.author)
                            ? latestCommit.author
                            : null
                        : null;
                    const committer = latestCommit
                        ? isRecord(latestCommit.committer)
                            ? latestCommit.committer
                            : null
                        : null;
                    const dateCandidate =
                        author?.date ??
                        committer?.date ??
                        null;
                    if (
                        latestCommit &&
                        (typeof dateCandidate !== "string" ||
                            !Number.isFinite(Date.parse(dateCandidate)))
                    ) {
                        throw new Error("GitHub returned an invalid commit date.");
                    }
                    const date =
                        typeof dateCandidate === "string" ? dateCandidate : null;

                    setLastCommitDataByProject((current) => ({
                        ...current,
                        [project.link]: {
                            status: "loaded",
                            date,
                            error: "",
                        },
                    }));
                } catch (error) {
                    if (controller.signal.aborted) return;

                    setLastCommitDataByProject((current) => ({
                        ...current,
                        [project.link]: {
                            status: "error",
                            date: null,
                            error:
                                error instanceof Error
                                    ? error.message
                                    : "An unexpected error occurred.",
                        },
                    }));
                }
            };

            void loadLanguages();
            void loadLatestCommit();
        });

        return () => controller.abort();
    }, []);

    const availableLanguages = useMemo(
        () =>
            [
                ...new Set(
                    Object.values(languageDataByProject).flatMap(
                        ({ languages }) => languages.map(({ name }) => name),
                    ),
                ),
            ].sort((languageA, languageB) =>
                languageA.localeCompare(languageB),
            ),
        [languageDataByProject],
    );
    const projectsSortedByCommitDate = useMemo(() => {
        const allCommitDatesLoaded = projectList.every(
            ({ link }) => lastCommitDataByProject[link].status !== "loading",
        );
        if (!allCommitDatesLoaded) return projectList;

        return [...projectList].sort((projectA, projectB) => {
            const dateA = lastCommitDataByProject[projectA.link].date;
            const dateB = lastCommitDataByProject[projectB.link].date;
            if (!dateA) return dateB ? 1 : 0;
            if (!dateB) return -1;
            return Date.parse(dateB) - Date.parse(dateA);
        });
    }, [lastCommitDataByProject]);
    const normalizedSearchTerm = searchTerm.trim().toLowerCase();
    const searchSuggestions = useMemo(
        () =>
            getProjectSearchSuggestions(
                normalizedSearchTerm,
                languageDataByProject,
                availableLanguages,
                projectsSortedByCommitDate,
            ),
        [
            availableLanguages,
            languageDataByProject,
            normalizedSearchTerm,
            projectsSortedByCommitDate,
        ],
    );

    const filteredProjects = projectsSortedByCommitDate.filter((project) => {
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

    function toggleLanguage(language: string) {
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
                            onInput={(event: { detail: { value: string } }) =>
                                setSearchTerm(event.detail.value)
                            }
                            onSelect={(event: { detail: { value: string } }) =>
                                setSearchTerm(event.detail.value)
                            }
                        >
                            {searchSuggestions.map(
                                ({ text, value, group }, index) => (
                                    <SearchSuggestion
                                        key={`${group}-${value}-${index}`}
                                        label={text}
                                        value={value}
                                        group={group}
                                    />
                                ),
                            )}
                        </Search>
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
                                lastCommitData={
                                    lastCommitDataByProject[project.link]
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
