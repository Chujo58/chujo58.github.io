import { useEffect, useState } from "react";
import { matchPath, Route, Routes, useLocation } from "react-router";

import { loaderTimeout, routes } from "./assets/data";
import Footer from "./components/Footer";
import Loader from "./components/Loader";
import { Navigation } from "./components/Navigation";
import ContextMenu from "./components/SiteOptions";
import NotFoundPage from "./pages/NotFound";

function RouteLoader({ pageReady }: { pageReady: boolean }) {
    const [timeoutElapsed, setTimeoutElapsed] = useState(false);

    useEffect(() => {
        if (!pageReady) return;
        const t = setTimeout(() => setTimeoutElapsed(true), loaderTimeout);
        return () => clearTimeout(t);
    }, [pageReady]);

    return <Loader visible={!pageReady || !timeoutElapsed} />;
}

export function App() {
    const [pageReady, setPageReady] = useState(document.readyState === "complete");
    const { pathname } = useLocation();
    const isKnownRoute = routes.some((route) =>
        matchPath({ path: route.path, end: true }, pathname),
    );

    // Initial page load: wait for assets (fonts, images) to finish
    useEffect(() => {
        const markPageReady = () => setPageReady(true);
        window.addEventListener("load", markPageReady, { once: true });
        return () => window.removeEventListener("load", markPageReady);
    }, []);

    return (
        <div className="app-layout">
            <RouteLoader key={pathname} pageReady={pageReady} />
            {isKnownRoute && <Navigation />}
            <ContextMenu />
            <div className="content-column">
                <main className="main-content">
                    <Routes>
                        {routes.map((route) => (
                            <Route
                                key={route.path}
                                path={route.path}
                                element={route.rootObject}
                            />
                        ))}
                        <Route path="*" element={<NotFoundPage />} />
                    </Routes>
                </main>
                <Footer />
            </div>
        </div>
    );
}
