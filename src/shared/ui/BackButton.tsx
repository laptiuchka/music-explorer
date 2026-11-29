import { useNavigate } from 'react-router-dom';

interface BackButtonProps {
  fallbackTo?: string;
  label?: string;
}

export function BackButton({ fallbackTo = '/', label = '← Back' }: BackButtonProps) {
  const navigate = useNavigate();

  const handleBack = () => {
    const historyState = window.history.state as { idx?: number } | null;
    if (historyState && typeof historyState.idx === 'number' && historyState.idx > 0) {
      void navigate(-1);
    } else {
      void navigate(fallbackTo);
    }
  };

  return (
    <button type="button" className="btn btn--ghost btn--sm" onClick={handleBack}>
      {label}
    </button>
  );
}