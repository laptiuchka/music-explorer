import { useState } from 'react';
import { Link } from 'react-router-dom';
import { formatDuration } from '../../../shared/lib/formatDuration';
import { useFavoritesStore } from '../../favorites/model/useFavoritesStore';
import { useAddTrackToPlaylistMutation } from '../../playlists/api/usePlaylistMutations';
import { usePlaylistsStore } from '../../playlists/model/usePlaylistsStore';
import { usePrefetchTrackDetails } from '../api/trackQueries';
import type { Track } from '../model/types';
import './TrackCard.scss';

interface TrackCardProps {
  track: Track;
}

export function TrackCard({ track }: TrackCardProps) {
  const isFavorite = useFavoritesStore((state) =>
    state.favorites.some((item) => item.id === track.id)
  );
  const toggleFavorite = useFavoritesStore((state) => state.toggleFavorite);
  const playlists = usePlaylistsStore((state) => state.playlists);
  const addTrackMutation = useAddTrackToPlaylistMutation();
  const prefetchTrack = usePrefetchTrackDetails();

  const [showPlaylistPicker, setShowPlaylistPicker] = useState(false);
  const [selectedPlaylistId, setSelectedPlaylistId] = useState(playlists[0]?.id ?? '');
  const [statusNote, setStatusNote] = useState('');

  const handleAddToPlaylist = () => {
    const targetId = selectedPlaylistId || playlists[0]?.id;
    if (!targetId) return;

    addTrackMutation.mutate(
      { playlistId: targetId, track },
      {
        onSuccess: () => {
          const targetName = playlists.find((pl) => pl.id === targetId)?.name ?? 'playlist';
          setStatusNote(`Added to "${targetName}"`);
          setShowPlaylistPicker(false);
          setTimeout(() => setStatusNote(''), 2500);
        },
      }
    );
  };

  return (
    <article
      className="track-card"
      onMouseEnter={() => prefetchTrack(track.id)}
    >
      <Link to={`/tracks/${track.id}`} className="track-card__cover-link">
        <img
          src={track.artworkUrl}
          alt={`${track.title} cover`}
          className="track-card__cover"
          loading="lazy"
        />
        <span className="track-card__genre">{track.genre}</span>
      </Link>

      <div className="track-card__body">
        <Link to={`/tracks/${track.id}`} className="track-card__title" title={track.title}>
          {track.title}
        </Link>

        {track.artistId > 0 ? (
          <Link
            to={`/artists/${track.artistId}`}
            className="track-card__artist"
            title={`Open artist: ${track.artistName}`}
          >
            {track.artistName}
          </Link>
        ) : (
          <p className="track-card__artist" title={track.artistName}>
            {track.artistName}
          </p>
        )}

        <div className="track-card__meta">
          {track.albumId > 0 ? (
            <Link
              to={`/albums/${track.albumId}`}
              className="track-card__album-link"
              title={`Open album: ${track.albumName}`}
            >
              {track.albumName}
            </Link>
          ) : (
            <span>{track.albumName}</span>
          )}
          <span>{formatDuration(track.durationMs)}</span>
        </div>

        {track.previewUrl && (
          <audio
            controls
            preload="none"
            src={track.previewUrl}
            className="track-card__audio"
            aria-label={`Preview ${track.title}`}
          />
        )}

        <div className="track-card__actions">
          <button
            type="button"
            className={`btn btn--sm ${isFavorite ? 'btn--primary' : 'btn--secondary'}`}
            onClick={() => toggleFavorite(track)}
          >
            {isFavorite ? 'In Favorites' : 'Favorite'}
          </button>

          {playlists.length > 0 && (
            <button
              type="button"
              className="btn btn--ghost btn--sm"
              onClick={() => setShowPlaylistPicker((prev) => !prev)}
            >
              + Playlist
            </button>
          )}
        </div>

        {showPlaylistPicker && (
          <div className="track-card__playlist-box">
            <select
              className="track-card__select"
              value={selectedPlaylistId || playlists[0]?.id}
              onChange={(e) => setSelectedPlaylistId(e.target.value)}
              aria-label="Choose playlist"
            >
              {playlists.map((pl) => (
                <option key={pl.id} value={pl.id}>
                  {pl.name}
                </option>
              ))}
            </select>
            <button
              type="button"
              className="btn btn--primary btn--sm"
              disabled={addTrackMutation.isPending}
              onClick={handleAddToPlaylist}
            >
              {addTrackMutation.isPending ? 'Adding...' : 'Add'}
            </button>
          </div>
        )}

        {statusNote && <p className="track-card__feedback">{statusNote}</p>}
      </div>
    </article>
  );
}