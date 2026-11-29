import { useQuery, useQueryClient } from '@tanstack/react-query';
import { trackRepository } from './trackRepository';

export const trackQueryKeys = {
  all: ['tracks'] as const,
  search: (term: string) => ['tracks', 'search', term.trim().toLowerCase()] as const,
  albumsSearch: (term: string) => ['albums', 'search', term.trim().toLowerCase()] as const,
  detail: (trackId: number) => ['tracks', 'detail', trackId] as const,
  artistRelated: (artistId: number, excludeTrackId?: number) =>
    ['tracks', 'artist-related', artistId, excludeTrackId ?? 0] as const,
  artistProfile: (artistId: number) => ['artists', 'profile', artistId] as const,
  albumDetail: (albumId: number) => ['albums', 'detail', albumId] as const,
};

export function useTracksQuery(searchTerm: string) {
  return useQuery({
    queryKey: trackQueryKeys.search(searchTerm),
    queryFn: ({ signal }) => trackRepository.searchTracks(searchTerm, 60, signal),
    staleTime: 1000 * 60 * 5,
  });
}

export function useAlbumsSearchQuery(searchTerm: string) {
  return useQuery({
    queryKey: trackQueryKeys.albumsSearch(searchTerm),
    queryFn: ({ signal }) => trackRepository.searchAlbums(searchTerm, 6, signal),
    enabled: searchTerm.trim().length > 0,
    staleTime: 1000 * 60 * 5,
  });
}

export function useTrackDetailsQuery(trackId: number) {
  return useQuery({
    queryKey: trackQueryKeys.detail(trackId),
    queryFn: ({ signal }) => trackRepository.getTrackById(trackId, signal),
    enabled: Number.isFinite(trackId) && trackId > 0,
    staleTime: 1000 * 60 * 10,
  });
}

export function useArtistRelatedQuery(artistId: number | undefined, excludeTrackId?: number) {
  return useQuery({
    queryKey: trackQueryKeys.artistRelated(artistId ?? 0, excludeTrackId),
    queryFn: ({ signal }) =>
      trackRepository.getArtistWithTopTracks(artistId!, excludeTrackId, signal),
    enabled: Boolean(artistId && artistId > 0),
    staleTime: 1000 * 60 * 10,
  });
}

export function useArtistFullProfileQuery(artistId: number) {
  return useQuery({
    queryKey: trackQueryKeys.artistProfile(artistId),
    queryFn: ({ signal }) => trackRepository.getArtistFullProfile(artistId, signal),
    enabled: Number.isFinite(artistId) && artistId > 0,
    staleTime: 1000 * 60 * 10,
  });
}

export function useAlbumDetailsQuery(albumId: number) {
  return useQuery({
    queryKey: trackQueryKeys.albumDetail(albumId),
    queryFn: ({ signal }) => trackRepository.getAlbumWithTracks(albumId, signal),
    enabled: Number.isFinite(albumId) && albumId > 0,
    staleTime: 1000 * 60 * 10,
  });
}

export function usePrefetchTrackDetails() {
  const queryClient = useQueryClient();

  return (trackId: number) => {
    void queryClient.prefetchQuery({
      queryKey: trackQueryKeys.detail(trackId),
      queryFn: ({ signal }) => trackRepository.getTrackById(trackId, signal),
      staleTime: 1000 * 60 * 10,
    });
  };
}