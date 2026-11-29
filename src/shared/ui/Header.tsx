import { Link, NavLink } from 'react-router-dom';
import { useFavoritesStore } from '../../features/favorites/model/useFavoritesStore';
import { usePlaylistsStore } from '../../features/playlists/model/usePlaylistsStore';
import { useThemeStore } from '../../features/theme/model/useThemeStore';
import './Header.scss';

export function Header() {
  const tracksCount = useFavoritesStore((state) => state.favorites.length);
  const albumsCount = useFavoritesStore((state) => state.favoriteAlbums.length);
  const favoritesCount = tracksCount + albumsCount;

  const playlistsCount = usePlaylistsStore((state) => state.playlists.length);
  const theme = useThemeStore((state) => state.theme);
  const toggleTheme = useThemeStore((state) => state.toggleTheme);

  return (
    <header className="header">
      <div className="container header__inner">
        <Link to="/" className="header__brand">
          <img
            src="/logo.avif"
            alt="MusicExplorer logo"
            className="header__logo-img"
          />
          <span className="header__logo">MusicExplorer</span>
        </Link>

        <nav className="header__nav" aria-label="Main navigation">
          <NavLink
            to="/"
            end
            className={({ isActive }) =>
              `header__link ${isActive ? 'header__link--active' : ''}`
            }
          >
            Catalog
          </NavLink>

          <NavLink
            to="/favorites"
            className={({ isActive }) =>
              `header__link ${isActive ? 'header__link--active' : ''}`
            }
          >
            Favorites
            {favoritesCount > 0 && <span className="header__badge">{favoritesCount}</span>}
          </NavLink>

          <NavLink
            to="/playlists"
            className={({ isActive }) =>
              `header__link ${isActive ? 'header__link--active' : ''}`
            }
          >
            Playlists
            <span className="header__badge">{playlistsCount}</span>
          </NavLink>

          <button
            type="button"
            className="btn btn--ghost btn--sm"
            onClick={toggleTheme}
            aria-label="Toggle color theme"
          >
            {theme === 'light' ? 'Dark Mode' : 'Light Mode'}
          </button>
        </nav>
      </div>
    </header>
  );
}