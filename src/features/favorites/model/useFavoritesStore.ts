import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { AlbumInfo, Track } from '../../tracks/model/types';

interface FavoritesState {
  favorites: Track[];
  favoriteAlbums: AlbumInfo[];
  toggleFavorite: (track: Track) => void;
  removeFavorite: (trackId: number) => void;
  toggleFavoriteAlbum: (album: AlbumInfo) => void;
  removeFavoriteAlbum: (albumId: number) => void;
  clearFavorites: () => void;
  isFavorite: (trackId: number) => boolean;
}

export const useFavoritesStore = create<FavoritesState>()(
  persist(
    (set, get) => ({
      favorites: [],
      favoriteAlbums: [],
      toggleFavorite: (track) => {
        const exists = get().favorites.some((item) => item.id === track.id);
        if (exists) {
          set({
            favorites: get().favorites.filter((item) => item.id !== track.id),
          });
        } else {
          set({
            favorites: [track, ...get().favorites],
          });
        }
      },
      removeFavorite: (trackId) => {
        set({
          favorites: get().favorites.filter((item) => item.id !== trackId),
        });
      },
      toggleFavoriteAlbum: (album) => {
        const exists = get().favoriteAlbums.some((item) => item.id === album.id);
        if (exists) {
          set({
            favoriteAlbums: get().favoriteAlbums.filter((item) => item.id !== album.id),
          });
        } else {
          set({
            favoriteAlbums: [album, ...get().favoriteAlbums],
          });
        }
      },
      removeFavoriteAlbum: (albumId) => {
        set({
          favoriteAlbums: get().favoriteAlbums.filter((item) => item.id !== albumId),
        });
      },
      clearFavorites: () => set({ favorites: [], favoriteAlbums: [] }),
      isFavorite: (trackId) => get().favorites.some((item) => item.id === trackId),
    }),
    {
      name: 'music-explorer-favorites',
    }
  )
);