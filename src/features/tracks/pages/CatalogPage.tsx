import { useMemo, useState, type FormEvent } from 'react';
import { useSearchParams } from 'react-router-dom';
import { AsyncStateView } from '../../../shared/ui/AsyncStateView';
import { Pagination } from '../../../shared/ui/Pagination';
import { useTracksQuery } from '../api/trackQueries';
import type { SortOption } from '../model/types';
import { TrackCard } from '../ui/TrackCard';
import './CatalogPage.scss';

const PAGE_SIZE = 12;

export function CatalogPage() {
  const [searchParams, setSearchParams] = useSearchParams();

  const queryTerm = searchParams.get('q') ?? '';
  const selectedGenre = searchParams.get('genre') ?? 'all';
  const sortBy = (searchParams.get('sort') as SortOption) ?? 'default';
  const rawPage = Number(searchParams.get('page') ?? '1');
  const currentPage = Number.isFinite(rawPage) && rawPage > 0 ? rawPage : 1;

  const [searchInput, setSearchInput] = useState(queryTerm);

  const { data: tracks = [], isLoading, isError, error, refetch } = useTracksQuery(queryTerm);

  const genres = useMemo(() => {
    const unique = new Set(tracks.map((track) => track.genre).filter(Boolean));
    return ['all', ...Array.from(unique).sort((a, b) => a.localeCompare(b))];
  }, [tracks]);

  const filteredAndSortedTracks = useMemo(() => {
    const filtered =
      selectedGenre === 'all'
        ? tracks
        : tracks.filter((track) => track.genre === selectedGenre);

    const copy = [...filtered];

    switch (sortBy) {
      case 'title-asc':
        copy.sort((a, b) => a.title.localeCompare(b.title));
        break;
      case 'title-desc':
        copy.sort((a, b) => b.title.localeCompare(a.title));
        break;
      case 'duration-asc':
        copy.sort((a, b) => a.durationMs - b.durationMs);
        break;
      case 'duration-desc':
        copy.sort((a, b) => b.durationMs - a.durationMs);
        break;
      default:
        break;
    }

    return copy;
  }, [tracks, selectedGenre, sortBy]);

  const totalPages = Math.max(1, Math.ceil(filteredAndSortedTracks.length / PAGE_SIZE));
  const safePage = Math.min(currentPage, totalPages);

  const paginatedTracks = useMemo(() => {
    const startIndex = (safePage - 1) * PAGE_SIZE;
    return filteredAndSortedTracks.slice(startIndex, startIndex + PAGE_SIZE);
  }, [filteredAndSortedTracks, safePage]);

  const updateParams = (updates: Record<string, string>) => {
    const next = new URLSearchParams(searchParams);
    Object.entries(updates).forEach(([key, value]) => {
      if (!value || value === 'all' || value === 'default' || (key === 'page' && value === '1')) {
        next.delete(key);
      } else {
        next.set(key, value);
      }
    });
    setSearchParams(next);
  };

  const handleSearchSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    updateParams({ q: searchInput.trim(), genre: 'all', page: '1' });
  };

  const handleResetFilters = () => {
    setSearchInput('');
    setSearchParams({});
  };

  const hasActiveFilters =
    Boolean(queryTerm) || selectedGenre !== 'all' || sortBy !== 'default' || safePage > 1;

  return (
    <section className="catalog-page">
      <div className="container">
        <div className="catalog-page__top">
          <h1 className="catalog-page__heading">Explore Tracks</h1>
          {!isLoading && !isError && (
            <span className="catalog-page__count">
              Showing {paginatedTracks.length} of {filteredAndSortedTracks.length} tracks
            </span>
          )}
        </div>

        <div className="catalog-page__controls">
          <form className="catalog-page__search-form" onSubmit={handleSearchSubmit}>
            <input
              key={queryTerm}
              type="search"
              className="catalog-page__input"
              placeholder="Search artist, song, or album..."
              defaultValue={queryTerm}
              onChange={(e) => setSearchInput(e.target.value)}
              aria-label="Search tracks"
            />
            <button type="submit" className="btn btn--primary">
              Search
            </button>
          </form>

          <select
            className="catalog-page__select"
            value={selectedGenre}
            onChange={(e) => updateParams({ genre: e.target.value, page: '1' })}
            aria-label="Filter by genre"
          >
            {genres.map((genre) => (
              <option key={genre} value={genre}>
                {genre === 'all' ? 'All Genres' : genre}
              </option>
            ))}
          </select>

          <select
            className="catalog-page__select"
            value={sortBy}
            onChange={(e) => updateParams({ sort: e.target.value, page: '1' })}
            aria-label="Sort tracks"
          >
            <option value="default">Sort: Default</option>
            <option value="title-asc">Title (A – Z)</option>
            <option value="title-desc">Title (Z – A)</option>
            <option value="duration-asc">Duration (Shortest)</option>
            <option value="duration-desc">Duration (Longest)</option>
          </select>

          <button
            type="button"
            className="btn btn--ghost"
            disabled={!hasActiveFilters}
            onClick={handleResetFilters}
          >
            Reset
          </button>
        </div>

        <AsyncStateView
          isLoading={isLoading}
          isError={isError}
          errorMessage={error instanceof Error ? error.message : undefined}
          isEmpty={!isLoading && !isError && paginatedTracks.length === 0}
          emptyTitle="No matching tracks"
          emptyDescription="Try searching for another artist, song title, or reset genre filters."
          onRetry={() => void refetch()}
        >
          <div className="catalog-page__grid">
            {paginatedTracks.map((track) => (
              <TrackCard key={track.id} track={track} />
            ))}
          </div>

          <Pagination
            currentPage={safePage}
            totalPages={totalPages}
            onPageChange={(page) => updateParams({ page: String(page) })}
          />
        </AsyncStateView>
      </div>
    </section>
  );
}