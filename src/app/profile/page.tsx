'use client';

import { useState, useMemo, useEffect } from 'react';
import { motion } from 'framer-motion';
import { 
  User, Settings, Heart, Award, Calendar, BarChart2, 
  BookOpen, Film, Tv, Gamepad2, Zap, Flame, Target,
  ChevronRight, Edit2, LogOut, Database, RefreshCw, AlertTriangle
} from 'lucide-react';
import { cn, formatDate, formatNumber } from '@/lib/utils';
import { Button } from '@/components/ui/Button';
import { Card, CardContent, CardHeader } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { PageLayout } from '@/components/layout/BottomNav';
import { useMediaTracker } from '@/hooks/useMediaTracker';
import type { MediaType } from '@/types';
import { seedDatabase, clearDatabase } from '@/lib/seed';

const SECTION_KEYS = ['overview', 'stats', 'history', 'settings'] as const;
type SectionKey = typeof SECTION_KEYS[number];

const STATS = [
  { key: 'total', label: 'Total Logged', icon: Zap, color: 'text-yellow-400' },
  { key: 'completed', label: 'Completed', icon: Award, color: 'text-amber-400' },
  { key: 'inProgress', label: 'In Progress', icon: Target, color: 'text-blue-400' },
  { key: 'thisMonth', label: 'This Month', icon: Calendar, color: 'text-green-400' },
];

const MEDIA_TYPES: { key: MediaType; label: string; icon: React.ComponentType<{ className?: string }>; color: string }[] = [
  { key: 'movie', label: 'Movies', icon: Film, color: 'text-purple-400' },
  { key: 'show', label: 'TV Shows', icon: Tv, color: 'text-blue-400' },
  { key: 'anime', label: 'Anime', icon: Tv, color: 'text-pink-400' },
  { key: 'game', label: 'Games', icon: Gamepad2, color: 'text-green-400' },
  { key: 'novel', label: 'Novels', icon: BookOpen, color: 'text-amber-400' },
  { key: 'comic', label: 'Comics', icon: BookOpen, color: 'text-orange-400' },
  { key: 'manga', label: 'Manga', icon: BookOpen, color: 'text-red-400' },
];

