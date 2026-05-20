'use client';
import React from 'react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend,
  ResponsiveContainer,
} from 'recharts';

const weekData = [
  { day: 'Lun 13', alertas: 2, noticias: 5, eventos: 1, reportes: 3 },
  { day: 'Mar 14', alertas: 4, noticias: 8, eventos: 2, reportes: 5 },
  { day: 'Mié 15', alertas: 1, noticias: 6, eventos: 0, reportes: 2 },
  { day: 'Jue 16', alertas: 3, noticias: 4, eventos: 3, reportes: 4 },
  { day: 'Vie 17', alertas: 5, noticias: 9, eventos: 1, reportes: 6 },
  { day: 'Sáb 18', alertas: 2, noticias: 12, eventos: 4, reportes: 3 },
  { day: 'Dom 19', alertas: 3, noticias: 7, eventos: 2, reportes: 5 },
];

const CustomTooltip = ({ active, payload, label }: { active?: boolean; payload?: { name: string; value: number; color: string }[]; label?: string }) => {
  if (!active || !payload || !payload.length) return null;
  return (
    <div className="bg-card border border-border rounded-xl shadow-lg p-3 min-w-[140px]">
      <p className="text-xs font-600 text-foreground mb-2">{label}</p>
      {payload.map((entry) => (
        <div key={`tt-${entry.name}`} className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-1.5">
            <div className="w-2 h-2 rounded-full" style={{ background: entry.color }} />
            <span className="text-xs text-muted-foreground capitalize">{entry.name}</span>
          </div>
          <span className="text-xs font-700 text-foreground font-tabular">{entry.value}</span>
        </div>
      ))}
    </div>
  );
};

export default function ActivityChart() {
  return (
    <div className="card-base p-5 h-full">
      <div className="flex items-center justify-between mb-5">
        <div>
          <h2 className="font-700 text-foreground">Actividad semanal</h2>
          <p className="text-xs text-muted-foreground mt-0.5">Publicaciones por categoría — últimos 7 días</p>
        </div>
      </div>
      <ResponsiveContainer width="100%" height={260}>
        <BarChart data={weekData} barGap={2} barCategoryGap="30%">
          <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
          <XAxis
            dataKey="day"
            tick={{ fontSize: 11, fill: 'var(--muted-foreground)', fontFamily: 'var(--font-sans)' }}
            axisLine={false}
            tickLine={false}
          />
          <YAxis
            tick={{ fontSize: 11, fill: 'var(--muted-foreground)', fontFamily: 'var(--font-sans)' }}
            axisLine={false}
            tickLine={false}
            width={24}
          />
          <Tooltip content={<CustomTooltip />} cursor={{ fill: 'var(--muted)', opacity: 0.5, radius: 6 }} />
          <Legend
            wrapperStyle={{ fontSize: 11, fontFamily: 'var(--font-sans)', color: 'var(--muted-foreground)', paddingTop: 12 }}
          />
          <Bar dataKey="alertas" name="Alertas" fill="var(--danger)" radius={[4, 4, 0, 0]} maxBarSize={20} />
          <Bar dataKey="noticias" name="Noticias" fill="var(--primary)" radius={[4, 4, 0, 0]} maxBarSize={20} />
          <Bar dataKey="eventos" name="Eventos" fill="var(--accent)" radius={[4, 4, 0, 0]} maxBarSize={20} />
          <Bar dataKey="reportes" name="Reportes" fill="var(--warning)" radius={[4, 4, 0, 0]} maxBarSize={20} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}