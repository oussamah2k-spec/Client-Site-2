import { ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";
import CarCard from "../components/CarCard";
import ContactSection from "../components/ContactSection";
import EmptyState from "../components/EmptyState";
import HeroSection from "../components/HeroSection";
import LoadingState from "../components/LoadingState";
import SEO from "../components/SEO";
import SectionHeading from "../components/SectionHeading";
import { siteConfig } from "../config/site";
import useCars from "../hooks/useCars";

export default function HomePage() {
  const { cars, loading } = useCars();
  const featuredCars = cars.slice(0, 3);

  return (
    <>
      <SEO title={siteConfig.seo.defaultTitle} description={siteConfig.seo.defaultDescription} />

      <HeroSection />

      <section className="container highlights-section">
        <SectionHeading
          eyebrow="Why this build works"
          title="A premium front-end with an admin workflow behind it."
          description="Use the same structure across clients by changing content, branding, and Firebase keys in one place."
        />

        <div className="highlights-grid">
          {siteConfig.highlights.map((highlight) => (
            <article key={highlight.title} className="highlight-card glass-panel">
              <h3>{highlight.title}</h3>
              <p>{highlight.description}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="container fleet-preview-section">
        <SectionHeading
          eyebrow="Featured fleet"
          title="Showcase the cars clients are most likely to book first."
          description="The grid listens to Firebase in real time, so admin updates appear instantly on the website."
        />

        {loading ? <LoadingState label="Loading featured cars" /> : null}

        {!loading && featuredCars.length > 0 ? (
          <div className="cars-grid">
            {featuredCars.map((car) => (
              <CarCard key={car.id} car={car} />
            ))}
          </div>
        ) : null}

        {!loading && featuredCars.length === 0 ? (
          <EmptyState
            title="No cars added yet"
            description="Open the admin page, add your first car, and the fleet will appear here automatically."
          />
        ) : null}

        <div className="section-cta-row">
          <Link className="button-secondary" to="/cars">
            View all cars
            <ArrowRight size={18} />
          </Link>
        </div>
      </section>

      <ContactSection />
    </>
  );
}