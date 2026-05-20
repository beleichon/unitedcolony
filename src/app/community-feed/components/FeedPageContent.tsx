'use client';
import React, { useState, useEffect } from 'react';
import FeedFilters from './FeedFilters';
import PostCard from './PostCard';
import NewPostModal from './NewPostModal';
import SOSButton from './SOSButton';
import SOSModal from './SOSModal';
import { Plus, Flame } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import { useAuth } from '@/contexts/AuthContext';

export type PostCategory = 'all' | 'alert' | 'news' | 'lost' | 'event' | 'report';

export interface Post {
  id: string;
  author: string;
  authorRole: string;
  authorInitials: string;
  authorColor: string;
  category: Exclude<PostCategory, 'all'>;
  title: string;
  content: string;
  location?: string;
  timestamp: string;
  reactions: { emoji: string; count: number }[];
  commentCount: number;
  comments: { id: string; author: string; initials: string; text: string; time: string }[];
  urgent?: boolean;
  imageUrl?: string;
}

const roleColors: Record<string, string> = {
  admin: 'bg-primary/20 text-primary',
  security: 'bg-red-100 text-red-700',
  resident: 'bg-green-100 text-green-700',
};

function getInitials(name: string) {
  return name
    .split(' ')
    .slice(0, 2)
    .map((n) => n[0])
    .join('')
    .toUpperCase();
}

function formatTimestamp(dateStr: string) {
  const date = new Date(dateStr);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffMin = Math.floor(diffMs / 60000);
  if (diffMin < 1) return 'ahora mismo';
  if (diffMin < 60) return `hace ${diffMin} min`;
  const diffH = Math.floor(diffMin / 60);
  if (diffH < 24) return `hace ${diffH}h`;
  const diffD = Math.floor(diffH / 24);
  if (diffD === 1) return 'ayer';
  return `hace ${diffD} días`;
}

function mapDbPost(row: any): Post {
  const profile = row.user_profiles;
  const role = profile?.role || 'resident';
  const name = profile?.full_name || 'Vecino';
  const comments = (row.post_comments || []).map((c: any) => ({
    id: c.id,
    author: c.user_profiles?.full_name || 'Vecino',
    initials: getInitials(c.user_profiles?.full_name || 'V'),
    text: c.content,
    time: formatTimestamp(c.created_at),
  }));
  return {
    id: row.id,
    author: name,
    authorRole: role === 'admin' ? 'Administrador' : role === 'security' ? 'Personal de Seguridad' : 'Vecino',
    authorInitials: getInitials(name),
    authorColor: roleColors[role] || roleColors.resident,
    category: row.category as Exclude<PostCategory, 'all'>,
    title: row.title,
    content: row.content,
    location: row.location || undefined,
    timestamp: formatTimestamp(row.created_at),
    reactions: Array.isArray(row.reactions) ? row.reactions : [],
    commentCount: comments.length,
    comments,
    urgent: row.urgent,
    imageUrl: row.image_url || undefined,
  };
}

export default function FeedPageContent() {
  const [activeCategory, setActiveCategory] = useState<PostCategory>('all');
  const [showNewPost, setShowNewPost] = useState(false);
  const [showSOS, setShowSOS] = useState(false);
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();
  const supabase = createClient();

  const fetchPosts = async () => {
    try {
      const { data, error } = await supabase
        .from('posts')
        .select(`*, user_profiles(full_name, role), post_comments(id, content, created_at, user_profiles(full_name))`)
        .order('created_at', { ascending: false })
        .limit(50);
      if (error) throw error;
      setPosts((data || []).map(mapDbPost));
    } catch (err) {
      console.error('Error fetching posts:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPosts();

    // Real-time subscription
    const channel = supabase
      .channel('posts_realtime')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'posts' }, () => {
        fetchPosts();
      })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'post_comments' }, () => {
        fetchPosts();
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  const handleNewPost = async (newPost: Post) => {
    if (!user) return;
    try {
      const { error } = await supabase.from('posts').insert({
        author_id: user.id,
        category: newPost.category,
        title: newPost.title,
        content: newPost.content,
        location: newPost.location || '',
        urgent: newPost.urgent || false,
        reactions: [{ emoji: '👍', count: 0 }],
      });
      if (error) throw error;
      setShowNewPost(false);
    } catch (err) {
      console.error('Error creating post:', err);
    }
  };

  const filtered =
    activeCategory === 'all' ? posts : posts.filter((p) => p.category === activeCategory);

  const alertCount = posts.filter((p) => p.category === 'alert' && p.urgent).length;

  return (
    <div className="relative">
      {/* Header */}
      <div className="flex items-center justify-between mb-6 flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-700 text-foreground">Noticias de la Colonia</h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            Otay Constituyentes ·{' '}
            {new Date().toLocaleDateString('es-MX', {
              weekday: 'long',
              day: 'numeric',
              month: 'long',
            })}
          </p>
        </div>
        <div className="flex items-center gap-2">
          {alertCount > 0 && (
            <div className="flex items-center gap-1.5 bg-danger/10 text-danger px-3 py-2 rounded-xl text-sm font-600">
              <Flame size={16} />
              {alertCount} alerta{alertCount > 1 ? 's' : ''} urgente{alertCount > 1 ? 's' : ''}
            </div>
          )}
          <button
            onClick={() => setShowNewPost(true)}
            className="flex items-center gap-2 bg-primary text-primary-foreground px-4 py-2.5 rounded-xl text-sm font-600 hover:opacity-90 active:scale-95 transition-all duration-150"
          >
            <Plus size={18} />
            Nueva publicación
          </button>
        </div>
      </div>

      <div className="flex gap-6 items-start">
        {/* Sidebar filters */}
        <div className="hidden xl:block w-56 flex-shrink-0">
          <FeedFilters active={activeCategory} onChange={setActiveCategory} posts={posts} />
        </div>

        {/* Main feed */}
        <div className="flex-1 min-w-0">
          {/* Mobile filters */}
          <div className="xl:hidden mb-4 overflow-x-auto scrollbar-hide">
            <FeedFilters active={activeCategory} onChange={setActiveCategory} posts={posts} horizontal />
          </div>

          {loading ? (
            <div className="space-y-4">
              {[1, 2, 3].map((i) => (
                <div key={i} className="card-base p-5 animate-pulse">
                  <div className="flex gap-3">
                    <div className="w-10 h-10 rounded-full bg-muted" />
                    <div className="flex-1 space-y-2">
                      <div className="h-4 bg-muted rounded w-1/3" />
                      <div className="h-3 bg-muted rounded w-full" />
                      <div className="h-3 bg-muted rounded w-2/3" />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : filtered.length === 0 ? (
            <div className="card-base p-12 text-center">
              <div className="w-12 h-12 rounded-2xl bg-muted flex items-center justify-center mx-auto mb-4">
                <Flame size={24} className="text-muted-foreground" />
              </div>
              <p className="font-600 text-foreground mb-1">No hay publicaciones en esta categoría</p>
              <p className="text-sm text-muted-foreground">
                Sé el primero en publicar algo en esta sección.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {filtered.map((post) => (
                <PostCard key={post.id} post={post} />
              ))}
            </div>
          )}
        </div>
      </div>

      {/* SOS floating button */}
      <SOSButton onClick={() => setShowSOS(true)} />

      {/* Modals */}
      {showNewPost && (
        <NewPostModal
          onClose={() => setShowNewPost(false)}
          onSubmit={handleNewPost}
        />
      )}
      {showSOS && <SOSModal onClose={() => setShowSOS(false)} />}
    </div>
  );
}