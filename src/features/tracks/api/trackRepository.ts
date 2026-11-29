import { httpGet } from '../../../shared/api/httpClient';
import type { AlbumInfo, ArtistInfo, Track } from '../model/types';
import {
  mapITunesItemToAlbum,
  mapITunesItemToArtist,
  mapITunesItemToTrack,
  type ITunesSearchResponse,
} from './trackMapper';

const BASE_URL = 'https://itunes.apple.com';
const DEFAULT_SEARCH_TERM = 'synthpop';

export interface ArtistRelatedPayload {
  artist: ArtistInfo | null;
  topTracks: Track[];
}

export interface ArtistFullPayload {
  artist: ArtistInfo | null;
  albums: AlbumInfo[];
  topTracks: Track[];
}

export interface AlbumDetailsPayload {
  album: AlbumInfo | null;
  tracks: Track[];
}

export interface ITrackRepository {
  searchTracks(searchTerm: string, limit?: number, signal?: AbortSignal): Promise<Track[]>;
  searchAlbums(searchTerm: string, limit?: number, signal?: AbortSignal): Promise<AlbumInfo[]>;
  getTrackById(trackId: number, signal?: AbortSignal): Promise<Track | null>;
  getArtistWithTopTracks(
    artistId: number,
    excludeTrackId?: number,
    signal?: AbortSignal
  ): Promise<ArtistRelatedPayload>;
  getArtistFullProfile(artistId: number, signal?: AbortSignal): Promise<ArtistFullPayload>;
  getAlbumWithTracks(albumId: number, signal?: AbortSignal): Promise<AlbumDetailsPayload>;
}

class ITunesTrackRepository implements ITrackRepository {
  async searchTracks(searchTerm: string, limit = 60, signal?: AbortSignal): Promise<Track[]> {
    const normalizedTerm = searchTerm.trim() || DEFAULT_SEARCH_TERM;
    const url = `${BASE_URL}/search?term=${encodeURIComponent(normalizedTerm)}&media=music&entity=song&limit=${limit}`;
    const data = await httpGet<ITunesSearchResponse>(url, signal);

    return data.results
      .map(mapITunesItemToTrack)
      .filter((track): track is Track => track !== null);
  }

  async searchAlbums(searchTerm: string, limit = 6, signal?: AbortSignal): Promise<AlbumInfo[]> {
    const normalizedTerm = searchTerm.trim();
    if (!normalizedTerm) return [];

    const url = `${BASE_URL}/search?term=${encodeURIComponent(normalizedTerm)}&media=music&entity=album&limit=${limit}`;
    const data = await httpGet<ITunesSearchResponse>(url, signal);

    return data.results
      .map(mapITunesItemToAlbum)
      .filter((album): album is AlbumInfo => album !== null);
  }

  async getTrackById(trackId: number, signal?: AbortSignal): Promise<Track | null> {
    const url = `${BASE_URL}/lookup?id=${trackId}&entity=song`;
    const data = await httpGet<ITunesSearchResponse>(url, signal);

    const trackItem = data.results.find((item) => item.trackId === trackId);
    return trackItem ? mapITunesItemToTrack(trackItem) : null;
  }

  async getArtistWithTopTracks(
    artistId: number,
    excludeTrackId?: number,
    signal?: AbortSignal
  ): Promise<ArtistRelatedPayload> {
    const url = `${BASE_URL}/lookup?id=${artistId}&entity=song&limit=10`;
    const data = await httpGet<ITunesSearchResponse>(url, signal);

    const artistRaw = data.results.find((item) => item.wrapperType === 'artist');
    const artist = artistRaw ? mapITunesItemToArtist(artistRaw) : null;

    const topTracks = data.results
      .filter((item) => item.wrapperType === 'track')
      .map(mapITunesItemToTrack)
      .filter((track): track is Track => track !== null && track.id !== excludeTrackId)
      .slice(0, 6);

    return { artist, topTracks };
  }

  async getArtistFullProfile(artistId: number, signal?: AbortSignal): Promise<ArtistFullPayload> {
    const [songsData, albumsData] = await Promise.all([
      httpGet<ITunesSearchResponse>(`${BASE_URL}/lookup?id=${artistId}&entity=song&limit=12`, signal),
      httpGet<ITunesSearchResponse>(
        `${BASE_URL}/lookup?id=${artistId}&entity=album&limit=12`,
        signal
      ),
    ]);

    const artistRaw =
      songsData.results.find((item) => item.wrapperType === 'artist') ??
      albumsData.results.find((item) => item.wrapperType === 'artist');
    const artist = artistRaw ? mapITunesItemToArtist(artistRaw) : null;

    const topTracks = songsData.results
      .filter((item) => item.wrapperType === 'track')
      .map(mapITunesItemToTrack)
      .filter((track): track is Track => track !== null);

    const albums = albumsData.results
      .filter((item) => item.wrapperType === 'collection')
      .map(mapITunesItemToAlbum)
      .filter((album): album is AlbumInfo => album !== null);

    return { artist, albums, topTracks };
  }

  async getAlbumWithTracks(albumId: number, signal?: AbortSignal): Promise<AlbumDetailsPayload> {
    const url = `${BASE_URL}/lookup?id=${albumId}&entity=song`;
    const data = await httpGet<ITunesSearchResponse>(url, signal);

    const collectionRaw = data.results.find((item) => item.wrapperType === 'collection');
    const album = collectionRaw ? mapITunesItemToAlbum(collectionRaw) : null;

    const tracks = data.results
      .filter((item) => item.wrapperType === 'track')
      .map(mapITunesItemToTrack)
      .filter((track): track is Track => track !== null);

    return { album, tracks };
  }
}

export const trackRepository: ITrackRepository = new ITunesTrackRepository();