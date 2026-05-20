'use client';
import React from 'react';
import { Bell, UserPlus, FileText, AlertTriangle, CheckCircle2 } from 'lucide-react';
import Icon from '@/components/ui/AppIcon';


const activities = [
  { id: 'act-001', type: 'alert', text: 'Nueva alerta de seguridad publicada por Alexis', time: 'hace 12 min', icon: Bell, color: 'text-danger bg-danger/10' },
  { id: 'act-002', type: 'user', text: 'Nuevo vecino registrado: Patricia Leal', time: 'hace 45 min', icon: UserPlus, color: 'text-primary bg-primary/10' },
  { id: 'act-003', type: 'report', text: 'Incidente #142 marcado como resuelto', time: 'hace 1h', icon: CheckCircle2, color: 'text-accent bg-accent/10' },
  { id: 'act-004', type: 'post', text: 'Publicación de evento creada por Isabella', time: 'hace 2h', icon: FileText, color: 'text-purple-600 bg-purple-100 dark:bg-purple-900/20' },
  { id: 'act-005', type: 'alert', text: 'SOS activado en Sector Norte — resuelto', time: 'hace 3h', icon: AlertTriangle, color: 'text-warning bg-warning/10' },
  { id: 'act-006', type: 'user', text: 'Nuevo vecino registrado: Jorge Ramírez', time: 'hace 4h', icon: UserPlus, color: 'text-primary bg-primary/10' },
  { id: 'act-007', type: 'report', text: 'Reporte de bache enviado al municipio', time: 'hace 6h', icon: FileText, color: 'text-muted-foreground bg-muted' },
  { id: 'act-008', type: 'alert', text: 'Alerta #038 cerrada por admin Alexis', time: 'hace 8h', icon: CheckCircle2, color: 'text-accent bg-accent/10' },
];

export default function RecentActivity() {
  return (
    <div className="card-base p-5 h-full flex flex-col">
      <div className="flex items-center justify-between mb-4">
        <h2 className="font-700 text-foreground">Actividad reciente</h2>
        <span className="text-xs text-primary font-500 cursor-pointer hover:underline">Ver todo</span>
      </div>
      <ul className="space-y-3 flex-1 overflow-y-auto scrollbar-hide">
        {activities?.map((act) => {
          const Icon = act?.icon;
          return (
            <li key={act?.id} className="flex items-start gap-3">
              <div className={`w-7 h-7 rounded-xl flex items-center justify-center flex-shrink-0 mt-0.5 ${act?.color}`}>
                <Icon size={13} />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-xs text-foreground leading-snug">{act?.text}</p>
                <p className="text-[10px] text-muted-foreground mt-0.5">{act?.time}</p>
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}