'use client';
import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { X, MapPin, Send } from 'lucide-react';
import { toast } from 'sonner';
import type { Post, PostCategory } from './FeedPageContent';

interface PostFormData {
  title: string;
  content: string;
  category: Exclude<PostCategory, 'all'>;
  location: string;
}

const categoryOptions: { value: Exclude<PostCategory, 'all'>; label: string; emoji: string }[] = [
  { value: 'alert', label: 'Alerta de Seguridad', emoji: '🚨' },
  { value: 'news', label: 'Noticia / Aviso', emoji: '📢' },
  { value: 'lost', label: 'Perdido / Encontrado', emoji: '🔍' },
  { value: 'event', label: 'Evento Comunitario', emoji: '🗓️' },
  { value: 'report', label: 'Reporte / Incidente', emoji: '🔧' },
];

interface NewPostModalProps {
  onClose: () => void;
  onSubmit: (post: Post) => void;
}

export default function NewPostModal({ onClose, onSubmit }: NewPostModalProps) {
  const [loading, setLoading] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<PostFormData>({ defaultValues: { category: 'news' } });

  const doSubmit = async (data: PostFormData) => {
    setLoading(true);
    const newPost: Post = {
      id: `post-new-${Date.now()}`,
      author: '',
      authorRole: '',
      authorInitials: '',
      authorColor: '',
      category: data.category,
      title: data.title,
      content: data.content,
      location: data.location || undefined,
      timestamp: 'ahora mismo',
      reactions: [{ emoji: '👍', count: 0 }],
      commentCount: 0,
      comments: [],
    };
    await onSubmit(newPost);
    toast.success('Publicación creada', { description: 'Tu publicación ya es visible en el feed.' });
    setLoading(false);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 animate-fade-in">
      <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={onClose} />
      <div className="relative bg-card border border-border rounded-t-3xl sm:rounded-2xl shadow-2xl w-full sm:max-w-lg animate-slide-up overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-border">
          <span className="font-700 text-foreground">Nueva publicación</span>
          <button onClick={onClose} className="p-1.5 rounded-xl hover:bg-muted transition-colors">
            <X size={18} className="text-muted-foreground" />
          </button>
        </div>

        <form onSubmit={handleSubmit(doSubmit)} className="p-5 space-y-4">
          {/* Category */}
          <div>
            <label className="block text-sm font-600 text-foreground mb-1.5">Categoría</label>
            <select
              className="w-full px-4 py-3 rounded-xl bg-muted border border-border text-sm text-foreground outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-all"
              {...register('category', { required: true })}
            >
              {categoryOptions.map((c) => (
                <option key={`catopt-${c.value}`} value={c.value}>
                  {c.emoji} {c.label}
                </option>
              ))}
            </select>
          </div>

          {/* Title */}
          <div>
            <label htmlFor="post-title" className="block text-sm font-600 text-foreground mb-1.5">
              Título
            </label>
            <input
              id="post-title"
              type="text"
              className={`w-full px-4 py-3 rounded-xl bg-muted border text-sm text-foreground placeholder:text-muted-foreground outline-none transition-all focus:ring-2 focus:ring-primary/30 focus:border-primary
                ${errors.title ? 'border-danger' : 'border-border'}`}
              placeholder="Título claro y descriptivo"
              {...register('title', {
                required: 'El título es obligatorio',
                minLength: { value: 5, message: 'Mínimo 5 caracteres' },
              })}
            />
            {errors.title && <p className="text-xs text-danger mt-1">{errors.title.message}</p>}
          </div>

          {/* Content */}
          <div>
            <label htmlFor="post-content" className="block text-sm font-600 text-foreground mb-1.5">
              Descripción
            </label>
            <textarea
              id="post-content"
              rows={4}
              className={`w-full px-4 py-3 rounded-xl bg-muted border text-sm text-foreground placeholder:text-muted-foreground outline-none transition-all focus:ring-2 focus:ring-primary/30 focus:border-primary resize-none
                ${errors.content ? 'border-danger' : 'border-border'}`}
              placeholder="Describe la situación con el mayor detalle posible..."
              {...register('content', {
                required: 'La descripción es obligatoria',
                minLength: { value: 10, message: 'Mínimo 10 caracteres' },
              })}
            />
            {errors.content && <p className="text-xs text-danger mt-1">{errors.content.message}</p>}
          </div>

          {/* Location */}
          <div>
            <label htmlFor="post-location" className="block text-sm font-600 text-foreground mb-1.5">
              Ubicación <span className="text-muted-foreground font-400">(opcional)</span>
            </label>
            <div className="relative">
              <MapPin size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
              <input
                id="post-location"
                type="text"
                className="w-full pl-9 pr-4 py-3 rounded-xl bg-muted border border-border text-sm text-foreground placeholder:text-muted-foreground outline-none transition-all focus:ring-2 focus:ring-primary/30 focus:border-primary"
                placeholder="Ej. Calle 5 Oriente, Sector Norte"
                {...register('location')}
              />
            </div>
          </div>

          {/* Actions */}
          <div className="flex items-center justify-end pt-2 gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl border border-border text-sm font-600 text-secondary-foreground hover:bg-muted transition-colors active:scale-95"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={loading}
              className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-primary text-primary-foreground text-sm font-600 hover:opacity-90 active:scale-95 transition-all duration-150 disabled:opacity-60"
            >
              {loading ? (
                <svg className="animate-spin w-4 h-4" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.37 0 0 5.37 0 12h4z" />
                </svg>
              ) : (
                <>
                  <Send size={15} />
                  Publicar
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}