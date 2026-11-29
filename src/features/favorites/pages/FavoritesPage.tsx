import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { BackButton } from '../../../shared/ui/BackButton';
import { TrackCard } from '../../tracks/ui/TrackCard';
import { useFavoritesStore } from '../model/useFavoritesStore';
import './FavoritesPage.scss';

export function FavoritesPage() {
  const favorites = useFavoritesStore((state) => state.favorites);
  const favoriteAlbums = useFavoritesStore((state) => state.favoriteAlbums);
  const removeFavoriteAlbum = useFavoritesStore((state) => state.removeFavoriteAlbum);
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

  const filteredAlbums = useMemo(() => {
    const query = filterText.trim().toLowerCase();
    if (!query) return favoriteAlbums;
    return favoriteAlbums.filter(
      (album) =>
        album.title.toLowerCase().includes(query) ||
        album.artistName.toLowerCase().includes(query)
    );
  }, [favoriteAlbums, filterText]);

  const totalItems = favorites.length + favoriteAlbums.length;
  const hasMatches = filteredFavorites.length > 0 || filteredAlbums.length > 0;

  return (
    <section className="favorites-page">
      <div className="container">
        <div style={{ marginBottom: '1.25rem' }}>
          <BackButton label="← Back to catalog" />
        </div>

        <div className="favorites-page__header">
          <h1 className="favorites-page__title">Favorites ({totalItems})</h1>

          {totalItems > 0 && (
            <div className="favorites-page__actions">
              <input
                type="search"
                className="favorites-page__search"
                placeholder="Filter favorites..."
                value={filterText}
                onChange={(e) => setFilterText(e.target.value)}
                aria-label="Filter favorites"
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

        {totalItems === 0 ? (
          <div className="async-state">
            <h3 className="async-state__title">No favorite items yet</h3>
            <p className="async-state__description">
              Explore the music catalog and save tracks or full albums you want to revisit anytime.
            </p>
            <Link to="/" className="btn btn--primary">
              Browse Catalog
            </Link>
          </div>
        ) : !hasMatches ? (
          <div className="async-state">
            <h3 className="async-state__title">No matching favorites</h3>
            <p className="async-state__description">
              No saved tracks or albums match &ldquo;{filterText}&rdquo;.
            </p>
          </div>
        ) : (
          <>
            {filteredAlbums.length > 0 && (
              <div className="favorites-page__section">
                <h2 className="favorites-page__section-title">
                  Saved Albums ({filteredAlbums.length})
                </h2>
                <div className="favorites-page__albums-grid">
                  {filteredAlbums.map((album) => (
                    <div key={album.id} className="favorites-page__album-card">
                      <Link
                        to={`/albums/${album.id}`}
                        className="favorites-page__album-link"
                      >
                        <img
                          src={album.artworkUrl}
                          alt={album.title}
                          className="favorites-page__album-cover"
                        />
                        <div className="favorites-page__album-info">
                          <div className="favorites-page__album-title">{album.title}</div>
                          <div className="favorites-page__album-artist">{album.artistName}</div>
                          <div className="favorites-page__album-meta">
                            {album.genre} • {album.trackCount} tracks
                          </div>
                        </div>
                      </Link>
                      <button
                        type="button"
                        className="btn btn--danger btn--sm"
                        onClick={() => removeFavoriteAlbum(album.id)}
                        aria-label={`Remove ${album.title} from favorites`}
                      >
                        Remove
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {filteredFavorites.length > 0 && (
              <div className="favorites-page__section">
                <h2 className="favorites-page__section-title">
                  Saved Tracks ({filteredFavorites.length})
                </h2>
                <div className="favorites-page__grid">
                  {filteredFavorites.map((track) => (
                    <TrackCard key={track.id} track={track} />
                  ))}
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </section>
  );
}