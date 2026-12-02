import type {
  MediaWork, Container, AtomicUnit, LogEntry, Edition, UserProgress, QueueItem,
  MediaType, ContainerType, AtomicUnitType, Franchise, Creator, CrossMediaRun,
  GameChapterSet, GameChapter, RatingBreakdown, ContainerAtomicUnit, EditionAtomicUnit,
  SearchResult
} from '@/types';

const STORAGE_KEYS = {
  MEDIA_WORKS: 'cue_media_works',
  CONTAINERS: 'cue_containers',
  ATOMIC_UNITS: 'cue_atomic_units',
  CONTAINER_ATOMIC_UNITS: 'cue_container_atomic_units',
  LOG_ENTRIES: 'cue_log_entries',
  EDITIONS: 'cue_editions',
  EDITION_ATOMIC_UNITS: 'cue_edition_atomic_units',
  USER_PROGRESS: 'cue_user_progress',
  FRANCHISES: 'cue_franchises',
  CREATORS: 'cue_creators',
  CROSS_MEDIA_RUNS: 'cue_cross_media_runs',
  GAME_CHAPTER_SETS: 'cue_game_chapter_sets',
  RATING_BREAKDOWNS: 'cue_rating_breakdowns',
  SETTINGS: 'cue_settings',
} as const;

function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
}

function getFromStorage<T>(key: string, defaultValue: T): T {
  if (typeof window === 'undefined') return defaultValue;
  try {
    const item = localStorage.getItem(key);
    return item ? JSON.parse(item) : defaultValue;
  } catch {
    return defaultValue;
  }
}

function setToStorage<T>(key: string, value: T): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (e) {
    console.error('Failed to save to localStorage:', e);
  }
}

