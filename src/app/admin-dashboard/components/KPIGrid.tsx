'use client';
import React from 'react';
import { Users, Bell, AlertTriangle, FileText, Calendar, TrendingUp, TrendingDown, Minus } from 'lucide-react';
import Icon from '@/components/ui/AppIcon';


const kpis = [
  {
    id: 'kpi-residents',
    label: 'Vecinos registrados',
    value: '847',
    change: '+12',
    changeLabel: 'este mes',
    trend: 'up' as const,
    icon: Users,
    iconBg: 'bg-primary/10',
    iconColor: 'text-primary',
    span: 'md:col-span-1',
  },
  {
    id: 'kpi-alerts',
    label: 'Alertas activas',
    value: '3',
    change: '+2',
    changeLabel: 'últimas 24h',
    trend: 'down' as const,
    icon: Bell,
    iconBg: 'bg-danger/10',
    iconColor: 'text-danger',
    urgent: true,
    span: 'md:col-span-1',
  },
  {
    id: 'kpi-incidents',
    label: 'Incidentes pendientes',
    value: '14',
    change: '-3',
    changeLabel: 'vs. semana pasada',
    trend: 'up' as const,
    icon: AlertTriangle,
    iconBg: 'bg-warning/10',
    iconColor: 'text-warning',
    warn: true,
    span: 'md:col-span-1',
  },
  {
    id: 'kpi-posts',
    label: 'Publicaciones hoy',
    value: '28',
    change: '+7',
    changeLabel: 'vs. ayer',
    trend: 'up' as const,
    icon: FileText,
    iconBg: 'bg-accent/10',
    iconColor: 'text-accent',
    span: 'md:col-span-1',
  },
  {
    id: 'kpi-events',
    label: 'Eventos próximos',
    value: '5',
    change: '2 esta semana',
    changeLabel: '',
    trend: 'neutral' as const,
    icon: Calendar,
    iconBg: 'bg-purple-500/10',
    iconColor: 'text-purple-600 dark:text-purple-400',
    span: 'md:col-span-1',
  },
];

export default function KPIGrid() {
  return (
    // 5 cards → grid-cols-2 md:grid-cols-3 lg:grid-cols-5
    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
      {kpis.map((kpi) => {
        const Icon = kpi.icon;
        const TrendIcon = kpi.trend === 'up' ? TrendingUp : kpi.trend === 'down' ? TrendingDown : Minus;
        const trendColor = kpi.trend === 'up' ? 'text-accent' : kpi.trend === 'down' ? 'text-danger' : 'text-muted-foreground';

        return (
          <div
            key={kpi.id}
            className={`card-base p-5 flex flex-col gap-3 transition-all duration-200 hover:shadow-md
              ${kpi.urgent ? 'border-danger/30 bg-danger/[0.02]' : ''}
              ${kpi.warn ? 'border-warning/30 bg-warning/[0.02]' : ''}
              ${kpi.span}`}
          >
            <div className="flex items-center justify-between">
              <div className={`w-9 h-9 rounded-xl flex items-center justify-center ${kpi.iconBg}`}>
                <Icon size={18} className={kpi.iconColor} />
              </div>
              {kpi.urgent && (
                <span className="w-2 h-2 rounded-full bg-danger animate-pulse" />
              )}
            </div>
            <div>
              <p className="text-[11px] font-600 uppercase tracking-wide text-muted-foreground leading-none mb-1">
                {kpi.label}
              </p>
              <p className="text-3xl font-800 text-foreground font-tabular leading-none">{kpi.value}</p>
            </div>
            <div className="flex items-center gap-1">
              <TrendIcon size={12} className={trendColor} />
              <span className={`text-xs font-600 ${trendColor}`}>{kpi.change}</span>
              {kpi.changeLabel && (
                <span className="text-xs text-muted-foreground">{kpi.changeLabel}</span>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}