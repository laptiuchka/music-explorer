import { useMutation, useQueryClient } from '@tanstack/react-query';
import type { Track } from '../../tracks/model/types';
import {
  usePlaylistsStore,
  type CreatePlaylistInput,
  type Playlist,
  type UpdatePlaylistInput,
} from '../model/usePlaylistsStore';

export const playlistsQueryKey = ['client-playlists'] as const;

function simulateNetworkLatency(ms = 450): Promise<void> {
  return new Promise((resolve) => {
    setTimeout(resolve, ms);
  });
}

export function useCreatePlaylistMutation() {
  const queryClient = useQueryClient();
  const createPlaylist = usePlaylistsStore((state) => state.createPlaylist);

  return useMutation({
    mutationFn: async (input: CreatePlaylistInput): Promise<Playlist> => {
      await simulateNetworkLatency();
      return createPlaylist(input);
    },
    onMutate: async (newInput) => {
      await queryClient.cancelQueries({ queryKey: playlistsQueryKey });
      const previousPlaylists = usePlaylistsStore.getState().playlists;

      const optimisticPlaylist: Playlist = {
        id: `optimistic-${Date.now()}`,
        name: newInput.name.trim(),
        description: (newInput.description ?? '').trim(),
        createdAt: new Date().toISOString(),
        tracks: [],
      };

      queryClient.setQueryData<Playlist[]>(playlistsQueryKey, [
        optimisticPlaylist,
        ...previousPlaylists,
      ]);

      return { previousPlaylists };
    },
    onError: (_err, _newInput, context) => {
      if (context?.previousPlaylists) {
        queryClient.setQueryData(playlistsQueryKey, context.previousPlaylists);
      }
    },
    onSettled: () => {
      queryClient.setQueryData(playlistsQueryKey, usePlaylistsStore.getState().playlists);
      void queryClient.invalidateQueries({ queryKey: playlistsQueryKey });
    },
  });
}

export function useUpdatePlaylistMutation() {
  const queryClient = useQueryClient();
  const updatePlaylist = usePlaylistsStore((state) => state.updatePlaylist);

  return useMutation({
    mutationFn: async (input: UpdatePlaylistInput): Promise<void> => {
      await simulateNetworkLatency(350);
      updatePlaylist(input);
    },
    onSettled: () => {
      queryClient.setQueryData(playlistsQueryKey, usePlaylistsStore.getState().playlists);
      void queryClient.invalidateQueries({ queryKey: playlistsQueryKey });
    },
  });
}

export function useDeletePlaylistMutation() {
  const queryClient = useQueryClient();
  const deletePlaylist = usePlaylistsStore((state) => state.deletePlaylist);

  return useMutation({
    mutationFn: async (playlistId: string): Promise<void> => {
      await simulateNetworkLatency(350);
      deletePlaylist(playlistId);
    },
    onMutate: async (playlistId) => {
      await queryClient.cancelQueries({ queryKey: playlistsQueryKey });
      const previousPlaylists = usePlaylistsStore.getState().playlists;

      queryClient.setQueryData<Playlist[]>(
        playlistsQueryKey,
        previousPlaylists.filter((pl) => pl.id !== playlistId)
      );

      return { previousPlaylists };
    },
    onError: (_err, _id, context) => {
      if (context?.previousPlaylists) {
        queryClient.setQueryData(playlistsQueryKey, context.previousPlaylists);
      }
    },
    onSettled: () => {
      queryClient.setQueryData(playlistsQueryKey, usePlaylistsStore.getState().playlists);
      void queryClient.invalidateQueries({ queryKey: playlistsQueryKey });
    },
  });
}

export function useAddTrackToPlaylistMutation() {
  const queryClient = useQueryClient();
  const addTrackToPlaylist = usePlaylistsStore((state) => state.addTrackToPlaylist);

  return useMutation({
    mutationFn: async ({
      playlistId,
      track,
    }: {
      playlistId: string;
      track: Track;
    }): Promise<void> => {
      await simulateNetworkLatency(300);
      addTrackToPlaylist(playlistId, track);
    },
    onSettled: () => {
      queryClient.setQueryData(playlistsQueryKey, usePlaylistsStore.getState().playlists);
      void queryClient.invalidateQueries({ queryKey: playlistsQueryKey });
    },
  });
}