export const db = {
  mediaWorks: {
    getAll: (): MediaWork[] => getFromStorage(STORAGE_KEYS.MEDIA_WORKS, []),
    getById: (id: string): MediaWork | undefined => 
      db.mediaWorks.getAll().find(m => m.id === id),
    getByType: (type: MediaType): MediaWork[] => 
      db.mediaWorks.getAll().filter(m => m.type === type),
    getByExternalId: (source: string, id: string): MediaWork | undefined => 
      db.mediaWorks.getAll().find(m => m.externalIds[source] === id),
    create: (work: Omit<MediaWork, 'id' | 'createdAt' | 'updatedAt'>): MediaWork => {
      const now = new Date().toISOString();
      const newWork: MediaWork = { ...work, id: generateId(), createdAt: now, updatedAt: now };
      const all = db.mediaWorks.getAll();
      all.push(newWork);
      setToStorage(STORAGE_KEYS.MEDIA_WORKS, all);
      return newWork;
    },
    update: (id: string, updates: Partial<MediaWork>): MediaWork | null => {
      const all = db.mediaWorks.getAll();
      const index = all.findIndex(m => m.id === id);
      if (index === -1) return null;
      all[index] = { ...all[index], ...updates, updatedAt: new Date().toISOString() };
      setToStorage(STORAGE_KEYS.MEDIA_WORKS, all);
      return all[index];
    },
    delete: (id: string): boolean => {
      const all = db.mediaWorks.getAll().filter(m => m.id !== id);
      setToStorage(STORAGE_KEYS.MEDIA_WORKS, all);
      return true;
    },
  },

  containers: {
    getAll: (): Container[] => getFromStorage(STORAGE_KEYS.CONTAINERS, []),
    getById: (id: string): Container | undefined => 
      db.containers.getAll().find(c => c.id === id),
    getByMediaWork: (mediaWorkId: string): Container[] => 
      db.containers.getAll().filter(c => c.mediaWorkId === mediaWorkId),
    getByType: (type: ContainerType): Container[] => 
      db.containers.getAll().filter(c => c.type === type),
    getChildren: (parentId: string): Container[] => 
      db.containers.getAll().filter(c => c.parentContainerId === parentId),
    create: (container: Omit<Container, 'id' | 'createdAt' | 'updatedAt'>): Container => {
      const now = new Date().toISOString();
      const newContainer: Container = { ...container, id: generateId(), createdAt: now, updatedAt: now };
      const all = db.containers.getAll();
      all.push(newContainer);
      setToStorage(STORAGE_KEYS.CONTAINERS, all);
      return newContainer;
    },
    update: (id: string, updates: Partial<Container>): Container | null => {
      const all = db.containers.getAll();
      const index = all.findIndex(c => c.id === id);
      if (index === -1) return null;
      all[index] = { ...all[index], ...updates, updatedAt: new Date().toISOString() };
      setToStorage(STORAGE_KEYS.CONTAINERS, all);
      return all[index];
    },
  },

  atomicUnits: {
    getAll: (): AtomicUnit[] => getFromStorage(STORAGE_KEYS.ATOMIC_UNITS, []),
    getById: (id: string): AtomicUnit | undefined => 
      db.atomicUnits.getAll().find(u => u.id === id),
    getByMediaWork: (mediaWorkId: string): AtomicUnit[] => 
      db.atomicUnits.getAll().filter(u => u.mediaWorkId === mediaWorkId).sort((a, b) => a.order - b.order),
    getByContainer: (containerId: string): AtomicUnit[] => {
      const links = db.containerAtomicUnits.getByContainer(containerId);
      const units = db.atomicUnits.getAll();
      return links.map(l => units.find(u => u.id === l.atomicUnitId)!).filter(Boolean).sort((a, b) => a.order - b.order);
    },
    create: (unit: Omit<AtomicUnit, 'id' | 'createdAt' | 'updatedAt'>): AtomicUnit => {
      const now = new Date().toISOString();
      const newUnit: AtomicUnit = { ...unit, id: generateId(), createdAt: now, updatedAt: now };
      const all = db.atomicUnits.getAll();
      all.push(newUnit);
      setToStorage(STORAGE_KEYS.ATOMIC_UNITS, all);
      return newUnit;
    },
    createBulk: (units: Omit<AtomicUnit, 'id' | 'createdAt' | 'updatedAt'>[]): AtomicUnit[] => {
      const now = new Date().toISOString();
      const newUnits: AtomicUnit[] = units.map(u => ({ ...u, id: generateId(), createdAt: now, updatedAt: now }));
      const all = db.atomicUnits.getAll();
      all.push(...newUnits);
      setToStorage(STORAGE_KEYS.ATOMIC_UNITS, all);
      return newUnits;
    },
    update: (id: string, updates: Partial<AtomicUnit>): AtomicUnit | null => {
      const all = db.atomicUnits.getAll();
      const index = all.findIndex(u => u.id === id);
      if (index === -1) return null;
      all[index] = { ...all[index], ...updates, updatedAt: new Date().toISOString() };
      setToStorage(STORAGE_KEYS.ATOMIC_UNITS, all);
      return all[index];
    },
  },

  containerAtomicUnits: {
    getAll: (): ContainerAtomicUnit[] => getFromStorage(STORAGE_KEYS.CONTAINER_ATOMIC_UNITS, []),
    getByContainer: (containerId: string): ContainerAtomicUnit[] => 
      db.containerAtomicUnits.getAll().filter(l => l.containerId === containerId).sort((a, b) => a.order - b.order),
    getByAtomicUnit: (atomicUnitId: string): ContainerAtomicUnit[] => 
      db.containerAtomicUnits.getAll().filter(l => l.atomicUnitId === atomicUnitId),
    create: (link: ContainerAtomicUnit): ContainerAtomicUnit => {
      const all = db.containerAtomicUnits.getAll();
      all.push(link);
      setToStorage(STORAGE_KEYS.CONTAINER_ATOMIC_UNITS, all);
      return link;
    },
    createBulk: (links: ContainerAtomicUnit[]): ContainerAtomicUnit[] => {
      const all = db.containerAtomicUnits.getAll();
      all.push(...links);
      setToStorage(STORAGE_KEYS.CONTAINER_ATOMIC_UNITS, all);
      return links;
    },
    delete: (containerId: string, atomicUnitId: string): boolean => {
      const all = db.containerAtomicUnits.getAll().filter(l => !(l.containerId === containerId && l.atomicUnitId === atomicUnitId));
      setToStorage(STORAGE_KEYS.CONTAINER_ATOMIC_UNITS, all);
      return true;
    },
  },

  logEntries: {
    getAll: (): LogEntry[] => getFromStorage(STORAGE_KEYS.LOG_ENTRIES, []),
    getById: (id: string): LogEntry | undefined => 
      db.logEntries.getAll().find(l => l.id === id),
    getByUser: (userId: string): LogEntry[] => 
      db.logEntries.getAll().filter(l => l.userId === userId).sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()),
    getByAtomicUnit: (atomicUnitId: string): LogEntry[] => 
      db.logEntries.getAll().filter(l => l.atomicUnitId === atomicUnitId),
    getByContainer: (containerId: string): LogEntry[] => 
      db.logEntries.getAll().filter(l => l.containerId === containerId),
    getByEdition: (editionId: string): LogEntry[] => 
      db.logEntries.getAll().filter(l => l.editionId === editionId),
    getCompletedByUser: (userId: string): LogEntry[] => 
      db.logEntries.getByUser(userId).filter(l => l.status === 'completed'),
    create: (entry: Omit<LogEntry, 'id' | 'createdAt' | 'updatedAt'>): LogEntry => {
      const now = new Date().toISOString();
      const newEntry: LogEntry = { ...entry, id: generateId(), createdAt: now, updatedAt: now };
      const all = db.logEntries.getAll();
      all.push(newEntry);
      setToStorage(STORAGE_KEYS.LOG_ENTRIES, all);
      db.userProgress.recalculate(entry.userId, entry.atomicUnitId, entry.containerId, entry.editionId);
      db.ratingBreakdowns.recalculate(entry.userId, entry.containerId || entry.atomicUnitId);
      return newEntry;
    },
    update: (id: string, updates: Partial<LogEntry>): LogEntry | null => {
      const all = db.logEntries.getAll();
      const index = all.findIndex(l => l.id === id);
      if (index === -1) return null;
      all[index] = { ...all[index], ...updates, updatedAt: new Date().toISOString() };
      setToStorage(STORAGE_KEYS.LOG_ENTRIES, all);
      return all[index];
    },
    delete: (id: string): boolean => {
      const all = db.logEntries.getAll().filter(l => l.id !== id);
      setToStorage(STORAGE_KEYS.LOG_ENTRIES, all);
      return true;
    },
  },

  editions: {
    getAll: (): Edition[] => getFromStorage(STORAGE_KEYS.EDITIONS, []),
    getById: (id: string): Edition | undefined => 
      db.editions.getAll().find(e => e.id === id),
    getByMediaWork: (mediaWorkId: string): Edition[] => 
      db.editions.getAll().filter(e => e.mediaWorkId === mediaWorkId),
    getOwned: (): Edition[] => 
      db.editions.getAll().filter(e => e.owned),
    getWishlist: (): Edition[] => 
      db.editions.getAll().filter(e => e.wishlist),
    create: (edition: Omit<Edition, 'id' | 'createdAt' | 'updatedAt'>): Edition => {
      const now = new Date().toISOString();
      const newEdition: Edition = { ...edition, id: generateId(), createdAt: now, updatedAt: now };
      const all = db.editions.getAll();
      all.push(newEdition);
      setToStorage(STORAGE_KEYS.EDITIONS, all);
      return newEdition;
    },
    update: (id: string, updates: Partial<Edition>): Edition | null => {
      const all = db.editions.getAll();
      const index = all.findIndex(e => e.id === id);
      if (index === -1) return null;
      all[index] = { ...all[index], ...updates, updatedAt: new Date().toISOString() };
      setToStorage(STORAGE_KEYS.EDITIONS, all);
      return all[index];
    },
  },

  editionAtomicUnits: {
    getAll: (): EditionAtomicUnit[] => getFromStorage(STORAGE_KEYS.EDITION_ATOMIC_UNITS, []),
    getByEdition: (editionId: string): EditionAtomicUnit[] => 
      db.editionAtomicUnits.getAll().filter(l => l.editionId === editionId).sort((a, b) => a.order - b.order),
    getByAtomicUnit: (atomicUnitId: string): EditionAtomicUnit[] => 
      db.editionAtomicUnits.getAll().filter(l => l.atomicUnitId === atomicUnitId),
    create: (link: EditionAtomicUnit): EditionAtomicUnit => {
      const all = db.editionAtomicUnits.getAll();
      all.push(link);
      setToStorage(STORAGE_KEYS.EDITION_ATOMIC_UNITS, all);
      return link;
    },
    createBulk: (links: EditionAtomicUnit[]): EditionAtomicUnit[] => {
      const all = db.editionAtomicUnits.getAll();
      all.push(...links);
      setToStorage(STORAGE_KEYS.EDITION_ATOMIC_UNITS, all);
      return links;
    },
  },

  userProgress: {
    getAll: (): UserProgress[] => getFromStorage(STORAGE_KEYS.USER_PROGRESS, []),
    getById: (id: string): UserProgress | undefined => 
      db.userProgress.getAll().find(p => p.id === id),
    getByUser: (userId: string): UserProgress[] => 
      db.userProgress.getAll().filter(p => p.userId === userId),
    getByUserAndWork: (userId: string, mediaWorkId: string): UserProgress | undefined => 
      db.userProgress.getAll().find(p => p.userId === userId && p.mediaWorkId === mediaWorkId),
    getActiveQueue: (userId: string): QueueItem[] => {
      const progress = db.userProgress.getByUser(userId).filter(p => p.status === 'active' || p.status === 'in_progress');
      return progress.map(p => db.queue.buildQueueItem(p, userId)).filter(Boolean) as QueueItem[];
    },
    getDustQueue: (userId: string): QueueItem[] => {
      const progress = db.userProgress.getByUser(userId).filter(p => p.status === 'paused' || p.status === 'dropped');
      return progress.map(p => db.queue.buildQueueItem(p, userId)).filter(Boolean) as QueueItem[];
    },
    create: (progress: Omit<UserProgress, 'id' | 'updatedAt'>): UserProgress => {
      const now = new Date().toISOString();
      const newProgress: UserProgress = { ...progress, id: generateId(), updatedAt: now };
      const all = db.userProgress.getAll();
      all.push(newProgress);
      setToStorage(STORAGE_KEYS.USER_PROGRESS, all);
      return newProgress;
    },
    update: (id: string, updates: Partial<UserProgress>): UserProgress | null => {
      const all = db.userProgress.getAll();
      const index = all.findIndex(p => p.id === id);
      if (index === -1) return null;
      all[index] = { ...all[index], ...updates, updatedAt: new Date().toISOString() };
      setToStorage(STORAGE_KEYS.USER_PROGRESS, all);
      return all[index];
    },
    updateByWork: (userId: string, mediaWorkId: string, updates: Partial<UserProgress>): UserProgress | null => {
      const all = db.userProgress.getAll();
      const index = all.findIndex(p => p.userId === userId && p.mediaWorkId === mediaWorkId);
      if (index === -1) return null;
      all[index] = { ...all[index], ...updates, updatedAt: new Date().toISOString() };
      setToStorage(STORAGE_KEYS.USER_PROGRESS, all);
      return all[index];
    },
    recalculate: (userId: string, atomicUnitId: string, containerId?: string, editionId?: string) => {
      const atomicUnit = db.atomicUnits.getById(atomicUnitId);
      if (!atomicUnit) return;
      
      const mediaWork = db.mediaWorks.getById(atomicUnit.mediaWorkId);
      if (!mediaWork) return;

      let progress = db.userProgress.getByUserAndWork(userId, atomicUnit.mediaWorkId);
      const completedUnits = db.logEntries.getByUser(userId).filter(l => l.status === 'completed' && l.atomicUnitId);
      const completedUnitIds = new Set(completedUnits.map(l => l.atomicUnitId));
      
      const workUnits = db.atomicUnits.getByMediaWork(atomicUnit.mediaWorkId);
      const totalUnits = workUnits.length;
      const currentUnit = workUnits.findIndex(u => u.id === atomicUnitId) + 1;
      const completedCount = workUnits.filter(u => completedUnitIds.has(u.id)).length;
      
      const isCompleted = completedCount >= totalUnits && totalUnits > 0;
      
      if (!progress) {
        progress = db.userProgress.create({
          userId,
          mediaWorkId: atomicUnit.mediaWorkId,
          currentUnit,
          totalUnits,
          status: isCompleted ? 'completed' : 'active',
          lastLogDate: new Date().toISOString(),
        });
      } else {
        db.userProgress.update(progress.id, {
          currentUnit,
          totalUnits,
          status: isCompleted ? 'completed' : progress.status,
          lastLogDate: new Date().toISOString(),
        });
      }

      if (containerId) {
        db.containerProgress.recalculate(userId, containerId);
      }
      if (editionId) {
        db.editionProgress.recalculate(userId, editionId);
      }
    },
  },

  containerProgress: {
    recalculate: (userId: string, containerId: string) => {
      const container = db.containers.getById(containerId);
      if (!container) return;

      const links = db.containerAtomicUnits.getByContainer(containerId);
      const unitIds = links.map(l => l.atomicUnitId);
      const completedUnits = db.logEntries.getByUser(userId).filter(l => l.status === 'completed' && unitIds.includes(l.atomicUnitId));
      const completedCount = completedUnits.length;
      const isCompleted = completedCount >= container.totalUnits && container.totalUnits > 0;

      const existingProgress = db.userProgress.getAll().find(p => 
        p.userId === userId && p.containerId === containerId && p.mediaWorkId === container.mediaWorkId
      );

      if (existingProgress) {
        db.userProgress.update(existingProgress.id, {
          currentUnit: completedCount,
          totalUnits: container.totalUnits,
          status: isCompleted ? 'completed' : existingProgress.status,
          lastLogDate: new Date().toISOString(),
        });
      } else if (completedCount > 0) {
        db.userProgress.create({
          userId,
          mediaWorkId: container.mediaWorkId,
          containerId,
          currentUnit: completedCount,
          totalUnits: container.totalUnits,
          status: isCompleted ? 'completed' : 'active',
          lastLogDate: new Date().toISOString(),
        });
      }
    },
  },

  editionProgress: {
    recalculate: (userId: string, editionId: string) => {
      const edition = db.editions.getById(editionId);
      if (!edition) return;

      const links = db.editionAtomicUnits.getByEdition(editionId);
      const unitIds = links.map(l => l.atomicUnitId);
      const completedUnits = db.logEntries.getByUser(userId).filter(l => l.status === 'completed' && unitIds.includes(l.atomicUnitId));
      const completedCount = completedUnits.length;
      const totalUnits = links.length;
      const isCompleted = completedCount >= totalUnits && totalUnits > 0;

      const existingProgress = db.userProgress.getAll().find(p => 
        p.userId === userId && p.editionId === editionId && p.mediaWorkId === edition.mediaWorkId
      );

      if (existingProgress) {
        db.userProgress.update(existingProgress.id, {
          currentUnit: completedCount,
          totalUnits,
          status: isCompleted ? 'completed' : existingProgress.status,
          lastLogDate: new Date().toISOString(),
        });
      } else if (completedCount > 0) {
        db.userProgress.create({
          userId,
          mediaWorkId: edition.mediaWorkId,
          editionId,
          currentUnit: completedCount,
          totalUnits,
          status: isCompleted ? 'completed' : 'active',
          lastLogDate: new Date().toISOString(),
        });
      }
    },
  },

  franchises: {
    getAll: (): Franchise[] => getFromStorage(STORAGE_KEYS.FRANCHISES, []),
    getById: (id: string): Franchise | undefined => 
      db.franchises.getAll().find(f => f.id === id),
    create: (franchise: Omit<Franchise, 'id'>): Franchise => {
      const newFranchise: Franchise = { ...franchise, id: generateId() };
      const all = db.franchises.getAll();
      all.push(newFranchise);
      setToStorage(STORAGE_KEYS.FRANCHISES, all);
      return newFranchise;
    },
  },

  creators: {
    getAll: (): Creator[] => getFromStorage(STORAGE_KEYS.CREATORS, []),
    getById: (id: string): Creator | undefined => 
      db.creators.getAll().find(c => c.id === id),
    create: (creator: Omit<Creator, 'id'>): Creator => {
      const newCreator: Creator = { ...creator, id: generateId() };
      const all = db.creators.getAll();
      all.push(newCreator);
      setToStorage(STORAGE_KEYS.CREATORS, all);
      return newCreator;
    },
  },

  crossMediaRuns: {
    getAll: (): CrossMediaRun[] => getFromStorage(STORAGE_KEYS.CROSS_MEDIA_RUNS, []),
    getByUser: (userId: string): CrossMediaRun[] => 
      db.crossMediaRuns.getAll().filter(r => r.userId === userId),
    getById: (id: string): CrossMediaRun | undefined => 
      db.crossMediaRuns.getAll().find(r => r.id === id),
    create: (run: Omit<CrossMediaRun, 'id' | 'createdAt' | 'updatedAt'>): CrossMediaRun => {
      const now = new Date().toISOString();
      const newRun: CrossMediaRun = { ...run, id: generateId(), createdAt: now, updatedAt: now };
      const all = db.crossMediaRuns.getAll();
      all.push(newRun);
      setToStorage(STORAGE_KEYS.CROSS_MEDIA_RUNS, all);
      return newRun;
    },
    update: (id: string, updates: Partial<CrossMediaRun>): CrossMediaRun | null => {
      const all = db.crossMediaRuns.getAll();
      const index = all.findIndex(r => r.id === id);
      if (index === -1) return null;
      all[index] = { ...all[index], ...updates, updatedAt: new Date().toISOString() };
      setToStorage(STORAGE_KEYS.CROSS_MEDIA_RUNS, all);
      return all[index];
    },
  },

  gameChapterSets: {
    getAll: (): GameChapterSet[] => getFromStorage(STORAGE_KEYS.GAME_CHAPTER_SETS, []),
    getByGameId: (gameId: string): GameChapterSet | undefined => 
      db.gameChapterSets.getAll().find(g => g.gameId === gameId),
    create: (set: GameChapterSet): GameChapterSet => {
      const all = db.gameChapterSets.getAll();
      all.push(set);
      setToStorage(STORAGE_KEYS.GAME_CHAPTER_SETS, all);
      return set;
    },
    update: (gameId: string, updates: Partial<GameChapterSet>): GameChapterSet | null => {
      const all = db.gameChapterSets.getAll();
      const index = all.findIndex(g => g.gameId === gameId);
      if (index === -1) return null;
      all[index] = { ...all[index], ...updates };
      setToStorage(STORAGE_KEYS.GAME_CHAPTER_SETS, all);
      return all[index];
    },
  },

  ratingBreakdowns: {
    getAll: (): RatingBreakdown[] => getFromStorage(STORAGE_KEYS.RATING_BREAKDOWNS, []),
    getByUserAndTarget: (userId: string, targetId: string): RatingBreakdown | undefined => 
      db.ratingBreakdowns.getAll().find(r => r.userId === userId && r.targetId === targetId),
    recalculate: (userId: string, targetId: string): RatingBreakdown | null => {
      const entries = db.logEntries.getByUser(userId).filter(e => e.containerId === targetId || e.atomicUnitId === targetId);
      const ratedEntries = entries.filter(e => e.rating !== undefined);
      
      if (ratedEntries.length === 0) return null;
      
      const calculatedAvg = ratedEntries.reduce((sum, e) => sum + (e.rating || 0), 0) / ratedEntries.length;
      const existing = db.ratingBreakdowns.getByUserAndTarget(userId, targetId);
      
      const breakdown: RatingBreakdown = {
        id: existing?.id || `rating-${userId}-${targetId}`,
        userId,
        targetId,
        calculatedAvg: Math.round(calculatedAvg * 10) / 10,
        manualOverride: existing?.manualOverride,
        unitRatings: ratedEntries.map(e => ({ unitId: e.atomicUnitId, rating: e.rating! })),
        unitCount: ratedEntries.length,
      };
      
      const all = db.ratingBreakdowns.getAll();
      const index = all.findIndex(r => r.userId === userId && r.targetId === targetId);
      if (index >= 0) {
        all[index] = breakdown;
      } else {
        all.push(breakdown);
      }
      setToStorage(STORAGE_KEYS.RATING_BREAKDOWNS, all);
      return breakdown;
    },
    setOverride: (userId: string, targetId: string, override: number | null): RatingBreakdown | null => {
      const existing = db.ratingBreakdowns.getByUserAndTarget(userId, targetId);
      if (!existing) return null;
      
      const updated = { ...existing, manualOverride: override ?? undefined };
      const all = db.ratingBreakdowns.getAll();
      const index = all.findIndex(r => r.userId === userId && r.targetId === targetId);
      all[index] = updated;
      setToStorage(STORAGE_KEYS.RATING_BREAKDOWNS, all);
      return updated;
    },
  },

  queue: {
    buildQueueItem: (progress: UserProgress, userId: string): QueueItem | null => {
      const mediaWork = db.mediaWorks.getById(progress.mediaWorkId);
      if (!mediaWork) return null;

      let nextAtomicUnit: AtomicUnit | undefined;
      let container: Container | undefined;
      let edition: Edition | undefined;
      let smartNudge: string | undefined;

      if (progress.editionId) {
        edition = db.editions.getById(progress.editionId);
        const links = db.editionAtomicUnits.getByEdition(progress.editionId);
        const completedUnitIds = new Set(db.logEntries.getByUser(userId).filter(l => l.status === 'completed').map(l => l.atomicUnitId));
        const nextLink = links.find(l => !completedUnitIds.has(l.atomicUnitId));
        if (nextLink) nextAtomicUnit = db.atomicUnits.getById(nextLink.atomicUnitId);
      } else if (progress.containerId) {
        container = db.containers.getById(progress.containerId);
        const links = db.containerAtomicUnits.getByContainer(progress.containerId);
        const completedUnitIds = new Set(db.logEntries.getByUser(userId).filter(l => l.status === 'completed').map(l => l.atomicUnitId));
        const nextLink = links.find(l => !completedUnitIds.has(l.atomicUnitId));
        if (nextLink) nextAtomicUnit = db.atomicUnits.getById(nextLink.atomicUnitId);
      } else {
        const workUnits = db.atomicUnits.getByMediaWork(progress.mediaWorkId);
        const completedUnitIds = new Set(db.logEntries.getByUser(userId).filter(l => l.status === 'completed').map(l => l.atomicUnitId));
        nextAtomicUnit = workUnits.find(u => !completedUnitIds.has(u.id));
      }

      if (nextAtomicUnit && container) {
        const completedInContainer = db.logEntries.getByUser(userId).filter(l => l.status === 'completed' && l.containerId === container.id).length;
        if (completedInContainer + 1 >= container.totalUnits) {
          smartNudge = `Nice—that also completes ${container.title}!`;
        }
      }

      const lastLog = db.logEntries.getByUser(userId).find(l => 
        l.atomicUnitId === nextAtomicUnit?.id || l.containerId === progress.containerId || l.editionId === progress.editionId
      );
      
      const daysSinceLastLog = lastLog ? Math.floor((Date.now() - new Date(lastLog.date).getTime()) / (1000 * 60 * 60 * 24)) : 999;
      const section = daysSinceLastLog > 30 ? 'dust' : 'active';

      return {
        ...progress,
        mediaWork,
        nextAtomicUnit,
        container,
        edition,
        smartNudge,
        section,
      };
    },
  },

  search: {
    search: (query: string, filter?: MediaType[]): SearchResult[] => {
      const works = filter 
        ? db.mediaWorks.getAll().filter(w => filter.includes(w.type))
        : db.mediaWorks.getAll();
      
      const lowerQuery = query.toLowerCase();
      return works
        .filter(w => w.title.toLowerCase().includes(lowerQuery) || w.originalTitle?.toLowerCase().includes(lowerQuery))
        .map(w => ({
          id: w.id,
          type: w.type,
          format: 'series' as const,
          title: w.title,
          year: w.year,
          posterPath: w.posterPath,
          mediaWorkId: w.id,
        }))
        .slice(0, 50);
    },
  },

  settings: {
    get: (): Record<string, unknown> => getFromStorage(STORAGE_KEYS.SETTINGS, {}),
    set: (key: string, value: unknown): void => {
      const all = db.settings.get();
      all[key] = value;
      setToStorage(STORAGE_KEYS.SETTINGS, all);
    },
  },

  clearAll: (): void => {
    Object.values(STORAGE_KEYS).forEach(key => {
      if (typeof window !== 'undefined') localStorage.removeItem(key);
    });
  },

  exportData: (): string => {
    const data: Record<string, unknown> = {};
    Object.entries(STORAGE_KEYS).forEach(([key, storageKey]) => {
      data[key] = getFromStorage(storageKey, []);
    });
    return JSON.stringify(data, null, 2);
  },

  importData: (json: string): boolean => {
    try {
      const data = JSON.parse(json);
      Object.entries(data).forEach(([key, value]) => {
        const storageKey = STORAGE_KEYS[key as keyof typeof STORAGE_KEYS];
        if (storageKey) setToStorage(storageKey, value);
      });
      return true;
    } catch {
      return false;
    }
  },
};

export { generateId };