import "../styles/footer.css";
import "../styles/wigglyDivider.css";

import { useNavigate } from "react-router";

import { footerLeftLinks, footerRightLinks } from "../assets/data";

export default function Footer() {
    const navigate = useNavigate();
    const lastUpdated = new Intl.DateTimeFormat(undefined, {
        dateStyle: "long",
    }).format(new Date(import.meta.env.VITE_SITE_LAST_UPDATED));

    return (
        <footer className="site-footer">
            <hr className="wiggly-divider site-footer-divider" aria-hidden="true" />
            <div className="site-footer-links">
                <span className="site-footer-link-item">
                    {footerLeftLinks.map((link) => (
                        <a
                            href={link.path}
                            key={link.id}
                            onClick={(event) => {
                                event.preventDefault();
                                navigate(link.path);
                            }}
                        >
                            {link.name}
                        </a>
                    ))}
                </span>
                <span className="site-footer-separator" aria-hidden="true">·</span>
                <span className="site-footer-updated">
                    Last updated: <time dateTime={import.meta.env.VITE_SITE_LAST_UPDATED}>{lastUpdated}</time>
                </span>
            </div>
            <span className="site-footer-links">
                {footerRightLinks.map((link, index) => (
                    <span className="site-footer-link-item" key={link.id}>
                        {index > 0 && (
                            <span className="site-footer-separator" aria-hidden="true">·</span>
                        )}
                        <a
                            href={link.path}
                            target="_blank"
                            rel="noopener"
                        >
                            {link.logo}
                            {link.name}
                            {link.newTab && (
                                <svg
                                    className="site-footer-new-tab-icon"
                                    aria-hidden="true"
                                    viewBox="0 -960 960 960"
                                >
                                    <path d="M180-120q-24 0-42-18t-18-42v-600q0-24 18-42t42-18h279v60H180v600h600v-279h60v279q0 24-18 42t-42 18H180Zm202-219-42-43 398-398H519v-60h321v321h-60v-218L382-339Z" />
                                </svg>
                            )}
                        </a>
                    </span>
                ))}
            </span>
        </footer>
    );
}
