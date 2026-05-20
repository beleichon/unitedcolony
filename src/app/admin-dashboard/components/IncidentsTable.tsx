'use client';
import React, { useState } from 'react';
import { AlertTriangle, ChevronDown, CheckCircle2, Clock, Eye } from 'lucide-react';

interface Incident {
  id: string;
  folio: string;
  type: string;
  location: string;
  reporter: string;
  status: 'pending' | 'inreview' | 'resolved' | 'closed';
  priority: 'high' | 'medium' | 'low';
  date: string;
}

const incidents: Incident[] = [
  { id: 'inc-001', folio: 'INC-2026-089', type: 'Bache en vía pública', location: 'Av. Constituyentes esq. C2', reporter: 'Seguridad Otay', status: 'inreview', priority: 'medium', date: '19/05/26' },
  { id: 'inc-002', folio: 'INC-2026-088', type: 'Alumbrado público fundido', location: 'Calle 7 Norte, Sector Poniente', reporter: 'Luis Torres', status: 'pending', priority: 'low', date: '18/05/26' },
  { id: 'inc-003', folio: 'INC-2026-087', type: 'Vehículo sospechoso', location: 'Calle 9 Poniente', reporter: 'Alexis Campos', status: 'inreview', priority: 'high', date: '18/05/26' },
  { id: 'inc-004', folio: 'INC-2026-086', type: 'Fuga de agua', location: 'Calle 3 Sector Norte', reporter: 'Patricia Leal', status: 'pending', priority: 'high', date: '17/05/26' },
  { id: 'inc-005', folio: 'INC-2026-085', type: 'Graffiti en barda', location: 'Manzana 4, Sector Sur', reporter: 'Carlos Mendoza', status: 'resolved', priority: 'low', date: '16/05/26' },
  { id: 'inc-006', folio: 'INC-2026-084', type: 'Basura acumulada', location: 'Área Verde Central', reporter: 'María Fernández', status: 'closed', priority: 'low', date: '15/05/26' },
];

const statusConfig: Record<Incident['status'], { label: string; class: string; icon: React.ComponentType<{ size?: number }> }> = {
  pending: { label: 'Pendiente', class: 'badge-lost', icon: Clock },
  inreview: { label: 'En revisión', class: 'badge-news', icon: Eye },
  resolved: { label: 'Resuelto', class: 'badge-event', icon: CheckCircle2 },
  closed: { label: 'Cerrado', class: 'bg-muted text-muted-foreground border border-border', icon: CheckCircle2 },
};

const priorityConfig: Record<Incident['priority'], { label: string; dot: string }> = {
  high: { label: 'Alta', dot: 'bg-danger' },
  medium: { label: 'Media', dot: 'bg-warning' },
  low: { label: 'Baja', dot: 'bg-accent' },
};

export default function IncidentsTable() {
  const [statusFilter, setStatusFilter] = useState<string>('all');

  const filtered = statusFilter === 'all' ? incidents : incidents.filter((i) => i.status === statusFilter);

  return (
    <div className="card-base overflow-hidden">
      <div className="flex items-center justify-between px-5 py-4 border-b border-border flex-wrap gap-3">
        <div>
          <h2 className="font-700 text-foreground">Incidentes y reportes</h2>
          <p className="text-xs text-muted-foreground mt-0.5">{incidents.filter((i) => i.status === 'pending' || i.status === 'inreview').length} activos</p>
        </div>
        <div className="relative">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="appearance-none pl-3 pr-8 py-2 rounded-xl bg-muted border border-border text-sm text-foreground outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-all cursor-pointer"
          >
            <option value="all">Todos los estados</option>
            <option value="pending">Pendiente</option>
            <option value="inreview">En revisión</option>
            <option value="resolved">Resuelto</option>
            <option value="closed">Cerrado</option>
          </select>
          <ChevronDown size={14} className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-foreground pointer-events-none" />
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="border-b border-border bg-muted/50">
              {['Folio', 'Tipo', 'Ubicación', 'Reportado por', 'Prioridad', 'Estado', 'Fecha', 'Acción'].map((col) => (
                <th
                  key={`inc-col-${col}`}
                  className="px-4 py-3 text-left text-[11px] font-600 uppercase tracking-wide text-muted-foreground whitespace-nowrap"
                >
                  {col}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {filtered.map((inc) => {
              const sc = statusConfig[inc.status];
              const pc = priorityConfig[inc.priority];
              const StatusIcon = sc.icon;
              return (
                <tr key={inc.id} className="hover:bg-muted/50 transition-colors group">
                  <td className="px-4 py-3 text-xs font-600 text-primary font-tabular whitespace-nowrap">
                    {inc.folio}
                  </td>
                  <td className="px-4 py-3 text-sm text-foreground max-w-[160px]">
                    <span className="truncate block">{inc.type}</span>
                  </td>
                  <td className="px-4 py-3 text-xs text-muted-foreground max-w-[140px]">
                    <span className="truncate block">{inc.location}</span>
                  </td>
                  <td className="px-4 py-3 text-sm text-foreground whitespace-nowrap">{inc.reporter}</td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-1.5">
                      <div className={`w-2 h-2 rounded-full flex-shrink-0 ${pc.dot}`} />
                      <span className="text-xs text-secondary-foreground">{pc.label}</span>
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <span className={`inline-flex items-center gap-1.5 text-[11px] font-600 px-2.5 py-1 rounded-full border ${sc.class}`}>
                      <StatusIcon size={11} />
                      {sc.label}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-xs text-muted-foreground font-tabular whitespace-nowrap">
                    {inc.date}
                  </td>
                  <td className="px-4 py-3">
                    <button className="opacity-0 group-hover:opacity-100 transition-opacity text-xs text-primary font-600 hover:underline px-2 py-1 rounded-lg hover:bg-primary/10">
                      Ver
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {filtered.length === 0 && (
        <div className="py-12 text-center">
          <AlertTriangle size={24} className="text-muted-foreground mx-auto mb-3" />
          <p className="text-sm font-600 text-foreground">No hay incidentes con este filtro</p>
          <p className="text-xs text-muted-foreground mt-1">Prueba seleccionando otro estado</p>
        </div>
      )}
    </div>
  );
}