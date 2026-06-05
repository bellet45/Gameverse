import { Link } from 'react-router-dom';
import { Gamepad2, ExternalLink, Globe, Rss } from 'lucide-react';

export function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="bg-dark-400 border-t border-white/5 mt-24">
      <div className="container mx-auto px-4 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Brand */}
          <div className="md:col-span-1">
            <Link to="/" className="flex items-center gap-2 mb-4">
              <div className="p-2 rounded-xl bg-gradient-to-br from-primary-500 to-purple-600">
                <Gamepad2 className="w-5 h-5 text-white" />
              </div>
              <span className="text-xl font-black gradient-text">GameVerse</span>
            </Link>
            <p className="text-gray-500 text-sm leading-relaxed">
              La enciclopedia de videojuegos más completa. Datos impulsados por RAWG.io.
            </p>
            <div className="flex gap-3 mt-4">
              <a href="#" className="p-2 rounded-lg text-gray-500 hover:text-white hover:bg-white/10 transition-all" aria-label="Twitter">
                <Globe className="w-4 h-4" />
              </a>
              <a href="#" className="p-2 rounded-lg text-gray-500 hover:text-white hover:bg-white/10 transition-all" aria-label="RSS">
                <Rss className="w-4 h-4" />
              </a>
              <a href="#" className="p-2 rounded-lg text-gray-500 hover:text-white hover:bg-white/10 transition-all" aria-label="External">
                <ExternalLink className="w-4 h-4" />
              </a>
            </div>
          </div>

          {/* Navigation */}
          <div>
            <h4 className="text-sm font-semibold text-white uppercase tracking-wider mb-4">Explorar</h4>
            <ul className="space-y-2">
              {[
                { to: '/explore', label: 'Todos los juegos' },
                { to: '/rankings', label: 'Rankings' },
                { to: '/franchises', label: 'Franquicias' },
                { to: '/developers', label: 'Estudios' },
              ].map((link) => (
                <li key={link.to}>
                  <Link to={link.to} className="text-sm text-gray-500 hover:text-primary-400 transition-colors">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Genres */}
          <div>
            <h4 className="text-sm font-semibold text-white uppercase tracking-wider mb-4">Géneros</h4>
            <ul className="space-y-2">
              {[
                { label: 'Acción', slug: 'action' },
                { label: 'RPG', slug: 'role-playing-games-rpg' },
                { label: 'Aventura', slug: 'adventure' },
                { label: 'Terror', slug: 'action' },
                { label: 'Estrategia', slug: 'strategy' },
              ].map((g) => (
                <li key={g.slug}>
                  <Link to={`/explore?genres=${g.slug}`} className="text-sm text-gray-500 hover:text-primary-400 transition-colors">
                    {g.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* My Space */}
          <div>
            <h4 className="text-sm font-semibold text-white uppercase tracking-wider mb-4">Mi Espacio</h4>
            <ul className="space-y-2">
              {[
                { to: '/favorites', label: 'Favoritos' },
                { to: '/compare', label: 'Comparar juegos' },
                { to: '/rankings', label: 'Top 100' },
              ].map((link) => (
                <li key={link.to}>
                  <Link to={link.to} className="text-sm text-gray-500 hover:text-primary-400 transition-colors">
                    {link.label}
                  </Link>
                </li>
              ))}
              <li>
                <a
                  href="https://rawg.io"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-sm text-gray-500 hover:text-primary-400 transition-colors flex items-center gap-1"
                >
                  Datos: RAWG.io <ExternalLink className="w-3 h-3" />
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t border-white/5 mt-10 pt-6 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-sm text-gray-600">
            © {currentYear} GameVerse. Todos los derechos reservados.
          </p>
          <p className="text-xs text-gray-700">
            Datos de videojuegos proporcionados por{' '}
            <a href="https://rawg.io/apidocs" target="_blank" rel="noopener noreferrer" className="text-gray-500 hover:text-primary-400">
              RAWG API
            </a>
          </p>
        </div>
      </div>
    </footer>
  );
}
