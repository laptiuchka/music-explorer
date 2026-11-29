import { QueryClientProvider } from '@tanstack/react-query';
import { useEffect } from 'react';
import { BrowserRouter } from 'react-router-dom';
import { AppRouter } from './app/AppRouter';
import { queryClient } from './app/queryClient';

export function App() {
  useEffect(() => {
    const handleGlobalAudioPlay = (event: Event) => {
      const currentAudio = event.target;
      if (!(currentAudio instanceof HTMLAudioElement)) return;

      document.querySelectorAll('audio').forEach((audioEl) => {
        if (audioEl !== currentAudio && !audioEl.paused) {
          audioEl.pause();
        }
      });
    };

    document.addEventListener('play', handleGlobalAudioPlay, true);
    return () => {
      document.removeEventListener('play', handleGlobalAudioPlay, true);
    };
  }, []);

  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <AppRouter />
      </BrowserRouter>
    </QueryClientProvider>
  );
}

export default App;