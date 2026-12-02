'use client';

import { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { Search, X, Filter, SlidersHorizontal } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { FilterPills, FilterPillGroup } from '@/components/search/FilterPills';
import { SearchResults } from '@/components/search/SearchResults';
import { PageLayout } from '@/components/layout/BottomNav';
import { useMediaTracker } from '@/hooks/useMediaTracker';
import type { FilterPill, SearchResult } from '@/types';

export default function SearchPage() {
  const { search, addToQueue, queue } = useMediaTracker();
  
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<FilterPill | FilterPill[]>('all');
  const [results, setResults] = useState<SearchResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [recentSearches, setRecentSearches] = useState<string[]>([]);
  const [showFilters, setShowFilters] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const saved = localStorage.getItem('cue_recent_searches');
    if (saved) setRecentSearches(JSON.parse(saved));
    inputRef.current?.focus();
  }, []);

  useEffect(() => {
    localStorage.setItem('cue_recent_searches', JSON.stringify(recentSearches));
  }, [recentSearches]);

  const handleSearch = async (q: string) => {
    setQuery(q);
    if (!q.trim()) {
      setResults([]);
      return;
    }
    setLoading(true);
    const singleFilter = Array.isArray(filter) ? filter[0] : filter;
    await search.search(q, singleFilter);
    setResults(search.results);
    setLoading(false);
    
    if (q.trim() && !recentSearches.includes(q)) {
      setRecentSearches(prev => [q, ...prev.slice(0, 4)]);
    }
  };

  const handleAdd = (result: SearchResult) => {
    addToQueue(result.mediaWorkId);
  };

  const handleClear = () => {
    setQuery('');
    setResults([]);
    inputRef.current?.focus();
  };

  const handleRecentClick = (recent: string) => {
    setQuery(recent);
    handleSearch(recent);
  };

  const addedIds = new Set(
    queue.activeQueue.map(item => `${item.mediaWorkId}-series`).concat(
      queue.dustQueue.map(item => `${item.mediaWorkId}-series`)
    )
  );

  return (
    <PageLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold text-zinc-100 tracking-tight">Search</h1>
          <Button variant="ghost" size="icon" onClick={() => setShowFilters(!showFilters)} aria-label="Filters">
            <SlidersHorizontal className="h-5 w-5" />
          </Button>
        </div>

        <div className="relative">
          <div className="relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-zinc-500" />
            <input
              ref={inputRef}
              type="text"
              value={query}
              onChange={(e) => handleSearch(e.target.value)}
              onKeyDown={(e) => e.key === 'Escape' && handleClear()}
              placeholder="Search movies, shows, games, comics, manga, novels..."
              className="w-full pl-12 pr-12 py-3.5 rounded-xl bg-zinc-900/50 border border-zinc-800 text-zinc-100 placeholder-zinc-500 text-base focus:outline-none focus:ring-2 focus:ring-zinc-500/50 focus:border-transparent"
            />
            {query && (
              <Button variant="ghost" size="icon" className="absolute right-3 top-1/2 -translate-y-1/2" onClick={handleClear} aria-label="Clear search">
                <X className="h-5 w-5 text-zinc-500" />
              </Button>
            )}
          </div>
        </div>

        <FilterPillGroup value={filter} onChange={setFilter} className="md:px-0" />

        {showFilters && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="mb-4 p-4 bg-zinc-900/50 rounded-2xl border border-zinc-800"
          >
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-medium text-zinc-300">Filter by Type</h3>
              <Button variant="ghost" size="sm" onClick={() => setFilter('all')}>All</Button>
            </div>
            <FilterPillGroup
              value={filter}
              onChange={setFilter}
              pills={[
                { value: 'tv', label: 'TV', color: 'bg-blue-500/20 text-blue-300', group: 'watch' },
                { value: 'movies', label: 'Movies', color: 'bg-blue-500/20 text-blue-300', group: 'watch' },
                { value: 'anime', label: 'Anime', color: 'bg-blue-500/20 text-blue-300', group: 'watch' },
                { value: 'manga', label: 'Manga', color: 'bg-amber-500/20 text-amber-300', group: 'read' },
                { value: 'comics', label: 'Comics', color: 'bg-amber-500/20 text-amber-300', group: 'read' },
                { value: 'novels', label: 'Novels', color: 'bg-amber-500/20 text-amber-300', group: 'read' },
                { value: 'games', label: 'Games', color: 'bg-purple-500/20 text-purple-300', group: 'play' },
              ]}
              multiSelect
            />
          </motion.div>
        )}

        {recentSearches.length > 0 && !query && !loading && results.length === 0 && (
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="font-medium text-zinc-400">Recent Searches</h3>
              <Button variant="ghost" size="sm" onClick={() => setRecentSearches([])}>
                Clear
              </Button>
            </div>
            <div className="flex flex-wrap gap-2">
              {recentSearches.map((recent) => (
                <Button
                  key={recent}
                  variant="outline"
                  size="sm"
                  onClick={() => handleRecentClick(recent)}
                  className="h-8"
                >
                  <Search className="h-3.5 w-3.5 mr-1.5" />
                  {recent}
                </Button>
              ))}
            </div>
          </div>
        )}

        <SearchResults
          results={results}
          onAdd={handleAdd}
          onClick={() => {}}
          loading={loading}
          addedIds={addedIds}
        />
      </div>
    </PageLayout>
  );
}