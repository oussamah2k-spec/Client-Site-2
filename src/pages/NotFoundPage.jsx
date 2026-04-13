import { Link } from "react-router-dom";
import EmptyState from "../components/EmptyState";
import SEO from "../components/SEO";

export default function NotFoundPage() {
  return (
    <section className="container page-block">
      <SEO title="Page not found" description="The page you requested does not exist." />
      <EmptyState title="Page not found" description="The route you requested does not exist in this rental template." />
      <div className="section-cta-row">
        <Link className="button-primary" to="/">
          Return home
        </Link>
      </div>
    </section>
  );
}