'use client';
import React, { useState, useEffect } from 'react';
import { AlertTriangle, Bell, ShieldAlert, Info, CheckCircle, Clock, ChevronDown, MapPin } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import { useAuth } from '@/contexts/AuthContext';


type AlertType = 'all' | 'security' | 'emergency' | 'maintenance' | 'info';
type AlertStatus = 'active' | 'resolved' | 'pending';

interface Alert {
  id: string;
  type: Exclude<AlertType, 'all'>;
  status: AlertStatus;
  title: string;
  description: string;
  location?: string;
  timestamp: string;
  reportedBy: string;
  urgent: boolean;
  updates?: string[];
}

const typeConfig: Record<
  Exclude<AlertType, 'all'>,
  {
    label: string;
    icon: React.ComponentType<{ size?: number; className?: string }>;
    color: string;
    bg: string;
    border: string;
  }
> = {
  security: { label: 'Seguridad', icon: ShieldAlert, color: 'text-danger', bg: 'bg-danger/10', border: 'border-danger/30' },
  emergency: { label: 'Emergencia', icon: AlertTriangle, color: 'text-orange-500', bg: 'bg-orange-50 dark:bg-orange-500/10', border: 'border-orange-300 dark:border-orange-500/30' },
  maintenance: { label: 'Mantenimiento', icon: Bell, color: 'text-warning', bg: 'bg-warning/10', border: 'border-warning/30' },
  info: { label: 'Información', icon: Info, color: 'text-primary', bg: 'bg-primary/10', border: 'border-primary/30' },
};

const statusConfig: Record<AlertStatus, { label: string; color: string; bg: string }> = {
  active: { label: 'Activa', color: 'text-danger', bg: 'bg-danger/10' },
  pending: { label: 'Pendiente', color: 'text-warning', bg: 'bg-warning/10' },
  resolved: { label: 'Resuelta', color: 'text-success', bg: 'bg-success/10' },
};

const filterTabs: { id: AlertType; label: string }[] = [
  { id: 'all', label: 'Todas' },
  { id: 'security', label: 'Seguridad' },
  { id: 'emergency', label: 'Emergencias' },
  { id: 'maintenance', label: 'Mantenimiento' },
  { id: 'info', label: 'Información' },
];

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

