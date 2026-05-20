'use client';
import React, { useState, useEffect } from 'react';
import {
  Users, ShieldCheck, AlertTriangle, CalendarDays,
  Megaphone, TrendingUp, MapPin, Clock, Thermometer,
  Wind, Sun, CloudRain, Bell
} from 'lucide-react';
import Icon from '@/components/ui/AppIcon';


interface StatCard {
  label: string;
  value: string;
  icon: React.ComponentType<{ size?: number; className?: string }>;
  color: string;
  bg: string;
  trend?: string;
}

const stats: StatCard[] = [
  { label: 'Vecinos registrados', value: '342', icon: Users, color: 'text-primary', bg: 'bg-primary/10', trend: '+12 este mes' },
  { label: 'Alertas activas', value: '3', icon: AlertTriangle, color: 'text-danger', bg: 'bg-danger/10', trend: '2 urgentes' },
  { label: 'Eventos próximos', value: '5', icon: CalendarDays, color: 'text-success', bg: 'bg-success/10', trend: 'Esta semana' },
  { label: 'Reportes abiertos', value: '8', icon: ShieldCheck, color: 'text-warning', bg: 'bg-warning/10', trend: '3 en revisión' },
];

const recentNews = [
  { id: 1, type: 'alert', icon: '⚠️', title: 'Sospechoso en Calle 5', time: 'hace 12 min', urgent: true },
  { id: 2, type: 'event', icon: '🗓️', title: 'Reunión Vecinal — 25 de Mayo', time: 'hace 2h', urgent: false },
  { id: 3, type: 'news', icon: '💡', title: 'Nueva iluminación en Sector Norte', time: 'hace 2 días', urgent: false },
  { id: 4, type: 'report', icon: '🔧', title: 'Bache en Av. Constituyentes', time: 'hace 6h', urgent: false },
];

const sectors = [
  { id: 'norte', label: 'Sector Norte', x: 50, y: 15, status: 'alert', residents: 89 },
  { id: 'sur', label: 'Sector Sur', x: 50, y: 75, status: 'ok', residents: 102 },
  { id: 'poniente', label: 'Sector Poniente', x: 15, y: 45, status: 'warning', residents: 78 },
  { id: 'oriente', label: 'Sector Oriente', x: 82, y: 45, status: 'ok', residents: 73 },
  { id: 'central', label: 'Centro', x: 50, y: 45, status: 'ok', residents: 0 },
];

const statusColors: Record<string, string> = {
  alert: '#EF4444',
  warning: '#F59E0B',
  ok: '#10B981',
};

