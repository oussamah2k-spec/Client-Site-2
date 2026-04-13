import { Trash2 } from "lucide-react";
import AdminCarForm from "../components/AdminCarForm";
import EmptyState from "../components/EmptyState";
import SEO from "../components/SEO";
import SectionHeading from "../components/SectionHeading";
import { siteConfig } from "../config/site";
import { deleteCar } from "../firebase/cars";
import useCars from "../hooks/useCars";

function formatPrice(price) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(Number(price) || 0);
}

export default function AdminPage() {
  const { cars, loading, error } = useCars();

  async function handleDelete(carId) {
    try {
      await deleteCar(carId);
    } catch (deleteError) {
      console.error("Failed to delete car:", deleteError);
      window.alert("Failed to delete the car. Check Firebase rules and connection.");
    }
  }

  return (
    <>
      <SEO
        title={`Admin Dashboard | ${siteConfig.brandName}`}
        description="Manage your rental fleet with add and delete actions powered by Firebase Realtime Database."
      />

      <section className="container page-hero page-hero-small">
        <SectionHeading
          eyebrow="Admin dashboard"
          title="Manage the live fleet from one page"
          description="Add new cars, delete outdated listings, and watch the public site update automatically."
        />
      </section>

      <section className="container admin-layout page-block">
        <AdminCarForm />

        <section className="admin-fleet-card glass-panel">
          <div className="admin-panel-heading admin-panel-heading-row">
            <div>
              <p className="section-eyebrow">Fleet inventory</p>
              <h2>All added cars</h2>
            </div>
            <span className="admin-count-pill">{cars.length} cars</span>
          </div>

          {loading ? <p className="admin-status-copy">Loading live fleet...</p> : null}
          {!loading && error ? <EmptyState title="Fleet unavailable" description={error} /> : null}

          {!loading && !error && cars.length > 0 ? (
            <div className="admin-fleet-list">
              {cars.map((car) => (
                <article key={car.id} className="admin-car-row">
                  <img src={car.imageUrl} alt={car.title} className="admin-car-thumb" loading="lazy" />

                  <div className="admin-car-copy">
                    <h3>{car.title}</h3>
                    <p>{car.description}</p>
                  </div>

                  <div className="admin-car-meta">
                    <strong>{formatPrice(car.price)} / day</strong>
                    <button type="button" className="admin-delete-button" onClick={() => handleDelete(car.id)}>
                      <Trash2 size={16} />
                      Delete
                    </button>
                  </div>
                </article>
              ))}
            </div>
          ) : null}

          {!loading && !error && cars.length === 0 ? (
            <EmptyState
              title="No cars in the fleet"
              description="Use the form to add the first car. It will appear here and on the public site immediately."
            />
          ) : null}
        </section>
      </section>
    </>
  );
}