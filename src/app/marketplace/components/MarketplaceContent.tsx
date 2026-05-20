'use client';
import React, { useState, useEffect } from 'react';
import { ShoppingBag, Search, Star, MapPin, Shield, Tag, Plus, Heart } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import { useAuth } from '@/contexts/AuthContext';

type Category = 'all' | 'servicios' | 'productos' | 'inmuebles' | 'empleos';

interface Listing {
  id: string;
  category: Exclude<Category, 'all'>;
  title: string;
  description: string;
  price: string;
  seller: string;
  sellerInitials: string;
  sellerColor: string;
  rating: number;
  reviews: number;
  location: string;
  verified: boolean;
  featured?: boolean;
  emoji: string;
}

const sellerColors = [
  'bg-blue-100 text-blue-700',
  'bg-orange-100 text-orange-700',
  'bg-teal-100 text-teal-700',
  'bg-purple-100 text-purple-700',
  'bg-green-100 text-green-700',
  'bg-yellow-100 text-yellow-700',
];

function getInitials(name: string) {
  return name
    .split(' ')
    .slice(0, 2)
    .map((n) => n[0])
    .join('')
    .toUpperCase();
}

function getSellerColor(name: string) {
  const idx = name.charCodeAt(0) % sellerColors.length;
  return sellerColors[idx];
}

const categories: { id: Category; label: string; emoji: string }[] = [
  { id: 'all', label: 'Todo', emoji: '🏪' },
  { id: 'servicios', label: 'Servicios', emoji: '🔧' },
  { id: 'productos', label: 'Productos', emoji: '📦' },
  { id: 'inmuebles', label: 'Inmuebles', emoji: '🏠' },
  { id: 'empleos', label: 'Empleos', emoji: '💼' },
];

