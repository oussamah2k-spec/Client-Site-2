const WHATSAPP_NUMBER = "212781330622";

function parsePrice(value) {
  const numeric = Number.parseFloat(String(value ?? "").replace(/[^0-9.]/g, ""));
  return Number.isFinite(numeric) ? numeric : 0;
}

function formatPricePerDay(value) {
  const price = parsePrice(value);
  return `$${price}/day`;
}

function formatDate(value) {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return String(value);
  }

  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(date);
}

export function buildWhatsAppBookingMessage(car) {
  const carName = String(car?.name || car?.carName || "N/A");
  const pricePerDay = formatPricePerDay(car?.price);
  const pickupDate = formatDate(car?.pickupDate || car?.startDate || car?.checkInDate || car?.checkIn);
  const returnDate = formatDate(car?.returnDate || car?.endDate || car?.checkOutDate || car?.checkOut);

  const lines = [
    "🚗 Booking Request",
    "",
    `Car: ${carName}`,
    `Price: ${pricePerDay}`,
  ];

  if (pickupDate) {
    lines.push(`Pick-up: ${pickupDate}`);
  }

  if (returnDate) {
    lines.push(`Return: ${returnDate}`);
  }

  lines.push("", "I want to book this car.");

  return lines.join("\n");
}

export function handleWhatsApp(car) {
  const message = buildWhatsAppBookingMessage(car);
  const url = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;

  if (typeof window !== "undefined") {
    window.open(url, "_blank", "noopener,noreferrer");
  }

  return url;
}
