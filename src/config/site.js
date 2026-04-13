export const siteConfig = {
  brandName: "Gimelli Drive",
  brandTagline: "Premium car rental website template built for modern agencies.",
  location: "Casablanca, Morocco",
  phoneDisplay: "+212 6 12 34 56 78",
  whatsappNumber: "212612345678",
  email: "hello@gimellidrive.com",
  seo: {
    siteUrl: "https://gimelli-drive.vercel.app",
    defaultTitle: "Gimelli Drive | Premium Car Rental",
    defaultDescription:
      "Premium car rental website powered by React and Firebase with real-time fleet updates and a clean admin dashboard.",
    defaultImage:
      "https://images.unsplash.com/photo-1492144534655-ae79c964c9d7?auto=format&fit=crop&w=1600&q=80",
  },
  hero: {
    eyebrow: "Professional Car Rental Platform",
    title: "Drive the right car for every client, trip, and season.",
    description:
      "A polished, responsive rental experience with instant fleet updates, clear pricing, and a back office your team can manage in minutes.",
    primaryCta: "Explore Cars",
    secondaryCta: "Talk on WhatsApp",
    backgroundImage:
      "https://images.unsplash.com/photo-1494976388531-d1058494cdd8?auto=format&fit=crop&w=2000&q=80",
  },
  stats: [
    { value: "24/7", label: "Client support" },
    { value: "Real-time", label: "Fleet sync" },
    { value: "Deploy-ready", label: "For Vercel" },
  ],
  highlights: [
    {
      title: "Curated premium fleet",
      description: "Present economy, SUV, and luxury cars with the same premium visual system.",
    },
    {
      title: "Realtime availability",
      description: "Every car card and admin update syncs instantly through Firebase Realtime Database.",
    },
    {
      title: "WhatsApp-first booking",
      description: "Turn high-intent visitors into leads with one-tap WhatsApp contact from every detail page.",
    },
  ],
  benefits: [
    "Responsive layout for mobile, tablet, and desktop",
    "Reusable content and Firebase configuration for future clients",
    "Admin panel for adding and deleting cars without code changes",
  ],
};

export function buildWhatsAppLink(message = "Hello, I would like to book a car.") {
  return `https://wa.me/${siteConfig.whatsappNumber}?text=${encodeURIComponent(message)}`;
}