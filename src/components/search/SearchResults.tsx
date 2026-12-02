'use client';

import { motion } from 'framer-motion';
import { BookOpen, Film, Tv, Gamepad2, Layers, ExternalLink, Plus } from 'lucide-react';
import { cn, truncate } from '@/lib/utils';
import { getTmdbImageUrl } from '@/lib/api';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import type { SearchResult, MediaType } from '@/types';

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

interface SearchResultCardProps {
  result: SearchResult;
  onAdd: (result: SearchResult) => void;
  onClick: (result: SearchResult) => void;
  added?: boolean;
}

export function SearchResultCard({ result, onAdd, onClick, added = false }: SearchResultCardProps) {
  const Icon = MEDIA_ICONS[result.type];
  const color = MEDIA_COLORS[result.type];

  const formatLabels: Record<string, string> = {
    series: 'Series',
    film: 'Film',
    season: 'Season',
    volume: 'Volume',
    edition: 'Edition',
    game: 'Game',
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="group"
      onClick={() => onClick(result)}
    >
      <Card variant="outlined" interactive className="relative overflow-hidden h-full flex flex-col">
        <div className="relative aspect-[2/3] overflow-hidden">
          {result.posterPath ? (
            <img
              src={result.posterPath}
              alt={result.title}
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
            <Badge variant="outline" size="sm" className="capitalize">
              {formatLabels[result.format] || result.format}
            </Badge>
          </div>

          {result.year && (
            <Badge variant="default" size="sm" className="absolute top-2 right-2">
              {result.year}
            </Badge>
          )}

          {added && (
            <div className="absolute inset-0 bg-zinc-950/80 flex items-center justify-center">
              <div className="text-center">
                <div className="h-10 w-10 rounded-full bg-green-500/20 flex items-center justify-center mx-auto mb-2">
                  <Check className="h-5 w-5 text-green-400" />
                </div>
                <p className="text-sm font-medium text-green-400">Added to Queue</p>
              </div>
            </div>
          )}
        </div>

        <div className="p-3 flex-1 flex flex-col">
          <h3 className="font-semibold text-zinc-100 truncate mb-1">{result.title}</h3>
          
          <div className="flex items-center gap-2 text-xs text-zinc-500 mb-2">
            <Icon className={cn('h-3.5 w-3.5', color)} />
            <span className="capitalize">{result.type}</span>
            {result.format !== 'series' && (
              <>
                <span>·</span>
                <span className="capitalize">{result.format}</span>
              </>
            )}
          </div>

          <div className="mt-auto flex items-center justify-between pt-2 border-t border-zinc-800">
            <Button
              variant={added ? 'secondary' : 'primary'}
              size="sm"
              className="flex-1"
              onClick={(e) => {
                e.stopPropagation();
                if (!added) onAdd(result);
              }}
              disabled={added}
            >
              {added ? (
                <>
                  <Check className="h-3.5 w-3.5 mr-1.5" />
                  Added
                </>
              ) : (
                <>
                  <Plus className="h-3.5 w-3.5 mr-1.5" />
                  Add
                </>
              )}
            </Button>
          </div>
        </div>
      </Card>
    </motion.div>
  );
}

import { Check } from 'lucide-react';

interface SearchResultsProps {
  results: SearchResult[];
  onAdd: (result: SearchResult) => void;
  onClick: (result: SearchResult) => void;
  loading?: boolean;
  emptyMessage?: string;
  addedIds?: Set<string>;
}

export function SearchResults({ 
  results, 
  onAdd, 
  onClick, 
  loading = false,
  emptyMessage = 'No results found',
  addedIds = new Set(),
}: SearchResultsProps) {
  if (loading) {
    return (
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
        {[...Array(6)].map((_, i) => (
          <motion.div key={i} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.05 }}>
            <Card variant="outlined" className="h-[280px]">
              <div className="aspect-[2/3] bg-zinc-800/50 animate-pulse rounded-t-xl" />
              <div className="p-3 space-y-3">
                <div className="h-4 w-3/4 bg-zinc-800/50 animate-pulse rounded" />
                <div className="h-4 w-1/2 bg-zinc-800/50 animate-pulse rounded" />
                <div className="h-8 w-full bg-zinc-800/50 animate-pulse rounded mt-auto" />
              </div>
            </Card>
          </motion.div>
        ))}
      </div>
    );
  }

  if (results.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-16 px-4 text-center">
        <Search className="h-12 w-12 text-zinc-600 mb-4" />
        <h3 className="text-lg font-medium text-zinc-400 mb-1">{emptyMessage}</h3>
        <p className="text-sm text-zinc-500">Try adjusting your search or filters</p>
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4"
    >
      {results.map((result, index) => (
        <SearchResultCard
          key={`${result.id}-${result.format}`}
          result={result}
          onAdd={onAdd}
          onClick={onClick}
          added={addedIds.has(`${result.id}-${result.format}`)}
        />
      ))}
    </motion.div>
  );
}

import { Search } from 'lucide-react';