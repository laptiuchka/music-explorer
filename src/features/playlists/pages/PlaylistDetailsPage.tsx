import { zodResolver } from '@hookform/resolvers/zod';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { formatDuration } from '../../../shared/lib/formatDuration';
import {
  useDeletePlaylistMutation,
  useUpdatePlaylistMutation,
} from '../api/usePlaylistMutations';
import { playlistFormSchema, type PlaylistFormValues } from '../model/playlistSchemas';
import { usePlaylistsStore } from '../model/usePlaylistsStore';
import './PlaylistDetailsPage.scss';

export function PlaylistDetailsPage() {
  const { playlistId } = useParams<{ playlistId: string }>();
  const navigate = useNavigate();

  const playlist = usePlaylistsStore((state) =>
    state.playlists.find((pl) => pl.id === playlistId)
  );
  const removeTrackFromPlaylist = usePlaylistsStore(
    (state) => state.removeTrackFromPlaylist
  );

  const updatePlaylistMutation = useUpdatePlaylistMutation();
  const deletePlaylistMutation = useDeletePlaylistMutation();

  const [isEditing, setIsEditing] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<PlaylistFormValues>({
    resolver: zodResolver(playlistFormSchema),
    values: {
      name: playlist?.name ?? '',
      description: playlist?.description ?? '',
    },
  });

  if (!playlist) {
    return (
      <section className="playlist-details">
        <div className="container">
          <div className="async-state">
            <h3 className="async-state__title">Playlist not found</h3>
            <p className="async-state__description">
              This playlist may have been deleted or does not exist.
            </p>
            <Link to="/playlists" className="btn btn--primary">
              Back to Playlists
            </Link>
          </div>
        </div>
      </section>
    );
  }

  const onSaveEdit = (values: PlaylistFormValues) => {
    updatePlaylistMutation.mutate(
      { id: playlist.id, name: values.name, description: values.description },
      {
        onSuccess: () => {
          setIsEditing(false);
        },
      }
    );
  };

  const handleDeletePlaylist = () => {
    deletePlaylistMutation.mutate(playlist.id, {
      onSuccess: () => {
        void navigate('/playlists');
      },
    });
  };

  return (
    <section className="playlist-details">
      <div className="container">
        <div className="playlist-details__back">
          <Link to="/playlists" className="btn btn--ghost btn--sm">
            ← All Playlists
          </Link>
        </div>

        <div className="playlist-details__header-card">
          {!isEditing ? (
            <div className="playlist-details__top-row">
              <div>
                <h1 className="playlist-details__title">{playlist.name}</h1>
                <p className="playlist-details__desc">
                  {playlist.description || 'No description provided.'}
                </p>
              </div>

              <div className="playlist-details__edit-actions">
                <button
                  type="button"
                  className="btn btn--secondary btn--sm"
                  onClick={() => setIsEditing(true)}
                >
                  Edit Info
                </button>
                <button
                  type="button"
                  className="btn btn--danger btn--sm"
                  disabled={deletePlaylistMutation.isPending}
                  onClick={handleDeletePlaylist}
                >
                  {deletePlaylistMutation.isPending ? 'Deleting...' : 'Delete Playlist'}
                </button>
              </div>
            </div>
          ) : (
            <form className="playlist-details__edit-form" onSubmit={handleSubmit(onSaveEdit)}>
              <input
                type="text"
                className="playlist-details__input"
                placeholder="Playlist name"
                {...register('name')}
              />
              {errors.name && (
                <span className="playlist-details__error">{errors.name.message}</span>
              )}

              <textarea
                className="playlist-details__textarea"
                placeholder="Description"
                {...register('description')}
              />
              {errors.description && (
                <span className="playlist-details__error">{errors.description.message}</span>
              )}

              <div className="playlist-details__edit-actions">
                <button
                  type="submit"
                  className="btn btn--primary btn--sm"
                  disabled={updatePlaylistMutation.isPending}
                >
                  {updatePlaylistMutation.isPending ? 'Saving...' : 'Save Changes'}
                </button>
                <button
                  type="button"
                  className="btn btn--ghost btn--sm"
                  onClick={() => setIsEditing(false)}
                >
                  Cancel
                </button>
              </div>
            </form>
          )}
        </div>

        {playlist.tracks.length === 0 ? (
          <div className="async-state">
            <h3 className="async-state__title">This playlist is empty</h3>
            <p className="async-state__description">
              Go to the catalog and click &ldquo;+ Playlist&rdquo; on any track card to add songs here.
            </p>
            <Link to="/" className="btn btn--primary">
              Explore Catalog
            </Link>
          </div>
        ) : (
          <div className="playlist-details__track-list">
            {playlist.tracks.map((track) => (
              <div key={track.id} className="playlist-details__track-row">
                <div className="playlist-details__track-main">
                  <img
                    src={track.artworkUrl}
                    alt={track.title}
                    className="playlist-details__thumb"
                  />
                  <div>
                    <Link
                      to={`/tracks/${track.id}`}
                      className="playlist-details__track-title"
                    >
                      {track.title}
                    </Link>
                    <span className="playlist-details__track-artist">{track.artistName}</span>
                  </div>
                </div>

                <div className="playlist-details__track-right">
                  {track.previewUrl && (
                    <audio
                      controls
                      preload="none"
                      src={track.previewUrl}
                      className="playlist-details__audio"
                    />
                  )}
                  <span className="playlist-details__duration">
                    {formatDuration(track.durationMs)}
                  </span>
                  <button
                    type="button"
                    className="btn btn--danger btn--sm"
                    onClick={() => removeTrackFromPlaylist(playlist.id, track.id)}
                  >
                    Remove
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}