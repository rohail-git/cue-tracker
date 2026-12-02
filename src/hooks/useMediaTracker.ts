'use client';

import { useState, useEffect, useCallback, useMemo } from 'react';
import { db } from '@/lib/db';
import type {
  MediaWork, Container, AtomicUnit, LogEntry, Edition, UserProgress, QueueItem,
  MediaType, ContainerType, Franchise, CrossMediaRun, GameChapterSet,
  RatingBreakdown, SearchResult, FilterPill
} from '@/types';
import { FILTER_PILLS } from '@/types';

export { FILTER_PILLS };

const CURRENT_USER_ID = 'user-1';

export function useMediaWorks() {
  const [works, setWorks] = useState<MediaWork[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setWorks(db.mediaWorks.getAll());
    setLoading(false);
  }, []);

  const create = useCallback((work: Omit<MediaWork, 'id' | 'createdAt' | 'updatedAt'>) => {
    const newWork = db.mediaWorks.create(work);
    setWorks(prev => [...prev, newWork]);
    return newWork;
  }, []);

  const update = useCallback((id: string, updates: Partial<MediaWork>) => {
    const updated = db.mediaWorks.update(id, updates);
    if (updated) setWorks(prev => prev.map(w => w.id === id ? updated : w));
    return updated;
  }, []);

  const remove = useCallback((id: string) => {
    db.mediaWorks.delete(id);
    setWorks(prev => prev.filter(w => w.id !== id));
  }, []);

  return { works, loading, create, update, remove };
}

export function useContainers() {
  const [containers, setContainers] = useState<Container[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setContainers(db.containers.getAll());
    setLoading(false);
  }, []);

  const create = useCallback((container: Omit<Container, 'id' | 'createdAt' | 'updatedAt'>) => {
    const newContainer = db.containers.create(container);
    setContainers(prev => [...prev, newContainer]);
    return newContainer;
  }, []);

  const update = useCallback((id: string, updates: Partial<Container>) => {
    const updated = db.containers.update(id, updates);
    if (updated) setContainers(prev => prev.map(c => c.id === id ? updated : c));
    return updated;
  }, []);

  return { containers, loading, create, update };
}

export function useAtomicUnits() {
  const [units, setUnits] = useState<AtomicUnit[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setUnits(db.atomicUnits.getAll());
    setLoading(false);
  }, []);

  const create = useCallback((unit: Omit<AtomicUnit, 'id' | 'createdAt' | 'updatedAt'>) => {
    const newUnit = db.atomicUnits.create(unit);
    setUnits(prev => [...prev, newUnit]);
    return newUnit;
  }, []);

  const createBulk = useCallback((units: Omit<AtomicUnit, 'id' | 'createdAt' | 'updatedAt'>[]) => {
    const newUnits = db.atomicUnits.createBulk(units);
    setUnits(prev => [...prev, ...newUnits]);
    return newUnits;
  }, []);

  const update = useCallback((id: string, updates: Partial<AtomicUnit>) => {
    const updated = db.atomicUnits.update(id, updates);
    if (updated) setUnits(prev => prev.map(u => u.id === id ? updated : u));
    return updated;
  }, []);

  return { units, loading, create, createBulk, update };
}

export function useLogEntries() {
  const [entries, setEntries] = useState<LogEntry[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setEntries(db.logEntries.getAll());
    setLoading(false);
  }, []);

  const create = useCallback((entry: Omit<LogEntry, 'id' | 'createdAt' | 'updatedAt'>) => {
    const newEntry = db.logEntries.create(entry);
    setEntries(prev => [newEntry, ...prev]);
    return newEntry;
  }, []);

  const update = useCallback((id: string, updates: Partial<LogEntry>) => {
    const updated = db.logEntries.update(id, updates);
    if (updated) setEntries(prev => prev.map(e => e.id === id ? updated : e));
    return updated;
  }, []);

  const remove = useCallback((id: string) => {
    db.logEntries.delete(id);
    setEntries(prev => prev.filter(e => e.id !== id));
  }, []);

  const getByUser = useCallback((userId: string) => 
    entries.filter(e => e.userId === userId), [entries]);

  const getByAtomicUnit = useCallback((atomicUnitId: string) =>
    entries.filter(e => e.atomicUnitId === atomicUnitId), [entries]);

  return { entries, loading, create, update, remove, getByUser, getByAtomicUnit };
}

