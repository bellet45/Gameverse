import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Home, Compass, Gamepad2 } from 'lucide-react';

export default function NotFound() {
  return (
    <main className="min-h-screen flex items-center justify-center">
      <div className="text-center px-4">
        <motion.div
          initial={{ opacity: 0, y: -30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
        >
          {/* Animated 404 */}
          <div className="relative mb-8">
            <motion.div
              animate={{ y: [0, -10, 0] }}
              transition={{ repeat: Infinity, duration: 3, ease: 'easeInOut' }}
            >
              <Gamepad2 className="w-32 h-32 text-primary-500/40 mx-auto" />
            </motion.div>
            <div className="absolute inset-0 flex items-center justify-center">
              <span className="text-7xl md:text-9xl font-black gradient-text opacity-80">404</span>
            </div>
          </div>

          <motion.h1
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.3 }}
            className="text-2xl md:text-4xl font-black text-white mb-4"
          >
            Game Over
          </motion.h1>

          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.5 }}
            className="text-gray-400 text-lg mb-8 max-w-md mx-auto"
          >
            La página que buscas no existe o ha sido eliminada.
            Parece que este nivel no está disponible.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.7 }}
            className="flex flex-col sm:flex-row items-center justify-center gap-4"
          >
            <Link to="/" className="btn-primary" id="404-home-btn">
              <Home className="w-4 h-4" />
              Ir al Inicio
            </Link>
            <Link to="/explore" className="btn-secondary" id="404-explore-btn">
              <Compass className="w-4 h-4" />
              Explorar Juegos
            </Link>
          </motion.div>
        </motion.div>
      </div>
    </main>
  );
}
