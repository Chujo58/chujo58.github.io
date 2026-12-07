import {
    Bash,
    C,
    Cplusplus,
    CSharp,
    Css,
    Go,
    Java,
    Javascript,
    Jinja,
    Jupyter,
    Kotlin,
    Php,
    Powershell,
    Python,
    Ruby,
    Rust,
    Swift,
    Typescript,
} from "@thesvg/react";

const languageIcons = {
    Bash,
    C,
    "C#": CSharp,
    "C++": Cplusplus,
    CSS: Css,
    Go,
    Java,
    JavaScript: Javascript,
    "Jupyter Notebook": Jupyter,
    Jinja,
    Kotlin,
    PHP: Php,
    PowerShell: Powershell,
    Python,
    Ruby,
    Rust,
    Swift,
    TypeScript: Typescript,
    Shell: Bash
};

export default function LanguageIcon({ name }) {
    const Icon = languageIcons[name];
    if (!Icon) return null;

    return (
        <Icon
            variant="mono"
            aria-hidden="true"
            className="project-language-icon"
        />
    );
}