export function useEditions() {
  const [editions, setEditions] = useState<Edition[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setEditions(db.editions.getAll());
    setLoading(false);
  }, []);

  const create = useCallback((edition: Omit<Edition, 'id' | 'createdAt' | 'updatedAt'>) => {
    const newEdition = db.editions.create(edition);
    setEditions(prev => [...prev, newEdition]);
    return newEdition;
  }, []);

  const update = useCallback((id: string, updates: Partial<Edition>) => {
    const updated = db.editions.update(id, updates);
    if (updated) setEditions(prev => prev.map(e => e.id === id ? updated : e));
    return updated;
  }, []);

  return { editions, loading, create, update };
}

export function useUserProgress() {
  const [progress, setProgress] = useState<UserProgress[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setProgress(db.userProgress.getAll());
    setLoading(false);
  }, []);

  const create = useCallback((p: Omit<UserProgress, 'id' | 'updatedAt'>) => {
    const newProgress = db.userProgress.create(p);
    setProgress(prev => [...prev, newProgress]);
    return newProgress;
  }, []);

  const update = useCallback((id: string, updates: Partial<UserProgress>) => {
    const updated = db.userProgress.update(id, updates);
    if (updated) setProgress(prev => prev.map(p => p.id === id ? updated : p));
    return updated;
  }, []);

  const updateByWork = useCallback((userId: string, mediaWorkId: string, updates: Partial<UserProgress>) => {
    const updated = db.userProgress.updateByWork(userId, mediaWorkId, updates);
    if (updated) setProgress(prev => prev.map(p => 
      p.userId === userId && p.mediaWorkId === mediaWorkId ? updated : p
    ));
    return updated;
  }, []);

  const getByUser = useCallback((userId: string) =>
    progress.filter(p => p.userId === userId), [progress]);

  const getActiveQueue = useCallback((userId: string) =>
    db.userProgress.getActiveQueue(userId), []);

  const getDustQueue = useCallback((userId: string) =>
    db.userProgress.getDustQueue(userId), []);

  return { progress, loading, create, update, updateByWork, getByUser, getActiveQueue, getDustQueue };
}

export function useQueue() {
  const { getActiveQueue, getDustQueue } = useUserProgress();
  const [activeQueue, setActiveQueue] = useState<QueueItem[]>([]);
  const [dustQueue, setDustQueue] = useState<QueueItem[]>([]);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(() => {
    setActiveQueue(getActiveQueue(CURRENT_USER_ID));
    setDustQueue(getDustQueue(CURRENT_USER_ID));
    setLoading(false);
  }, [getActiveQueue, getDustQueue]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  return { activeQueue, dustQueue, loading, refresh };
}

export function useFranchises() {
  const [franchises, setFranchises] = useState<Franchise[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setFranchises(db.franchises.getAll());
    setLoading(false);
  }, []);

  const create = useCallback((franchise: Omit<Franchise, 'id'>) => {
    const newFranchise = db.franchises.create(franchise);
    setFranchises(prev => [...prev, newFranchise]);
    return newFranchise;
  }, []);

  return { franchises, loading, create };
}

export function useCrossMediaRuns() {
  const [runs, setRuns] = useState<CrossMediaRun[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setRuns(db.crossMediaRuns.getByUser(CURRENT_USER_ID));
    setLoading(false);
  }, []);

  const create = useCallback((run: Omit<CrossMediaRun, 'id' | 'createdAt' | 'updatedAt'>) => {
    const newRun = db.crossMediaRuns.create(run);
    setRuns(prev => [...prev, newRun]);
    return newRun;
  }, []);

  const update = useCallback((id: string, updates: Partial<CrossMediaRun>) => {
    const updated = db.crossMediaRuns.update(id, updates);
    if (updated) setRuns(prev => prev.map(r => r.id === id ? updated : r));
    return updated;
  }, []);

  return { runs, loading, create, update };
}