export default function MarketplaceContent() {
  const [activeCategory, setActiveCategory] = useState<Category>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [savedItems, setSavedItems] = useState<Set<string>>(new Set());
  const [listings, setListings] = useState<Listing[]>([]);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();
  const supabase = createClient();

  const fetchListings = async () => {
    try {
      const { data, error } = await supabase
        .from('marketplace_listings')
        .select(`*, user_profiles(full_name)`)
        .eq('is_active', true)
        .order('featured', { ascending: false })
        .order('created_at', { ascending: false });
      if (error) throw error;
      setListings(
        (data || []).map((row: any) => {
          const sellerName = row.user_profiles?.full_name || 'Vecino';
          return {
            id: row.id,
            category: row.category as Exclude<Category, 'all'>,
            title: row.title,
            description: row.description,
            price: row.price,
            seller: sellerName,
            sellerInitials: getInitials(sellerName),
            sellerColor: getSellerColor(sellerName),
            rating: Number(row.rating) || 5.0,
            reviews: row.review_count || 0,
            location: row.location || '',
            verified: row.verified,
            featured: row.featured,
            emoji: row.emoji || '🏪',
          };
        })
      );
    } catch (err) {
      console.error('Error fetching listings:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchListings();

    const channel = supabase
      .channel('marketplace_realtime')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'marketplace_listings' }, () => {
        fetchListings();
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  const filtered = listings.filter((l) => {
    const catMatch = activeCategory === 'all' || l.category === activeCategory;
    const searchMatch =
      !searchQuery ||
      l.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      l.description.toLowerCase().includes(searchQuery.toLowerCase());
    return catMatch && searchMatch;
  });

  const featured = filtered.filter((l) => l.featured);
  const regular = filtered.filter((l) => !l.featured);

  const toggleSave = (id: string) => {
    setSavedItems((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-700 text-foreground">Marketplace Vecinal</h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            Compra, vende y contrata servicios de forma segura entre vecinos
          </p>
        </div>
        <button className="flex items-center gap-2 bg-primary text-primary-foreground px-4 py-2.5 rounded-xl text-sm font-600 hover:opacity-90 active:scale-95 transition-all">
          <Plus size={16} />
          Publicar anuncio
        </button>
      </div>

      {/* Trust banner */}
      <div className="card-base p-4 bg-gradient-to-r from-success/5 to-primary/5 border-success/20">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-success/10 flex items-center justify-center flex-shrink-0">
            <Shield size={20} className="text-success" />
          </div>
          <div>
            <p className="text-sm font-700 text-foreground">Marketplace Seguro y Verificado</p>
            <p className="text-xs text-muted-foreground mt-0.5">
              Solo vecinos registrados de Otay Constituyentes pueden publicar. Todos los anuncios son revisados por administración.
            </p>
          </div>
        </div>
      </div>

      {/* Search */}
      <div className="relative">
        <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-foreground" />
        <input
          type="text"
          placeholder="Buscar productos, servicios o empleos..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="w-full pl-10 pr-4 py-3 bg-card border border-border rounded-xl text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/30 transition-all"
        />
      </div>

      {/* Category tabs */}
      <div className="flex gap-2 overflow-x-auto scrollbar-hide pb-1">
        {categories.map((cat) => (
          <button
            key={cat.id}
            onClick={() => setActiveCategory(cat.id)}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-600 whitespace-nowrap transition-all flex-shrink-0 ${
              activeCategory === cat.id
                ? 'bg-primary text-primary-foreground'
                : 'bg-card border border-border text-muted-foreground hover:text-foreground hover:border-primary/30'
            }`}
          >
            <span>{cat.emoji}</span>
            {cat.label}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div key={i} className="card-base p-4 animate-pulse">
              <div className="h-6 bg-muted rounded w-1/3 mb-3" />
              <div className="h-4 bg-muted rounded w-full mb-2" />
              <div className="h-4 bg-muted rounded w-2/3" />
            </div>
          ))}
        </div>
      ) : (
        <>
          {/* Featured */}
          {featured.length > 0 && (
            <div>
              <div className="flex items-center gap-2 mb-3">
                <Star size={16} className="text-warning" />
                <h2 className="text-sm font-700 text-foreground">Destacados</h2>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {featured.map((item) => (
                  <ListingCard
                    key={item.id}
                    item={item}
                    saved={savedItems.has(item.id)}
                    onSave={() => toggleSave(item.id)}
                    featured
                  />
                ))}
              </div>
            </div>
          )}

          {/* All listings */}
          <div>
            {featured.length > 0 && regular.length > 0 && (
              <div className="flex items-center gap-2 mb-3">
                <Tag size={16} className="text-muted-foreground" />
                <h2 className="text-sm font-700 text-foreground">Todos los anuncios</h2>
                <span className="text-xs text-muted-foreground">({regular.length})</span>
              </div>
            )}
            {filtered.length === 0 ? (
              <div className="card-base p-12 text-center">
                <ShoppingBag size={32} className="text-muted-foreground mx-auto mb-3" />
                <p className="font-600 text-foreground">No se encontraron anuncios</p>
                <p className="text-sm text-muted-foreground mt-1">
                  Intenta con otra búsqueda o categoría.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {(featured.length > 0 ? regular : filtered).map((item) => (
                  <ListingCard
                    key={item.id}
                    item={item}
                    saved={savedItems.has(item.id)}
                    onSave={() => toggleSave(item.id)}
                  />
                ))}
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}

function ListingCard({
  item,
  saved,
  onSave,
  featured,
}: {
  item: Listing;
  saved: boolean;
  onSave: () => void;
  featured?: boolean;
}) {
  return (
    <div
      className={`card-base p-4 hover:shadow-md transition-all cursor-pointer group ${
        featured ? 'border-warning/30 bg-warning/5' : ''
      }`}
    >
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center gap-2">
          <span className="text-2xl">{item.emoji}</span>
          <div>
            <div className="flex items-center gap-1.5">
              <span
                className={`text-[10px] font-600 px-2 py-0.5 rounded-full ${
                  item.category === 'servicios' ?'bg-primary/10 text-primary'
                    : item.category === 'productos' ?'bg-success/10 text-success'
                    : item.category === 'inmuebles' ?'bg-purple-100 text-purple-700 dark:bg-purple-500/10 dark:text-purple-400' :'bg-warning/10 text-warning'
                }`}
              >
                {item.category.charAt(0).toUpperCase() + item.category.slice(1)}
              </span>
              {item.verified && (
                <div className="flex items-center gap-0.5 text-[10px] text-success">
                  <Shield size={10} />
                  <span>Verificado</span>
                </div>
              )}
            </div>
          </div>
        </div>
        <button
          onClick={(e) => {
            e.stopPropagation();
            onSave();
          }}
          className={`p-1.5 rounded-lg transition-colors ${
            saved ? 'text-danger' : 'text-muted-foreground hover:text-danger'
          }`}
        >
          <Heart size={16} fill={saved ? 'currentColor' : 'none'} />
        </button>
      </div>

      <h3 className="text-sm font-700 text-foreground mb-1 group-hover:text-primary transition-colors">
        {item.title}
      </h3>
      <p className="text-xs text-muted-foreground line-clamp-2 mb-3">{item.description}</p>

      <div className="flex items-center justify-between">
        <span className="text-base font-700 text-primary">{item.price}</span>
        <div className="flex items-center gap-1">
          <Star size={12} className="text-warning fill-warning" />
          <span className="text-xs font-600 text-foreground">{item.rating}</span>
          <span className="text-xs text-muted-foreground">({item.reviews})</span>
        </div>
      </div>

      <div className="flex items-center justify-between mt-3 pt-3 border-t border-border">
        <div className="flex items-center gap-2">
          <div
            className={`w-6 h-6 rounded-full ${item.sellerColor} flex items-center justify-center text-[10px] font-700`}
          >
            {item.sellerInitials}
          </div>
          <span className="text-xs text-muted-foreground truncate max-w-[100px]">{item.seller}</span>
        </div>
        <div className="flex items-center gap-1 text-[10px] text-muted-foreground">
          <MapPin size={10} />
          <span className="truncate max-w-[80px]">{item.location}</span>
        </div>
      </div>
    </div>
  );
}
