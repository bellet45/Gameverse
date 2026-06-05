// ===== RAWG API Types =====

export interface RawgGame {
  id: number;
  slug: string;
  name: string;
  released: string;
  tba: boolean;
  background_image: string;
  rating: number;
  rating_top: number;
  ratings: Rating[];
  ratings_count: number;
  reviews_text_count: number;
  added: number;
  added_by_status: AddedByStatus;
  metacritic: number | null;
  playtime: number;
  suggestions_count: number;
  updated: string;
  user_game: null;
  reviews_count: number;
  saturated_color: string;
  dominant_color: string;
  platforms: PlatformElement[];
  parent_platforms: ParentPlatform[];
  genres: Genre[];
  stores: Store[];
  clip: null;
  tags: Tag[];
  esrb_rating: EsrbRating | null;
  short_screenshots: ShortScreenshot[];
}

export interface RawgGameDetail extends RawgGame {
  name_original: string;
  description: string;
  description_raw: string;
  metacritic_platforms: MetacriticPlatform[];
  background_image_additional: string;
  website: string;
  reactions: Record<string, number>;
  reddit_url: string;
  reddit_name: string;
  reddit_description: string;
  reddit_logo: string;
  reddit_count: number;
  twitch_count: number;
  youtube_count: number;
  alternative_names: string[];
  metacritic_url: string;
  parents_count: number;
  additions_count: number;
  game_series_count: number;
  developers: Company[];
  publishers: Company[];
}

export interface Rating {
  id: number;
  title: string;
  count: number;
  percent: number;
}

export interface AddedByStatus {
  yet: number;
  owned: number;
  beaten: number;
  toplay: number;
  dropped: number;
  playing: number;
}

export interface PlatformElement {
  platform: Platform;
  released_at: string | null;
  requirements: Requirements;
}

export interface Platform {
  id: number;
  name: string;
  slug: string;
  image: null;
  year_end: null;
  year_start: number | null;
  games_count: number;
  image_background: string;
}

export interface Requirements {
  minimum?: string;
  recommended?: string;
}

export interface ParentPlatform {
  platform: {
    id: number;
    name: string;
    slug: string;
  };
}

export interface Genre {
  id: number;
  name: string;
  slug: string;
  games_count: number;
  image_background: string;
}

export interface Store {
  id: number;
  store: StoreDetail;
}

export interface StoreDetail {
  id: number;
  name: string;
  slug: string;
  domain: string;
  games_count: number;
  image_background: string;
}

export interface Tag {
  id: number;
  name: string;
  slug: string;
  language: string;
  games_count: number;
  image_background: string;
}

export interface EsrbRating {
  id: number;
  name: string;
  slug: string;
}

export interface ShortScreenshot {
  id: number;
  image: string;
}

export interface MetacriticPlatform {
  metascore: number;
  url: string;
  platform: Platform;
}

export interface Company {
  id: number;
  name: string;
  slug: string;
  games_count: number;
  image_background: string;
}

export interface Screenshot {
  id: number;
  image: string;
  width: number;
  height: number;
  is_deleted: boolean;
}

export interface Trailer {
  id: number;
  name: string;
  preview: string;
  data: {
    '480': string;
    max: string;
  };
}

// ===== API Response Types =====

export interface PaginatedResponse<T> {
  count: number;
  next: string | null;
  previous: string | null;
  results: T[];
}

// ===== App-specific Types =====

export type FavoriteList = 'favorites' | 'wishlist' | 'playing' | 'completed';

export interface FavoriteGame {
  id: number;
  slug: string;
  name: string;
  background_image: string;
  rating: number;
  released: string;
  genres: Genre[];
  platforms: PlatformElement[];
  lists: FavoriteList[];
  addedAt: string;
}

export interface SearchFilters {
  query: string;
  genres: string;
  platforms: string;
  ordering: string;
  year: string;
  publishers: string;
  developers: string;
  tags: string;
}

export interface ThemeContextType {
  isDark: boolean;
  toggleTheme: () => void;
}

export interface FavoritesContextType {
  favorites: FavoriteGame[];
  addToList: (game: RawgGame, list: FavoriteList) => void;
  removeFromList: (gameId: number, list: FavoriteList) => void;
  isInList: (gameId: number, list: FavoriteList) => boolean;
  getGameLists: (gameId: number) => FavoriteList[];
  clearAll: () => void;
}

export interface Developer {
  id: number;
  name: string;
  slug: string;
  games_count: number;
  image_background: string;
  description?: string;
  games?: RawgGame[];
}

export interface GameSeries {
  id: number;
  slug: string;
  name: string;
  background_image: string;
  rating: number;
  released: string;
  genres: Genre[];
}
