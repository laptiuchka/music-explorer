export interface Track {
  id: number;
  title: string;
  artistId: number;
  artistName: string;
  albumId: number;
  albumName: string;
  genre: string;
  artworkUrl: string;
  previewUrl: string | null;
  durationMs: number;
  releaseDate: string;
  trackPrice: number | null;
  currency: string;
}

export interface ArtistInfo {
  id: number;
  name: string;
  primaryGenre: string;
  artistViewUrl: string;
}

export interface AlbumInfo {
  id: number;
  title: string;
  artistId: number;
  artistName: string;
  genre: string;
  artworkUrl: string;
  releaseDate: string;
  trackCount: number;
}

export type SortOption = 'default' | 'title-asc' | 'title-desc' | 'duration-asc' | 'duration-desc';

export interface TracksQueryParams {
  search: string;
  genre: string;
  sort: SortOption;
  page: number;
  pageSize: number;
}