import "../styles/App.css";
import { memo, useCallback, useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { motion } from "framer-motion";
import { subscribeCarById } from "../firebase/cars";
import Navbar from "../components/Navbar";
import ProductGallery from "../components/ProductGallery";

const PLACEHOLDER_CAR_IMAGE = "https://placehold.co/1200x900/111111/ff2c2c?text=Car";
const RECENTLY_VIEWED_STORAGE_KEY = "car-rental-recently-viewed";
const WHATSAPP_NUMBER = "212781330622";
const DEFAULT_IMAGE_DESCRIPTIONS = [
  "Main car view",
  "Interior view",
  "Rear view",
  "Side view",
  "Dashboard",
];

function parsePriceNumber(priceValue) {
  const normalized = String(priceValue ?? "0").replace(/[^0-9.]/g, "");
  const parsed = Number.parseFloat(normalized);
  return Number.isFinite(parsed) ? parsed : 0;
}

function formatCurrency(value) {
  const amount = Number.isFinite(Number(value)) ? Number(value) : 0;
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 2,
  }).format(amount);
}

function parseStockQuantity(stockValue) {
  const parsedQuantity = Number.parseInt(String(stockValue ?? ""), 10);
  return Number.isFinite(parsedQuantity) ? Math.max(0, parsedQuantity) : null;
}

function isOutOfStock(stockValue) {
  const quantity = parseStockQuantity(stockValue);
  if (quantity !== null) {
    return quantity <= 0;
  }

  return String(stockValue ?? "").trim().toLowerCase().includes("out");
}

function getRoomTypeLabel(brandValue) {
  const normalized = String(brandValue || "").trim().toLowerCase();

  if (normalized === "iphone") {
    return "Sedan";
  }

  if (normalized === "samsung") {
    return "SUV";
  }

  if (normalized === "xiaomi") {
    return "Luxury";
  }

  return String(brandValue || "Sedan");
}

function toGalleryImage(entry, index, roomName) {
  const fallbackDescription = DEFAULT_IMAGE_DESCRIPTIONS[index] || `${roomName || "Room"} view ${index + 1}`;

  if (typeof entry === "string") {
    return {
      url: entry,
      description: fallbackDescription,
    };
  }

  if (entry && typeof entry === "object") {
    const normalizedUrl = String(entry.url || entry.imageUrl || entry.src || "").trim() || PLACEHOLDER_CAR_IMAGE;

    return {
      url: normalizedUrl,
      description: String(entry.description || fallbackDescription),
    };
  }

  return {
    url: PLACEHOLDER_CAR_IMAGE,
    description: fallbackDescription,
  };
}

function normalizePublicProduct(product, fallbackId, ownerId) {
  const normalizedId = String(product?.id || fallbackId || "");
  const normalizedImages = Array.isArray(product?.images)
    ? product.images
      .map((entry) => {
        if (typeof entry === "string") {
          const url = entry.trim();
          return url ? { url } : null;
        }

        if (entry && typeof entry === "object") {
          const url = String(entry.url || entry.imageUrl || entry.src || "").trim();
          if (!url) {
            return null;
          }

          return {
            url,
            description: String(entry.description || ""),
          };
        }

        return null;
      })
      .filter(Boolean)
    : [];
  const fallbackImage = product?.imageUrl || PLACEHOLDER_CAR_IMAGE;
  const images = normalizedImages.length > 0 ? normalizedImages : [{ url: fallbackImage }];

  return {
    id: normalizedId,
    ownerId: String(product?.ownerId || ""),
    routeKey: normalizedId,
    name: String(product?.name || "Untitled car"),
    price: String(product?.price || "0"),
    oldPrice: String(product?.oldPrice || ""),
    description: String(product?.description || "No description provided yet."),
    brand: String(product?.brand || product?.category || "Unknown brand"),
    imageUrl: images[0]?.url || PLACEHOLDER_CAR_IMAGE,
    images,
    featured: Boolean(product?.featured),
    stock: product?.stock || "Available",
    createdAt: product?.createdAt || 0,
    updatedAt: product?.updatedAt || 0,
  };
}

const DetailSkeleton = memo(function DetailSkeleton() {
  return (
    <section className="storefront-detail-layout panel storefront-detail-skeleton" aria-live="polite">
      <div className="storefront-skeleton-media storefront-detail-skeleton-media" />
      <div className="storefront-skeleton-body storefront-detail-skeleton-body">
        <span className="storefront-skeleton-pill" />
        <span className="storefront-skeleton-line medium" />
        <span className="storefront-skeleton-line short" />
        <span className="storefront-skeleton-line" />
        <span className="storefront-skeleton-line" />
        <span className="storefront-skeleton-line short" />
      </div>
    </section>
  );
});

