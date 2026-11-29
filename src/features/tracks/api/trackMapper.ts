import type { AlbumInfo, ArtistInfo, Track } from '../model/types';

export interface ITunesRawItem {
  wrapperType?: string;
  kind?: string;
  trackId?: number;
  trackName?: string;
  artistId?: number;
  artistName?: string;
  artistType?: string;
  artistLinkUrl?: string;
  primaryGenreName?: string;
  collectionId?: number;
  collectionName?: string;
  artworkUrl100?: string;
  previewUrl?: string;
  trackTimeMillis?: number;
  releaseDate?: string;
  trackPrice?: number;
  currency?: string;
  trackCount?: number;
}

export interface ITunesSearchResponse {
  resultCount: number;
  results: ITunesRawItem[];
}

function upgradeArtworkResolution(url?: string): string {
  if (!url) {
    return 'https://placehold.co/400x400/ede0ff/3b1e63?text=No+Cover';
  }
  return url.replace('100x100bb', '400x400bb');
}

export function mapITunesItemToTrack(raw: ITunesRawItem): Track | null {
  if (!raw.trackId || !raw.trackName || !raw.artistName) {
    return null;
  }

  return {
    id: raw.trackId,
    title: raw.trackName,
    artistId: raw.artistId ?? 0,
    artistName: raw.artistName,
    albumId: raw.collectionId ?? 0,
    albumName: raw.collectionName ?? 'Single',
    genre: raw.primaryGenreName ?? 'Music',
    artworkUrl: upgradeArtworkResolution(raw.artworkUrl100),
    previewUrl: raw.previewUrl ?? null,
    durationMs: raw.trackTimeMillis ?? 0,
    releaseDate: raw.releaseDate ?? '',
    trackPrice: typeof raw.trackPrice === 'number' && raw.trackPrice >= 0 ? raw.trackPrice : null,
    currency: raw.currency ?? 'USD',
  };
}

export function mapITunesItemToArtist(raw: ITunesRawItem): ArtistInfo | null {
  if (!raw.artistId || !raw.artistName) {
    return null;
  }

  return {
    id: raw.artistId,
    name: raw.artistName,
    primaryGenre: raw.primaryGenreName ?? 'Music',
    artistViewUrl: raw.artistLinkUrl ?? '',
  };
}

export function mapITunesItemToAlbum(raw: ITunesRawItem): AlbumInfo | null {
  if (!raw.collectionId || !raw.collectionName || !raw.artistName) {
    return null;
  }

  return {
    id: raw.collectionId,
    title: raw.collectionName,
    artistId: raw.artistId ?? 0,
    artistName: raw.artistName,
    genre: raw.primaryGenreName ?? 'Music',
    artworkUrl: upgradeArtworkResolution(raw.artworkUrl100),
    releaseDate: raw.releaseDate ?? '',
    trackCount: raw.trackCount ?? 0,
  };
}