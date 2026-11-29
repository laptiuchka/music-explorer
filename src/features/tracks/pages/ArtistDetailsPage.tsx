import { Link, useParams } from 'react-router-dom';
import { AsyncStateView } from '../../../shared/ui/AsyncStateView';
import { useArtistFullProfileQuery } from '../api/trackQueries';
import { TrackCard } from '../ui/TrackCard';
import './ArtistDetailsPage.scss';

export function ArtistDetailsPage() {
  const { artistId } = useParams<{ artistId: string }>();
  const numericArtistId = Number(artistId);

  const { data, isLoading, isError, error, refetch } =
    useArtistFullProfileQuery(numericArtistId);

  const artist = data?.artist ?? null;
  const albums = data?.albums ?? [];
  const topTracks = data?.topTracks ?? [];

  const artistName = artist?.name ?? topTracks[0]?.artistName ?? 'Artist';
  const spotifySearchUrl = `https://open.spotify.com/search/${encodeURIComponent(artistName)}`;
  const ytMusicSearchUrl = `https://music.youtube.com/search?q=${encodeURIComponent(artistName)}`;

  return (
    <section className="artist-details">
      <div className="container">
        <div className="artist-details__back">
          <Link to="/" className="btn btn--ghost btn--sm">
            ← Back to Catalog
          </Link>
        </div>

        <AsyncStateView
          isLoading={isLoading}
          isError={isError}
          errorMessage={error instanceof Error ? error.message : undefined}
          isEmpty={!isLoading && !isError && !artist && topTracks.length === 0}
          emptyTitle="Artist not found"
          emptyDescription="The requested artist profile could not be loaded."
          onRetry={() => void refetch()}
        >
          <div className="artist-details__hero">
            <div>
              <span className="artist-details__badge">
                {artist?.primaryGenre ?? 'Artist'}
              </span>
              <h1 className="artist-details__title">{artistName}</h1>
              <p className="artist-details__meta">
                {albums.length} albums • {topTracks.length} top tracks
              </p>
            </div>

            <div className="artist-details__links">
              <a
                href={spotifySearchUrl}
                target="_blank"
                rel="noreferrer"
                className="btn btn--ghost btn--sm"
              >
                Spotify ↗
              </a>
              <a
                href={ytMusicSearchUrl}
                target="_blank"
                rel="noreferrer"
                className="btn btn--ghost btn--sm"
              >
                YouTube Music ↗
              </a>
              {artist?.artistViewUrl && (
                <a
                  href={artist.artistViewUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="btn btn--ghost btn--sm"
                >
                  Apple Music ↗
                </a>
              )}
            </div>
          </div>

          {albums.length > 0 && (
            <div className="artist-details__section">
              <h2 className="artist-details__section-title">Discography & Albums</h2>
              <div className="artist-details__albums-grid">
                {albums.map((album) => {
                  const year = album.releaseDate
                    ? new Date(album.releaseDate).getFullYear()
                    : null;
                  return (
                    <Link
                      key={album.id}
                      to={`/albums/${album.id}`}
                      className="artist-details__album-card"
                    >
                      <img
                        src={album.artworkUrl}
                        alt={album.title}
                        className="artist-details__album-cover"
                        loading="lazy"
                      />
                      <div className="artist-details__album-info">
                        <div className="artist-details__album-title">{album.title}</div>
                        <div className="artist-details__album-meta">
                          {year ? `${year} • ` : ''}
                          {album.trackCount} tracks
                        </div>
                      </div>
                    </Link>
                  );
                })}
              </div>
            </div>
          )}

          {topTracks.length > 0 && (
            <div className="artist-details__section">
              <h2 className="artist-details__section-title">Top Tracks</h2>
              <div className="artist-details__tracks-grid">
                {topTracks.map((track) => (
                  <TrackCard key={track.id} track={track} />
                ))}
              </div>
            </div>
          )}
        </AsyncStateView>
      </div>
    </section>
  );
}