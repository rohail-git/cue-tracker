'use client';

import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Filter, Plus, Zap } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { QueueCard } from '@/components/queue/QueueCard';
import { FilterPills, FilterPillGroup } from '@/components/search/FilterPills';
import { PageLayout } from '@/components/layout/BottomNav';
import { useMediaTracker, FILTER_PILLS } from '@/hooks/useMediaTracker';
import type { FilterPill } from '@/types';

export default function QueuePage() {
  const { 
    queue, 
    logUnit, 
    rateUnit, 
    addToQueue, 
    removeFromQueue,
    search,
  } = useMediaTracker();
  
  const [activeFilter, setActiveFilter] = useState<FilterPill>('all');
  const [showAddDialog, setShowAddDialog] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<typeof search.results>([]);
  const [searchLoading, setSearchLoading] = useState(false);

  const activeQueue = queue.activeQueue.filter(item => 
    activeFilter === 'all' || item.mediaWork.type === activeFilter ||
    (activeFilter === 'tv' && (item.mediaWork.type === 'show' || item.mediaWork.type === 'anime')) ||
    (activeFilter === 'movies' && item.mediaWork.type === 'movie') ||
    (activeFilter === 'anime' && item.mediaWork.type === 'anime') ||
    (activeFilter === 'manga' && item.mediaWork.type === 'manga') ||
    (activeFilter === 'comics' && item.mediaWork.type === 'comic') ||
    (activeFilter === 'novels' && item.mediaWork.type === 'novel') ||
    (activeFilter === 'games' && item.mediaWork.type === 'game')
  );

  const dustQueue = queue.dustQueue.filter(item => 
    activeFilter === 'all' || item.mediaWork.type === activeFilter ||
    (activeFilter === 'tv' && (item.mediaWork.type === 'show' || item.mediaWork.type === 'anime')) ||
    (activeFilter === 'movies' && item.mediaWork.type === 'movie') ||
    (activeFilter === 'anime' && item.mediaWork.type === 'anime') ||
    (activeFilter === 'manga' && item.mediaWork.type === 'manga') ||
    (activeFilter === 'comics' && item.mediaWork.type === 'comic') ||
    (activeFilter === 'novels' && item.mediaWork.type === 'novel') ||
    (activeFilter === 'games' && item.mediaWork.type === 'game')
  );

  const handleSearch = async (query: string) => {
    setSearchQuery(query);
    if (!query.trim()) {
      setSearchResults([]);
      return;
    }
    setSearchLoading(true);
    await search.search(query, activeFilter);
    setSearchResults(search.results);
    setSearchLoading(false);
  };

  const handleAddResult = (result: typeof search.results[0]) => {
    addToQueue(result.mediaWorkId);
    setShowAddDialog(false);
    setSearchQuery('');
    setSearchResults([]);
  };

  const handleLog = (unitId: string) => {
    logUnit(unitId);
  };

  const handleRate = (unitId: string, rating: number) => {
    rateUnit(unitId, rating);
  };

  const handleRemove = (mediaWorkId: string) => {
    removeFromQueue(mediaWorkId);
  };

  const handleOpenDetail = (item: typeof queue.activeQueue[0]) => {
    console.log('Open detail for', item.mediaWork.title);
  };

  const handleFlip = () => {
    console.log('Flip card');
  };

  return (
    <PageLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-zinc-100 tracking-tight">Queue</h1>
            <p className="text-zinc-500 text-sm mt-0.5">
              {activeQueue.length} active {activeQueue.length === 1 ? 'title' : 'titles'} in rotation
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="ghost" size="icon" className="md:hidden" aria-label="Filters">
              <Filter className="h-5 w-5" />
            </Button>
            <Button size="sm" asChild>
              <a href="/search">
                <Plus className="h-4 w-4 mr-1.5" />
                Add Media
              </a>
            </Button>
          </div>
        </div>

        <FilterPills value={activeFilter} onChange={setActiveFilter} className="md:px-0" />

        {searchQuery && (
          <div className="relative">
            <div className="absolute inset-0 bg-zinc-950/95 backdrop-blur-xl z-40 rounded-2xl border border-zinc-800 p-4 md:fixed md:top-20 md:left-1/2 md:-translate-x-1/2 md:w-[90vw] md:max-w-2xl md:max-h-[70vh] md:overflow-y-auto">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-semibold text-zinc-100">Search Results</h3>
                <Button variant="ghost" size="icon" onClick={() => { setSearchQuery(''); setSearchResults([]); }}>
                  <X className="h-5 w-5" />
                </Button>
              </div>
              <SearchResults 
                results={searchResults} 
                onAdd={handleAddResult}
                onClick={() => {}}
                loading={searchLoading}
                addedIds={new Set()}
              />
            </div>
          </div>
        )}

        {activeQueue.length === 0 && dustQueue.length === 0 && !searchQuery ? (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex flex-col items-center justify-center py-16 px-4 text-center"
          >
            <div className="h-16 w-16 rounded-2xl bg-gradient-to-br from-zinc-800 to-zinc-700 flex items-center justify-center mb-6">
              <Zap className="h-8 w-8 text-zinc-500" />
            </div>
            <h2 className="text-xl font-semibold text-zinc-300 mb-2">Your queue is empty</h2>
            <p className="text-zinc-500 mb-6 max-w-sm">
              Start tracking movies, shows, games, comics, manga, and novels all in one place.
            </p>
            <Button size="lg" asChild>
              <a href="/search">
                <Plus className="h-4 w-4 mr-1.5" />
                Add Your First Title
              </a>
            </Button>
          </motion.div>
        ) : (
          <>
            {activeQueue.length > 0 && (
              <section className="space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="font-semibold text-zinc-300">Up Next</h2>
                  <Badge variant="outline" size="sm">{activeQueue.length}</Badge>
                </div>
                <div className="space-y-3">
                  {activeQueue.map((item, index) => (
                    <QueueCard
                      key={item.mediaWorkId}
                      item={item}
                      onLog={handleLog}
                      onRate={handleRate}
                      onFlip={handleFlip}
                      onRemove={() => handleRemove(item.mediaWorkId)}
                      onOpenDetail={() => handleOpenDetail(item)}
                    />
                  ))}
                </div>
              </section>
            )}

            {dustQueue.length > 0 && (
              <section className="space-y-4 pt-4 border-t border-zinc-800">
                <div className="flex items-center justify-between">
                  <h2 className="font-semibold text-zinc-500">Collecting Dust</h2>
                  <Badge variant="outline" size="sm">{dustQueue.length}</Badge>
                </div>
                <p className="text-sm text-zinc-500 mb-3">
                  Haven't touched these in a while. Swipe to remove or tap to resume.
                </p>
                <div className="space-y-3">
                  {dustQueue.map((item, index) => (
                    <QueueCard
                      key={`${item.mediaWorkId}-dust`}
                      item={item}
                      onLog={handleLog}
                      onRate={handleRate}
                      onFlip={handleFlip}
                      onRemove={() => handleRemove(item.mediaWorkId)}
                      onOpenDetail={() => handleOpenDetail(item)}
                      showSmartNudge={false}
                    />
                  ))}
                </div>
              </section>
            )}
          </>
        )}
      </div>
    </PageLayout>
  );
}

import { X } from 'lucide-react';
import { SearchResults } from '@/components/search/SearchResults';