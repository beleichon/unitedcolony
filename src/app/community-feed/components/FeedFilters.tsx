'use client';
import React from 'react';
import { Bell, Newspaper, Search, Calendar, Wrench, LayoutGrid } from 'lucide-react';
import type { PostCategory, Post } from './FeedPageContent';
import Icon from '@/components/ui/AppIcon';


const categories: { id: PostCategory; label: string; icon: React.ComponentType<{ size?: number }>; colorClass: string }[] = [
  { id: 'all', label: 'Todas', icon: LayoutGrid, colorClass: 'text-foreground' },
  { id: 'alert', label: 'Alertas', icon: Bell, colorClass: 'text-danger' },
  { id: 'news', label: 'Noticias', icon: Newspaper, colorClass: 'text-primary' },
  { id: 'lost', label: 'Perdidos', icon: Search, colorClass: 'text-warning' },
  { id: 'event', label: 'Eventos', icon: Calendar, colorClass: 'text-accent' },
  { id: 'report', label: 'Reportes', icon: Wrench, colorClass: 'text-purple-600' },
];

interface FeedFiltersProps {
  active: PostCategory;
  onChange: (cat: PostCategory) => void;
  posts: Post[];
  horizontal?: boolean;
}

export default function FeedFilters({ active, onChange, posts, horizontal }: FeedFiltersProps) {
  const getCount = (cat: PostCategory) =>
    cat === 'all' ? posts.length : posts.filter((p) => p.category === cat).length;

  if (horizontal) {
    return (
      <div className="flex gap-2 pb-1">
        {categories.map((cat) => {
          const Icon = cat.icon;
          const isActive = active === cat.id;
          return (
            <button
              key={`hfilter-${cat.id}`}
              onClick={() => onChange(cat.id)}
              className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-sm font-500 whitespace-nowrap transition-all duration-150 flex-shrink-0
                ${isActive ? 'bg-primary text-primary-foreground' : 'bg-muted text-secondary-foreground hover:bg-border'}`}
            >
              <Icon size={15} />
              {cat.label}
              <span className={`text-[10px] font-700 px-1.5 py-0.5 rounded-full ${
                isActive ? 'bg-white/20 text-white' : 'bg-border text-muted-foreground'
              }`}>
                {getCount(cat.id)}
              </span>
            </button>
          );
        })}
      </div>
    );
  }

  return (
    <div className="card-base p-3 space-y-1 sticky top-4">
      <p className="px-3 py-1 text-[10px] font-600 uppercase tracking-widest text-muted-foreground">
        Categorías
      </p>
      {categories.map((cat) => {
        const Icon = cat.icon;
        const isActive = active === cat.id;
        return (
          <button
            key={`vfilter-${cat.id}`}
            onClick={() => onChange(cat.id)}
            className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-500 transition-all duration-150
              ${isActive ? 'bg-primary/10 text-primary' : 'text-secondary-foreground hover:bg-muted'}`}
          >
            <Icon size={16} />
            <span className="flex-1 text-left">{cat.label}</span>
            <span className={`text-[10px] font-700 px-1.5 py-0.5 rounded-full ${
              isActive ? 'bg-primary/20 text-primary' : 'bg-muted text-muted-foreground'
            }`}>
              {getCount(cat.id)}
            </span>
          </button>
        );
      })}
    </div>
  );
}