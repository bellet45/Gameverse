// Utility functions for formatting and helpers

export function formatRating(rating: number): string {
  return rating.toFixed(1);
}

export function getRatingColor(rating: number): string {
  if (rating >= 4) return 'text-green-400';
  if (rating >= 3) return 'text-yellow-400';
  if (rating >= 2) return 'text-orange-400';
  return 'text-red-400';
}

export function getMetacriticColor(score: number | null): string {
  if (!score) return 'bg-gray-600 text-gray-300';
  if (score >= 75) return 'bg-green-600 text-white';
  if (score >= 50) return 'bg-yellow-600 text-white';
  return 'bg-red-600 text-white';
}

export function formatDate(dateStr: string): string {
  if (!dateStr) return 'Sin fecha';
  const date = new Date(dateStr);
  return date.toLocaleDateString('es-ES', { year: 'numeric', month: 'long', day: 'numeric' });
}

export function formatYear(dateStr: string): string {
  if (!dateStr) return '—';
  return new Date(dateStr).getFullYear().toString();
}

export function getPlatformIcon(slug: string): string {
  const icons: Record<string, string> = {
    pc: '🖥️',
    playstation5: '🎮',
    playstation4: '🎮',
    playstation3: '🎮',
    'xbox-series-x': '🎮',
    'xbox-one': '🎮',
    'xbox-360': '🎮',
    nintendo: '🎮',
    'nintendo-switch': '🕹️',
    ios: '📱',
    android: '📱',
    mac: '🍎',
    linux: '🐧',
  };
  return icons[slug] || '🎮';
}

export function getPlatformShortName(name: string): string {
  const map: Record<string, string> = {
    'PlayStation 5': 'PS5',
    'PlayStation 4': 'PS4',
    'PlayStation 3': 'PS3',
    'PlayStation 2': 'PS2',
    'Xbox Series X': 'XSX',
    'Xbox One': 'XBO',
    'Xbox 360': 'X360',
    'Nintendo Switch': 'NSW',
    'PC': 'PC',
    'macOS': 'Mac',
    'Linux': 'Linux',
    'Android': 'AND',
    'iOS': 'iOS',
  };
  return map[name] || name.substring(0, 4);
}

export function getEsrbColor(rating: string): string {
  const map: Record<string, string> = {
    'Everyone': 'bg-green-700',
    'Everyone 10+': 'bg-green-600',
    'Teen': 'bg-yellow-600',
    'Mature': 'bg-orange-600',
    'Adults Only': 'bg-red-700',
    'Rating Pending': 'bg-gray-600',
  };
  return map[rating] || 'bg-gray-600';
}

export function truncate(text: string, maxLength: number): string {
  if (text.length <= maxLength) return text;
  return text.substring(0, maxLength).trimEnd() + '...';
}

export function stripHtml(html: string): string {
  return html.replace(/<[^>]*>/g, '').replace(/&[^;]+;/g, ' ').trim();
}

export function formatNumber(num: number): string {
  if (num >= 1_000_000) return `${(num / 1_000_000).toFixed(1)}M`;
  if (num >= 1_000) return `${(num / 1_000).toFixed(1)}K`;
  return num.toString();
}

export function getGenreGradient(genreSlug: string): string {
  const gradients: Record<string, string> = {
    action: 'from-red-900/60 to-orange-900/60',
    rpg: 'from-purple-900/60 to-blue-900/60',
    adventure: 'from-green-900/60 to-teal-900/60',
    'open-world': 'from-sky-900/60 to-indigo-900/60',
    horror: 'from-gray-900/80 to-red-950/60',
    strategy: 'from-yellow-900/60 to-amber-900/60',
    indie: 'from-pink-900/60 to-purple-900/60',
    simulation: 'from-cyan-900/60 to-blue-900/60',
    racing: 'from-orange-900/60 to-yellow-900/60',
    sports: 'from-green-900/60 to-emerald-900/60',
    shooter: 'from-zinc-900/60 to-red-900/60',
    fighting: 'from-red-900/60 to-purple-900/60',
    puzzle: 'from-violet-900/60 to-blue-900/60',
    arcade: 'from-yellow-900/60 to-pink-900/60',
    platformer: 'from-blue-900/60 to-green-900/60',
    casual: 'from-pink-900/60 to-yellow-900/60',
    'massively-multiplayer': 'from-blue-900/60 to-purple-900/60',
    family: 'from-orange-900/60 to-yellow-900/60',
    'board-games': 'from-amber-900/60 to-green-900/60',
    educational: 'from-cyan-900/60 to-green-900/60',
  };
  return gradients[genreSlug] || 'from-dark-300/60 to-dark-400/60';
}
