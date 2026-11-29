import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Track } from '../../tracks/model/types';

export interface Playlist {
  id: string;
  name: string;
  description: string;
  createdAt: string;
  tracks: Track[];
}

export interface CreatePlaylistInput {
  name: string;
  description?: string;
}

export interface UpdatePlaylistInput {
  id: string;
  name: string;
  description?: string;
}

interface PlaylistsState {
  playlists: Playlist[];
  createPlaylist: (input: CreatePlaylistInput) => Playlist;
  updatePlaylist: (input: UpdatePlaylistInput) => void;
  deletePlaylist: (playlistId: string) => void;
  addTrackToPlaylist: (playlistId: string, track: Track) => void;
  removeTrackFromPlaylist: (playlistId: string, trackId: number) => void;
}

export const usePlaylistsStore = create<PlaylistsState>()(
  persist(
    (set, get) => ({
      playlists: [
        {
          id: 'default-chill-vibes',
          name: 'Evening Chill',
          description: 'Soft tracks for late-night studying.',
          createdAt: new Date().toISOString(),
          tracks: [],
        },
      ],
      createPlaylist: ({ name, description = '' }) => {
        const newPlaylist: Playlist = {
          id: `pl-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
          name: name.trim(),
          description: description.trim(),
          createdAt: new Date().toISOString(),
          tracks: [],
        };
        set({ playlists: [newPlaylist, ...get().playlists] });
        return newPlaylist;
      },
      updatePlaylist: ({ id, name, description = '' }) => {
        set({
          playlists: get().playlists.map((pl) =>
            pl.id === id
              ? { ...pl, name: name.trim(), description: description.trim() }
              : pl
          ),
        });
      },
      deletePlaylist: (playlistId) => {
        set({
          playlists: get().playlists.filter((pl) => pl.id !== playlistId),
        });
      },
      addTrackToPlaylist: (playlistId, track) => {
        set({
          playlists: get().playlists.map((pl) => {
            if (pl.id !== playlistId) return pl;
            const alreadyInPlaylist = pl.tracks.some((item) => item.id === track.id);
            if (alreadyInPlaylist) return pl;
            return { ...pl, tracks: [...pl.tracks, track] };
          }),
        });
      },
      removeTrackFromPlaylist: (playlistId, trackId) => {
        set({
          playlists: get().playlists.map((pl) =>
            pl.id === playlistId
              ? { ...pl, tracks: pl.tracks.filter((t) => t.id !== trackId) }
              : pl
          ),
        });
      },
    }),
    {
      name: 'music-explorer-playlists',
    }
  )
);