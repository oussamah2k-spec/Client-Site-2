const functions = require("firebase-functions");
const admin = require("firebase-admin");
const {Resend} = require("resend");

admin.initializeApp();

const RESEND_API_KEY = process.env.RESEND_API_KEY || "re_U2qVX2tp_3eqDuKLCedVeTMLQv1XXLLDD";
const resend = new Resend(RESEND_API_KEY);

const ADMIN_EMAIL = "cgbt72549@gmail.com";
const FROM_EMAIL = "onboarding@resend.dev";
const ADMIN_SUBJECT = "🚗 New Booking Received";

function toSafeString(value, fallback = "N/A") {
  if (value === null || value === undefined) return fallback;
  const str = String(value).trim();
  return str.length ? str : fallback;
}

function formatCurrency(value) {
  const numeric = Number(value);
  if (!Number.isFinite(numeric)) return "N/A";
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 2,
  }).format(numeric);
}

function formatDate(value) {
  if (!value) return "N/A";

  if (typeof value?.toDate === "function") {
    return value.toDate().toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  }

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return toSafeString(value);

  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function resolveBookingDetails(bookingId, booking) {
  const customerName =
    booking.name ||
    booking.userName ||
    booking.customerName ||
    "N/A";

  const phone = booking.phone || booking.phoneNumber || "N/A";
  const carName =
    booking.carName ||
    booking.car?.name ||
    booking.vehicleName ||
    "N/A";

  const totalPriceRaw =
    booking.totalPrice ??
    booking.total ??
    booking.amount ??
    booking.price;

  const startDateRaw =
    booking.startDate ??
    booking.checkIn ??
    booking.pickupDate;

  const endDateRaw =
    booking.endDate ??
    booking.checkOut ??
    booking.returnDate;

  return {
    bookingId: toSafeString(bookingId),
    customerName: toSafeString(customerName),
    phone: toSafeString(phone),
    carName: toSafeString(carName),
    totalPrice: formatCurrency(totalPriceRaw),
    startDate: formatDate(startDateRaw),
    endDate: formatDate(endDateRaw),
  };
}

function buildBookingEmailHtml(details) {
  return `
    <div style="background:#f6f8fb;padding:24px;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Arial,sans-serif;color:#0f172a;">
      <div style="max-width:640px;margin:0 auto;background:#ffffff;border:1px solid #e2e8f0;border-radius:14px;overflow:hidden;box-shadow:0 8px 24px rgba(2, 6, 23, 0.08);">
        <div style="padding:18px 24px;background:linear-gradient(120deg,#0f172a,#1e293b);color:#ffffff;">
          <h2 style="margin:0;font-size:22px;line-height:1.2;">🚗 New Booking Received</h2>
          <p style="margin:6px 0 0;font-size:14px;opacity:.9;">A new booking has been added to Firestore.</p>
        </div>
        <div style="padding:20px 24px;">
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-collapse:collapse;">
            <tr>
              <td style="padding:10px 0;border-bottom:1px solid #eef2f7;color:#475569;width:42%;">Customer Name</td>
              <td style="padding:10px 0;border-bottom:1px solid #eef2f7;font-weight:600;">${details.customerName}</td>
            </tr>
            <tr>
              <td style="padding:10px 0;border-bottom:1px solid #eef2f7;color:#475569;">Phone</td>
              <td style="padding:10px 0;border-bottom:1px solid #eef2f7;font-weight:600;">${details.phone}</td>
            </tr>
            <tr>
              <td style="padding:10px 0;border-bottom:1px solid #eef2f7;color:#475569;">Car Name</td>
              <td style="padding:10px 0;border-bottom:1px solid #eef2f7;font-weight:600;">${details.carName}</td>
            </tr>
            <tr>
              <td style="padding:10px 0;border-bottom:1px solid #eef2f7;color:#475569;">Total Price</td>
              <td style="padding:10px 0;border-bottom:1px solid #eef2f7;font-weight:600;">${details.totalPrice}</td>
            </tr>
            <tr>
              <td style="padding:10px 0;border-bottom:1px solid #eef2f7;color:#475569;">Booking ID</td>
              <td style="padding:10px 0;border-bottom:1px solid #eef2f7;"><code style="background:#f1f5f9;padding:3px 8px;border-radius:6px;">${details.bookingId}</code></td>
            </tr>
            <tr>
              <td style="padding:10px 0;border-bottom:1px solid #eef2f7;color:#475569;">Start Date</td>
              <td style="padding:10px 0;border-bottom:1px solid #eef2f7;font-weight:600;">${details.startDate}</td>
            </tr>
            <tr>
              <td style="padding:10px 0;color:#475569;">End Date</td>
              <td style="padding:10px 0;font-weight:600;">${details.endDate}</td>
            </tr>
          </table>
        </div>
      </div>
    </div>
  `;
}

function createAdminEmailPayload(details) {
  return {
    from: FROM_EMAIL,
    to: [ADMIN_EMAIL],
    subject: ADMIN_SUBJECT,
    html: buildBookingEmailHtml(details),
  };
}

exports.sendBookingNotification = functions.firestore
    .document("bookings/{bookingId}")
    .onCreate(async (snapshot, context) => {
      const bookingId = context.params.bookingId;
      const booking = snapshot.data() || {};

      try {
        const details = resolveBookingDetails(bookingId, booking);
        const adminEmailPayload = createAdminEmailPayload(details);

        const {data, error} = await resend.emails.send(adminEmailPayload);

        if (error) {
          functions.logger.error("Resend email failed", {
            bookingId,
            resendError: error,
          });
          return;
        }

        functions.logger.info("Booking notification email sent", {
          bookingId,
          resendId: data?.id || null,
          recipient: ADMIN_EMAIL,
        });
      } catch (err) {
        functions.logger.error("Error sending booking notification", {
          bookingId,
          errorMessage: err?.message || String(err),
          errorStack: err?.stack || null,
        });
      }
    });