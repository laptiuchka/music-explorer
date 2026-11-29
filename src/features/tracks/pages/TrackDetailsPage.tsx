import { zodResolver } from '@hookform/resolvers/zod';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link, useParams } from 'react-router-dom';
import { formatDuration } from '../../../shared/lib/formatDuration';
import { AsyncStateView } from '../../../shared/ui/AsyncStateView';
import { useFavoritesStore } from '../../favorites/model/useFavoritesStore';
import { useAddTrackToPlaylistMutation } from '../../playlists/api/usePlaylistMutations';
import {
  addTrackToPlaylistSchema,
  type AddTrackToPlaylistValues,
} from '../../playlists/model/playlistSchemas';
import { usePlaylistsStore } from '../../playlists/model/usePlaylistsStore';
import { useArtistRelatedQuery, useTrackDetailsQuery } from '../api/trackQueries';
import { TrackCard } from '../ui/TrackCard';
import './TrackDetailsPage.scss';

export function TrackDetailsPage() {
  const { trackId } = useParams<{ trackId: string }>();
  const numericId = Number(trackId);

  const {
    data: track,
    isLoading,
    isError,
    error,
    refetch,
  } = useTrackDetailsQuery(numericId);

  const {
    data: artistRelated,
    isLoading: isRelatedLoading,
    isError: isRelatedError,
    refetch: refetchRelated,
  } = useArtistRelatedQuery(track?.artistId, track?.id);

  const isFavorite = useFavoritesStore((state) =>
    track ? state.favorites.some((item) => item.id === track.id) : false
  );
  const toggleFavorite = useFavoritesStore((state) => state.toggleFavorite);
  const playlists = usePlaylistsStore((state) => state.playlists);
  const addTrackMutation = useAddTrackToPlaylistMutation();

  const [addedBanner, setAddedBanner] = useState('');

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<AddTrackToPlaylistValues>({
    resolver: zodResolver(addTrackToPlaylistSchema),
    defaultValues: {
      playlistId: playlists[0]?.id ?? '',
    },
  });

  const onAddSubmit = (values: AddTrackToPlaylistValues) => {
    if (!track) return;
    addTrackMutation.mutate(
      { playlistId: values.playlistId, track },
      {
        onSuccess: () => {
          const target = playlists.find((pl) => pl.id === values.playlistId);
          setAddedBanner(`Saved to "${target?.name ?? 'Playlist'}"`);
          setTimeout(() => setAddedBanner(''), 3000);
        },
      }
    );
  };

  const formattedRelease = track?.releaseDate
    ? new Date(track.releaseDate).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
      })
    : 'Unknown';

  const artistNameForLinks = artistRelated?.artist?.name ?? track?.artistName ?? '';
  const spotifySearchUrl = `https://open.spotify.com/search/${encodeURIComponent(artistNameForLinks)}`;
  const ytMusicSearchUrl = `https://music.youtube.com/search?q=${encodeURIComponent(artistNameForLinks)}`;

  return (
    <section className="track-details">
      <div className="container">
        <div className="track-details__back">
          <Link to="/" className="btn btn--ghost btn--sm">
            ← Back to Catalog
          </Link>
        </div>

        <AsyncStateView
          isLoading={isLoading}
          isError={isError}
          errorMessage={error instanceof Error ? error.message : undefined}
          isEmpty={!isLoading && !isError && !track}
          emptyTitle="Track not found"
          emptyDescription="The requested track ID does not exist or could not be retrieved."
          onRetry={() => void refetch()}
        >
          {track && (
            <>
              <div className="track-details__hero">
                <img
                  src={track.artworkUrl}
                  alt={`${track.title} cover`}
                  className="track-details__cover"
                />

                <div className="track-details__info">
                  <span className="track-details__badge">{track.genre}</span>
                  <h1 className="track-details__title">{track.title}</h1>

                  {track.artistId > 0 ? (
                    <Link
                      to={`/artists/${track.artistId}`}
                      className="track-details__artist"
                      style={{ color: 'var(--accent-primary)', textDecoration: 'underline' }}
                    >
                      {track.artistName}
                    </Link>
                  ) : (
                    <p className="track-details__artist">{track.artistName}</p>
                  )}

                  <div className="track-details__specs">
                    <div>
                      <span className="track-details__spec-label">Album</span>
                      {track.albumId > 0 ? (
                        <Link
                          to={`/albums/${track.albumId}`}
                          className="track-details__spec-value"
                          style={{ color: 'var(--accent-primary)', textDecoration: 'underline' }}
                        >
                          {track.albumName}
                        </Link>
                      ) : (
                        <span className="track-details__spec-value">{track.albumName}</span>
                      )}
                    </div>
                    <div>
                      <span className="track-details__spec-label">Duration</span>
                      <span className="track-details__spec-value">
                        {formatDuration(track.durationMs)}
                      </span>
                    </div>
                    <div>
                      <span className="track-details__spec-label">Release Date</span>
                      <span className="track-details__spec-value">{formattedRelease}</span>
                    </div>
                    <div>
                      <span className="track-details__spec-label">Price</span>
                      <span className="track-details__spec-value">
                        {track.trackPrice !== null
                          ? `${track.trackPrice} ${track.currency}`
                          : 'Album Only'}
                      </span>
                    </div>
                  </div>

                  {track.previewUrl && (
                    <audio
                      controls
                      src={track.previewUrl}
                      className="track-details__audio"
                      aria-label={`Audio preview for ${track.title}`}
                    />
                  )}

                  <div className="track-details__actions">
                    <button
                      type="button"
                      className={`btn ${isFavorite ? 'btn--primary' : 'btn--secondary'}`}
                      onClick={() => toggleFavorite(track)}
                    >
                      {isFavorite ? 'Remove from Favorites' : 'Add to Favorites'}
                    </button>

                    {playlists.length > 0 && (
                      <form
                        className="track-details__playlist-form"
                        onSubmit={handleSubmit(onAddSubmit)}
                      >
                        <select
                          className="track-details__select"
                          aria-label="Select playlist"
                          {...register('playlistId')}
                        >
                          {playlists.map((pl) => (
                            <option key={pl.id} value={pl.id}>
                              {pl.name}
                            </option>
                          ))}
                        </select>
                        <button
                          type="submit"
                          className="btn btn--primary"
                          disabled={addTrackMutation.isPending}
                        >
                          {addTrackMutation.isPending ? 'Saving...' : 'Add to Playlist'}
                        </button>
                        {errors.playlistId && (
                          <span className="track-details__error-text">
                            {errors.playlistId.message}
                          </span>
                        )}
                      </form>
                    )}

                    {addedBanner && (
                      <p className="track-details__success-text">{addedBanner}</p>
                    )}
                  </div>
                </div>
              </div>

              <div className="track-details__related">
                <div className="track-details__related-header">
                  <h2>More by {artistNameForLinks}</h2>
                  <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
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
                    {artistRelated?.artist?.artistViewUrl && (
                      <a
                        href={artistRelated.artist.artistViewUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="btn btn--ghost btn--sm"
                      >
                        Apple Music ↗
                      </a>
                    )}
                  </div>
                </div>

                <AsyncStateView
                  isLoading={isRelatedLoading}
                  isError={isRelatedError}
                  isEmpty={
                    !isRelatedLoading &&
                    !isRelatedError &&
                    (artistRelated?.topTracks.length ?? 0) === 0
                  }
                  emptyTitle="No other tracks available"
                  emptyDescription="No additional songs were returned for this artist."
                  onRetry={() => void refetchRelated()}
                >
                  <div className="track-details__related-grid">
                    {artistRelated?.topTracks.map((relatedTrack) => (
                      <TrackCard key={relatedTrack.id} track={relatedTrack} />
                    ))}
                  </div>
                </AsyncStateView>
              </div>
            </>
          )}
        </AsyncStateView>
      </div>
    </section>
  );
}