import { ArrowLeft, BadgeDollarSign, MessageCircleMore } from "lucide-react";
import { Link, useParams } from "react-router-dom";
import ContactSection from "../components/ContactSection";
import EmptyState from "../components/EmptyState";
import LoadingState from "../components/LoadingState";
import SEO from "../components/SEO";
import { buildWhatsAppLink, siteConfig } from "../config/site";
import useCar from "../hooks/useCar";

function formatPrice(price) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(Number(price) || 0);
}

export default function CarDetailsPage() {
  const { carId } = useParams();
  const { car, loading, error } = useCar(carId);

  if (loading) {
    return <LoadingState fullScreen label="Loading car details" />;
  }

  if (!car) {
    return (
      <section className="container page-block">
        <EmptyState title="Car not found" description={error || "This listing does not exist anymore."} />
      </section>
    );
  }

  const message = `Hello, I want to rent the ${car.title} for ${formatPrice(car.price)} per day.`;

  return (
    <>
      <SEO
        title={`${car.title} | ${siteConfig.brandName}`}
        description={car.description}
        image={car.imageUrl}
      />

      <section className="container car-details-section page-block">
        <Link className="back-link" to="/cars">
          <ArrowLeft size={16} />
          Back to cars
        </Link>

        <div className="car-details-grid">
          <div className="car-details-media glass-panel">
            <img src={car.imageUrl} alt={car.title} className="car-details-image" />
          </div>

          <div className="car-details-sidebar">
            <div className="car-details-card glass-panel">
              <p className="section-eyebrow">Car details</p>
              <h1>{car.title}</h1>
              <div className="detail-price-row">
                <span>
                  <BadgeDollarSign size={18} />
                  {formatPrice(car.price)} / day
                </span>
              </div>
              <p className="car-details-description">{car.description}</p>

              <a className="button-primary details-whatsapp-button" href={buildWhatsAppLink(message)} target="_blank" rel="noreferrer">
                <MessageCircleMore size={18} />
                Contact on WhatsApp
              </a>
            </div>

            <div className="car-details-card glass-panel">
              <h2>Why clients convert here</h2>
              <ul className="detail-list">
                <li>Clear daily price presentation</li>
                <li>Fast mobile-first booking action</li>
                <li>Instant updates from the admin dashboard</li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      <ContactSection />
    </>
  );
}