import { useState } from "react";
import { Link, NavLink } from "react-router-dom";
import { Menu, PhoneCall, ShieldCheck, X } from "lucide-react";
import { buildWhatsAppLink, siteConfig } from "../config/site";

const navigation = [
  { label: "Home", to: "/" },
  { label: "Cars", to: "/cars" },
  { label: "Admin", to: "/admin" },
];

function NavLinks({ onNavigate }) {
  return navigation.map((item) => (
    <NavLink
      key={item.to}
      to={item.to}
      className={({ isActive }) => `site-nav-link${isActive ? " is-active" : ""}`}
      onClick={onNavigate}
    >
      {item.label}
    </NavLink>
  ));
}

export default function Layout({ children }) {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <div className="site-shell">
      <header className="site-header">
        <div className="site-header-inner">
          <Link className="brand-mark" to="/">
            <span className="brand-mark-chip">GD</span>
            <span>
              <strong>{siteConfig.brandName}</strong>
              <small>{siteConfig.location}</small>
            </span>
          </Link>

          <nav className="site-nav desktop-nav" aria-label="Primary navigation">
            <NavLinks />
          </nav>

          <div className="site-header-actions desktop-nav">
            <a className="site-contact-pill" href={buildWhatsAppLink("Hello, I need a car rental quote.")} target="_blank" rel="noreferrer">
              <PhoneCall size={16} />
              WhatsApp
            </a>
          </div>

          <button
            type="button"
            className="mobile-menu-toggle"
            aria-label={menuOpen ? "Close navigation" : "Open navigation"}
            onClick={() => setMenuOpen((current) => !current)}
          >
            {menuOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>

        {menuOpen ? (
          <div className="mobile-nav-panel">
            <nav className="site-nav mobile-nav" aria-label="Mobile navigation">
              <NavLinks onNavigate={() => setMenuOpen(false)} />
            </nav>
            <a
              className="mobile-nav-cta"
              href={buildWhatsAppLink("Hello, I need a car rental quote.")}
              target="_blank"
              rel="noreferrer"
              onClick={() => setMenuOpen(false)}
            >
              Contact on WhatsApp
            </a>
          </div>
        ) : null}
      </header>

      <main>{children}</main>

      <footer className="site-footer">
        <div>
          <p className="footer-kicker">Reusable rental template</p>
          <h2>{siteConfig.brandName}</h2>
          <p className="footer-copy">Swap the Firebase config, update the content file, and reuse the project for the next client.</p>
        </div>

        <div className="footer-contact-grid">
          <a href={`tel:${siteConfig.phoneDisplay.replace(/\s+/g, "")}`}>{siteConfig.phoneDisplay}</a>
          <a href={`mailto:${siteConfig.email}`}>{siteConfig.email}</a>
          <a href={buildWhatsAppLink()} target="_blank" rel="noreferrer">WhatsApp booking</a>
          <span className="footer-trust">
            <ShieldCheck size={16} />
            Ready for deployment
          </span>
        </div>
      </footer>

      <a className="floating-whatsapp" href={buildWhatsAppLink()} target="_blank" rel="noreferrer" aria-label="Open WhatsApp booking">
        <PhoneCall size={18} />
        Book now
      </a>
    </div>
  );
}