'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { BookOpen, Film, Tv, Gamepad2, Grid, List, Filter, Star, Heart, Eye, RotateCcw } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Card } from '@/components/ui/Card';
import { FilterPills } from '@/components/search/FilterPills';
import { PageLayout } from '@/components/layout/BottomNav';
import { useMediaTracker } from '@/hooks/useMediaTracker';
import type { FilterPill, MediaWork, MediaType } from '@/types';

const MEDIA_ICONS: Record<MediaType, React.ComponentType<{ className?: string }>> = {
  movie: Film,
  show: Tv,
  anime: Tv,
  novel: BookOpen,
  comic: BookOpen,
  manga: BookOpen,
  game: Gamepad2,
};

const MEDIA_COLORS: Record<MediaType, string> = {
  movie: 'text-purple-400',
  show: 'text-blue-400',
  anime: 'text-pink-400',
  novel: 'text-amber-400',
  comic: 'text-orange-400',
  manga: 'text-red-400',
  game: 'text-green-400',
};

const TABS = [
  { key: 'all', label: 'All', icon: Grid },
  { key: 'watch', label: 'Watch', icon: Tv },
  { key: 'read', label: 'Read', icon: BookOpen },
  { key: 'play', label: 'Play', icon: Gamepad2 },
] as const;

type TabKey = 'all' | 'watch' | 'read' | 'play';

