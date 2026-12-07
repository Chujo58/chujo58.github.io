/// <reference types="vite/client" />

interface ImportMetaEnv {
    readonly VITE_SITE_LAST_UPDATED: string;
}

interface ImportMeta {
    readonly env: ImportMetaEnv;
}

interface Window {
    navigation?: {
        canGoBack: boolean;
        canGoForward: boolean;
        addEventListener(
            type: "currententrychange",
            listener: EventListener,
        ): void;
        removeEventListener(
            type: "currententrychange",
            listener: EventListener,
        ): void;
    };
}
