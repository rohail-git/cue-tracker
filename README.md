# Cue — Unified Media Tracker

A beautiful, unified media tracking app that treats movies, TV shows, anime, games, comics, manga, and novels as equal citizens in a single "Up Next" queue. Built with the "wolf in sheep's clothing" philosophy — simple on the surface, powerful underneath.

## 🌐 Live Demo

**Production:** https://cute-nu-nine.vercel.app  
**GitHub:** https://github.com/rohail-git/cue-tracker

## ✨ Features

### 🎯 Core Concept: Atomic Units & Smart Containers
- **Atomic Units**: The smallest trackable piece — episodes, chapters, issues, missions, movies
- **Smart Containers**: Collections that dynamically watch atomic units — seasons, TPBs, omnibuses, trilogies, campaigns
- **Bi-directional Sync**: Log an issue → TPB progresses. Check off a TPB → issues marked read. Never double-log.

### 🎮 Unified Queue (Bingers-style)
- Single "Up Next" feed mixing all media types
- One-tap logging with smart nudges ("Finished Issue #6 → Vol. 1 TPB complete!")
- Active rotation vs. Collecting Dust sections
- Dark mode first, responsive design

### 📚 Cross-Media Intelligence
- Comic issues feeding TPBs, omnibuses, reading orders simultaneously
- Game chapter detection with community-sourced fallbacks
- Franchise-level tracking (Star Wars across movies, shows, games, comics)
- Custom cross-media runs (Witcher: books → games → show)

### ⭐ Granular Ratings with Smart Averages
- Rate individual episodes/chapters/issues
- Auto-calculated season/series/container averages
- One-tap override with both values preserved
- Rating breakdowns on flipped cards

### 🔍 Smart Search & Discovery
- Color-coded filter pills (Watch/Read/Play)
- Real-time filtering while typing
- Deduplicated results with format badges
- Multi-source API aggregation (TMDB, IGDB, AniList, MangaDex, OpenLibrary, Comic Vine)

### 📦 Import & Export
- Safe, non-destructive imports from Letterboxd, Goodreads, Trakt, Comic Geeks
- Preview, undo, and backup snapshots
- Human-readable CSV exports
- Lossless JSON backups

## 🚀 Getting Started

### Prerequisites
- Node.js 22+
- npm/pnpm/yarn

### Installation

```bash
# Clone and install
git clone <repo-url>
cd cue
npm install

# Copy environment template
cp .env.example .env.local

# Add your API keys (optional but recommended)
# TMDB: https://www.themoviedb.org/settings/api
# IGDB: https://api-docs.igdb.com/#getting-started
# Google Books: https://developers.google.com/books/docs/v1/using#APIKey
# Comic Vine: https://www.gamespot.com/api/

# Start development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to see the app.

### Environment Variables

| Variable | Required | Description |
|----------|----------|-------------|
| `TMDB_API_KEY` | No | Movies & TV shows data |
| `IGDB_CLIENT_ID` | No | Video games data |
| `IGDB_ACCESS_TOKEN` | No | Video games data |
| `GOOGLE_BOOKS_API_KEY` | No | Books data (higher rate limits) |
| `COMICVINE_API_KEY` | No | Comics data |

The app works fully offline with localStorage persistence. API keys enhance search and metadata.

## 🏗️ Architecture

```
src/
├── app/                    # Next.js App Router pages
│   ├── api/               # API routes (TMDB, IGDB, AniList, etc.)
│   ├── (pages)/           # Queue, Library, Search, Profile
│   └── layout.tsx         # Root layout with providers
├── components/
│   ├── ui/                # Primitive components (Button, Card, Input, Badge)
│   ├── queue/             # QueueCard with flip animation
│   ├── search/            # FilterPills, SearchResults
│   └── layout/            # BottomNav, SideNav, PageLayout
├── hooks/
│   └── useMediaTracker.ts # Main state management hook
├── lib/
│   ├── api.ts             # External API clients
│   ├── db.ts              # LocalStorage database layer
│   └── utils.ts           # Utility functions
└── types/
    └── index.ts           # TypeScript definitions
```

### Data Model

```
MediaWork (Movie, Show, Anime, Novel, Comic, Manga, Game)
  └── Container (Season, Cour, Volume, Arc, TPB, Omnibus, Trilogy, Campaign, etc.)
        └── AtomicUnit (Episode, Chapter, Issue, Mission, Movie, Level)
              └── LogEntry (User's log: date, rating, status, notes)

Edition (Collected: TPB, HC, Omnibus, Compact | Series Run)
  └── EditionAtomicUnit (Maps edition to ordered atomic units)

Franchise (Umbrella: Star Wars, MCU, Witcher)
CrossMediaRun (User-curated cross-media playlists)
```

## 🎨 Design Philosophy

### Wolf in Sheep's Clothing
- **Front (Sheep)**: Clean card — cover, title, next unit, check button
- **Back (Wolf)**: Deep inspector — container mappings, ratings, progress, metadata

### Progressive Disclosure
- New users see only what they need
- Power users access full relational engine via flip/tap
- No settings walls, no spreadsheet anxiety

### Color-Coded Media Types
- 🔵 **Watch** (Blue): Movies, TV, Anime
- 🟠 **Read** (Amber): Novels, Comics, Manga
- 🟣 **Play** (Purple): Games

## 📱 Responsive Design

- **Mobile**: Bottom navigation, touch-optimized cards, swipe gestures
- **Tablet**: Side navigation, adapted grid layouts
- **Desktop**: Full sidebar, multi-column grids, keyboard shortcuts

## 🔧 Development

```bash
# Type checking
npm run type-check

# Linting
npm run lint

# Build for production
npm run build

# Preview production build
npm run start
```

## 📄 License

MIT License — feel free to use for personal or commercial projects.

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Run type-check and lint
5. Submit a PR

## 🙏 Acknowledgments

- **TMDB** for movie/TV data
- **IGDB** for game data
- **AniList** for anime/manga data
- **MangaDex** for manga data
- **Open Library** for book data
- **Comic Vine** for comic data
- **Bingers** for UI inspiration
- **Framer Motion** for animations
- **Tailwind CSS** for styling
- **Next.js** for the framework