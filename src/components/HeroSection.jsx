import { ArrowRight, ShieldCheck, Sparkles } from "lucide-react";
import { Link } from "react-router-dom";
import { buildWhatsAppLink, siteConfig } from "../config/site";

export default function HeroSection() {
  return (
    <section className="hero-section">
      <div className="hero-backdrop" style={{ backgroundImage: `url(${siteConfig.hero.backgroundImage})` }} />
      <div className="hero-overlay" />

      <div className="hero-content container">
        <div className="hero-copy">
          <span className="eyebrow-pill">
            <Sparkles size={15} />
            {siteConfig.hero.eyebrow}
          </span>
          <h1>{siteConfig.hero.title}</h1>
          <p>{siteConfig.hero.description}</p>

          <div className="hero-actions">
            <Link className="button-primary" to="/cars">
              {siteConfig.hero.primaryCta}
              <ArrowRight size={18} />
            </Link>
            <a className="button-secondary" href={buildWhatsAppLink("Hello, I want to reserve a car.")} target="_blank" rel="noreferrer">
              {siteConfig.hero.secondaryCta}
            </a>
          </div>

          <div className="hero-trust-row">
            {siteConfig.stats.map((stat) => (
              <div key={stat.label} className="hero-stat-card">
                <strong>{stat.value}</strong>
                <span>{stat.label}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="hero-panel glass-panel">
          <div className="hero-panel-badge">
            <ShieldCheck size={16} />
            Rental-grade admin workflow
          </div>
          <h2>Built to convert visitors into WhatsApp leads.</h2>
          <p>
            Fast browsing, real-time fleet updates, and a clean dashboard for your team to manage every car listing.
          </p>
          <ul className="hero-checklist">
            {siteConfig.benefits.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}