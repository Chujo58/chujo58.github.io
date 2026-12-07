import { HeroCarousel } from "../components/PhotoCarousel";
import AboutMe from "../components/ShortAboutMe";

function HomePage() {
    return (
        // Header with name and some details about me
        <>
            <AboutMe />
            <div className="wiggly-divider"></div>
            <HeroCarousel />
        </>
        // List of the projects in Cards.
    );
}

export default HomePage;