export default function LibraryPage() {
  const { mediaWorks, editions, userProgress, queue, toggleOwned, toggleWishlist, removeFromQueue } = useMediaTracker();
  
  const [activeTab, setActiveTab] = useState<TabKey>('all');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [filter, setFilter] = useState<FilterPill>('all');
  const [sortBy, setSortBy] = useState<'title' | 'progress' | 'rating' | 'date'>('title');

  const getFilteredWorks = () => {
    let works = mediaWorks.works;
    
    if (activeTab !== 'all') {
      const typeMap: Record<TabKey, MediaType[]> = {
        all: [],
        watch: ['movie', 'show', 'anime'],
        read: ['novel', 'comic', 'manga'],
        play: ['game'],
      };
      works = works.filter(w => typeMap[activeTab].includes(w.type));
    }

    if (filter !== 'all') {
      const filterMap: Record<FilterPill, MediaType[]> = {
        all: [],
        tv: ['show'],
        movies: ['movie'],
        anime: ['anime'],
        manga: ['manga'],
        comics: ['comic'],
        novels: ['novel'],
        games: ['game'],
      };
      works = works.filter(w => filterMap[filter].includes(w.type));
    }

    return works;
  };

  const filteredWorks = getFilteredWorks();

  const getProgress = (work: MediaWork) => {
    const progress = userProgress.progress.find(p => p.userId === 'user-1' && p.mediaWorkId === work.id);
    return progress ? { current: progress.currentUnit, total: progress.totalUnits, status: progress.status } : null;
  };

  const getEditions = (workId: string) => editions.editions.filter(e => e.mediaWorkId === workId);

  const LibraryCard = ({ work }: { work: MediaWork }) => {
    const progress = getProgress(work);
    const workEditions = getEditions(work.id);
    const ownedEditions = workEditions.filter(e => e.owned);
    const wishlistEditions = workEditions.filter(e => e.wishlist);
    const Icon = MEDIA_ICONS[work.type];
    const color = MEDIA_COLORS[work.type];
    const percent = progress && progress.total > 0 ? Math.round((progress.current / progress.total) * 100) : 0;

    return (
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="group"
      >
        <Card variant="outlined" interactive className="relative overflow-hidden h-full flex flex-col">
          <div className="relative aspect-[2/3] overflow-hidden">
            {work.posterPath ? (
              <img
                src={work.posterPath}
                alt={work.title}
                className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                loading="lazy"
              />
            ) : (
              <div className="w-full h-full bg-gradient-to-br from-zinc-800 to-zinc-700 flex items-center justify-center">
                <Icon className="h-12 w-12 text-zinc-500" />
              </div>
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-zinc-950/90 via-transparent to-transparent" />
            
            <div className="absolute top-2 left-2 flex items-center gap-1">
              <Icon className={cn('h-4 w-4', color)} />
              <Badge variant="outline" size="sm" className="capitalize">{work.type}</Badge>
            </div>

            {work.year && (
              <Badge variant="default" size="sm" className="absolute top-2 right-2">{work.year}</Badge>
            )}

            {progress && (
              <div className="absolute bottom-2 left-2 right-2">
                <div className="flex items-center justify-between text-xs mb-1">
                  <span className="text-zinc-300 font-medium">{progress.current} / {progress.total}</span>
                  <span className="text-zinc-500">{percent}%</span>
                </div>
                <div className="h-1.5 bg-zinc-800 rounded-full overflow-hidden">
                  <div className="h-full bg-gradient-to-r from-zinc-500 to-zinc-300 rounded-full" style={{ width: `${percent}%` }} />
                </div>
              </div>
            )}

            <div className="absolute bottom-2 right-2 flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
              {ownedEditions.length > 0 && (
                <Button variant="ghost" size="icon" className="h-7 w-7 text-amber-400 hover:text-amber-300" 
                  onClick={(e) => { e.stopPropagation(); toggleOwned(ownedEditions[0].id); }}
                  aria-label="Toggle owned"
                >
                  <Heart className="h-4 w-4 fill-current" />
                </Button>
              )}
              {wishlistEditions.length > 0 && (
                <Button variant="ghost" size="icon" className="h-7 w-7 text-zinc-400 hover:text-zinc-200"
                  onClick={(e) => { e.stopPropagation(); toggleWishlist(wishlistEditions[0].id); }}
                  aria-label="Toggle wishlist"
                >
                  <Eye className="h-4 w-4" />
                </Button>
              )}
              <Button variant="ghost" size="icon" className="h-7 w-7 text-zinc-400 hover:text-zinc-200"
                onClick={(e) => { e.stopPropagation(); removeFromQueue(work.id); }}
                aria-label="Remove from library"
              >
                <RotateCcw className="h-4 w-4" />
              </Button>
            </div>
          </div>

          <div className="p-3 flex-1 flex flex-col">
            <h3 className="font-semibold text-zinc-100 truncate mb-1">{work.title}</h3>
            <p className="text-sm text-zinc-500 mb-2 truncate">{work.overview?.slice(0, 100)}...</p>
            
            <div className="mt-auto flex items-center justify-between pt-2 border-t border-zinc-800">
              <div className="flex items-center gap-2">
                {ownedEditions.length > 0 && (
                  <Badge variant="success" size="sm">{ownedEditions.length} owned</Badge>
                )}
                {wishlistEditions.length > 0 && (
                  <Badge variant="outline" size="sm">{wishlistEditions.length} wishlist</Badge>
                )}
              </div>
              {progress && (
                <Badge variant={progress.status === 'completed' ? 'success' : 'default'} size="sm">
                  {progress.status}
                </Badge>
              )}
            </div>
          </div>
        </Card>
      </motion.div>
    );
  };

  const LibraryListItem = ({ work }: { work: MediaWork }) => {
    const progress = getProgress(work);
    const workEditions = getEditions(work.id);
    const ownedEditions = workEditions.filter(e => e.owned);
    const Icon = MEDIA_ICONS[work.type];
    const color = MEDIA_COLORS[work.type];
    const percent = progress && progress.total > 0 ? Math.round((progress.current / progress.total) * 100) : 0;

    return (
      <motion.div
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        className="group"
      >
        <Card variant="outlined" interactive className="overflow-hidden">
          <div className="flex items-center gap-4 p-3">
            <div className="relative w-16 h-24 flex-shrink-0">
              {work.posterPath ? (
                <img src={work.posterPath} alt={work.title} className="w-full h-full object-cover rounded-lg" loading="lazy" />
              ) : (
                <div className="w-full h-full bg-gradient-to-br from-zinc-800 to-zinc-700 rounded-lg flex items-center justify-center">
                  <Icon className="h-8 w-8 text-zinc-500" />
                </div>
              )}
            </div>
            
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-1">
                <Icon className={cn('h-4 w-4', color)} />
                <Badge variant="outline" size="sm" className="capitalize">{work.type}</Badge>
                {work.year && <Badge variant="default" size="sm">{work.year}</Badge>}
              </div>
              <h3 className="font-semibold text-zinc-100 truncate mb-1">{work.title}</h3>
              <p className="text-sm text-zinc-500 truncate">{work.overview?.slice(0, 120)}...</p>
              
              {progress && (
                <div className="mt-2 flex items-center gap-3">
                  <div className="flex-1 max-w-xs h-1.5 bg-zinc-800 rounded-full overflow-hidden">
                    <div className="h-full bg-gradient-to-r from-zinc-500 to-zinc-300 rounded-full" style={{ width: `${percent}%` }} />
                  </div>
                  <span className="text-xs font-mono text-zinc-400 w-20 text-right">{progress.current}/{progress.total}</span>
                  <Badge variant={progress.status === 'completed' ? 'success' : 'default'} size="sm">{progress.status}</Badge>
                </div>
              )}
            </div>

            <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
              {ownedEditions.length > 0 && (
                <Button variant="ghost" size="icon" className="h-8 w-8 text-amber-400 hover:text-amber-300"
                  onClick={(e) => { e.stopPropagation(); toggleOwned(ownedEditions[0].id); }}
                >
                  <Heart className="h-4 w-4 fill-current" />
                </Button>
              )}
              <Button variant="ghost" size="icon" className="h-8 w-8 text-zinc-400 hover:text-zinc-200"
                onClick={(e) => { e.stopPropagation(); removeFromQueue(work.id); }}
              >
                <RotateCcw className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </Card>
      </motion.div>
    );
  };

  return (
    <PageLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold text-zinc-100 tracking-tight">Library</h1>
          <div className="flex items-center gap-2">
            <Button variant="ghost" size="icon" onClick={() => setViewMode('grid')} aria-label="Grid view" className={viewMode === 'grid' ? 'text-zinc-100' : 'text-zinc-500'}>
              <Grid className="h-5 w-5" />
            </Button>
            <Button variant="ghost" size="icon" onClick={() => setViewMode('list')} aria-label="List view" className={viewMode === 'list' ? 'text-zinc-100' : 'text-zinc-500'}>
              <List className="h-5 w-5" />
            </Button>
          </div>
        </div>

        <div className="flex items-center gap-4 overflow-x-auto pb-2">
          {TABS.map(tab => (
            <Button
              key={tab.key}
              variant={activeTab === tab.key ? 'primary' : 'ghost'}
              size="sm"
              onClick={() => setActiveTab(tab.key)}
              className="whitespace-nowrap gap-1.5"
            >
              <tab.icon className="h-4 w-4" />
              {tab.label}
            </Button>
          ))}
        </div>

        <FilterPills value={filter} onChange={setFilter} className="md:px-0" />

        <div className="flex items-center justify-between text-sm text-zinc-500 mb-4">
          <span>{filteredWorks.length} titles</span>
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
            className="bg-zinc-900/50 border border-zinc-800 rounded-lg px-3 py-1.5 text-zinc-100 text-sm focus:outline-none focus:ring-2 focus:ring-zinc-500/50"
          >
            <option value="title">Sort by Title</option>
            <option value="progress">Sort by Progress</option>
            <option value="rating">Sort by Rating</option>
            <option value="date">Sort by Date Added</option>
          </select>
        </div>

        {filteredWorks.length === 0 ? (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex flex-col items-center justify-center py-16 px-4 text-center"
          >
            <div className="h-16 w-16 rounded-2xl bg-gradient-to-br from-zinc-800 to-zinc-700 flex items-center justify-center mb-6">
              <BookOpen className="h-8 w-8 text-zinc-500" />
            </div>
            <h2 className="text-xl font-semibold text-zinc-300 mb-2">Library is empty</h2>
            <p className="text-zinc-500 mb-6 max-w-sm">
              Add movies, shows, games, comics, manga, and novels to start building your collection.
            </p>
            <Button size="lg" asChild>
              <a href="/search">
                <Plus className="h-4 w-4 mr-1.5" />
                Browse & Add
              </a>
            </Button>
          </motion.div>
        ) : (
          viewMode === 'grid' ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
              {filteredWorks.map(work => <LibraryCard key={work.id} work={work} />)}
            </div>
          ) : (
            <div className="space-y-2">
              {filteredWorks.map(work => <LibraryListItem key={work.id} work={work} />)}
            </div>
          )
        )}
      </div>
    </PageLayout>
  );
}

import { Plus } from 'lucide-react';