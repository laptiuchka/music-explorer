import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { Link } from 'react-router-dom';
import { BackButton } from '../../../shared/ui/BackButton';
import {
  useCreatePlaylistMutation,
  useDeletePlaylistMutation,
} from '../api/usePlaylistMutations';
import { playlistFormSchema, type PlaylistFormValues } from '../model/playlistSchemas';
import { usePlaylistsStore } from '../model/usePlaylistsStore';
import './PlaylistsPage.scss';

export function PlaylistsPage() {
  const playlists = usePlaylistsStore((state) => state.playlists);
  const createPlaylistMutation = useCreatePlaylistMutation();
  const deletePlaylistMutation = useDeletePlaylistMutation();

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<PlaylistFormValues>({
    resolver: zodResolver(playlistFormSchema),
    defaultValues: {
      name: '',
      description: '',
    },
  });

  const onCreateSubmit = (values: PlaylistFormValues) => {
    createPlaylistMutation.mutate(values, {
      onSuccess: () => {
        reset();
      },
    });
  };

  return (
    <section className="playlists-page">
      <div className="container">
        <div style={{ marginBottom: '1.25rem' }}>
          <BackButton label="← Back to catalog" />
        </div>

        <h1 className="playlists-page__heading">Custom Playlists</h1>

        <div className="playlists-page__layout">
          <div className="playlists-page__form-card">
            <h2 className="playlists-page__form-title">Create New Playlist</h2>

            <form className="playlists-page__form" onSubmit={handleSubmit(onCreateSubmit)}>
              <div className="playlists-page__field">
                <label htmlFor="playlist-name" className="playlists-page__label">
                  Playlist Name *
                </label>
                <input
                  id="playlist-name"
                  type="text"
                  className="playlists-page__input"
                  placeholder="e.g., Focus & Synthwave"
                  {...register('name')}
                />
                {errors.name && (
                  <span className="playlists-page__error">{errors.name.message}</span>
                )}
              </div>

              <div className="playlists-page__field">
                <label htmlFor="playlist-desc" className="playlists-page__label">
                  Description
                </label>
                <textarea
                  id="playlist-desc"
                  className="playlists-page__textarea"
                  placeholder="Short mood or genre notes..."
                  {...register('description')}
                />
                {errors.description && (
                  <span className="playlists-page__error">{errors.description.message}</span>
                )}
              </div>

              <button
                type="submit"
                className="btn btn--primary"
                disabled={createPlaylistMutation.isPending}
              >
                {createPlaylistMutation.isPending ? 'Creating...' : 'Create Playlist'}
              </button>
            </form>
          </div>

          <div>
            {playlists.length === 0 ? (
              <div className="async-state">
                <h3 className="async-state__title">No playlists yet</h3>
                <p className="async-state__description">
                  Use the form on the left to create your first custom playlist.
                </p>
              </div>
            ) : (
              <div className="playlists-page__grid">
                {playlists.map((playlist) => (
                  <article key={playlist.id} className="playlists-page__card">
                    <div>
                      <Link
                        to={`/playlists/${playlist.id}`}
                        className="playlists-page__card-title"
                      >
                        <h3>{playlist.name}</h3>
                      </Link>
                      <p className="playlists-page__card-desc">
                        {playlist.description || 'No description provided.'}
                      </p>
                      <span className="playlists-page__card-meta">
                        {playlist.tracks.length}{' '}
                        {playlist.tracks.length === 1 ? 'track' : 'tracks'}
                      </span>
                    </div>

                    <div className="playlists-page__card-actions">
                      <Link
                        to={`/playlists/${playlist.id}`}
                        className="btn btn--secondary btn--sm"
                      >
                        Open Playlist
                      </Link>
                      <button
                        type="button"
                        className="btn btn--danger btn--sm"
                        disabled={deletePlaylistMutation.isPending}
                        onClick={() => deletePlaylistMutation.mutate(playlist.id)}
                      >
                        Delete
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}