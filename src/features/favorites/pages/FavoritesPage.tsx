import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { TrackCard } from '../../tracks/ui/TrackCard';
import { useFavoritesStore } from '../model/useFavoritesStore';
import './FavoritesPage.scss';

export function FavoritesPage() {
  const favorites = useFavoritesStore((state) => state.favorites);
  const clearFavorites = useFavoritesStore((state) => state.clearFavorites);
  const [filterText, setFilterText] = useState('');

  const filteredFavorites = useMemo(() => {
    const query = filterText.trim().toLowerCase();
    if (!query) return favorites;
    return favorites.filter(
      (track) =>
        track.title.toLowerCase().includes(query) ||
        track.artistName.toLowerCase().includes(query)
    );
  }, [favorites, filterText]);

  return (
    <section className="favorites-page">
      <div className="container">
        <div className="favorites-page__header">
          <h1 className="favorites-page__title">Favorite Tracks ({favorites.length})</h1>

          {favorites.length > 0 && (
            <div className="favorites-page__actions">
              <input
                type="search"
                className="favorites-page__search"
                placeholder="Filter favorites..."
                value={filterText}
                onChange={(e) => setFilterText(e.target.value)}
                aria-label="Filter favorite tracks"
              />
              <button
                type="button"
                className="btn btn--danger btn--sm"
                onClick={clearFavorites}
              >
                Clear All
              </button>
            </div>
          )}
        </div>

        {favorites.length === 0 ? (
          <div className="async-state">
            <h3 className="async-state__title">No favorite tracks yet</h3>
            <p className="async-state__description">
              Explore the music catalog and save tracks you want to revisit anytime.
            </p>
            <Link to="/" className="btn btn--primary">
              Browse Catalog
            </Link>
          </div>
        ) : filteredFavorites.length === 0 ? (
          <div className="async-state">
            <h3 className="async-state__title">No matching favorites</h3>
            <p className="async-state__description">
              No saved tracks match &ldquo;{filterText}&rdquo;.
            </p>
          </div>
        ) : (
          <div className="favorites-page__grid">
            {filteredFavorites.map((track) => (
              <TrackCard key={track.id} track={track} />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}