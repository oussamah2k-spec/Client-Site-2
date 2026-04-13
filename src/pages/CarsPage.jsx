import { useDeferredValue, useMemo, useState } from "react";
import CarCard from "../components/CarCard";
import ContactSection from "../components/ContactSection";
import EmptyState from "../components/EmptyState";
import LoadingState from "../components/LoadingState";
import SEO from "../components/SEO";
import SectionHeading from "../components/SectionHeading";
import { siteConfig } from "../config/site";
import useCars from "../hooks/useCars";

export default function CarsPage() {
  const { cars, loading, error } = useCars();
  const [search, setSearch] = useState("");
  const deferredSearch = useDeferredValue(search);

  const filteredCars = useMemo(() => {
    const query = deferredSearch.trim().toLowerCase();

    if (!query) {
      return cars;
    }

    return cars.filter((car) => {
      return [car.title, car.description].some((value) => value.toLowerCase().includes(query));
    });
  }, [cars, deferredSearch]);

  return (
    <>
      <SEO
        title={`All Cars | ${siteConfig.brandName}`}
        description="Browse the full rental fleet with real-time updates from Firebase."
      />

      <section className="page-hero page-hero-small container">
        <SectionHeading
          eyebrow="Fleet"
          title="Cars listing page"
          description="Every listing below is read live from Firebase Realtime Database."
        />

        <div className="fleet-toolbar glass-panel">
          <label className="search-field">
            <span>Search cars</span>
            <input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search by title or description"
            />
          </label>
          <div className="fleet-toolbar-summary">
            <strong>{filteredCars.length}</strong>
            <span>cars available</span>
          </div>
        </div>
      </section>

      <section className="container">
        {loading ? <LoadingState label="Loading cars" /> : null}
        {!loading && error ? <EmptyState title="Fleet unavailable" description={error} /> : null}

        {!loading && !error && filteredCars.length > 0 ? (
          <div className="cars-grid">
            {filteredCars.map((car) => (
              <CarCard key={car.id} car={car} />
            ))}
          </div>
        ) : null}

        {!loading && !error && filteredCars.length === 0 ? (
          <EmptyState
            title="No matching cars"
            description="Try another search term or add new cars from the admin page."
          />
        ) : null}
      </section>

      <ContactSection />
    </>
  );
}