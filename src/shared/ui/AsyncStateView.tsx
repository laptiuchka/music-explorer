import type { ReactNode } from 'react';
import './AsyncStateView.scss';

interface AsyncStateViewProps {
  isLoading: boolean;
  isError: boolean;
  errorMessage?: string;
  isEmpty: boolean;
  emptyTitle?: string;
  emptyDescription?: string;
  onRetry?: () => void;
  children: ReactNode;
}

export function AsyncStateView({
  isLoading,
  isError,
  errorMessage = 'Something went wrong while loading data.',
  isEmpty,
  emptyTitle = 'Nothing found',
  emptyDescription = 'Try adjusting your search query or filters.',
  onRetry,
  children,
}: AsyncStateViewProps) {
  if (isLoading) {
    return (
      <div className="async-state" role="status" aria-live="polite">
        <div className="async-state__spinner" />
        <h3 className="async-state__title">Loading music catalog...</h3>
        <p className="async-state__description">Fetching tracks and metadata from the server.</p>
      </div>
    );
  }

  if (isError) {
    return (
      <div className="async-state" role="alert">
        <h3 className="async-state__title">Failed to load data</h3>
        <p className="async-state__description">{errorMessage}</p>
        {onRetry && (
          <button type="button" className="btn btn--primary" onClick={onRetry}>
            Retry Request
          </button>
        )}
      </div>
    );
  }

  if (isEmpty) {
    return (
      <div className="async-state">
        <h3 className="async-state__title">{emptyTitle}</h3>
        <p className="async-state__description">{emptyDescription}</p>
      </div>
    );
  }

  return <>{children}</>;
}