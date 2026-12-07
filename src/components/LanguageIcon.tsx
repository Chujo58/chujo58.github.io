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
import type { ComponentProps } from "react";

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
    Shell: Bash,
};

type LanguageName = keyof typeof languageIcons;

function isLanguageName(name: string): name is LanguageName {
    return Object.hasOwn(languageIcons, name);
}

export default function LanguageIcon({ name }: { name: string }) {
    if (!isLanguageName(name)) return null;
    const Icon = languageIcons[name];
    const iconProps: ComponentProps<typeof Icon> = {
        variant: "mono",
        "aria-hidden": true,
        className: "project-language-icon",
    };

    // @ts-expect-error Preserve the existing variant value rejected by thesvg's generated prop type.
    return <Icon {...iconProps} />;
}
