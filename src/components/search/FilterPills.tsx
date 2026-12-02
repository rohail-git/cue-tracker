'use client';

import { useState, useEffect } from 'react';
import { cn } from '@/lib/utils';
import { FILTER_PILLS, type FilterPill } from '@/types';

interface FilterPillsProps {
  value: FilterPill;
  onChange: (value: FilterPill) => void;
  className?: string;
}

export function FilterPills({ value, onChange, className }: FilterPillsProps) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return (
      <div className={cn('flex items-center gap-2 overflow-x-auto px-4 pb-2', className)}>
        {FILTER_PILLS.map(pill => (
          <div key={pill.value} className="h-8 px-3 rounded-full bg-zinc-800/50 animate-pulse" />
        ))}
      </div>
    );
  }

  return (
    <div className={cn('flex items-center gap-2 overflow-x-auto px-4 pb-2 scrollbar-hide', className)}>
      {FILTER_PILLS.map((pill) => (
        <button
          key={pill.value}
          onClick={() => onChange(pill.value)}
          className={cn(
            'flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm font-medium transition-all duration-200',
            'whitespace-nowrap flex-shrink-0',
            value === pill.value
              ? 'shadow-lg scale-105'
              : 'hover:scale-102',
            pill.color
          )}
          aria-pressed={value === pill.value}
          aria-label={pill.label}
        >
          {pill.label}
        </button>
      ))}
    </div>
  );
}

export function FilterPillGroup({ 
  value, 
  onChange, 
  pills = FILTER_PILLS,
  multiSelect = false,
  className 
}: { 
  value: FilterPill | FilterPill[];
  onChange: (value: FilterPill | FilterPill[]) => void;
  pills?: typeof FILTER_PILLS;
  multiSelect?: boolean;
  className?: string;
}) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const values = Array.isArray(value) ? value : [value];
  const isActive = (pillValue: FilterPill) => values.includes(pillValue);

  const handleClick = (pillValue: FilterPill) => {
    if (multiSelect) {
      const newValues = isActive(pillValue)
        ? values.filter(v => v !== pillValue)
        : [...values, pillValue];
      onChange(newValues);
    } else {
      onChange(pillValue);
    }
  };

  if (!mounted) {
    return (
      <div className={cn('flex items-center gap-2 overflow-x-auto px-4 pb-2', className)}>
        {pills.map(pill => (
          <div key={pill.value} className="h-8 px-3 rounded-full bg-zinc-800/50 animate-pulse" />
        ))}
      </div>
    );
  }

  return (
    <div className={cn('flex items-center gap-2 overflow-x-auto px-4 pb-2 scrollbar-hide', className)}>
      {pills.map((pill) => (
        <button
          key={pill.value}
          onClick={() => handleClick(pill.value)}
          className={cn(
            'flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm font-medium transition-all duration-200',
            'whitespace-nowrap flex-shrink-0',
            isActive(pill.value)
              ? 'shadow-lg scale-105 ring-2 ring-zinc-500/50'
              : 'hover:scale-102',
            pill.color
          )}
          aria-pressed={isActive(pill.value)}
          aria-label={pill.label}
        >
          {pill.label}
        </button>
      ))}
    </div>
  );
}