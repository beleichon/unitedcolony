'use client';
import React, { useState } from 'react';
import { Search, ChevronUp, ChevronDown, MoreHorizontal, UserCheck, UserX, Shield, Users } from 'lucide-react';

interface User {
  id: string;
  name: string;
  email: string;
  phone: string;
  address: string;
  role: 'resident' | 'admin' | 'security';
  sector: string;
  status: 'active' | 'inactive' | 'pending';
  joinDate: string;
  lastActive: string;
}

const mockUsers: User[] = [
  { id: 'usr-001', name: 'Alexis Campos', email: 'alexis@unitedcolony.mx', phone: '664-234-5678', address: 'Calle 1 Norte #42', role: 'admin', sector: 'Norte', status: 'active', joinDate: '01/01/26', lastActive: 'Hoy' },
  { id: 'usr-002', name: 'Isabella Morales', email: 'isabella@unitedcolony.mx', phone: '664-345-6789', address: 'Av. Constituyentes #18', role: 'admin', sector: 'Central', status: 'active', joinDate: '01/01/26', lastActive: 'Hoy' },
  { id: 'usr-003', name: 'Carlos Mendoza', email: 'carlos.mendoza@gmail.com', phone: '664-891-2345', address: 'Calle 8 Sur #15', role: 'resident', sector: 'Sur', status: 'active', joinDate: '15/02/26', lastActive: 'Hoy' },
  { id: 'usr-004', name: 'Patricia Leal', email: 'patricia.leal@hotmail.com', phone: '664-456-7890', address: 'Calle 3 Poniente #77', role: 'resident', sector: 'Poniente', status: 'active', joinDate: '20/02/26', lastActive: 'Ayer' },
  { id: 'usr-005', name: 'Seguridad Norte', email: 'seguridad@unitedcolony.mx', phone: '664-100-0001', address: 'Caseta Principal', role: 'security', sector: 'Norte', status: 'active', joinDate: '01/01/26', lastActive: 'Hoy' },
  { id: 'usr-006', name: 'Luis Torres', email: 'luis.torres@gmail.com', phone: '664-567-8901', address: 'Calle 7 Norte #23', role: 'resident', sector: 'Norte', status: 'active', joinDate: '10/03/26', lastActive: 'hace 2 días' },
  { id: 'usr-007', name: 'Ana Fuentes', email: 'ana.fuentes@gmail.com', phone: '664-678-9012', address: 'Calle 9 Oriente #5', role: 'resident', sector: 'Oriente', status: 'active', joinDate: '22/03/26', lastActive: 'Ayer' },
  { id: 'usr-008', name: 'Jorge Ramírez', email: 'jorge.ramirez@gmail.com', phone: '664-789-0123', address: 'Calle 5 Sur #88', role: 'resident', sector: 'Sur', status: 'pending', joinDate: '18/05/26', lastActive: 'Nunca' },
  { id: 'usr-009', name: 'María Fernández', email: 'maria.fernandez@outlook.com', phone: '664-890-1234', address: 'Manzana 5 Poniente #12', role: 'resident', sector: 'Poniente', status: 'active', joinDate: '05/04/26', lastActive: 'hace 3 días' },
  { id: 'usr-010', name: 'Roberto Vega', email: 'roberto.vega@gmail.com', phone: '664-901-2345', address: 'Calle 2 Norte #34', role: 'resident', sector: 'Norte', status: 'inactive', joinDate: '01/03/26', lastActive: 'hace 2 sem' },
];

const roleConfig: Record<User['role'], { label: string; class: string; icon: React.ComponentType<{ size?: number }> }> = {
  admin: { label: 'Admin', class: 'bg-primary/10 text-primary border border-primary/20', icon: Shield },
  security: { label: 'Seguridad', class: 'bg-danger/10 text-danger border border-danger/20', icon: Shield },
  resident: { label: 'Vecino', class: 'bg-accent/10 text-accent border border-accent/20', icon: Users },
};

