import { clsx, type ClassValue } from 'clsx';

export function cn(...inputs: ClassValue[]) {
  return clsx(inputs);
}

export function formatDate(date: string | Date, options?: Intl.DateTimeFormatOptions): string {
  const d = typeof date === 'string' ? new Date(date) : date;
  return d.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    ...options,
  });
}

export function formatRelativeTime(date: string | Date): string {
  const d = typeof date === 'string' ? new Date(date) : date;
  const now = new Date();
  const diffMs = now.getTime() - d.getTime();
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
  const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
  const diffMinutes = Math.floor(diffMs / (1000 * 60));
  
  if (diffMinutes < 1) return 'just now';
  if (diffMinutes < 60) return `${diffMinutes}m ago`;
  if (diffHours < 24) return `${diffHours}h ago`;
  if (diffDays < 7) return `${diffDays}d ago`;
  if (diffDays < 30) return `${Math.floor(diffDays / 7)}w ago`;
  if (diffDays < 365) return `${Math.floor(diffDays / 30)}mo ago`;
  return `${Math.floor(diffDays / 365)}y ago`;
}

export function formatRuntime(minutes?: number): string {
  if (!minutes) return '';
  const hours = Math.floor(minutes / 60);
  const mins = minutes % 60;
  return hours > 0 ? `${hours}h ${mins}m` : `${mins}m`;
}

export function formatNumber(num: number): string {
  if (num >= 1000000) return `${(num / 1000000).toFixed(1)}M`;
  if (num >= 1000) return `${(num / 1000).toFixed(1)}K`;
  return num.toString();
}

export function getProgressPercent(current: number, total: number): number {
  if (total === 0) return 0;
  return Math.min(100, Math.round((current / total) * 100));
}

export function getUnitLabel(type: string, count: number): string {
  const labels: Record<string, { singular: string; plural: string }> = {
    episode: { singular: 'Episode', plural: 'Episodes' },
    chapter: { singular: 'Chapter', plural: 'Chapters' },
    issue: { singular: 'Issue', plural: 'Issues' },
    mission: { singular: 'Mission', plural: 'Missions' },
    act: { singular: 'Act', plural: 'Acts' },
    level: { singular: 'Level', plural: 'Levels' },
    movie: { singular: 'Movie', plural: 'Movies' },
    volume: { singular: 'Volume', plural: 'Volumes' },
    season: { singular: 'Season', plural: 'Seasons' },
    cour: { singular: 'Cour', plural: 'Cours' },
    arc: { singular: 'Arc', plural: 'Arcs' },
    tpb: { singular: 'TPB', plural: 'TPBs' },
    hardcover: { singular: 'Hardcover', plural: 'Hardcovers' },
    omnibus: { singular: 'Omnibus', plural: 'Omnibuses' },
    trilogy: { singular: 'Part', plural: 'Parts' },
    campaign: { singular: 'Chapter', plural: 'Chapters' },
  };
  
  const label = labels[type] || { singular: 'Unit', plural: 'Units' };
  return count === 1 ? label.singular : label.plural;
}

export function getNextUnitLabel(current: number, total: number, unitLabel: string): string {
  if (current >= total) return 'Completed';
  const next = current + 1;
  const shortLabels: Record<string, string> = {
    episode: 'Ep',
    chapter: 'Ch',
    issue: 'Issue',
    mission: 'Mission',
    act: 'Act',
    level: 'Level',
    movie: 'Part',
    volume: 'Vol',
    season: 'S',
    cour: 'Cour',
    arc: 'Arc',
    tpb: 'TPB',
    hardcover: 'HC',
    omnibus: 'Omni',
    trilogy: 'Part',
    campaign: 'Ch',
  };
  const prefix = shortLabels[unitLabel.toLowerCase()] || unitLabel.slice(0, 3);
  return `${prefix} ${next} / ${total}`;
}

export function debounce<T extends (...args: unknown[]) => unknown>(
  fn: T,
  delay: number
): (...args: Parameters<T>) => void {
  let timeoutId: ReturnType<typeof setTimeout>;
  return (...args: Parameters<T>) => {
    clearTimeout(timeoutId);
    timeoutId = setTimeout(() => fn(...args), delay);
  };
}

