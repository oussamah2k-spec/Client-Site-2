import { Link } from "react-router-dom";
import { ArrowUpRight, Gauge, Wallet } from "lucide-react";

function formatPrice(price) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(Number(price) || 0);
}

export default function CarCard({ car }) {
  return (
    <article className="car-card">
      <div className="car-card-image-wrap">
        <img src={car.imageUrl} alt={car.title} className="car-card-image" loading="lazy" />
      </div>

      <div className="car-card-body">
        <div className="car-card-meta-row">
          <span className="car-meta-pill">
            <Gauge size={14} />
            Ready to rent
          </span>
          <span className="car-price-pill">
            <Wallet size={14} />
            {formatPrice(car.price)} / day
          </span>
        </div>

        <h3>{car.title}</h3>
        <p>{car.description}</p>

        <Link className="car-card-link" to={`/cars/${car.id}`}>
          View details
          <ArrowUpRight size={16} />
        </Link>
      </div>
    </article>
  );
}