export function useGameChapterSets() {
  const [sets, setSets] = useState<GameChapterSet[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setSets(db.gameChapterSets.getAll());
    setLoading(false);
  }, []);

  const create = useCallback((set: GameChapterSet) => {
    db.gameChapterSets.create(set);
    setSets(prev => [...prev, set]);
    return set;
  }, []);

  const update = useCallback((gameId: string, updates: Partial<GameChapterSet>) => {
    const updated = db.gameChapterSets.update(gameId, updates);
    if (updated) setSets(prev => prev.map(s => s.gameId === gameId ? updated : s));
    return updated;
  }, []);

  const getByGameId = useCallback((gameId: string) =>
    sets.find(s => s.gameId === gameId), [sets]);

  return { sets, loading, create, update, getByGameId };
}

export function useRatingBreakdowns() {
  const [breakdowns, setBreakdowns] = useState<RatingBreakdown[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setBreakdowns(db.ratingBreakdowns.getAll());
    setLoading(false);
  }, []);

  const recalculate = useCallback((userId: string, targetId: string) => {
    const breakdown = db.ratingBreakdowns.recalculate(userId, targetId);
    if (breakdown) setBreakdowns(prev => {
      const index = prev.findIndex(b => b.userId === userId && b.targetId === targetId);
      if (index >= 0) {
        const next = [...prev];
        next[index] = breakdown;
        return next;
      }
      return [...prev, breakdown];
    });
    return breakdown;
  }, []);

  const setOverride = useCallback((userId: string, targetId: string, override: number | null) => {
    const breakdown = db.ratingBreakdowns.setOverride(userId, targetId, override);
    if (breakdown) setBreakdowns(prev => prev.map(b => 
      b.userId === userId && b.targetId === targetId ? breakdown : b
    ));
    return breakdown;
  }, []);

  const getByTarget = useCallback((userId: string, targetId: string) =>
    breakdowns.find(b => b.userId === userId && b.targetId === targetId), [breakdowns]);

  return { breakdowns, loading, recalculate, setOverride, getByTarget };
}

export function useSearch() {
  const [results, setResults] = useState<SearchResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<FilterPill>('all');

  const search = useCallback(async (q: string, f: FilterPill = 'all') => {
    setQuery(q);
    setFilter(f);
    if (!q.trim()) {
      setResults([]);
      return;
    }
    setLoading(true);
    await new Promise(r => setTimeout(r, 150));
    const filteredTypes = f === 'all' ? undefined : 
      (f === 'tv' || f === 'movies' || f === 'anime') ? ['show', 'anime', 'movie'] as MediaType[] :
      (f === 'manga' || f === 'comics' || f === 'novels') ? ['manga', 'comic', 'novel'] as MediaType[] :
      f === 'games' ? ['game'] as MediaType[] : undefined;
    const searchResults = db.search.search(q, filteredTypes);
    setResults(searchResults);
    setLoading(false);
  }, []);

  const clear = useCallback(() => {
    setQuery('');
    setResults([]);
  }, []);

  return { results, loading, query, filter, search, clear, setFilter };
}

export function useSettings() {
  const [settings, setSettingsState] = useState<Record<string, unknown>>({});

  useEffect(() => {
    setSettingsState(db.settings.get());
  }, []);

  const set = useCallback((key: string, value: unknown) => {
    db.settings.set(key, value);
    setSettingsState(prev => ({ ...prev, [key]: value }));
  }, []);

  const get = useCallback((key: string, defaultValue?: unknown) => {
    return settings[key] ?? defaultValue;
  }, [settings]);

  return { settings, set, get };
}

