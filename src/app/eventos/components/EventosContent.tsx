'use client';
import React, { useState, useEffect } from 'react';
import { ChevronLeft, ChevronRight, CalendarDays, MapPin, Clock, Users, Tag } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';

type EventCategory = 'all' | 'reunion' | 'actividad' | 'mantenimiento' | 'festivo';

interface CalendarEvent {
  id: string;
  day: number;
  month: number;
  year: number;
  title: string;
  time: string;
  location: string;
  category: Exclude<EventCategory, 'all'>;
  attendees: number;
  description: string;
  important?: boolean;
  emoji: string;
}

const categoryConfig: Record<
  Exclude<EventCategory, 'all'>,
  { label: string; color: string; bg: string; dot: string }
> = {
  reunion: { label: 'Reunión', color: 'text-primary', bg: 'bg-primary/10', dot: 'bg-primary' },
  actividad: { label: 'Actividad', color: 'text-success', bg: 'bg-success/10', dot: 'bg-success' },
  mantenimiento: { label: 'Mantenimiento', color: 'text-warning', bg: 'bg-warning/10', dot: 'bg-warning' },
  festivo: { label: 'Festivo', color: 'text-purple-600 dark:text-purple-400', bg: 'bg-purple-100 dark:bg-purple-500/10', dot: 'bg-purple-500' },
};

const DAYS_OF_WEEK = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'];
const MONTHS_ES = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'];

