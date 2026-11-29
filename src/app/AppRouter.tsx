import { lazy, Suspense } from 'react';
import { Route, Routes } from 'react-router-dom';
import { Header } from '../shared/ui/Header';

const CatalogPage = lazy(() =>
  import('../features/tracks/pages/CatalogPage').then((m) => ({ default: m.CatalogPage }))
);
const TrackDetailsPage = lazy(() =>
  import('../features/tracks/pages/TrackDetailsPage').then((m) => ({
    default: m.TrackDetailsPage,
  }))
);
const AlbumDetailsPage = lazy(() =>
  import('../features/tracks/pages/AlbumDetailsPage').then((m) => ({
    default: m.AlbumDetailsPage,
  }))
);
const ArtistDetailsPage = lazy(() =>
  import('../features/tracks/pages/ArtistDetailsPage').then((m) => ({
    default: m.ArtistDetailsPage,
  }))
);
const FavoritesPage = lazy(() =>
  import('../features/favorites/pages/FavoritesPage').then((m) => ({
    default: m.FavoritesPage,
  }))
);
const PlaylistsPage = lazy(() =>
  import('../features/playlists/pages/PlaylistsPage').then((m) => ({
    default: m.PlaylistsPage,
  }))
);
const PlaylistDetailsPage = lazy(() =>
  import('../features/playlists/pages/PlaylistDetailsPage').then((m) => ({
    default: m.PlaylistDetailsPage,
  }))
);
const NotFoundPage = lazy(() =>
  import('../shared/ui/NotFoundPage').then((m) => ({ default: m.NotFoundPage }))
);

function RouteFallback() {
  return (
    <div className="container" style={{ padding: '3rem 1.25rem' }}>
      <div className="async-state" role="status">
        <div className="async-state__spinner" />
        <p className="async-state__description">Loading page...</p>
      </div>
    </div>
  );
}

export function AppRouter() {
  return (
    <>
      <Header />
      <main>
        <Suspense fallback={<RouteFallback />}>
          <Routes>
            <Route path="/" element={<CatalogPage />} />
            <Route path="/tracks/:trackId" element={<TrackDetailsPage />} />
            <Route path="/albums/:albumId" element={<AlbumDetailsPage />} />
            <Route path="/artists/:artistId" element={<ArtistDetailsPage />} />
            <Route path="/favorites" element={<FavoritesPage />} />
            <Route path="/playlists" element={<PlaylistsPage />} />
            <Route path="/playlists/:playlistId" element={<PlaylistDetailsPage />} />
            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </Suspense>
      </main>
    </>
  );
}