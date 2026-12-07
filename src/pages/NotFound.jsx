import "../styles/notFound.css";

import { Link } from "react-router";

export default function NotFoundPage() {
    return (
        <section className="not-found-page" aria-labelledby="not-found-title">
            <p className="not-found-code">404</p>
            <h1 className="display hero" id="not-found-title">
                Lost in the hash space?
            </h1>
            <p>
                This page couldn’t be found. It may have wandered off to find a
                better URL.
            </p>
            <Link className="not-found-home" to="/">
                Take me home
            </Link>
        </section>
    );
}