export default function AlertasContent() {
  const [activeType, setActiveType] = useState<AlertType>('all');
  const [activeStatus, setActiveStatus] = useState<AlertStatus | 'all'>('all');
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();
  const supabase = createClient();

  const fetchAlerts = async () => {
    try {
      const { data, error } = await supabase
        .from('alerts')
        .select(`*, user_profiles(full_name)`)
        .order('created_at', { ascending: false });
      if (error) throw error;
      setAlerts(
        (data || []).map((row: any) => ({
          id: row.id,
          type: row.alert_type as Exclude<AlertType, 'all'>,
          status: row.alert_status as AlertStatus,
          title: row.title,
          description: row.description,
          location: row.location || undefined,
          timestamp: formatTimestamp(row.created_at),
          reportedBy: row.user_profiles?.full_name || 'Vecino',
          urgent: row.urgent,
          updates: Array.isArray(row.updates) ? row.updates : [],
        }))
      );
    } catch (err) {
      console.error('Error fetching alerts:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAlerts();

    const channel = supabase
      .channel('alerts_realtime')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'alerts' }, () => {
        fetchAlerts();
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  const filtered = alerts.filter((a) => {
    const typeMatch = activeType === 'all' || a.type === activeType;
    const statusMatch = activeStatus === 'all' || a.status === activeStatus;
    return typeMatch && statusMatch;
  });

  const urgentCount = alerts.filter((a) => a.urgent && a.status === 'active').length;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-700 text-foreground">Centro de Alertas</h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            Todas las alertas y avisos de la colonia en un solo lugar
          </p>
        </div>
        {urgentCount > 0 && (
          <div className="flex items-center gap-2 bg-danger/10 border border-danger/30 text-danger px-4 py-2.5 rounded-xl text-sm font-600 animate-pulse-ring">
            <AlertTriangle size={16} />
            {urgentCount} alerta{urgentCount > 1 ? 's' : ''} urgente{urgentCount > 1 ? 's' : ''} activa{urgentCount > 1 ? 's' : ''}
          </div>
        )}
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          { label: 'Activas', count: alerts.filter((a) => a.status === 'active').length, color: 'text-danger', bg: 'bg-danger/10' },
          { label: 'Urgentes', count: alerts.filter((a) => a.urgent).length, color: 'text-orange-500', bg: 'bg-orange-50 dark:bg-orange-500/10' },
          { label: 'Pendientes', count: alerts.filter((a) => a.status === 'pending').length, color: 'text-warning', bg: 'bg-warning/10' },
          { label: 'Resueltas', count: alerts.filter((a) => a.status === 'resolved').length, color: 'text-success', bg: 'bg-success/10' },
        ].map((s) => (
          <div key={s.label} className="card-base p-4 text-center">
            <p className={`text-2xl font-700 ${s.color}`}>{s.count}</p>
            <p className="text-xs text-muted-foreground mt-0.5">{s.label}</p>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-3 items-center">
        <div className="flex gap-1 bg-muted rounded-xl p-1 overflow-x-auto scrollbar-hide">
          {filterTabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveType(tab.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-600 whitespace-nowrap transition-all ${
                activeType === tab.id
                  ? 'bg-card text-foreground shadow-sm'
                  : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
        <div className="flex gap-1 bg-muted rounded-xl p-1">
          {(['all', 'active', 'pending', 'resolved'] as const).map((s) => (
            <button
              key={s}
              onClick={() => setActiveStatus(s)}
              className={`px-3 py-1.5 rounded-lg text-xs font-600 whitespace-nowrap transition-all ${
                activeStatus === s
                  ? 'bg-card text-foreground shadow-sm'
                  : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              {s === 'all' ? 'Todas' : statusConfig[s].label}
            </button>
          ))}
        </div>
      </div>

      {/* Alerts list */}
      <div className="space-y-3">
        {loading ? (
          <div className="space-y-3">
            {[1, 2, 3].map((i) => (
              <div key={i} className="card-base p-4 animate-pulse">
                <div className="flex gap-3">
                  <div className="w-10 h-10 rounded-xl bg-muted" />
                  <div className="flex-1 space-y-2">
                    <div className="h-4 bg-muted rounded w-1/2" />
                    <div className="h-3 bg-muted rounded w-full" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="card-base p-12 text-center">
            <CheckCircle size={32} className="text-success mx-auto mb-3" />
            <p className="font-600 text-foreground">No hay alertas en esta categoría</p>
            <p className="text-sm text-muted-foreground mt-1">Todo está tranquilo por aquí.</p>
          </div>
        ) : (
          filtered.map((alert) => {
            const cfg = typeConfig[alert.type];
            const sCfg = statusConfig[alert.status];
            const TypeIcon = cfg.icon;
            const isExpanded = expandedId === alert.id;

            return (
              <div
                key={alert.id}
                className={`card-base overflow-hidden transition-all ${
                  alert.urgent && alert.status === 'active' ? 'border-l-4 border-l-danger' : ''
                }`}
              >
                <div
                  className="p-4 cursor-pointer hover:bg-muted/30 transition-colors"
                  onClick={() => setExpandedId(isExpanded ? null : alert.id)}
                >
                  <div className="flex items-start gap-3">
                    <div className={`w-10 h-10 rounded-xl ${cfg.bg} flex items-center justify-center flex-shrink-0`}>
                      <TypeIcon size={18} className={cfg.color} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2 flex-wrap">
                        <div className="flex items-center gap-2 flex-wrap">
                          <h3 className="text-sm font-700 text-foreground">{alert.title}</h3>
                          {alert.urgent && alert.status === 'active' && (
                            <span className="text-[9px] font-700 text-danger bg-danger/10 px-1.5 py-0.5 rounded-full">
                              URGENTE
                            </span>
                          )}
                        </div>
                        <div className="flex items-center gap-2">
                          <span className={`text-[10px] font-600 px-2 py-0.5 rounded-full ${sCfg.bg} ${sCfg.color}`}>
                            {sCfg.label}
                          </span>
                          <span className={`text-[10px] font-600 px-2 py-0.5 rounded-full ${cfg.bg} ${cfg.color}`}>
                            {cfg.label}
                          </span>
                        </div>
                      </div>
                      <p className="text-xs text-muted-foreground mt-1 line-clamp-2">
                        {alert.description}
                      </p>
                      <div className="flex items-center gap-3 mt-2 flex-wrap">
                        {alert.location && (
                          <div className="flex items-center gap-1 text-[10px] text-muted-foreground">
                            <MapPin size={10} />
                            <span>{alert.location}</span>
                          </div>
                        )}
                        <div className="flex items-center gap-1 text-[10px] text-muted-foreground">
                          <Clock size={10} />
                          <span>{alert.timestamp}</span>
                        </div>
                        <span className="text-[10px] text-muted-foreground">
                          Por: {alert.reportedBy}
                        </span>
                      </div>
                    </div>
                    <ChevronDown
                      size={16}
                      className={`text-muted-foreground flex-shrink-0 transition-transform ${
                        isExpanded ? 'rotate-180' : ''
                      }`}
                    />
                  </div>
                </div>

                {isExpanded && alert.updates && alert.updates.length > 0 && (
                  <div className="px-4 pb-4 border-t border-border">
                    <p className="text-xs font-600 text-muted-foreground mt-3 mb-2 uppercase tracking-wide">
                      Actualizaciones
                    </p>
                    <div className="space-y-2">
                      {alert.updates.map((update, idx) => (
                        <div key={idx} className="flex items-start gap-2">
                          <div className="w-1.5 h-1.5 rounded-full bg-primary mt-1.5 flex-shrink-0" />
                          <p className="text-xs text-foreground">{update}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
