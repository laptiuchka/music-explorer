import { Link } from 'react-router-dom';

export function NotFoundPage() {
  return (
    <section className="container" style={{ padding: '3rem 1.25rem' }}>
      <div className="async-state">
        <h1 style={{ fontSize: '3.2rem' }}>404</h1>
        <h3 className="async-state__title">Page Not Found</h3>
        <p className="async-state__description">
          The route you navigated to does not exist in MusicExplorer.
        </p>
        <Link to="/" className="btn btn--primary">
          Return to Catalog
        </Link>
      </div>
    </section>
  );
}