import { Suspense, lazy } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Navbar } from './components/layout/Navbar';
import { Footer } from './components/layout/Footer';
import { ThemeProvider } from './store/themeStore';
import { FavoritesProvider } from './store/favoritesStore';
import { Gamepad2 } from 'lucide-react';

// Lazy loaded pages
const Home = lazy(() => import('./pages/Home'));
const Explore = lazy(() => import('./pages/Explore'));
const GameDetail = lazy(() => import('./pages/GameDetail'));
const Compare = lazy(() => import('./pages/Compare'));
const Rankings = lazy(() => import('./pages/Rankings'));
const Franchises = lazy(() => import('./pages/Franchises'));
const Developers = lazy(() => import('./pages/Developers'));
const Favorites = lazy(() => import('./pages/Favorites'));
const NotFound = lazy(() => import('./pages/NotFound'));

function PageLoader() {
  return (
    <div className="fixed inset-0 flex items-center justify-center bg-dark-500 z-50">
      <motion.div
        animate={{ rotate: 360, scale: [1, 1.1, 1] }}
        transition={{ repeat: Infinity, duration: 1.5, ease: 'linear' }}
        className="p-4 rounded-2xl bg-gradient-to-br from-primary-500 to-purple-600 shadow-glow-blue"
      >
        <Gamepad2 className="w-8 h-8 text-white" />
      </motion.div>
    </div>
  );
}

const pageVariants = {
  initial: { opacity: 0, y: 10 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -10 },
};

function AnimatedPage({ children }: { children: React.ReactNode }) {
  return (
    <motion.div
      variants={pageVariants}
      initial="initial"
      animate="animate"
      exit="exit"
      transition={{ duration: 0.3 }}
    >
      {children}
    </motion.div>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <FavoritesProvider>
        <BrowserRouter>
          <div className="min-h-screen bg-dark-500 text-white flex flex-col">
            <Navbar />
            <Suspense fallback={<PageLoader />}>
              <Routes>
                <Route path="/" element={<AnimatedPage><Home /></AnimatedPage>} />
                <Route path="/explore" element={<AnimatedPage><Explore /></AnimatedPage>} />
                <Route path="/game/:slug" element={<AnimatedPage><GameDetail /></AnimatedPage>} />
                <Route path="/compare" element={<AnimatedPage><Compare /></AnimatedPage>} />
                <Route path="/rankings" element={<AnimatedPage><Rankings /></AnimatedPage>} />
                <Route path="/franchises" element={<AnimatedPage><Franchises /></AnimatedPage>} />
                <Route path="/developers" element={<AnimatedPage><Developers /></AnimatedPage>} />
                <Route path="/favorites" element={<AnimatedPage><Favorites /></AnimatedPage>} />
                <Route path="*" element={<AnimatedPage><NotFound /></AnimatedPage>} />
              </Routes>
            </Suspense>
            <Footer />
          </div>
        </BrowserRouter>
      </FavoritesProvider>
    </ThemeProvider>
  );
}