export function useMediaTracker() {
  const mediaWorks = useMediaWorks();
  const containers = useContainers();
  const atomicUnits = useAtomicUnits();
  const logEntries = useLogEntries();
  const editions = useEditions();
  const userProgress = useUserProgress();
  const queue = useQueue();
  const franchises = useFranchises();
  const crossMediaRuns = useCrossMediaRuns();
  const gameChapterSets = useGameChapterSets();
  const ratingBreakdowns = useRatingBreakdowns();
  const search = useSearch();
  const settings = useSettings();

  const logUnit = useCallback(async (
    atomicUnitId: string,
    options: {
      containerId?: string;
      editionId?: string;
      rating?: number;
      notes?: string;
      source?: string;
      date?: string;
    } = {}
  ) => {
    const atomicUnit = atomicUnits.units.find(u => u.id === atomicUnitId);
    if (!atomicUnit) return null;

    const entry = logEntries.create({
      userId: CURRENT_USER_ID,
      atomicUnitId,
      containerId: options.containerId,
      editionId: options.editionId,
      status: 'completed',
      rating: options.rating,
      date: options.date || new Date().toISOString(),
      notes: options.notes,
      source: options.source,
    });

    queue.refresh();
    return entry;
  }, [atomicUnits.units, logEntries, queue]);

  const rateUnit = useCallback(async (
    atomicUnitId: string,
    rating: number,
    options: { containerId?: string; editionId?: string } = {}
  ) => {
    const existing = logEntries.entries.find(e => 
      e.userId === CURRENT_USER_ID && e.atomicUnitId === atomicUnitId
    );
    
    if (existing) {
      logEntries.update(existing.id, { rating, ratingOverride: rating });
    } else {
      logEntries.create({
        userId: CURRENT_USER_ID,
        atomicUnitId,
        containerId: options.containerId,
        editionId: options.editionId,
        status: 'completed',
        rating,
        date: new Date().toISOString(),
      });
    }

    if (options.containerId) {
      ratingBreakdowns.recalculate(CURRENT_USER_ID, options.containerId);
    }
    queue.refresh();
  }, [logEntries.entries, logEntries, ratingBreakdowns, queue]);

  const addToQueue = useCallback(async (mediaWorkId: string, options: {
    containerId?: string;
    editionId?: string;
    status?: UserProgress['status'];
  } = {}) => {
    const existing = userProgress.progress.find(p => 
      p.userId === CURRENT_USER_ID && p.mediaWorkId === mediaWorkId
    );

    if (existing) {
      userProgress.update(existing.id, { status: options.status || 'active' });
    } else {
      const mediaWork = mediaWorks.works.find(w => w.id === mediaWorkId);
      const totalUnits = mediaWork?.totalUnits || 0;
      userProgress.create({
        userId: CURRENT_USER_ID,
        mediaWorkId,
        containerId: options.containerId,
        editionId: options.editionId,
        currentUnit: 0,
        totalUnits,
        status: options.status || 'active',
      });
    }
    queue.refresh();
  }, [userProgress.progress, userProgress, mediaWorks.works, queue]);

  const removeFromQueue = useCallback(async (mediaWorkId: string) => {
    const progress = userProgress.progress.find(p => 
      p.userId === CURRENT_USER_ID && p.mediaWorkId === mediaWorkId
    );
    if (progress) {
      userProgress.update(progress.id, { status: 'dropped' });
      queue.refresh();
    }
  }, [userProgress.progress, userProgress, queue]);

  const toggleOwned = useCallback(async (editionId: string) => {
    const edition = editions.editions.find(e => e.id === editionId);
    if (edition) {
      editions.update(editionId, { owned: !edition.owned });
    }
  }, [editions.editions, editions]);

  const toggleWishlist = useCallback(async (editionId: string) => {
    const edition = editions.editions.find(e => e.id === editionId);
    if (edition) {
      editions.update(editionId, { wishlist: !edition.wishlist });
    }
  }, [editions.editions, editions]);

  return {
    mediaWorks,
    containers,
    atomicUnits,
    logEntries,
    editions,
    userProgress,
    queue,
    franchises,
    crossMediaRuns,
    gameChapterSets,
    ratingBreakdowns,
    search,
    settings,
    logUnit,
    rateUnit,
    addToQueue,
    removeFromQueue,
    toggleOwned,
    toggleWishlist,
    CURRENT_USER_ID,
    FILTER_PILLS,
  };
}