function ProductDetails() {
  const { ownerId, productId, id } = useParams();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [cartMessage, setCartMessage] = useState("");
  const [activeTab, setActiveTab] = useState("description");
  const [checkInDate, setCheckInDate] = useState("");
  const [checkOutDate, setCheckOutDate] = useState("");
  const [bookingName, setBookingName] = useState("");
  const [bookingPhone, setBookingPhone] = useState("");
  const [bookingAddress, setBookingAddress] = useState("");

  // Auto-clear booking error message after 6 seconds
  useEffect(() => {
    if (!cartMessage) return undefined;
    const timer = window.setTimeout(() => setCartMessage(""), 6000);
    return () => window.clearTimeout(timer);
  }, [cartMessage]);

  useEffect(() => {
    setLoading(true);
    setError("");

    // Support both old route format /product/:ownerId/:productId and new /product/:id
    const carDocId = String(id || productId || "").trim();
    if (!carDocId) {
      setProduct(null);
      setLoading(false);
      return undefined;
    }

    const unsubscribe = subscribeCarById(
      carDocId,
      (carData) => {
        try {
          if (!carData) {
            setProduct(null);
            setLoading(false);
            return;
          }

          setProduct(normalizePublicProduct(carData, carDocId, ownerId));
          setLoading(false);
        } catch (processingError) {
          console.error("Failed to parse car details:", processingError);
          setProduct(null);
          setError("We could not process this car right now.");
          setLoading(false);
        }
      },
      (loadError) => {
        console.error("Failed to load car details:", loadError);
        setError("We could not load this car right now.");
        setProduct(null);
        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, [id, ownerId, productId]);

  useEffect(() => {
    setActiveTab("description");
  }, [product?.id]);

  useEffect(() => {
    if (!product || typeof window === "undefined") {
      return;
    }

    const safeId = `${product.ownerId}__${product.id}`;

    try {
      const raw = window.localStorage.getItem(RECENTLY_VIEWED_STORAGE_KEY);
      const current = raw ? JSON.parse(raw) : [];
      const list = Array.isArray(current) ? current : [];
      const next = [safeId, ...list.filter((entryId) => entryId !== safeId)].slice(0, 12);
      window.localStorage.setItem(RECENTLY_VIEWED_STORAGE_KEY, JSON.stringify(next));
    } catch (storageError) {
      console.error("Could not persist recently viewed cars:", storageError);
    }
  }, [product]);

  const productStock = useMemo(() => parseStockQuantity(product?.stock), [product?.stock]);
  const outOfStock = useMemo(() => isOutOfStock(product?.stock), [product?.stock]);
  const priceNumber = useMemo(() => parsePriceNumber(product?.price), [product?.price]);
  const oldPriceNumber = useMemo(() => parsePriceNumber(product?.oldPrice), [product?.oldPrice]);
  const bookingDays = useMemo(() => {
    if (!checkInDate || !checkOutDate) {
      return 0;
    }

    const start = new Date(checkInDate);
    const end = new Date(checkOutDate);

    if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) {
      return 0;
    }

    const days = Math.ceil((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24));
    return days > 0 ? days : 0;
  }, [checkInDate, checkOutDate]);
  const bookingTotalPrice = useMemo(() => priceNumber * bookingDays, [priceNumber, bookingDays]);
  const pickupDateValue = checkInDate;
  const returnDateValue = checkOutDate;

  const handleWhatsAppBooking = useCallback(() => {
    const normalizedName = bookingName.trim();
    const normalizedPhone = bookingPhone.trim();
    const normalizedAddress = bookingAddress.trim();

    if (!normalizedName || !normalizedPhone || !normalizedAddress || !checkInDate || !checkOutDate) {
      alert("Please fill all fields");
      return;
    }

    if (!normalizedName) {
      setCartMessage("Please enter your name.");
      return;
    }

    if (!normalizedPhone) {
      setCartMessage("Please enter your phone number.");
      return;
    }

    if (!checkInDate) {
      setCartMessage("Please select a pick-up date.");
      return;
    }

    if (!checkOutDate) {
      setCartMessage("Please select a return date.");
      return;
    }

    if (new Date(checkOutDate) <= new Date(checkInDate)) {
      setCartMessage("Return date must be after pick-up date.");
      return;
    }

    if (bookingTotalPrice <= 0) {
      setCartMessage("Select dates first to calculate total price.");
      return;
    }

    setCartMessage("");

    const message = `
🚗 Booking Request

Car: ${product?.name || "N/A"}
Name: ${normalizedName}
Phone: ${normalizedPhone}
Address: ${normalizedAddress}
Pickup: ${checkInDate}
Return: ${checkOutDate}
Days: ${bookingDays}
Total: ${formatCurrency(bookingTotalPrice)}
`.trim();

    const whatsappUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
    window.open(whatsappUrl, "_blank", "noopener,noreferrer");
  }, [bookingAddress, bookingDays, bookingName, bookingPhone, bookingTotalPrice, checkInDate, checkOutDate, product?.name]);

  if (loading) {
    return (
      <main className="storefront-shell">
        <Navbar compact />
        <DetailSkeleton />
      </main>
    );
  }

  if (error) {
    return (
      <main className="storefront-shell">
        <section className="storefront-state panel" aria-live="polite">
          <p className="storefront-state-icon">!</p>
          <h2>Unable to load car</h2>
          <p>{error}</p>
          <Link className="ghost-btn storefront-secondary-btn" to="/">
            Back to car rental
          </Link>
        </section>
      </main>
    );
  }

  if (!product) {
    return (
      <main className="storefront-shell">
        <section className="storefront-state panel" aria-live="polite">
          <h2>Car not found</h2>
          <p>The item may have been removed or is no longer published.</p>
          <Link className="ghost-btn storefront-secondary-btn" to="/">
            Back to car rental
          </Link>
        </section>
      </main>
    );
  }

  const hasDiscount = oldPriceNumber > 0 && oldPriceNumber > priceNumber;
  const carTypeLabel = getRoomTypeLabel(product.brand);
  const stockLabel = outOfStock
    ? "Out of stock"
    : productStock !== null && productStock < 5
      ? `Only ${productStock} left`
      : "In stock";
  const galleryImages = (Array.isArray(product.images) && product.images.length > 0
    ? product.images
    : [product.imageUrl || PLACEHOLDER_CAR_IMAGE])
    .map((entry, index) => toGalleryImage(entry, index, product.name));
  const bookingsThisMonth = 8 + ((product.name.length + String(product.id).length) % 29);
  const productReviews = [
    { id: "r1", user: "Nadia", rating: 5, comment: "The car was spotless and pickup was very smooth." },
    { id: "r2", user: "Karim", rating: 4, comment: "Excellent condition and perfect for business trips." },
    { id: "r3", user: "Lina", rating: 5, comment: "Great car and exactly as shown in the listing." },
  ];
  const specRows = [
    ["Car type", carTypeLabel],
    ["Availability", stockLabel],
    ["Owner", product.ownerId || "Rental host"],
    ["Status", product.featured ? "Featured" : "Standard listing"],
  ];

  return (
    <motion.main
      className="storefront-shell storefront-detail-shell"
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, ease: "easeOut" }}
    >
      <Navbar compact />

      <section className="storefront-detail-breadcrumbs">
        <Link className="ghost-btn storefront-secondary-btn storefront-back-btn" to="/store">
          ← Back to car rental
        </Link>
        <Link to="/store">Car Rental</Link>
        <span>/</span>
        <span>{product.name}</span>
      </section>

      <section className="storefront-detail-layout car-details panel">
        <div className="storefront-detail-left car-gallery">
          <ProductGallery
            images={galleryImages}
            productName={product.name}
            placeholderImage={PLACEHOLDER_CAR_IMAGE}
            enableFullscreen
            enableZoom
            showNavigation
          />

          <div className="storefront-detail-copy car-info">
          <div className="storefront-card-meta">
            <span className="storefront-brand-pill">{carTypeLabel}</span>
            {product.featured ? <span className="storefront-featured-badge inline">Featured</span> : null}
          </div>

          <h1>{product.name}</h1>
          <p className="storefront-rating" aria-label="Rated 4.7 out of 5 stars">★★★★☆ <span>4.7</span></p>
          <p className="storefront-sales-signal">{bookingsThisMonth} people booked this month</p>
          {!outOfStock && productStock !== null && productStock <= 5 ? (
            <p className="storefront-urgency">Only {productStock} left - order soon</p>
          ) : null}
          <p className="storefront-detail-description">{product.description}</p>

          <div className="storefront-detail-pricing">
            <span>Price per day</span>
            <strong className="storefront-price">{formatCurrency(priceNumber)}</strong>
            {hasDiscount ? <span className="storefront-old-price">{formatCurrency(oldPriceNumber)}</span> : null}
          </div>

          <div className="storefront-detail-panel">
            <div>
              <span>Status</span>
              <strong className={`storefront-stock-state ${outOfStock ? "is-out" : "is-in"}`}>{stockLabel}</strong>
            </div>
            <div>
              <span>Car type</span>
              <strong>{carTypeLabel}</strong>
            </div>
            <div>
              <span>Host</span>
              <strong>{product.ownerId || "Rental host"}</strong>
            </div>
          </div>

          <section className="storefront-detail-tabs" aria-label="Car details tabs">
            <div className="storefront-tab-list" role="tablist">
              <button type="button" className={activeTab === "description" ? "active" : ""} onClick={() => setActiveTab("description")}>Description</button>
              <button type="button" className={activeTab === "specs" ? "active" : ""} onClick={() => setActiveTab("specs")}>Specs</button>
              <button type="button" className={activeTab === "reviews" ? "active" : ""} onClick={() => setActiveTab("reviews")}>Reviews</button>
            </div>

            <div className="storefront-tab-panel">
              {activeTab === "description" ? (
                <p>{product.description}</p>
              ) : null}

              {activeTab === "specs" ? (
                <ul className="storefront-spec-list">
                  {specRows.map(([label, value]) => (
                    <li key={label}><span>{label}</span><strong>{value}</strong></li>
                  ))}
                </ul>
              ) : null}

              {activeTab === "reviews" ? (
                <div className="storefront-review-list">
                  {productReviews.map((review) => (
                    <article key={review.id}>
                      <p className="storefront-rating">{"★".repeat(review.rating)}{"☆".repeat(5 - review.rating)}</p>
                      <p>{review.comment}</p>
                      <strong>{review.user}</strong>
                    </article>
                  ))}
                </div>
              ) : null}
            </div>
          </section>
          </div>
        </div>

        <aside className="storefront-booking-card panel" aria-label="Booking card">
          <div className="storefront-booking-hero">
            <h2>{product.name}</h2>
            <p>Premium experience. Fast booking. No hassle.</p>
            <div className="storefront-booking-badges" aria-label="Premium badges">
              <span>✔ Verified</span>
              <span>✔ Instant booking</span>
              <span>✔ Best price</span>
            </div>
          </div>

          <div className="storefront-booking-head">
            <h2>Booking</h2>
            <p className="storefront-booking-name">{product.name}</p>
            <p className="storefront-booking-rate">{formatCurrency(priceNumber)} / day</p>
            <p className="storefront-fast-cta">Book in less than 60 seconds</p>
          </div>

          <div className="storefront-booking-inputs" aria-label="Car booking details">
            <label className="storefront-field">
              <span className="storefront-field-label">Name</span>
              <input
                type="text"
                value={bookingName}
                onChange={(event) => setBookingName(event.target.value)}
                placeholder="Your full name"
              />
            </label>
            <label className="storefront-field">
              <span className="storefront-field-label">Phone</span>
              <input
                type="tel"
                value={bookingPhone}
                onChange={(event) => setBookingPhone(event.target.value)}
                placeholder="+212..."
              />
            </label>
            <label className="storefront-field">
              <span className="storefront-field-label">Address</span>
              <input
                type="text"
                value={bookingAddress}
                onChange={(event) => setBookingAddress(event.target.value)}
                placeholder="Your address"
              />
            </label>
            <div className="storefront-date-row">
              <label className="storefront-field">
                <span className="storefront-field-label">Pick-up date</span>
                <input
                  type="date"
                  value={pickupDateValue}
                  onChange={(event) => setCheckInDate(event.target.value)}
                />
              </label>
              <label className="storefront-field">
                <span className="storefront-field-label">Return date</span>
                <input
                  type="date"
                  value={returnDateValue}
                  onChange={(event) => setCheckOutDate(event.target.value)}
                  min={pickupDateValue || undefined}
                />
              </label>
            </div>
          </div>

          <div className="storefront-booking-total" aria-live="polite">
            <span>Total price</span>
            <strong>{bookingDays > 0 ? formatCurrency(bookingTotalPrice) : "Select dates"}</strong>
            {bookingDays > 0 ? <small>{bookingDays} day{bookingDays > 1 ? "s" : ""}</small> : null}
          </div>

          {/* Inline error — placed directly above the action buttons so it is always visible */}
          {cartMessage ? (
            <div className="booking-inline-error" role="alert" aria-live="polite">
              <span aria-hidden="true">⚠</span>
              {cartMessage}
            </div>
          ) : null}

          <div className="storefront-detail-actions">
            <button
              type="button"
              className="whatsapp-btn"
              onClick={handleWhatsAppBooking}
              disabled={outOfStock}
            >
              {outOfStock ? "Unavailable" : "WhatsApp Booking"}
            </button>
          </div>

          <div className="storefront-detail-trust" aria-label="Trust badges">
            <span>✔ Secure booking</span>
            <span>✔ WhatsApp support</span>
            <span>✔ Fast pickup</span>
          </div>

          <section className="storefront-why-choose" aria-label="Why choose us">
            <h3>Why choose us</h3>
            <ul>
              <li>✔ No hidden fees</li>
              <li>✔ Instant confirmation</li>
              <li>✔ WhatsApp support 24/7</li>
            </ul>
          </section>

        </aside>
      </section>

    </motion.main>
  );
}

export default ProductDetails;