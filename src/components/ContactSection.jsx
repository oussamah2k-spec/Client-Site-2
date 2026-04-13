import { Mail, MapPin, MessageCircle, Phone } from "lucide-react";
import { buildWhatsAppLink, siteConfig } from "../config/site";
import SectionHeading from "./SectionHeading";

export default function ContactSection() {
  return (
    <section className="contact-section container" id="contact">
      <SectionHeading
        eyebrow="Contact"
        title="Talk to your next client in one tap."
        description="Keep the contact flow simple: phone, email, location, and a clear WhatsApp booking action."
      />

      <div className="contact-grid">
        <article className="contact-card glass-panel">
          <Phone size={18} />
          <h3>Phone</h3>
          <a href={`tel:${siteConfig.phoneDisplay.replace(/\s+/g, "")}`}>{siteConfig.phoneDisplay}</a>
        </article>

        <article className="contact-card glass-panel">
          <Mail size={18} />
          <h3>Email</h3>
          <a href={`mailto:${siteConfig.email}`}>{siteConfig.email}</a>
        </article>

        <article className="contact-card glass-panel">
          <MapPin size={18} />
          <h3>Location</h3>
          <p>{siteConfig.location}</p>
        </article>

        <article className="contact-card contact-card-accent">
          <MessageCircle size={18} />
          <h3>WhatsApp booking</h3>
          <p>Send availability requests and booking details directly to your team.</p>
          <a href={buildWhatsAppLink("Hello, I want to rent one of your cars.")} target="_blank" rel="noreferrer">
            Start chat
          </a>
        </article>
      </div>
    </section>
  );
}