const statusConfig: Record<User['status'], { label: string; dot: string }> = {
  active: { label: 'Activo', dot: 'bg-accent' },
  inactive: { label: 'Inactivo', dot: 'bg-muted-foreground' },
  pending: { label: 'Pendiente', dot: 'bg-warning' },
};

type SortField = 'name' | 'role' | 'sector' | 'status' | 'joinDate';

export default function UsersTable() {
  const [search, setSearch] = useState('');
  const [sortField, setSortField] = useState<SortField>('name');
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('asc');
  const [page, setPage] = useState(1);
  const [openMenu, setOpenMenu] = useState<string | null>(null);
  const perPage = 6;

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortField(field);
      setSortDir('asc');
    }
  };

  const filtered = mockUsers.filter(
    (u) =>
      u.name.toLowerCase().includes(search.toLowerCase()) ||
      u.email.toLowerCase().includes(search.toLowerCase()) ||
      u.sector.toLowerCase().includes(search.toLowerCase())
  );

  const sorted = [...filtered].sort((a, b) => {
    const av = a[sortField] as string;
    const bv = b[sortField] as string;
    return sortDir === 'asc' ? av.localeCompare(bv) : bv.localeCompare(av);
  });

  const totalPages = Math.ceil(sorted.length / perPage);
  const paginated = sorted.slice((page - 1) * perPage, page * perPage);

  const SortIcon = ({ field }: { field: SortField }) =>
    sortField === field ? (
      sortDir === 'asc' ? <ChevronUp size={12} className="text-primary" /> : <ChevronDown size={12} className="text-primary" />
    ) : (
      <ChevronDown size={12} className="text-muted-foreground opacity-40" />
    );

  return (
    <div className="card-base overflow-hidden">
      <div className="flex items-center justify-between px-5 py-4 border-b border-border flex-wrap gap-3">
        <div>
          <h2 className="font-700 text-foreground">Gestión de vecinos</h2>
          <p className="text-xs text-muted-foreground mt-0.5">{mockUsers.length} registrados · {mockUsers.filter((u) => u.status === 'pending').length} pendientes de aprobación</p>
        </div>
        <div className="relative">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
          <input
            type="text"
            placeholder="Buscar vecino..."
            value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(1); }}
            className="pl-8 pr-4 py-2 rounded-xl bg-muted border border-border text-sm text-foreground placeholder:text-muted-foreground outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-all w-48"
          />
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="border-b border-border bg-muted/50">
              {[
                { key: 'name' as SortField, label: 'Nombre' },
                { key: 'role' as SortField, label: 'Rol' },
                { key: 'sector' as SortField, label: 'Sector' },
                { key: 'status' as SortField, label: 'Estado' },
                { key: 'joinDate' as SortField, label: 'Registro' },
              ].map((col) => (
                <th
                  key={`usr-col-${col.key}`}
                  onClick={() => handleSort(col.key)}
                  className="px-4 py-3 text-left text-[11px] font-600 uppercase tracking-wide text-muted-foreground whitespace-nowrap cursor-pointer hover:text-foreground transition-colors select-none"
                >
                  <div className="flex items-center gap-1">
                    {col.label}
                    <SortIcon field={col.key} />
                  </div>
                </th>
              ))}
              <th className="px-4 py-3 text-left text-[11px] font-600 uppercase tracking-wide text-muted-foreground">
                Últ. actividad
              </th>
              <th className="px-4 py-3 text-left text-[11px] font-600 uppercase tracking-wide text-muted-foreground">
                Acciones
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {paginated.map((user) => {
              const rc = roleConfig[user.role];
              const sc = statusConfig[user.status];
              const RoleIcon = rc.icon;
              return (
                <tr key={user.id} className="hover:bg-muted/50 transition-colors group">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2.5">
                      <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-xs font-700 text-primary flex-shrink-0">
                        {user.name.split(' ').map((n) => n[0]).slice(0, 2).join('')}
                      </div>
                      <div>
                        <p className="text-sm font-600 text-foreground whitespace-nowrap">{user.name}</p>
                        <p className="text-[11px] text-muted-foreground truncate max-w-[140px]">{user.email}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <span className={`inline-flex items-center gap-1 text-[11px] font-600 px-2 py-0.5 rounded-full ${rc.class}`}>
                      <RoleIcon size={10} />
                      {rc.label}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-sm text-secondary-foreground whitespace-nowrap">
                    {user.sector}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-1.5">
                      <div className={`w-2 h-2 rounded-full flex-shrink-0 ${sc.dot}`} />
                      <span className="text-xs text-secondary-foreground">{sc.label}</span>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-xs text-muted-foreground font-tabular whitespace-nowrap">
                    {user.joinDate}
                  </td>
                  <td className="px-4 py-3 text-xs text-muted-foreground whitespace-nowrap">
                    {user.lastActive}
                  </td>
                  <td className="px-4 py-3">
                    <div className="relative flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                      {user.status === 'pending' && (
                        <button
                          className="p-1.5 rounded-lg hover:bg-accent/10 text-accent transition-colors"
                          title="Aprobar vecino"
                        >
                          <UserCheck size={15} />
                        </button>
                      )}
                      <button
                        className="p-1.5 rounded-lg hover:bg-danger/10 text-danger transition-colors"
                        title="Desactivar cuenta"
                      >
                        <UserX size={15} />
                      </button>
                      <button
                        onClick={() => setOpenMenu(openMenu === user.id ? null : user.id)}
                        className="p-1.5 rounded-lg hover:bg-muted text-muted-foreground transition-colors"
                        title="Más opciones"
                      >
                        <MoreHorizontal size={15} />
                      </button>
                      {openMenu === user.id && (
                        <div className="absolute right-0 top-8 bg-card border border-border rounded-xl shadow-lg z-20 w-44 overflow-hidden animate-scale-in">
                          {[
                            { label: 'Ver perfil completo', action: () => setOpenMenu(null) },
                            { label: 'Editar información', action: () => setOpenMenu(null) },
                            { label: 'Cambiar rol', action: () => setOpenMenu(null) },
                            { label: 'Enviar mensaje', action: () => setOpenMenu(null) },
                          ].map((opt) => (
                            <button
                              key={`opt-${user.id}-${opt.label.slice(0, 4)}`}
                              onClick={opt.action}
                              className="w-full text-left px-4 py-2.5 text-sm text-foreground hover:bg-muted transition-colors"
                            >
                              {opt.label}
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      <div className="flex items-center justify-between px-5 py-3 border-t border-border flex-wrap gap-3">
        <p className="text-xs text-muted-foreground">
          Mostrando {Math.min((page - 1) * perPage + 1, sorted.length)}–{Math.min(page * perPage, sorted.length)} de {sorted.length} vecinos
        </p>
        <div className="flex items-center gap-1">
          <button
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            disabled={page === 1}
            className="px-3 py-1.5 rounded-lg text-xs font-500 border border-border hover:bg-muted transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
          >
            Anterior
          </button>
          {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
            <button
              key={`page-${p}`}
              onClick={() => setPage(p)}
              className={`w-7 h-7 rounded-lg text-xs font-600 transition-colors
                ${page === p ? 'bg-primary text-primary-foreground' : 'hover:bg-muted text-secondary-foreground border border-border'}`}
            >
              {p}
            </button>
          ))}
          <button
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            disabled={page === totalPages}
            className="px-3 py-1.5 rounded-lg text-xs font-500 border border-border hover:bg-muted transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
          >
            Siguiente
          </button>
        </div>
      </div>

      {filtered.length === 0 && (
        <div className="py-12 text-center">
          <Users size={24} className="text-muted-foreground mx-auto mb-3" />
          <p className="text-sm font-600 text-foreground">No se encontraron vecinos</p>
          <p className="text-xs text-muted-foreground mt-1">Intenta con otro término de búsqueda</p>
        </div>
      )}
    </div>
  );
}