'use client';

import { usePathname } from 'next/navigation';
import { Home, Library, Search, User, Plus } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/Button';

const NAV_ITEMS = [
  { href: '/', label: 'Queue', icon: Home, key: 'queue' },
  { href: '/library', label: 'Library', icon: Library, key: 'library' },
  { href: '/search', label: 'Search', icon: Search, key: 'search' },
  { href: '/profile', label: 'Profile', icon: User, key: 'profile' },
] as const;

export function BottomNav() {
  const pathname = usePathname();
  
  const getActiveKey = () => {
    if (pathname === '/') return 'queue';
    if (pathname.startsWith('/library')) return 'library';
    if (pathname.startsWith('/search')) return 'search';
    if (pathname.startsWith('/profile')) return 'profile';
    return 'queue';
  };

  const activeKey = getActiveKey();

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 bg-zinc-950/95 backdrop-blur-xl border-t border-zinc-800 md:hidden">
      <div className="flex items-center justify-around h-16 px-2 safe-area-bottom">
        {NAV_ITEMS.map((item) => {
          const isActive = activeKey === item.key;
          const Icon = item.icon;
          return (
            <Button
              key={item.key}
              variant={isActive ? 'primary' : 'ghost'}
              size="icon"
              asChild
              className={cn(
                'h-12 w-12 md:h-14 md:w-14',
                isActive ? 'bg-zinc-800' : 'text-zinc-500 hover:text-zinc-200'
              )}
              aria-current={isActive ? 'page' : undefined}
              aria-label={item.label}
            >
              <a href={item.href} className="flex flex-col items-center gap-1">
                <Icon className={cn('h-6 w-6 md:h-7 md:w-7', isActive && 'text-zinc-100')} />
                <span className="text-xs font-medium hidden md:block">{item.label}</span>
              </a>
            </Button>
          );
        })}
      </div>
    </nav>
  );
}

export function SideNav() {
  const pathname = usePathname();
  
  const getActiveKey = () => {
    if (pathname === '/') return 'queue';
    if (pathname.startsWith('/library')) return 'library';
    if (pathname.startsWith('/search')) return 'search';
    if (pathname.startsWith('/profile')) return 'profile';
    return 'queue';
  };

  const activeKey = getActiveKey();

  return (
    <aside className="hidden md:flex md:flex-col fixed left-0 top-0 bottom-0 z-40 w-20 bg-zinc-950/95 backdrop-blur-xl border-r border-zinc-800 flex-shrink-0">
      <nav className="flex flex-col items-center h-full px-2 py-6 space-y-6">
        <div className="w-full flex items-center justify-center">
          <span className="font-bold text-xl text-zinc-100 tracking-tight">Cue</span>
        </div>
        <div className="flex flex-col items-center space-y-2 flex-1">
          {NAV_ITEMS.map((item) => {
            const isActive = activeKey === item.key;
            const Icon = item.icon;
            return (
              <Button
                key={item.key}
                variant={isActive ? 'primary' : 'ghost'}
                size="icon"
                asChild
                className={cn(
                  'w-full h-12',
                  isActive ? 'bg-zinc-800 justify-start px-3' : 'justify-center'
                )}
                aria-current={isActive ? 'page' : undefined}
                aria-label={item.label}
              >
                <a href={item.href} className="flex items-center gap-3 w-full">
                  <Icon className={cn('h-6 w-6 flex-shrink-0', isActive ? 'text-zinc-100' : 'text-zinc-500')} />
                  {isActive && <span className="font-medium text-zinc-100">{item.label}</span>}
                </a>
              </Button>
            );
          })}
        </div>
        <div className="border-t border-zinc-800 w-full pt-4">
          <Button variant="ghost" size="icon" className="w-full h-12 justify-center text-zinc-500 hover:text-zinc-200" aria-label="Add media">
            <Plus className="h-6 w-6" />
          </Button>
        </div>
      </nav>
    </aside>
  );
}

export function PageLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-zinc-950 flex flex-col">
      <div className="flex-1 flex md:pl-20 pb-20 md:pb-0">
        <SideNav />
        <main className="flex-1 w-full max-w-4xl mx-auto px-4 py-6 md:py-8">
          {children}
        </main>
      </div>
      <BottomNav />
    </div>
  );
}