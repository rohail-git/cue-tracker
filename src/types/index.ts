export type MediaType = 'movie' | 'show' | 'anime' | 'novel' | 'comic' | 'manga' | 'game';

export type ContainerType = 
  | 'season' | 'cour' | 'volume' | 'arc' 
  | 'tpb' | 'hardcover' | 'omnibus' | 'compendium' 
  | 'trilogy' | 'film_series' | 'franchise' 
  | 'campaign' | 'dlc' | 'act' 
  | 'book_series' | 'reading_order' | 'event';

export type AtomicUnitType = 
  | 'episode' | 'movie' | 'chapter' | 'issue' | 'mission' | 'act' | 'level';

export interface MediaWork {
  id: string;
  type: MediaType;
  title: string;
  originalTitle?: string;
  year?: number;
  overview?: string;
  posterPath?: string;
  backdropPath?: string;
  genres: string[];
  creators: Creator[];
  externalIds: Record<string, string>;
  status: 'ongoing' | 'ended' | 'upcoming' | 'cancelled';
  totalUnits?: number;
  unitLabel?: string;
  franchiseId?: string;
  metadata: Record<string, unknown>;
  createdAt: string;
  updatedAt: string;
}

export interface Creator {
  id: string;
  name: string;
  role: 'author' | 'director' | 'mangaka' | 'studio' | 'developer' | 'publisher' | 'artist' | 'writer' | 'producer' | 'creator' | 'actor';
  mediaWorkIds: string[];
}

export interface Franchise {
  id: string;
  name: string;
  description?: string;
  mediaWorkIds: string[];
  posterPath?: string;
}

export interface Container {
  id: string;
  type: ContainerType;
  title: string;
  mediaWorkId: string;
  parentContainerId?: string;
  order: number;
  totalUnits: number;
  unitLabel: string;
  posterPath?: string;
  metadata: Record<string, unknown>;
  createdAt: string;
  updatedAt: string;
}

export interface AtomicUnit {
  id: string;
  mediaWorkId: string;
  containerId?: string;
  type: AtomicUnitType;
  number: number;
  absoluteNumber?: number;
  title?: string;
  overview?: string;
  airDate?: string;
  runtime?: number;
  pageCount?: number;
  stillPath?: string;
  externalIds: Record<string, string>;
  order: number;
  metadata: Record<string, unknown>;
  createdAt: string;
  updatedAt: string;
}

export interface ContainerAtomicUnit {
  containerId: string;
  atomicUnitId: string;
  order: number;
  isOptional?: boolean;
}

export interface LogEntry {
  id: string;
  userId: string;
  atomicUnitId: string;
  containerId?: string;
  editionId?: string;
  status: 'completed' | 'in_progress' | 'dropped' | 'planned';
  rating?: number;
  ratingOverride?: number;
  date: string;
  notes?: string;
  source?: string;
  progress?: number;
  createdAt: string;
  updatedAt: string;
}

export interface Edition {
  id: string;
  mediaWorkId: string;
  type: 'collected' | 'series_run';
  title: string;
  format: 'tpb' | 'hardcover' | 'omnibus' | 'compendium' | 'compact' | 'digest' | 'single_issue' | 'digital' | 'physical';
  isbn?: string;
  volume?: number;
  issueRange?: string;
  coverPath?: string;
  publisher?: string;
  releaseDate?: string;
  pageCount?: number;
  price?: number;
  owned: boolean;
  wishlist: boolean;
  metadata: Record<string, unknown>;
  createdAt: string;
  updatedAt: string;
}

export interface EditionAtomicUnit {
  editionId: string;
  atomicUnitId: string;
  order: number;
}

export interface UserProgress {
  id: string;
  userId: string;
  mediaWorkId: string;
  containerId?: string;
  editionId?: string;
  currentUnit: number;
  totalUnits: number;
  status: 'active' | 'in_progress' | 'completed' | 'paused' | 'dropped' | 'planned';
  lastLogDate?: string;
  rating?: number;
  ratingOverride?: number;
  autoRating?: number;
  updatedAt: string;
}

export interface QueueItem extends UserProgress {
  mediaWork: MediaWork;
  nextAtomicUnit?: AtomicUnit;
  container?: Container;
  edition?: Edition;
  smartNudge?: string;
  section: 'active' | 'dust';
}