export default function InicioContent() {
  const [currentTime, setCurrentTime] = useState('');
  const [currentDate, setCurrentDate] = useState('');
  const [hoveredSector, setHoveredSector] = useState<string | null>(null);

  useEffect(() => {
    const update = () => {
      const now = new Date();
      setCurrentTime(now.toLocaleTimeString('es-MX', { hour: '2-digit', minute: '2-digit' }));
      setCurrentDate(now.toLocaleDateString('es-MX', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }));
    };
    update();
    const interval = setInterval(update, 60000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-700 text-foreground">Bienvenido a United Colony</h1>
          <p className="text-sm text-muted-foreground mt-0.5 capitalize">{currentDate}</p>
        </div>
        <div className="flex items-center gap-2 bg-card border border-border rounded-xl px-4 py-2.5">
          <Clock size={16} className="text-primary" />
          <span className="text-sm font-600 text-foreground font-tabular">{currentTime}</span>
          <span className="text-xs text-muted-foreground ml-1">Otay Constituyentes</span>
        </div>
      </div>

      {/* Stats grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <div key={stat.label} className="card-base p-4">
              <div className="flex items-start justify-between mb-3">
                <div className={`w-10 h-10 rounded-xl ${stat.bg} flex items-center justify-center`}>
                  <Icon size={20} className={stat.color} />
                </div>
                <span className="text-xs text-muted-foreground bg-muted px-2 py-0.5 rounded-full">{stat.trend}</span>
              </div>
              <p className="text-2xl font-700 text-foreground">{stat.value}</p>
              <p className="text-xs text-muted-foreground mt-0.5">{stat.label}</p>
            </div>
          );
        })}
      </div>

      {/* Main content: Map + News */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
        {/* Mini Map */}
        <div className="lg:col-span-3 card-base p-5">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <MapPin size={18} className="text-primary" />
              <h2 className="font-700 text-foreground">Mapa de la Colonia</h2>
            </div>
            <span className="text-xs text-muted-foreground bg-muted px-2 py-1 rounded-full">Otay Constituyentes</span>
          </div>

          {/* Map visualization */}
          <div className="relative bg-gradient-to-br from-slate-100 to-slate-200 dark:from-slate-800 dark:to-slate-900 rounded-xl overflow-hidden" style={{ height: 280 }}>
            {/* Grid lines */}
            <svg className="absolute inset-0 w-full h-full opacity-20" xmlns="http://www.w3.org/2000/svg">
              <defs>
                <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
                  <path d="M 40 0 L 0 0 0 40" fill="none" stroke="currentColor" strokeWidth="0.5" />
                </pattern>
              </defs>
              <rect width="100%" height="100%" fill="url(#grid)" />
            </svg>

            {/* Roads */}
            <svg className="absolute inset-0 w-full h-full" xmlns="http://www.w3.org/2000/svg">
              {/* Horizontal main road */}
              <line x1="0" y1="50%" x2="100%" y2="50%" stroke="#94A3B8" strokeWidth="3" strokeDasharray="none" />
              {/* Vertical main road */}
              <line x1="50%" y1="0" x2="50%" y2="100%" stroke="#94A3B8" strokeWidth="3" />
              {/* Secondary roads */}
              <line x1="25%" y1="0" x2="25%" y2="100%" stroke="#CBD5E1" strokeWidth="1.5" strokeDasharray="4,4" />
              <line x1="75%" y1="0" x2="75%" y2="100%" stroke="#CBD5E1" strokeWidth="1.5" strokeDasharray="4,4" />
              <line x1="0" y1="25%" x2="100%" y2="25%" stroke="#CBD5E1" strokeWidth="1.5" strokeDasharray="4,4" />
              <line x1="0" y1="75%" x2="100%" y2="75%" stroke="#CBD5E1" strokeWidth="1.5" strokeDasharray="4,4" />
            </svg>

            {/* Park area */}
            <div className="absolute rounded-lg bg-green-400/30 border border-green-400/50" style={{ left: '38%', top: '38%', width: '24%', height: '24%' }}>
              <span className="text-[9px] text-green-700 dark:text-green-400 font-600 absolute inset-0 flex items-center justify-center">🌳 Parque</span>
            </div>

            {/* Sector dots */}
            {sectors.map((sector) => (
              <div
                key={sector.id}
                className="absolute transform -translate-x-1/2 -translate-y-1/2 cursor-pointer"
                style={{ left: `${sector.x}%`, top: `${sector.y}%` }}
                onMouseEnter={() => setHoveredSector(sector.id)}
                onMouseLeave={() => setHoveredSector(null)}
              >
                {sector.id !== 'central' && (
                  <>
                    <div
                      className="w-4 h-4 rounded-full border-2 border-white shadow-md transition-transform hover:scale-125"
                      style={{ backgroundColor: statusColors[sector.status] }}
                    />
                    {hoveredSector === sector.id && (
                      <div className="absolute bottom-5 left-1/2 -translate-x-1/2 bg-card border border-border rounded-lg px-2 py-1 text-[10px] font-600 text-foreground whitespace-nowrap shadow-lg z-10">
                        {sector.label} · {sector.residents} vecinos
                      </div>
                    )}
                  </>
                )}
              </div>
            ))}

            {/* Alert pin */}
            <div className="absolute transform -translate-x-1/2 -translate-y-1/2 animate-pulse-ring" style={{ left: '62%', top: '22%' }}>
              <div className="w-5 h-5 rounded-full bg-danger border-2 border-white shadow-lg flex items-center justify-center">
                <span className="text-[8px] text-white font-700">!</span>
              </div>
            </div>

            {/* Legend */}
            <div className="absolute bottom-3 left-3 flex items-center gap-3 bg-card/90 backdrop-blur-sm rounded-lg px-3 py-1.5 border border-border">
              {[{ color: '#10B981', label: 'Normal' }, { color: '#F59E0B', label: 'Atención' }, { color: '#EF4444', label: 'Alerta' }].map((l) => (
                <div key={l.label} className="flex items-center gap-1">
                  <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: l.color }} />
                  <span className="text-[10px] text-muted-foreground">{l.label}</span>
                </div>
              ))}
            </div>

            {/* Compass */}
            <div className="absolute top-3 right-3 w-8 h-8 bg-card/90 backdrop-blur-sm rounded-full border border-border flex items-center justify-center">
              <span className="text-[10px] font-700 text-primary">N</span>
            </div>
          </div>

          {/* Sector status list */}
          <div className="mt-4 grid grid-cols-2 gap-2">
            {sectors.filter(s => s.id !== 'central').map((sector) => (
              <div key={sector.id} className="flex items-center gap-2 bg-muted/50 rounded-lg px-3 py-2">
                <div className="w-2 h-2 rounded-full flex-shrink-0" style={{ backgroundColor: statusColors[sector.status] }} />
                <span className="text-xs text-foreground font-500 flex-1 truncate">{sector.label}</span>
                <span className="text-[10px] text-muted-foreground">{sector.residents} vec.</span>
              </div>
            ))}
          </div>
        </div>

        {/* Right column: Weather + News */}
        <div className="lg:col-span-2 space-y-4">
          {/* Weather widget */}
          <div className="card-base p-4 bg-gradient-to-br from-primary/5 to-primary/10">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <Sun size={16} className="text-warning" />
                <span className="text-sm font-600 text-foreground">Clima — Tijuana</span>
              </div>
              <span className="text-xs text-muted-foreground">Hoy</span>
            </div>
            <div className="flex items-end gap-3">
              <span className="text-4xl font-700 text-foreground">24°</span>
              <div className="pb-1">
                <p className="text-sm font-500 text-foreground">Parcialmente nublado</p>
                <div className="flex items-center gap-3 mt-1">
                  <div className="flex items-center gap-1 text-xs text-muted-foreground">
                    <Wind size={12} />
                    <span>18 km/h</span>
                  </div>
                  <div className="flex items-center gap-1 text-xs text-muted-foreground">
                    <Thermometer size={12} />
                    <span>Máx 27°</span>
                  </div>
                </div>
              </div>
            </div>
            <div className="flex gap-2 mt-3">
              {[{ day: 'Mié', icon: Sun, temp: '26°' }, { day: 'Jue', icon: CloudRain, temp: '19°' }, { day: 'Vie', icon: Sun, temp: '25°' }].map((d) => {
                const DIcon = d.icon;
                return (
                  <div key={d.day} className="flex-1 bg-card/60 rounded-lg p-2 text-center">
                    <p className="text-[10px] text-muted-foreground">{d.day}</p>
                    <DIcon size={14} className="mx-auto my-1 text-warning" />
                    <p className="text-xs font-600 text-foreground">{d.temp}</p>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Recent activity */}
          <div className="card-base p-4">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <Bell size={16} className="text-primary" />
                <h3 className="text-sm font-700 text-foreground">Actividad Reciente</h3>
              </div>
              <span className="text-xs text-primary font-500 cursor-pointer hover:underline">Ver todo</span>
            </div>
            <div className="space-y-2">
              {recentNews.map((item) => (
                <div key={item.id} className={`flex items-start gap-3 p-2.5 rounded-xl transition-colors hover:bg-muted cursor-pointer ${item.urgent ? 'bg-danger/5 border border-danger/20' : ''}`}>
                  <span className="text-base flex-shrink-0 mt-0.5">{item.icon}</span>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-600 text-foreground truncate">{item.title}</p>
                    <p className="text-[10px] text-muted-foreground mt-0.5">{item.time}</p>
                  </div>
                  {item.urgent && (
                    <span className="text-[9px] font-700 text-danger bg-danger/10 px-1.5 py-0.5 rounded-full flex-shrink-0">URGENTE</span>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Quick info */}
          <div className="card-base p-4">
            <div className="flex items-center gap-2 mb-3">
              <Megaphone size={16} className="text-primary" />
              <h3 className="text-sm font-700 text-foreground">Información Útil</h3>
            </div>
            <div className="space-y-2">
              {[
                { label: 'Vigilancia 24h', value: '664-891-0001' },
                { label: 'Administración', value: '664-891-0002' },
                { label: 'Emergencias', value: '911' },
              ].map((info) => (
                <div key={info.label} className="flex items-center justify-between py-1.5 border-b border-border last:border-0">
                  <span className="text-xs text-muted-foreground">{info.label}</span>
                  <span className="text-xs font-700 text-primary">{info.value}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Community stats bar */}
      <div className="card-base p-4">
        <div className="flex items-center gap-2 mb-3">
          <TrendingUp size={16} className="text-primary" />
          <h3 className="text-sm font-700 text-foreground">Actividad de la Comunidad</h3>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {[
            { label: 'Publicaciones este mes', value: '47', bar: 78 },
            { label: 'Alertas resueltas', value: '12', bar: 60 },
            { label: 'Eventos realizados', value: '6', bar: 45 },
            { label: 'Reportes atendidos', value: '19', bar: 85 },
          ].map((item) => (
            <div key={item.label}>
              <div className="flex items-center justify-between mb-1">
                <span className="text-xs text-muted-foreground">{item.label}</span>
                <span className="text-xs font-700 text-foreground">{item.value}</span>
              </div>
              <div className="h-1.5 bg-muted rounded-full overflow-hidden">
                <div className="h-full bg-primary rounded-full transition-all" style={{ width: `${item.bar}%` }} />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
