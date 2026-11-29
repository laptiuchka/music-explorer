import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Track } from '../../tracks/model/types';

interface FavoritesState {
  favorites: Track[];
  toggleFavorite: (track: Track) => void;
  removeFavorite: (trackId: number) => void;
  clearFavorites: () => void;
  isFavorite: (trackId: number) => boolean;
}

export const useFavoritesStore = create<FavoritesState>()(
  persist(
    (set, get) => ({
      favorites: [],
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
      clearFavorites: () => set({ favorites: [] }),
      isFavorite: (trackId) => get().favorites.some((item) => item.id === trackId),
    }),
    {
      name: 'music-explorer-favorites',
    }
  )
);