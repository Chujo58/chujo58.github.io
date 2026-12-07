import "../styles/loader.css";

import { LoadingIndicator } from "material/react";
import { useState } from "react";

import { loadingMessages } from "../assets/funnyLoading";

export default function Loader({ visible }: { visible: boolean }) {
    const [messagePicked] = useState(
        () => loadingMessages[Math.floor(Math.random() * loadingMessages.length)],
    );

    return (
        <div className={`loader ${visible ? "" : "hidden"}`}>
            <div className="loader-content">
                <h1>{messagePicked}</h1>
                <LoadingIndicator size={72} contained ariaLabel="Loading" />
            </div>
        </div>
    );
}