export default function EventosContent() {
  const today = new Date();
  const [currentMonth, setCurrentMonth] = useState(today.getMonth());
  const [currentYear, setCurrentYear] = useState(today.getFullYear());
  const [selectedDay, setSelectedDay] = useState<number | null>(today.getDate());
  const [activeCategory, setActiveCategory] = useState<EventCategory>('all');
  const [events, setEvents] = useState<CalendarEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const supabase = createClient();

  const fetchEvents = async () => {
    try {
      const { data, error } = await supabase
        .from('events')
        .select('*')
        .order('event_date', { ascending: true });
      if (error) throw error;
      setEvents(
        (data || []).map((row: any) => {
          const d = new Date(row.event_date);
          return {
            id: row.id,
            day: d.getUTCDate(),
            month: d.getUTCMonth(),
            year: d.getUTCFullYear(),
            title: row.title,
            time: row.event_time || '',
            location: row.location || '',
            category: row.category as Exclude<EventCategory, 'all'>,
            attendees: row.attendee_count || 0,
            description: row.description,
            important: row.important,
            emoji: row.emoji || '🗓️',
          };
        })
      );
    } catch (err) {
      console.error('Error fetching events:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEvents();

    const channel = supabase
      .channel('events_realtime')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'events' }, () => {
        fetchEvents();
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  const firstDay = new Date(currentYear, currentMonth, 1).getDay();
  const daysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate();

  const monthEvents = events.filter((e) => e.month === currentMonth && e.year === currentYear);
  const eventDays = new Set(monthEvents.map((e) => e.day));
  const importantDays = new Set(monthEvents.filter((e) => e.important).map((e) => e.day));

  const selectedEvents = selectedDay
    ? monthEvents.filter(
        (e) => e.day === selectedDay && (activeCategory === 'all' || e.category === activeCategory)
      )
    : monthEvents.filter((e) => activeCategory === 'all' || e.category === activeCategory);

  const upcomingEvents = events
    .filter((e) => {
      const d = new Date(e.year, e.month, e.day);
      const now = new Date();
      now.setHours(0, 0, 0, 0);
      return d >= now;
    })
    .sort((a, b) => new Date(a.year, a.month, a.day).getTime() - new Date(b.year, b.month, b.day).getTime())
    .slice(0, 4);

  const prevMonth = () => {
    if (currentMonth === 0) {
      setCurrentMonth(11);
      setCurrentYear((y) => y - 1);
    } else setCurrentMonth((m) => m - 1);
    setSelectedDay(null);
  };

  const nextMonth = () => {
    if (currentMonth === 11) {
      setCurrentMonth(0);
      setCurrentYear((y) => y + 1);
    } else setCurrentMonth((m) => m + 1);
    setSelectedDay(null);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-700 text-foreground">Calendario de Eventos</h1>
        <p className="text-sm text-muted-foreground mt-0.5">
          Eventos y actividades de Otay Constituyentes
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Calendar */}
        <div className="lg:col-span-2 card-base p-5">
          {/* Month nav */}
          <div className="flex items-center justify-between mb-5">
            <button
              onClick={prevMonth}
              className="w-8 h-8 rounded-lg hover:bg-muted flex items-center justify-center transition-colors"
            >
              <ChevronLeft size={18} className="text-muted-foreground" />
            </button>
            <h2 className="text-base font-700 text-foreground">
              {MONTHS_ES[currentMonth]} {currentYear}
            </h2>
            <button
              onClick={nextMonth}
              className="w-8 h-8 rounded-lg hover:bg-muted flex items-center justify-center transition-colors"
            >
              <ChevronRight size={18} className="text-muted-foreground" />
            </button>
          </div>

          {/* Day headers */}
          <div className="grid grid-cols-7 mb-2">
            {DAYS_OF_WEEK.map((d) => (
              <div key={d} className="text-center text-[11px] font-600 text-muted-foreground py-1">
                {d}
              </div>
            ))}
          </div>

          {/* Calendar grid */}
          <div className="grid grid-cols-7 gap-1">
            {Array.from({ length: firstDay }).map((_, i) => (
              <div key={`empty-${i}`} />
            ))}
            {Array.from({ length: daysInMonth }).map((_, i) => {
              const day = i + 1;
              const hasEvent = eventDays.has(day);
              const isImportant = importantDays.has(day);
              const isSelected = selectedDay === day;
              const isToday =
                day === today.getDate() &&
                currentMonth === today.getMonth() &&
                currentYear === today.getFullYear();

              return (
                <button
                  key={day}
                  onClick={() => setSelectedDay(isSelected ? null : day)}
                  className={`relative aspect-square flex flex-col items-center justify-center rounded-xl text-sm font-500 transition-all
                    ${
                      isSelected
                        ? 'bg-primary text-primary-foreground'
                        : isToday
                        ? 'bg-primary/10 text-primary font-700' :'hover:bg-muted text-foreground'
                    }`}
                >
                  <span>{day}</span>
                  {hasEvent && !isSelected && (
                    <div className="absolute bottom-1 flex gap-0.5">
                      {isImportant ? (
                        <div className="w-1.5 h-1.5 rounded-full bg-danger" />
                      ) : (
                        <div className="w-1.5 h-1.5 rounded-full bg-primary" />
                      )}
                    </div>
                  )}
                </button>
              );
            })}
          </div>

          {/* Legend */}
          <div className="flex items-center gap-4 mt-4 pt-4 border-t border-border flex-wrap">
            <div className="flex items-center gap-1.5">
              <div className="w-2 h-2 rounded-full bg-primary" />
              <span className="text-[11px] text-muted-foreground">Evento</span>
            </div>
            <div className="flex items-center gap-1.5">
              <div className="w-2 h-2 rounded-full bg-danger" />
              <span className="text-[11px] text-muted-foreground">Importante</span>
            </div>
            <div className="flex items-center gap-1.5">
              <div className="w-4 h-4 rounded-lg bg-primary/10 border border-primary/30" />
              <span className="text-[11px] text-muted-foreground">Hoy</span>
            </div>
          </div>
        </div>

        {/* Upcoming events sidebar */}
        <div className="space-y-4">
          <div className="card-base p-4">
            <div className="flex items-center gap-2 mb-3">
              <CalendarDays size={16} className="text-primary" />
              <h3 className="text-sm font-700 text-foreground">Próximos Eventos</h3>
            </div>
            {loading ? (
              <div className="space-y-3">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="h-12 bg-muted rounded-xl animate-pulse" />
                ))}
              </div>
            ) : (
              <div className="space-y-3">
                {upcomingEvents.map((event) => (
                  <div
                    key={event.id}
                    onClick={() => {
                      setCurrentMonth(event.month);
                      setCurrentYear(event.year);
                      setSelectedDay(event.day);
                    }}
                    className={`flex items-start gap-3 p-2.5 rounded-xl cursor-pointer hover:bg-muted transition-colors ${
                      event.important ? 'border border-danger/20 bg-danger/5' : ''
                    }`}
                  >
                    <div className="text-center flex-shrink-0 w-10">
                      <p className="text-lg font-700 text-foreground leading-none">{event.day}</p>
                      <p className="text-[10px] text-muted-foreground">
                        {MONTHS_ES[event.month]?.slice(0, 3)}
                      </p>
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-600 text-foreground truncate">
                        {event.emoji} {event.title}
                      </p>
                      <p className="text-[10px] text-muted-foreground mt-0.5">{event.time}</p>
                      {event.important && (
                        <span className="text-[9px] font-700 text-danger">IMPORTANTE</span>
                      )}
                    </div>
                  </div>
                ))}
                {upcomingEvents.length === 0 && (
                  <p className="text-xs text-muted-foreground text-center py-4">
                    No hay eventos próximos
                  </p>
                )}
              </div>
            )}
          </div>

          {/* Category filter */}
          <div className="card-base p-4">
            <div className="flex items-center gap-2 mb-3">
              <Tag size={16} className="text-muted-foreground" />
              <h3 className="text-sm font-700 text-foreground">Filtrar por tipo</h3>
            </div>
            <div className="space-y-1">
              {(['all', 'reunion', 'actividad', 'mantenimiento', 'festivo'] as EventCategory[]).map(
                (cat) => {
                  const cfg = cat !== 'all' ? categoryConfig[cat] : null;
                  return (
                    <button
                      key={cat}
                      onClick={() => setActiveCategory(cat)}
                      className={`w-full flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-500 transition-all text-left ${
                        activeCategory === cat
                          ? 'bg-primary/10 text-primary' :'hover:bg-muted text-muted-foreground'
                      }`}
                    >
                      {cfg && <div className={`w-2 h-2 rounded-full ${cfg.dot}`} />}
                      {cat === 'all' ? '🗓️ Todos los eventos' : cfg?.label}
                    </button>
                  );
                }
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Selected day events or all events */}
      <div>
        <h2 className="text-sm font-700 text-foreground mb-3">
          {selectedDay
            ? `Eventos del ${selectedDay} de ${MONTHS_ES[currentMonth]}`
            : 'Todos los eventos del mes'}
          <span className="text-muted-foreground font-400 ml-2">({selectedEvents.length})</span>
        </h2>
        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {[1, 2].map((i) => (
              <div key={i} className="card-base p-4 animate-pulse h-32" />
            ))}
          </div>
        ) : selectedEvents.length === 0 ? (
          <div className="card-base p-8 text-center">
            <CalendarDays size={28} className="text-muted-foreground mx-auto mb-2" />
            <p className="text-sm font-600 text-foreground">Sin eventos este día</p>
            <p className="text-xs text-muted-foreground mt-1">Selecciona otro día del calendario.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {selectedEvents.map((event) => {
              const cfg = categoryConfig[event.category];
              return (
                <div
                  key={event.id}
                  className={`card-base p-4 ${event.important ? 'border-l-4 border-l-danger' : ''}`}
                >
                  <div className="flex items-start justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <span className="text-xl">{event.emoji}</span>
                      <div>
                        <h3 className="text-sm font-700 text-foreground">{event.title}</h3>
                        {event.important && (
                          <span className="text-[9px] font-700 text-danger">EVENTO IMPORTANTE</span>
                        )}
                      </div>
                    </div>
                    <span className={`text-[10px] font-600 px-2 py-0.5 rounded-full ${cfg.bg} ${cfg.color}`}>
                      {cfg.label}
                    </span>
                  </div>
                  <p className="text-xs text-muted-foreground mb-3">{event.description}</p>
                  <div className="flex flex-wrap gap-3">
                    <div className="flex items-center gap-1 text-[11px] text-muted-foreground">
                      <Clock size={12} />
                      <span>{event.time}</span>
                    </div>
                    <div className="flex items-center gap-1 text-[11px] text-muted-foreground">
                      <MapPin size={12} />
                      <span>{event.location}</span>
                    </div>
                    {event.attendees > 0 && (
                      <div className="flex items-center gap-1 text-[11px] text-muted-foreground">
                        <Users size={12} />
                        <span>{event.attendees} confirmados</span>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
