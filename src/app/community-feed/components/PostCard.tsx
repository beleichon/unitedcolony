'use client';
import React, { useState } from 'react';
import { MapPin, MessageCircle, ChevronDown, ChevronUp, AlertTriangle } from 'lucide-react';
import type { Post } from './FeedPageContent';

const categoryConfig: Record<string, { label: string; badgeClass: string }> = {
  alert: { label: 'Alerta', badgeClass: 'badge-alert' },
  news: { label: 'Noticia', badgeClass: 'badge-news' },
  lost: { label: 'Perdido', badgeClass: 'badge-lost' },
  event: { label: 'Evento', badgeClass: 'badge-event' },
  report: { label: 'Reporte', badgeClass: 'badge-report' },
};

export default function PostCard({ post }: { post: Post }) {
  const [commentsOpen, setCommentsOpen] = useState(false);
  const [reactions, setReactions] = useState(post.reactions);
  const cfg = categoryConfig[post.category];

  const handleReact = (emoji: string) => {
    setReactions((prev) =>
      prev.map((r) => r.emoji === emoji ? { ...r, count: r.count + 1 } : r)
    );
  };

  return (
    <article
      className={`card-base overflow-hidden transition-all duration-200 hover:shadow-md
        ${post.urgent ? 'border-danger/40 bg-danger/[0.02]' : ''}`}
    >
      {/* Urgent banner */}
      {post.urgent && (
        <div className="flex items-center gap-2 px-4 py-2 bg-danger/10 border-b border-danger/20">
          <AlertTriangle size={14} className="text-danger" />
          <span className="text-xs font-600 text-danger">Alerta urgente — Requiere atención inmediata</span>
        </div>
      )}

      <div className="p-4 sm:p-5">
        {/* Header */}
        <div className="flex items-start gap-3 mb-3">
          <div className={`w-10 h-10 rounded-full flex items-center justify-center text-sm font-700 flex-shrink-0 ${post.authorColor}`}>
            {post.authorInitials}
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-sm font-600 text-foreground">{post.author}</span>
              <span className="text-xs text-muted-foreground">{post.authorRole}</span>
              <span className={`text-[10px] font-600 px-2 py-0.5 rounded-full border ${cfg.badgeClass}`}>
                {cfg.label}
              </span>
            </div>
            <div className="flex items-center gap-2 mt-0.5 flex-wrap">
              <span className="text-xs text-muted-foreground">{post.timestamp}</span>
              {post.location && (
                <span className="flex items-center gap-1 text-xs text-muted-foreground">
                  <MapPin size={11} />
                  {post.location}
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Content */}
        <h3 className="font-600 text-foreground text-base mb-2 leading-snug">{post.title}</h3>
        <p className="text-sm text-secondary-foreground leading-relaxed">{post.content}</p>

        {/* Image placeholder if needed */}
        {post.imageUrl && (
          <div className="mt-3 rounded-xl overflow-hidden bg-muted h-48 flex items-center justify-center">
            <span className="text-sm text-muted-foreground">Imagen adjunta</span>
          </div>
        )}

        {/* Reactions */}
        <div className="flex items-center gap-2 mt-4 flex-wrap">
          {reactions.map((r) => (
            <button
              key={`react-${post.id}-${r.emoji}`}
              onClick={() => handleReact(r.emoji)}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-muted hover:bg-border text-sm font-500 transition-all duration-150 active:scale-95"
            >
              <span>{r.emoji}</span>
              <span className="text-xs text-secondary-foreground font-tabular">{r.count}</span>
            </button>
          ))}
          <button
            onClick={() => setCommentsOpen((p) => !p)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-muted hover:bg-border text-sm text-secondary-foreground font-500 transition-all duration-150 ml-auto"
          >
            <MessageCircle size={15} />
            <span className="text-xs font-tabular">{post.commentCount} comentarios</span>
            {commentsOpen ? <ChevronUp size={13} /> : <ChevronDown size={13} />}
          </button>
        </div>

        {/* Comments */}
        {commentsOpen && (
          <div className="mt-4 space-y-3 border-t border-border pt-4 animate-fade-in">
            {post.comments.map((c) => (
              <div key={c.id} className="flex items-start gap-2.5">
                <div className="w-7 h-7 rounded-full bg-muted flex items-center justify-center text-[10px] font-700 text-muted-foreground flex-shrink-0">
                  {c.initials}
                </div>
                <div className="flex-1 bg-muted rounded-xl px-3 py-2">
                  <div className="flex items-center gap-2 mb-0.5">
                    <span className="text-xs font-600 text-foreground">{c.author}</span>
                    <span className="text-[10px] text-muted-foreground">{c.time}</span>
                  </div>
                  <p className="text-xs text-secondary-foreground leading-relaxed">{c.text}</p>
                </div>
              </div>
            ))}
            <div className="flex items-center gap-2 mt-2">
              <div className="w-7 h-7 rounded-full bg-primary/20 flex items-center justify-center text-[10px] font-700 text-primary flex-shrink-0">
                AC
              </div>
              <input
                type="text"
                placeholder="Escribe un comentario..."
                className="flex-1 bg-muted border border-border rounded-xl px-3 py-2 text-xs text-foreground placeholder:text-muted-foreground outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-all"
              />
            </div>
          </div>
        )}
      </div>
    </article>
  );
}