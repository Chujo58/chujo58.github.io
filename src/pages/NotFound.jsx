import "../styles/notFound.css";

import { Button } from "material/react";
import { useNavigate } from "react-router";

import { icons } from "../assets/icons";

export default function NotFoundPage() {
    const navigate = useNavigate();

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
            <Button
                icon={icons.home.filled}
                onClick={() => navigate("/")}
                size="m"
            >
                Take me home
            </Button>
        </section>
    );
}