export function throttle<T extends (...args: unknown[]) => unknown>(
  fn: T,
  limit: number
): (...args: Parameters<T>) => void {
  let inThrottle = false;
  return (...args: Parameters<T>) => {
    if (!inThrottle) {
      fn(...args);
      inThrottle = true;
      setTimeout(() => (inThrottle = false), limit);
    }
  };
}

export function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

export function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
}

export function sleep(ms: number): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms));
}

export function parseCSV(csv: string): string[][] {
  const lines = csv.trim().split('\n');
  return lines.map(line => {
    const result = [];
    let current = '';
    let inQuotes = false;
    for (let i = 0; i < line.length; i++) {
      const char = line[i];
      if (char === '"') {
        if (inQuotes && line[i + 1] === '"') {
          current += '"';
          i++;
        } else {
          inQuotes = !inQuotes;
        }
      } else if (char === ',' && !inQuotes) {
        result.push(current.trim());
        current = '';
      } else {
        current += char;
      }
    }
    result.push(current.trim());
    return result;
  });
}

export function csvToObjects(csv: string): Record<string, string>[] {
  const rows = parseCSV(csv);
  if (rows.length < 2) return [];
  const headers = rows[0];
  return rows.slice(1).map(row => {
    const obj: Record<string, string> = {};
    headers.forEach((header, i) => {
      obj[header] = row[i] || '';
    });
    return obj;
  });
}

export function objectsToCSV(objects: Record<string, unknown>[]): string {
  if (objects.length === 0) return '';
  const headers = Object.keys(objects[0]);
  const rows = [headers.join(',')];
  objects.forEach(obj => {
    const row = headers.map(h => {
      const val = obj[h];
      if (val === null || val === undefined) return '';
      const str = String(val);
      if (str.includes(',') || str.includes('"') || str.includes('\n')) {
        return `"${str.replace(/"/g, '""')}"`;
      }
      return str;
    });
    rows.push(row.join(','));
  });
  return rows.join('\n');
}

export function getInitials(name: string): string {
  return name
    .split(' ')
    .map(n => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);
}

export function getColorFromString(str: string): string {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    hash = str.charCodeAt(i) + ((hash << 5) - hash);
  }
  const hue = hash % 360;
  return `hsl(${hue}, 70%, 50%)`;
}

export function truncate(str: string, length: number): string {
  if (str.length <= length) return str;
  return str.slice(0, length - 1) + '…';
}

export function getStatusColor(status: string): string {
  const colors: Record<string, string> = {
    active: 'text-green-400',
    completed: 'text-blue-400',
    paused: 'text-yellow-400',
    dropped: 'text-red-400',
    planned: 'text-purple-400',
    ongoing: 'text-green-400',
    ended: 'text-gray-400',
    upcoming: 'text-yellow-400',
    cancelled: 'text-red-400',
  };
  return colors[status] || 'text-gray-400';
}

export function getStatusBg(status: string): string {
  const colors: Record<string, string> = {
    active: 'bg-green-500/10',
    completed: 'bg-blue-500/10',
    paused: 'bg-yellow-500/10',
    dropped: 'bg-red-500/10',
    planned: 'bg-purple-500/10',
    ongoing: 'bg-green-500/10',
    ended: 'bg-gray-500/10',
    upcoming: 'bg-yellow-500/10',
    cancelled: 'bg-red-500/10',
  };
  return colors[status] || 'bg-gray-500/10';
}

export function ratingToStars(rating: number, max = 5): string {
  const full = Math.floor(rating);
  const half = rating % 1 >= 0.5 ? 1 : 0;
  const empty = max - full - half;
  return '★'.repeat(full) + (half ? '½' : '') + '☆'.repeat(empty);
}

export function calculateAverage(ratings: number[]): number {
  if (ratings.length === 0) return 0;
  const sum = ratings.reduce((a, b) => a + b, 0);
  return Math.round((sum / ratings.length) * 10) / 10;
}

export function isMobile(): boolean {
  if (typeof window === 'undefined') return false;
  return window.innerWidth < 768;
}

export function isTablet(): boolean {
  if (typeof window === 'undefined') return false;
  return window.innerWidth >= 768 && window.innerWidth < 1024;
}

export function isDesktop(): boolean {
  if (typeof window === 'undefined') return false;
  return window.innerWidth >= 1024;
}