export default function ProfilePage() {
  const { logEntries, userProgress, queue, mediaWorks, settings } = useMediaTracker();
  
  const [activeSection, setActiveSection] = useState<'overview' | 'stats' | 'history' | 'settings'>('overview');
  const [user, setUser] = useState({
    name: 'Alex Chen',
    username: '@alexchen',
    avatar: null,
    cover: null,
    bio: 'Tracking stories across all mediums. Comics, games, shows, movies — if it has a narrative, I am logging it.',
    joinDate: 'January 2024',
  });

  const { atomicUnits } = useMediaTracker();
  
  const userEntries = logEntries.entries.filter(e => e.userId === 'user-1');
  const userQueue = [...queue.activeQueue, ...queue.dustQueue];

  const stats = useMemo(() => {
    const completed = userEntries.filter(e => e.status === 'completed');
    const thisMonth = userEntries.filter(e => {
      const entryDate = new Date(e.date);
      const now = new Date();
      return entryDate.getMonth() === now.getMonth() && entryDate.getFullYear() === now.getFullYear();
    });
    
    const byType: Record<MediaType, number> = {
      movie: 0, show: 0, anime: 0, novel: 0, comic: 0, manga: 0, game: 0,
    };
    
    completed.forEach(entry => {
      const atomicUnit = atomicUnits.units.find(u => u.id === entry.atomicUnitId);
      if (atomicUnit) {
        const work = mediaWorks.works.find(w => w.id === atomicUnit.mediaWorkId);
        if (work) byType[work.type]++;
      }
    });

    return {
      total: userEntries.length,
      completed: completed.length,
      inProgress: userQueue.filter(q => q.status === 'active' || q.status === 'in_progress').length,
      thisMonth: thisMonth.length,
      byType,
    };
  }, [userEntries, userQueue, mediaWorks.works, atomicUnits.units]);

  const recentActivity = useMemo(() => 
    userEntries.slice(0, 10).map(entry => {
      const atomicUnit = atomicUnits.units.find(u => u.id === entry.atomicUnitId);
      const work = atomicUnit ? mediaWorks.works.find(w => w.id === atomicUnit.mediaWorkId) : null;
      return {
        ...entry,
        mediaWork: work,
      };
    })
  , [userEntries, mediaWorks.works, atomicUnits.units]);

  const sectionConfig = [
    { key: 'overview', label: 'Overview', icon: User },
    { key: 'stats', label: 'Statistics', icon: BarChart2 },
    { key: 'history', label: 'History', icon: Flame },
    { key: 'settings', label: 'Settings', icon: Settings },
  ];

  return (
    <PageLayout>
      <div className="space-y-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="relative h-48 rounded-2xl overflow-hidden"
        >
          <div className="absolute inset-0 bg-gradient-to-br from-zinc-900 via-zinc-800 to-zinc-900" />
          <div className="absolute inset-0 bg-[url('data:image/svg+xml,%3Csvg viewBox=%220 0 100 100%22 xmlns=%22http://www.w3.org/2000/svg%22%3E%3Cfilter id=%22noise%22%3E%3CfeTurbulence type=%22fractalNoise%22 baseFrequency=%220.9%22 numOctaves=%224%22 stitchTiles=%22stitch%22/%3E%3C/filter%3E%3Crect width=%22100%25%22 height=%22100%25%22 filter=%22url(%23noise)%22 opacity=%220.03%22/%3E%3C/svg%3E')] opacity-50" />
          
          <div className="relative h-full flex flex-col justify-end p-6">
            <div className="flex items-end justify-between gap-4">
              <div className="flex items-end gap-4">
                <div className="h-20 w-20 rounded-xl border-2 border-zinc-800 bg-zinc-900/50 overflow-hidden flex-shrink-0">
                  {user.avatar ? (
                    <img src={user.avatar} alt={user.name} className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-zinc-700 to-zinc-600">
                      <span className="text-2xl font-bold text-zinc-200">{user.name.charAt(0)}</span>
                    </div>
                  )}
                </div>
                <div>
                  <h1 className="text-2xl font-bold text-zinc-100">{user.name}</h1>
                  <p className="text-zinc-400">{user.username} · Member since {user.joinDate}</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Button variant="ghost" size="icon" className="h-10 w-10">
                  <Edit2 className="h-5 w-5" />
                </Button>
                <Button variant="secondary" size="sm">Edit Profile</Button>
              </div>
            </div>
          </div>
        </motion.div>

        <div className="flex items-center gap-1 bg-zinc-900/50 rounded-xl p-1 border border-zinc-800">
          {sectionConfig.map(section => (
            <Button
              key={section.key}
              variant={activeSection === section.key ? 'primary' : 'ghost'}
              size="sm"
              onClick={() => setActiveSection(section.key as SectionKey)}
              className="gap-1.5 px-3"
            >
              <section.icon className="h-4 w-4" />
              {section.label}
            </Button>
          ))}
        </div>

        {activeSection === 'overview' && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-6"
          >
            <div className="grid grid-cols-2 gap-4">
              {STATS.map((stat, index) => (
                <Card key={stat.key} variant="elevated" className="p-4">
                  <div className="flex items-center gap-3">
                    <div className="h-12 w-12 rounded-xl bg-zinc-800/50 flex items-center justify-center">
                      <stat.icon className={cn('h-6 w-6', stat.color)} />
                    </div>
                    <div>
                      <p className="text-2xl font-bold text-zinc-100">{formatNumber(
                        stat.key === 'total' ? stats.total :
                        stat.key === 'completed' ? stats.completed :
                        stat.key === 'inProgress' ? stats.inProgress : stats.thisMonth
                      )}</p>
                      <p className="text-sm text-zinc-500">{stat.label}</p>
                    </div>
                  </div>
                </Card>
              ))}
            </div>

            <Card variant="outlined">
              <CardHeader>
                <h3 className="font-semibold text-zinc-100">Media Breakdown</h3>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {MEDIA_TYPES.map(type => {
                    const count = userQueue.filter(q => q.mediaWork.type === type.key).length;
                    return (
                      <div key={type.key} className="flex items-center justify-between py-2 border-b border-zinc-800 last:border-0">
                        <div className="flex items-center gap-3">
                          <div className="h-10 w-10 rounded-lg bg-zinc-800/50 flex items-center justify-center">
                            <type.icon className={cn('h-5 w-5', type.color)} />
                          </div>
                          <span className="font-medium text-zinc-100">{type.label}</span>
                        </div>
                        <div className="flex items-center gap-4 text-right">
                          <span className="font-mono text-lg font-bold text-zinc-100">{count}</span>
                          <Badge variant="outline" size="sm">{count > 0 ? 'Active' : 'Empty'}</Badge>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </CardContent>
            </Card>

            <Card variant="outlined">
              <CardHeader>
                <h3 className="font-semibold text-zinc-100">Quick Actions</h3>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 gap-3">
                  <Button variant="outline" asChild className="h-20 flex flex-col items-center gap-2 p-4">
                    <a href="/search">
                      <Plus className="h-6 w-6" />
                      <span className="text-sm">Add Media</span>
                    </a>
                  </Button>
                  <Button variant="outline" asChild className="h-20 flex flex-col items-center gap-2 p-4">
                    <a href="/library">
                      <BookOpen className="h-6 w-6" />
                      <span className="text-sm">Browse Library</span>
                    </a>
                  </Button>
                  <Button variant="outline" asChild className="h-20 flex flex-col items-center gap-2 p-4">
                    <a href="/">
                      <Zap className="h-6 w-6" />
                      <span className="text-sm">View Queue</span>
                    </a>
                  </Button>
                  <Button variant="outline" asChild className="h-20 flex flex-col items-center gap-2 p-4">
                    <a href="#export">
                      <ChevronRight className="h-6 w-6" />
                      <span className="text-sm">Export Data</span>
                    </a>
                  </Button>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        )}

        {activeSection === 'stats' && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-6"
          >
            <Card variant="outlined">
              <CardHeader>
                <h3 className="font-semibold text-zinc-100">Your Days (16-Week Pulse)</h3>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-7 gap-1 text-center text-xs">
                  {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
                    <div key={day} className="text-zinc-500 font-medium py-2">{day}</div>
                  ))}
                  {[...Array(16 * 7)].map((_, i) => (
                    <div 
                      key={i} 
                      className={cn(
                        'h-6 w-6 rounded flex items-center justify-center',
                        Math.random() > 0.7 ? 'bg-zinc-500/50' : 'bg-zinc-800/50'
                      )}
                    />
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card variant="outlined">
              <CardHeader>
                <h3 className="font-semibold text-zinc-100">Hall of Fame</h3>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {[1, 2, 3].map(rank => (
                    <div key={rank} className="flex items-center gap-4 p-3 bg-zinc-800/50 rounded-xl">
                      <div className="h-10 w-10 rounded-full flex items-center justify-center font-bold text-lg 
                        {rank === 1 ? 'bg-yellow-500/20 text-yellow-400' : 
                         rank === 2 ? 'bg-zinc-400/20 text-zinc-400' : 
                         'bg-amber-600/20 text-amber-600'}">
                        #{rank}
                      </div>
                      <div className="flex-1">
                        <p className="font-medium text-zinc-100">{rank === 1 ? 'One Piece' : rank === 2 ? 'The Witcher 3' : 'Breaking Bad'}</p>
                        <p className="text-sm text-zinc-500">{rank === 1 ? '1,000+ chapters' : rank === 2 ? '150+ hours' : '5 seasons'}</p>
                      </div>
                      <Badge variant={rank === 1 ? 'success' : 'default'} size="sm">Top {rank}</Badge>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card variant="outlined">
              <CardHeader>
                <h3 className="font-semibold text-zinc-100">Taste DNA</h3>
              </CardHeader>
              <CardContent>
                <div className="flex flex-wrap gap-2">
                  {['Sci-Fi', 'Fantasy', 'Action', 'Mystery', 'Drama', 'Adventure', 'Thriller', 'Superhero'].map(genre => (
                    <Badge key={genre} variant="outline" size="sm" className="px-3 py-1.5">
                      {genre}
                    </Badge>
                  ))}
                </div>
              </CardContent>
            </Card>
          </motion.div>
        )}

        {activeSection === 'history' && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-4"
          >
            {recentActivity.length === 0 ? (
              <Card variant="outlined" className="py-12 text-center">
                <Flame className="h-12 w-12 text-zinc-500 mx-auto mb-4" />
                <h3 className="font-semibold text-zinc-300 mb-1">No activity yet</h3>
                <p className="text-zinc-500">Start logging to see your history here</p>
              </Card>
            ) : (
              <div className="space-y-2">
                {recentActivity.map((entry, index) => (
                  <Card key={entry.id} variant="outlined" className="p-3">
                    <div className="flex items-center gap-3">
                      <div className="h-10 w-10 rounded-lg bg-zinc-800/50 flex items-center justify-center flex-shrink-0">
                        <Zap className="h-5 w-5 text-yellow-400" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-medium text-zinc-100 truncate">{entry.mediaWork?.title || 'Unknown'}</p>
                        <p className="text-sm text-zinc-500">{formatDate(entry.date)} · {entry.status}</p>
                      </div>
                      {entry.rating && (
                        <Badge variant="default" size="sm">{'★'.repeat(entry.rating)}</Badge>
                      )}
                    </div>
                  </Card>
                ))}
              </div>
            )}
          </motion.div>
        )}

        {activeSection === 'settings' && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-6"
          >
            <Card variant="outlined">
              <CardHeader>
                <h3 className="font-semibold text-zinc-100">Account</h3>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-medium text-zinc-100">Cloud Sync</p>
                    <p className="text-sm text-zinc-500">Sync data across devices</p>
                  </div>
                  <Button variant="outline" size="sm">Setup Sync</Button>
                </div>
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-medium text-zinc-100">Export Data</p>
                    <p className="text-sm text-zinc-500">Download your library as JSON</p>
                  </div>
                  <Button variant="outline" size="sm" onClick={() => {
                    const data = JSON.stringify({
                      entries: userEntries,
                      progress: userQueue,
                      works: mediaWorks.works,
                    }, null, 2);
                    const blob = new Blob([data], { type: 'application/json' });
                    const url = URL.createObjectURL(blob);
                    const a = document.createElement('a');
                    a.href = url;
                    a.download = `cue-backup-${new Date().toISOString().split('T')[0]}.json`;
                    a.click();
                  }}>Export JSON</Button>
                </div>
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-medium text-zinc-100">Import Data</p>
                    <p className="text-sm text-zinc-500">Restore from a backup file</p>
                  </div>
                  <Button variant="outline" size="sm">Import</Button>
                </div>
              </CardContent>
            </Card>

            <Card variant="outlined">
              <CardHeader>
                <h3 className="font-semibold text-zinc-100">Preferences</h3>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-medium text-zinc-100">Compact Mode</p>
                    <p className="text-sm text-zinc-500">Reduce spacing for more density</p>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input type="checkbox" className="sr-only peer" />
                    <div className="w-11 h-6 bg-zinc-700 peer-focus:outline-none peer-focus:ring-2 peer-focus:ring-zinc-500/50 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-zinc-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-zinc-500"></div>
                  </label>
                </div>
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-medium text-zinc-100">Auto-advance Queue</p>
                    <p className="text-sm text-zinc-500">Automatically move to next item after logging</p>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input type="checkbox" className="sr-only peer" defaultChecked />
                    <div className="w-11 h-6 bg-zinc-700 peer-focus:outline-none peer-focus:ring-2 peer-focus:ring-zinc-500/50 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-zinc-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-zinc-500"></div>
                  </label>
                </div>
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-medium text-zinc-100">Smart Nudges</p>
                    <p className="text-sm text-zinc-500">Show container completion notifications</p>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input type="checkbox" className="sr-only peer" defaultChecked />
                    <div className="w-11 h-6 bg-zinc-700 peer-focus:outline-none peer-focus:ring-2 peer-focus:ring-zinc-500/50 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-zinc-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-zinc-500"></div>
                  </label>
                </div>
              </CardContent>
            </Card>

            <Card variant="outlined" className="border-red-500/20">
              <CardHeader>
                <h3 className="font-semibold text-red-400">Danger Zone</h3>
              </CardHeader>
              <CardContent className="space-y-3">
                <Button variant="outline" size="sm" onClick={() => {
                  seedDatabase();
                  window.location.reload();
                }}>
                  <Database className="h-4 w-4 mr-2" />
                  Seed Sample Data
                </Button>
                <Button variant="outline" size="sm" onClick={() => {
                  clearDatabase();
                  window.location.reload();
                }}>
                  <RefreshCw className="h-4 w-4 mr-2" />
                  Clear Database
                </Button>
                <Button variant="danger" onClick={() => {
                  if (confirm('This will delete ALL your data. This cannot be undone.')) {
                    localStorage.clear();
                    window.location.reload();
                  }
                }}>
                  <LogOut className="h-4 w-4 mr-2" />
                  Delete All Data
                </Button>
              </CardContent>
            </Card>
          </motion.div>
        )}
      </div>
    </PageLayout>
  );
}

import { Plus } from 'lucide-react';