'use client';
import React, { useState } from 'react';
import KPIGrid from './KPIGrid';
import ActivityChart from './ActivityChart';
import UsersTable from './UsersTable';
import IncidentsTable from './IncidentsTable';
import RecentActivity from './RecentActivity';
import { RefreshCw } from 'lucide-react';

export default function AdminDashboardContent() {
  const [lastUpdated] = useState('19/05/2026 23:43');

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-700 text-foreground">Panel de Administración</h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            Otay Constituyentes · Última actualización: {lastUpdated}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1.5 text-xs text-accent font-500 bg-accent/10 px-3 py-1.5 rounded-xl">
            <div className="w-1.5 h-1.5 rounded-full bg-accent animate-pulse" />
            Sistema activo
          </div>
          <button className="flex items-center gap-2 px-4 py-2 rounded-xl border border-border text-sm font-500 text-secondary-foreground hover:bg-muted transition-colors active:scale-95">
            <RefreshCw size={15} />
            Actualizar
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <KPIGrid />

      {/* Charts + Activity */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        <div className="xl:col-span-2">
          <ActivityChart />
        </div>
        <div className="xl:col-span-1">
          <RecentActivity />
        </div>
      </div>

      {/* Tables */}
      <div className="grid grid-cols-1 2xl:grid-cols-2 gap-6">
        <IncidentsTable />
        <UsersTable />
      </div>
    </div>
  );
}