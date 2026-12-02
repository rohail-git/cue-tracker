'use client';

import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Check, ChevronRight, Star, BookOpen, Gamepad2, Film, Tv, Layers, ExternalLink, RotateCcw } from 'lucide-react';
import { cn, formatRelativeTime, getNextUnitLabel, getStatusColor, getStatusBg, truncate } from '@/lib/utils';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { db } from '@/lib/db';
import type { QueueItem, MediaType } from '@/types';

interface QueueCardProps {
  item: QueueItem;
  onLog: (unitId: string) => void;
  onRate: (unitId: string, rating: number) => void;
  onFlip: () => void;
  onRemove: () => void;
  onOpenDetail: () => void;
  showSmartNudge?: boolean;
  isFlipped?: boolean;
}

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

export function QueueCard({ 
  item, 
  onLog, 
  onRate, 
  onFlip, 
  onRemove, 
  onOpenDetail,
  showSmartNudge = true,
  isFlipped = false,
}: QueueCardProps) {
  const [hovered, setHovered] = useState(false);
  const [showRating, setShowRating] = useState(false);
  const [flipped, setFlipped] = useState(isFlipped);
  const cardRef = useRef<HTMLDivElement>(null);
  const [cardRect, setCardRect] = useState<DOMRect | null>(null);

  useEffect(() => {
    setFlipped(isFlipped);
  }, [isFlipped]);

  useEffect(() => {
    const updateRect = () => {
      if (cardRef.current) {
        setCardRect(cardRef.current.getBoundingClientRect());
      }
    };
    updateRect();
    window.addEventListener('resize', updateRect);
    return () => window.removeEventListener('resize', updateRect);
  }, []);

  const progressPercent = item.totalUnits > 0 ? Math.round((item.currentUnit / item.totalUnits) * 100) : 0;
  const nextUnitLabel = item.nextAtomicUnit 
    ? getNextUnitLabel(item.currentUnit, item.totalUnits, item.nextAtomicUnit.type)
    : 'Completed';

  const handleLogClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    e.preventDefault();
    if (item.nextAtomicUnit) {
      onLog(item.nextAtomicUnit.id);
    }
  };

  const handleRateClick = (e: React.MouseEvent, rating: number) => {
    e.stopPropagation();
    e.preventDefault();
    if (item.nextAtomicUnit) {
      onRate(item.nextAtomicUnit.id, rating);
      setShowRating(false);
    }
  };

  const handleCardClick = (e: React.MouseEvent) => {
    if (!e.currentTarget.contains(e.target as Node)) return;
    onOpenDetail();
  };

  const handleFlip = (e: React.MouseEvent) => {
    e.stopPropagation();
    e.preventDefault();
    setFlipped(prev => !prev);
    onFlip();
  };

  if (flipped) {
    return (
      <motion.div
        ref={cardRef}
        className="relative w-full"
        initial={{ rotateY: 90, opacity: 0 }}
        animate={{ rotateY: 0, opacity: 1 }}
        exit={{ rotateY: -90, opacity: 0 }}
        transition={{ duration: 0.3, ease: 'easeInOut' }}
        style={{ perspective: 1000 }}
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
      >
        <div className="relative w-full h-full min-h-[140px]" style={{ transformStyle: 'preserve-3d' }}>
          <Card variant="elevated" className="absolute inset-0 w-full h-full" onClick={handleFlip}>
            <div className="h-full p-4">
              <div className="flex items-start justify-between gap-4 mb-4">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-2">
                    {(() => {
                      const Icon = MEDIA_ICONS[item.mediaWork.type];
                      return <Icon className={cn('h-4 w-4', MEDIA_COLORS[item.mediaWork.type])} />;
                    })()}
                    <span className="text-xs font-medium text-zinc-400 uppercase tracking-wider">
                      {item.mediaWork.type.toUpperCase()}
                    </span>
                    {item.container && (
                      <Badge variant="outline" size="sm">{item.container.title}</Badge>
                    )}
                    {item.edition && (
                      <Badge variant="outline" size="sm">{item.edition.title}</Badge>
                    )}
                  </div>
                  <h3 className="font-semibold text-zinc-100 truncate">{item.mediaWork.title}</h3>
                  {item.nextAtomicUnit && (
                    <p className="text-sm text-zinc-500 mt-1 truncate">{item.nextAtomicUnit.title}</p>
                  )}
                </div>
                <Button variant="ghost" size="icon" onClick={handleFlip} className="text-zinc-500 hover:text-zinc-200">
                  <RotateCcw className="h-5 w-5" />
                </Button>
              </div>

              <div className="space-y-3">
                <div>
                  <div className="flex items-center justify-between text-sm mb-1.5">
                    <span className="text-zinc-400">Progress</span>
                    <span className="font-mono text-zinc-200">{item.currentUnit} / {item.totalUnits}</span>
                  </div>
                  <div className="h-2 bg-zinc-800 rounded-full overflow-hidden">
                    <motion.div
                      className="h-full bg-gradient-to-r from-zinc-500 to-zinc-300 rounded-full"
                      initial={{ width: 0 }}
                      animate={{ width: `${progressPercent}%` }}
                      transition={{ duration: 0.5, ease: 'easeOut' }}
                    />
                  </div>
                </div>

                {item.container && (
                  <div className="p-3 bg-zinc-800/50 rounded-xl border border-zinc-700">
                    <div className="flex items-center justify-between text-sm mb-2">
                      <span className="text-zinc-400">{item.container.type.replace('_', ' ').toUpperCase()}</span>
                      <Badge variant="default" size="sm">
                        {db.containerAtomicUnits.getByContainer(item.container!.id).length} units
                      </Badge>
                    </div>
                    <div className="h-1.5 bg-zinc-800 rounded-full overflow-hidden">
                      <motion.div
                        className="h-full bg-gradient-to-r from-blue-500 to-blue-300 rounded-full"
                        initial={{ width: 0 }}
                        animate={{ width: `${progressPercent}%` }}
                        transition={{ duration: 0.5, ease: 'easeOut', delay: 0.1 }}
                      />
                    </div>
                  </div>
                )}

                {item.edition && (
                  <div className="p-3 bg-zinc-800/50 rounded-xl border border-zinc-700">
                    <div className="flex items-center justify-between text-sm mb-2">
                      <span className="text-zinc-400">{item.edition.format.toUpperCase()}</span>
                      <Badge variant="default" size="sm">
                        {db.editionAtomicUnits.getByEdition(item.edition!.id).length} units
                      </Badge>
                    </div>
                    <div className="h-1.5 bg-zinc-800 rounded-full overflow-hidden">
                      <motion.div
                        className="h-full bg-gradient-to-r from-amber-500 to-amber-300 rounded-full"
                        initial={{ width: 0 }}
                        animate={{ width: `${progressPercent}%` }}
                        transition={{ duration: 0.5, ease: 'easeOut', delay: 0.2 }}
                      />
                    </div>
                  </div>
                )}

                <div className="flex items-center gap-2 pt-2 border-t border-zinc-800">
                  <Button variant="ghost" size="sm" className="flex-1" onClick={onOpenDetail}>
                    View Details
                  </Button>
                  <Button variant="secondary" size="sm" onClick={onRemove}>
                    Remove
                  </Button>
                </div>
              </div>
            </div>
          </Card>
        </div>
      </motion.div>
    );
  }

  return (
    <motion.div
      ref={cardRef}
      className="relative w-full group"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, x: -100 }}
      transition={{ duration: 0.3, ease: 'easeInOut' }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{ perspective: 1000 }}
    >
      <div className="relative" style={{ transformStyle: 'preserve-3d' }}>
        <Card 
          variant="elevated" 
          interactive 
          className="relative overflow-hidden"
          onClick={handleCardClick}
        >
          <div className="flex items-start gap-4 p-4">
            <div className="relative flex-shrink-0">
              {item.mediaWork.posterPath ? (
                <img
                  src={item.mediaWork.posterPath}
                  alt={item.mediaWork.title}
                  className="w-20 h-28 object-cover rounded-xl shadow-lg"
                  loading="lazy"
                />
              ) : (
                <div className="w-20 h-28 rounded-xl bg-gradient-to-br from-zinc-800 to-zinc-700 flex items-center justify-center">
                  {(() => {
                    const Icon = MEDIA_ICONS[item.mediaWork.type];
                    return <Icon className="h-8 w-8 text-zinc-500" />;
                  })()}
                </div>
              )}
              {item.status === 'completed' && (
                <div className="absolute inset-0 rounded-xl bg-green-500/20 flex items-center justify-center">
                  <Check className="h-6 w-6 text-green-400" />
                </div>
              )}
            </div>

            <div className="flex-1 min-w-0">
              <div className="flex items-start justify-between gap-2 mb-2">
                <div className="flex items-center gap-2 flex-wrap">
                  {(() => {
                    const Icon = MEDIA_ICONS[item.mediaWork.type];
                    return <Icon className={cn('h-4 w-4', MEDIA_COLORS[item.mediaWork.type])} />;
                  })()}
                  <span className="text-xs font-medium text-zinc-400 uppercase tracking-wider">
                    {item.mediaWork.type.toUpperCase()}
                  </span>
                  {item.container && (
                    <Badge variant="outline" size="sm">{item.container.title}</Badge>
                  )}
                  {item.edition && (
                    <Badge variant="outline" size="sm">{item.edition.format.toUpperCase()}</Badge>
                  )}
                </div>
                <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                  <Button variant="ghost" size="icon" onClick={handleFlip} className="text-zinc-500 hover:text-zinc-200 h-8 w-8" aria-label="Flip card">
                    <RotateCcw className="h-4 w-4" />
                  </Button>
                  <Button variant="ghost" size="icon" onClick={onRemove} className="text-zinc-500 hover:text-red-400 h-8 w-8" aria-label="Remove from queue">
                    <ExternalLink className="h-4 w-4" />
                  </Button>
                </div>
              </div>

              <h3 className="font-semibold text-zinc-100 truncate mb-1">{item.mediaWork.title}</h3>
              
              {item.nextAtomicUnit && (
                <p className="text-sm text-zinc-500 truncate mb-2">{item.nextAtomicUnit.title}</p>
              )}

              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="h-2 bg-zinc-800 rounded-full flex-1 max-w-[120px] overflow-hidden">
                    <motion.div
                      className="h-full bg-gradient-to-r from-zinc-500 to-zinc-300 rounded-full"
                      initial={{ width: 0 }}
                      animate={{ width: `${progressPercent}%` }}
                      transition={{ duration: 0.5, ease: 'easeOut' }}
                    />
                  </div>
                  <span className="text-xs font-mono text-zinc-400 w-20 text-right">
                    {item.currentUnit}/{item.totalUnits}
                  </span>
                </div>

                {item.nextAtomicUnit ? (
                  <div className="flex items-center gap-2">
                    <AnimatePresence mode="wait">
                      {showRating ? (
                        <motion.div
                          initial={{ opacity: 0, scale: 0.9 }}
                          animate={{ opacity: 1, scale: 1 }}
                          exit={{ opacity: 0, scale: 0.9 }}
                          className="flex items-center gap-1"
                        >
                          {[1, 2, 3, 4, 5].map(star => (
                            <button
                              key={star}
                              onClick={(e) => handleRateClick(e, star)}
                              className="p-1 text-zinc-500 hover:text-yellow-400 transition-colors"
                              aria-label={`Rate ${star} stars`}
                            >
                              <Star className={cn('h-4 w-4', star <= Math.ceil(item.rating || 0) ? 'fill-yellow-400 text-yellow-400' : '')} />
                            </button>
                          ))}
                        </motion.div>
                      ) : (
                        <motion.button
                          initial={{ opacity: 0, x: 10 }}
                          animate={{ opacity: 1, x: 0 }}
                          exit={{ opacity: 0, x: -10 }}
                          onClick={(e) => { e.stopPropagation(); setShowRating(true); }}
                          className="text-zinc-500 hover:text-yellow-400 p-1"
                          aria-label="Rate"
                        >
                          <Star className="h-4 w-4" />
                        </motion.button>
                      )}
                    </AnimatePresence>

                    <motion.button
                      onClick={handleLogClick}
                      className={cn(
                        'relative flex h-10 w-10 items-center justify-center rounded-full transition-all duration-200',
                        'bg-zinc-800 border border-zinc-700 text-zinc-300',
                        'hover:bg-zinc-700 hover:border-zinc-600 hover:text-zinc-100',
                        'active:scale-95',
                        item.status === 'completed' && 'bg-green-500 border-green-500 text-white'
                      )}
                      disabled={item.status === 'completed'}
                      aria-label={item.status === 'completed' ? 'Completed' : `Log ${nextUnitLabel}`}
                    >
                      {item.status === 'completed' ? (
                        <Check className="h-5 w-5" />
                      ) : (
                        <>
                          <ChevronRight className="h-5 w-5" />
                          <span className="absolute -right-20 top-1/2 -translate-y-1/2 whitespace-nowrap text-xs px-2 py-1 bg-zinc-900 rounded text-zinc-200 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none">
                            {nextUnitLabel}
                          </span>
                        </>
                      )}
                    </motion.button>
                  </div>
                ) : (
                  <Badge variant="success" size="sm">Completed</Badge>
                )}
              </div>
            </div>
          </div>

          {showSmartNudge && item.smartNudge && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="absolute bottom-0 left-0 right-0 bg-green-500/10 border-t border-green-500/20 px-4 py-2 text-sm text-green-400 flex items-center gap-2"
            >
              <Check className="h-3.5 w-3.5 flex-shrink-0" />
              <span>{item.smartNudge}</span>
            </motion.div>
          )}
        </Card>

        {hovered && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="absolute inset-0 bg-gradient-to-t from-zinc-950/80 to-transparent rounded-2xl pointer-events-none"
          />
        )}
      </div>
    </motion.div>
  );
}