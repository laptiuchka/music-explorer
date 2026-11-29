```markdown
# MusicExplorer

A Single Page Application (SPA) for discovering music tracks, albums, and artists, managing personal favorites, and curating custom playlists.

## Domain Area

**Variant №10 — Music Explorer**:
- Browse and search music tracks and albums via the public **iTunes Search & Lookup API**.
- Filter catalog results by genre, sort by title or duration, and navigate through paginated results synchronized with URL query parameters.
- Inspect detailed track metadata, 30-second audio previews (with automatic playback exclusivity across cards), full album tracklists, and artist discographies.
- Save favorite tracks and full albums, and create, edit, or delete custom playlists with client-side persistence.

## Live Demo

- **Deployed Version:** https://music-explorer-eta.vercel.app

## Tech Stack

- **React 19** + **TypeScript** + **Vite**
- **React Router** (`BrowserRouter`, dynamic routes, URL search params, history-aware navigation, `React.lazy` + `Suspense` code splitting)
- **TanStack Query** (server-state caching, dependent queries, query prefetching, and optimistic mutations)
- **Zustand** (`persist` middleware with `localStorage` for client-owned state)
- **React Hook Form** + **Zod** (schema-based form validation)
- **SCSS + BEM** (custom design tokens with persisted Light and Dark themes)

## Architecture (`feature-first`)

The codebase follows a **feature-first** modular organization with strict separation between UI components, state management, and data access:

```text
src/
├── app/                  # Application shell, QueryClient setup, and lazy-loaded routing
├── features/
│   ├── tracks/           # Catalog, track details, album details, artist profiles, Repository & Queries
│   ├── favorites/        # Persisted favorites store (tracks & albums) and FavoritesPage
│   ├── playlists/        # Persisted playlists CRUD store, Zod schemas, optimistic mutations, and pages
│   └── theme/            # Persisted light/dark color theme store
└── shared/               # Reusable HTTP client, UI components (Header, Pagination, AsyncStateView, BackButton), helpers, and global SCSS

```

### Data Flow & Repository Pattern

* `httpGet` (`src/shared/api/httpClient.ts`) encapsulates `fetch` requests and HTTP error handling.
* `ITunesTrackRepository` (`src/features/tracks/api/trackRepository.ts`) isolates external API endpoints and maps raw iTunes DTOs (`trackMapper.ts`) into clean domain models (`Track`, `AlbumInfo`, `ArtistInfo`) before reaching the UI layer.

## Server State vs. Client State

* **Server State (TanStack Query):**
* External catalog searches (`useTracksQuery`, `useAlbumsSearchQuery`), track lookups (`useTrackDetailsQuery`), album tracklists (`useAlbumDetailsQuery`), and artist profiles (`useArtistFullProfileQuery`, `useArtistRelatedQuery`) are managed by TanStack Query with automatic caching, loading/error/empty states, retry handling, and hover prefetching (`usePrefetchTrackDetails`).


* **Client / UI State (Zustand + `localStorage`):**
* User-owned collections (`useFavoritesStore`, `usePlaylistsStore`) and UI theme preferences (`useThemeStore`) live in Zustand stores persisted to `localStorage`.
* Playlist CRUD actions wrap store updates in TanStack Query mutations (`usePlaylistMutations.ts`) to provide async `pending` feedback and optimistic cache updates.



## Getting Started

1. Clone the repository:
```bash
git clone [https://github.com/laptiuchka/music-explorer.git](https://github.com/laptiuchka/music-explorer.git)
cd music-explorer

```


2. Install dependencies:
```bash
npm install

```


3. Start the development server:
```bash
npm run dev

```


4. Build for production or run linter checks:
```bash
npm run build
npm run lint

```