export interface SearchResult {
  id: string;
  type: MediaType;
  format: 'series' | 'film' | 'season' | 'volume' | 'edition' | 'game';
  title: string;
  year?: number;
  posterPath?: string;
  mediaWorkId: string;
  containerId?: string;
  editionId?: string;
}

export interface RatingBreakdown {
  id: string;
  userId: string;
  targetId: string;
  calculatedAvg: number;
  manualOverride?: number;
  unitRatings: { unitId: string; rating: number }[];
  unitCount: number;
}

export interface ImportPreview {
  totalRows: number;
  matched: number;
  newItems: number;
  conflicts: number;
  errors: number;
  items: ImportPreviewItem[];
}

export interface ImportPreviewItem {
  row: number;
  title: string;
  type: MediaType;
  matchedId?: string;
  confidence: 'high' | 'medium' | 'low' | 'none';
  status?: string;
  rating?: number;
  date?: string;
  action: 'create' | 'update' | 'skip' | 'confirm';
}

export interface GameChapterSet {
  gameId: string;
  label: 'chapter' | 'mission' | 'act' | 'sequence' | 'custom';
  count: number;
  chapters: GameChapter[];
  source: 'igdb' | 'steam' | 'wiki' | 'community' | 'manual';
  confidence: number;
}

export interface GameChapter {
  number: number;
  title?: string;
  isMainStory: boolean;
}

export interface CrossMediaRun {
  id: string;
  userId: string;
  name: string;
  franchiseId?: string;
  items: CrossMediaRunItem[];
  createdAt: string;
  updatedAt: string;
}

export interface CrossMediaRunItem {
  id: string;
  mediaWorkId: string;
  containerId?: string;
  editionId?: string;
  order: number;
  completed: boolean;
}

export interface AnalyticsData {
  yourDays: { date: string; count: number }[];
  pulse16Week: { week: string; logs: number; time: number }[];
  whenYouEngage: { hour: number; day: number; count: number }[];
  hallOfFame: { mediaWorkId: string; count: number; type: MediaType }[];
  backlogForecast: { mediaWorkId: string; estimatedHours: number }[];
  tasteDna: { genre: string; weight: number }[];
}

export interface ApiResponse<T> {
  data?: T;
  error?: string;
  status: number;
}

export type FilterPill = 'all' | 'tv' | 'movies' | 'anime' | 'manga' | 'comics' | 'novels' | 'games';

export const FILTER_PILLS: { value: FilterPill; label: string; color: string; group: 'watch' | 'read' | 'play' | 'all' }[] = [
  { value: 'all', label: 'All', color: 'bg-white/10 text-white', group: 'all' },
  { value: 'tv', label: 'TV', color: 'bg-blue-500/20 text-blue-300', group: 'watch' },
  { value: 'movies', label: 'Movies', color: 'bg-blue-500/20 text-blue-300', group: 'watch' },
  { value: 'anime', label: 'Anime', color: 'bg-blue-500/20 text-blue-300', group: 'watch' },
  { value: 'manga', label: 'Manga', color: 'bg-amber-500/20 text-amber-300', group: 'read' },
  { value: 'comics', label: 'Comics', color: 'bg-amber-500/20 text-amber-300', group: 'read' },
  { value: 'novels', label: 'Novels', color: 'bg-amber-500/20 text-amber-300', group: 'read' },
  { value: 'games', label: 'Games', color: 'bg-purple-500/20 text-purple-300', group: 'play' },
];

export const MEDIA_TYPE_LABELS: Record<MediaType, string> = {
  movie: 'Movie',
  show: 'TV Show',
  anime: 'Anime',
  novel: 'Novel',
  comic: 'Comic',
  manga: 'Manga',
  game: 'Game',
};

export const CONTAINER_TYPE_LABELS: Record<ContainerType, string> = {
  season: 'Season',
  cour: 'Cour',
  volume: 'Volume',
  arc: 'Story Arc',
  tpb: 'Trade Paperback',
  hardcover: 'Hardcover',
  omnibus: 'Omnibus',
  compendium: 'Compendium',
  trilogy: 'Trilogy',
  film_series: 'Film Series',
  franchise: 'Franchise',
  campaign: 'Campaign',
  dlc: 'DLC',
  act: 'Act',
  book_series: 'Book Series',
  reading_order: 'Reading Order',
  event: 'Event',
};