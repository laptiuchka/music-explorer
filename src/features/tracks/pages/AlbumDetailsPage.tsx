import { Link, useParams } from 'react-router-dom';
import { formatDuration } from '../../../shared/lib/formatDuration';
import { AsyncStateView } from '../../../shared/ui/AsyncStateView';
import { useFavoritesStore } from '../../favorites/model/useFavoritesStore';
import { useAlbumDetailsQuery } from '../api/trackQueries';
import './AlbumDetailsPage.scss';

export function AlbumDetailsPage() {
  const { albumId } = useParams<{ albumId: string }>();
  const numericAlbumId = Number(albumId);

  const { data, isLoading, isError, error, refetch } = useAlbumDetailsQuery(numericAlbumId);
  const favorites = useFavoritesStore((state) => state.favorites);
  const toggleFavorite = useFavoritesStore((state) => state.toggleFavorite);
  const isAlbumFavorite = useFavoritesStore((state) =>
    state.favoriteAlbums.some((item) => item.id === numericAlbumId)
  );
  const toggleFavoriteAlbum = useFavoritesStore((state) => state.toggleFavoriteAlbum);

  const album = data?.album ?? null;
  const tracks = data?.tracks ?? [];

  const releaseYear = album?.releaseDate
    ? new Date(album.releaseDate).getFullYear()
    : null;

  return (
    <section className="album-details">
      <div className="container">
        <div className="album-details__back">
          <Link to="/" className="btn btn--ghost btn--sm">
            ← Back to Catalog
          </Link>
        </div>

        <AsyncStateView
          isLoading={isLoading}
          isError={isError}
          errorMessage={error instanceof Error ? error.message : undefined}
          isEmpty={!isLoading && !isError && !album}
          emptyTitle="Album not found"
          emptyDescription="The requested album could not be retrieved."
          onRetry={() => void refetch()}
        >
          {album && (
            <>
              <div className="album-details__hero">
                <img
                  src={album.artworkUrl}
                  alt={`${album.title} cover`}
                  className="album-details__cover"
                />

                <div className="album-details__info">
                  <span className="album-details__badge">{album.genre}</span>
                  <h1 className="album-details__title">{album.title}</h1>
                  {album.artistId > 0 ? (
                    <Link
                      to={`/artists/${album.artistId}`}
                      className="album-details__artist"
                      style={{ color: 'var(--accent-primary)', textDecoration: 'underline' }}
                    >
                      {album.artistName}
                    </Link>
                  ) : (
                    <p className="album-details__artist">{album.artistName}</p>
                  )}
                  <div className="album-details__meta">
                    {releaseYear && <span>Released: {releaseYear}</span>}
                    <span>{tracks.length} tracks</span>
                  </div>
                  <div style={{ marginTop: '0.5rem' }}>
                    <button
                      type="button"
                      className={`btn ${isAlbumFavorite ? 'btn--primary' : 'btn--secondary'}`}
                      onClick={() => toggleFavoriteAlbum(album)}
                    >
                      {isAlbumFavorite ? 'Remove Album from Favorites' : 'Add Album to Favorites'}
                    </button>
                  </div>
                </div>
              </div>

              <h2 className="album-details__section-title">Album Tracklist</h2>

              <div className="album-details__tracklist">
                {tracks.map((track, index) => {
                  const isFav = favorites.some((item) => item.id === track.id);
                  return (
                    <div key={track.id} className="album-details__row">
                      <div className="album-details__row-left">
                        <span className="album-details__num">{index + 1}.</span>
                        <div>
                          <Link
                            to={`/tracks/${track.id}`}
                            className="album-details__track-title"
                          >
                            {track.title}
                          </Link>
                          <span className="album-details__track-artist">{track.artistName}</span>
                        </div>
                      </div>

                      <div className="album-details__row-right">
                        {track.previewUrl && (
                          <audio
                            controls
                            preload="none"
                            src={track.previewUrl}
                            className="album-details__audio"
                          />
                        )}
                        <span className="album-details__duration">
                          {formatDuration(track.durationMs)}
                        </span>
                        <button
                          type="button"
                          className={`btn btn--sm ${isFav ? 'btn--primary' : 'btn--secondary'}`}
                          onClick={() => toggleFavorite(track)}
                        >
                          {isFav ? 'In Favorites' : 'Favorite'}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </>
          )}
        </AsyncStateView>
      </div>
    </section>
  );
}