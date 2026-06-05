import { useState, useRef, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Search, X, Menu, Moon, Sun, Gamepad2, Trophy, Compass, GitCompare,
  Heart, Clock, TrendingUp, Zap
} from 'lucide-react';

import { useSearch } from '../../hooks/useSearch';
import { useTheme } from '../../store/themeStore';
import { useFavorites } from '../../store/favoritesStore';
import { formatYear } from '../../utils/formatters';

const navLinks = [
  { to: '/explore', label: 'Explorar', icon: <Compass className="w-4 h-4" /> },
  { to: '/rankings', label: 'Rankings', icon: <Trophy className="w-4 h-4" /> },
  { to: '/compare', label: 'Comparar', icon: <GitCompare className="w-4 h-4" /> },
  { to: '/franchises', label: 'Franquicias', icon: <Zap className="w-4 h-4" /> },
  { to: '/developers', label: 'Estudios', icon: <TrendingUp className="w-4 h-4" /> },
  { to: '/favorites', label: 'Favoritos', icon: <Heart className="w-4 h-4" /> },
];

export function Navbar() {
  const navigate = useNavigate();
  const location = useLocation();
  const { isDark, toggleTheme } = useTheme();
  const { favorites } = useFavorites();
  const { query, setQuery, results, loading, history, addToHistory, clearHistory } = useSearch();

  const [showSearch, setShowSearch] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  const searchRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(e.target as Node)) {
        setShowSearch(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname]);

  const handleSearch = (q: string) => {
    if (!q.trim()) return;
    addToHistory(q);
    navigate(`/explore?search=${encodeURIComponent(q)}`);
    setShowSearch(false);
    setQuery('');
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') handleSearch(query);
    if (e.key === 'Escape') { setShowSearch(false); setQuery(''); }
  };

  const favCount = favorites.length;

  return (
    <header className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
      scrolled
        ? 'glass-dark border-b border-white/10 shadow-lg'
        : 'bg-gradient-to-b from-black/80 to-transparent border-b border-transparent'
    }`}>
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2 group">
            <div className="p-2 rounded-xl bg-gradient-to-br from-primary-500 to-purple-600 shadow-glow-blue group-hover:shadow-glow-purple transition-all duration-300">
              <Gamepad2 className="w-5 h-5 text-white" />
            </div>
            <span className="text-xl font-black gradient-text hidden sm:block tracking-tight">
              GameVerse
            </span>
          </Link>

          {/* Desktop Nav */}
          <nav className="hidden lg:flex items-center gap-1">
            {navLinks.map((link) => (
              <Link
                key={link.to}
                to={link.to}
                className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium transition-all duration-200 relative ${
                  location.pathname === link.to
                    ? 'text-primary-400 bg-primary-500/10'
                    : 'text-gray-300 hover:text-white hover:bg-white/10'
                }`}
              >
                {link.icon}
                {link.label}
                {link.to === '/favorites' && favCount > 0 && (
                  <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs w-4 h-4 rounded-full flex items-center justify-center">
                    {favCount > 9 ? '9+' : favCount}
                  </span>
                )}
              </Link>
            ))}
          </nav>

          {/* Right actions */}
          <div className="flex items-center gap-2">
            {/* Search */}
            <div ref={searchRef} className="relative">
              <button
                onClick={() => { setShowSearch(true); setTimeout(() => inputRef.current?.focus(), 100); }}
                className="p-2 rounded-xl text-gray-300 hover:text-white hover:bg-white/10 transition-all duration-200"
                id="navbar-search-btn"
                aria-label="Buscar juegos"
              >
                <Search className="w-5 h-5" />
              </button>

              <AnimatePresence>
                {showSearch && (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.95, y: -10 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.95, y: -10 }}
                    transition={{ duration: 0.15 }}
                    className="absolute right-0 top-12 w-96 glass-dark rounded-2xl border border-white/10 shadow-xl overflow-hidden"
                  >
                    {/* Input */}
                    <div className="flex items-center gap-3 p-4 border-b border-white/10">
                      <Search className="w-4 h-4 text-gray-400 flex-shrink-0" />
                      <input
                        ref={inputRef}
                        type="text"
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                        onKeyDown={handleKeyDown}
                        placeholder="Buscar videojuegos..."
                        className="flex-1 bg-transparent text-white placeholder-gray-500 outline-none text-sm"
                        id="navbar-search-input"
                      />
                      {query && (
                        <button onClick={() => setQuery('')} className="text-gray-500 hover:text-white">
                          <X className="w-4 h-4" />
                        </button>
                      )}
                    </div>

                    {/* Results or History */}
                    <div className="max-h-80 overflow-y-auto">
                      {loading && (
                        <div className="p-4 text-center text-sm text-gray-500">Buscando...</div>
                      )}

                      {!loading && query && results.length > 0 && (
                        <div className="py-2">
                          {results.map((game) => (
                            <button
                              key={game.id}
                              onClick={() => { handleSearch(query); navigate(`/game/${game.slug}`); setShowSearch(false); }}
                              className="w-full flex items-center gap-3 px-4 py-2.5 hover:bg-white/5 transition-colors text-left"
                            >
                              {game.background_image && (
                                <img
                                  src={game.background_image}
                                  alt={game.name}
                                  className="w-10 h-10 rounded-lg object-cover flex-shrink-0"
                                />
                              )}
                              <div className="flex-1 min-w-0">
                                <p className="text-sm font-medium text-white truncate">{game.name}</p>
                                <p className="text-xs text-gray-500">{formatYear(game.released)} · ⭐ {game.rating.toFixed(1)}</p>
                              </div>
                            </button>
                          ))}
                          <button
                            onClick={() => handleSearch(query)}
                            className="w-full px-4 py-3 text-sm text-primary-400 hover:bg-white/5 transition-colors text-left border-t border-white/10"
                          >
                            Ver todos los resultados para "{query}"
                          </button>
                        </div>
                      )}

                      {!loading && query && results.length === 0 && (
                        <div className="p-4 text-center text-sm text-gray-500">
                          No se encontraron juegos para "{query}"
                        </div>
                      )}

                      {!query && history.length > 0 && (
                        <div className="py-2">
                          <div className="flex items-center justify-between px-4 py-2">
                            <span className="text-xs font-medium text-gray-500 uppercase tracking-wider flex items-center gap-1">
                              <Clock className="w-3 h-3" /> Recientes
                            </span>
                            <button onClick={clearHistory} className="text-xs text-gray-600 hover:text-gray-400">
                              Limpiar
                            </button>
                          </div>
                          {history.map((term) => (
                            <button
                              key={term}
                              onClick={() => { setQuery(term); handleSearch(term); }}
                              className="w-full flex items-center gap-2 px-4 py-2 hover:bg-white/5 transition-colors text-left"
                            >
                              <Clock className="w-3.5 h-3.5 text-gray-600" />
                              <span className="text-sm text-gray-300">{term}</span>
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Theme toggle */}
            <button
              onClick={toggleTheme}
              className="p-2 rounded-xl text-gray-300 hover:text-white hover:bg-white/10 transition-all duration-200"
              id="theme-toggle"
              aria-label="Cambiar tema"
            >
              {isDark ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
            </button>

            {/* Mobile menu */}
            <button
              onClick={() => setMobileOpen(!mobileOpen)}
              className="lg:hidden p-2 rounded-xl text-gray-300 hover:text-white hover:bg-white/10 transition-all duration-200"
              id="mobile-menu-btn"
              aria-label="Menú"
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile menu */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="lg:hidden glass-dark border-t border-white/10 overflow-hidden"
          >
            <div className="container mx-auto px-4 py-4 space-y-1">
              {/* Mobile Search */}
              <div className="flex items-center gap-2 bg-white/5 rounded-xl px-4 py-3 mb-3">
                <Search className="w-4 h-4 text-gray-500" />
                <input
                  type="text"
                  placeholder="Buscar videojuegos..."
                  className="flex-1 bg-transparent text-white placeholder-gray-500 outline-none text-sm"
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      handleSearch((e.target as HTMLInputElement).value);
                    }
                  }}
                  id="mobile-search-input"
                />
              </div>
              {navLinks.map((link) => (
                <Link
                  key={link.to}
                  to={link.to}
                  className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200 ${
                    location.pathname === link.to
                      ? 'text-primary-400 bg-primary-500/10'
                      : 'text-gray-300 hover:text-white hover:bg-white/10'
                  }`}
                >
                  {link.icon}
                  {link.label}
                  {link.to === '/favorites' && favCount > 0 && (
                    <span className="ml-auto bg-red-500 text-white text-xs px-2 py-0.5 rounded-full">
                      {favCount}
                    </span>
                  )}
                </Link>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
