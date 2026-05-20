'use client';
import React, { useState } from 'react';
import { Menu, Bell, Sun, Moon, AlertTriangle, LogOut, ChevronDown } from 'lucide-react';
import { useTheme } from './ThemeProvider';
import { useAuth } from '@/contexts/AuthContext';
import { useRouter } from 'next/navigation';

interface TopbarProps {
  onMenuClick: () => void;
  sidebarCollapsed: boolean;
}

export default function Topbar({ onMenuClick }: TopbarProps) {
  const { theme, toggleTheme } = useTheme();
  const { profile, signOut } = useAuth();
  const router = useRouter();
  const [notifOpen, setNotifOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);

  const notifications = [
    { id: 'notif-001', type: 'alert', text: 'Alerta de seguridad en Calle 5', time: 'hace 5 min', unread: true },
    { id: 'notif-002', type: 'info', text: 'Nuevo evento: Reunión Vecinal', time: 'hace 1h', unread: true },
    { id: 'notif-003', type: 'report', text: 'Incidente #142 actualizado', time: 'hace 2h', unread: false },
    { id: 'notif-004', type: 'alert', text: 'SOS activado — Sector Norte', time: 'hace 3h', unread: false },
  ];

  const handleSignOut = async () => {
    try {
      await signOut();
    } catch {}
    router.push('/sign-up-login-screen');
  };

  const initials = profile?.full_name
    ? profile.full_name.split(' ').map((n: string) => n[0]).slice(0, 2).join('').toUpperCase()
    : 'UC';

  return (
    <header className="h-16 bg-card border-b border-border flex items-center justify-between px-4 sm:px-6 gap-4 flex-shrink-0">
      <div className="flex items-center gap-3">
        <button
          onClick={onMenuClick}
          className="lg:hidden p-2 rounded-xl hover:bg-muted transition-colors"
          aria-label="Abrir menú"
        >
          <Menu size={20} className="text-foreground" />
        </button>
        <span className="hidden sm:block text-sm font-600 text-foreground">
          Otay Constituyentes
        </span>
      </div>

      <div className="flex items-center gap-2">
        {/* SOS quick indicator */}
        <div className="hidden sm:flex items-center gap-1.5 bg-danger/10 text-danger px-3 py-1.5 rounded-xl text-xs font-600">
          <AlertTriangle size={14} />
          <span>3 Alertas</span>
        </div>

        {/* Theme toggle */}
        <button
          onClick={toggleTheme}
          className="p-2 rounded-xl hover:bg-muted transition-colors"
          aria-label="Cambiar tema"
        >
          {theme === 'dark' ? (
            <Sun size={18} className="text-warning" />
          ) : (
            <Moon size={18} className="text-muted-foreground" />
          )}
        </button>

        {/* Notifications */}
        <div className="relative">
          <button
            onClick={() => { setNotifOpen((p) => !p); setUserMenuOpen(false); }}
            className="relative p-2 rounded-xl hover:bg-muted transition-colors"
            aria-label="Notificaciones"
          >
            <Bell size={18} className="text-foreground" />
            <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-danger rounded-full" />
          </button>

          {notifOpen && (
            <div className="absolute right-0 top-12 w-80 bg-card border border-border rounded-2xl shadow-xl z-50 animate-scale-in overflow-hidden">
              <div className="flex items-center justify-between px-4 py-3 border-b border-border">
                <p className="font-600 text-sm text-foreground">Notificaciones</p>
                <span className="text-xs text-primary font-500 cursor-pointer hover:underline">
                  Marcar todas como leídas
                </span>
              </div>
              <ul className="max-h-80 overflow-y-auto scrollbar-hide">
                {notifications.map((n) => (
                  <li
                    key={n.id}
                    className={`flex items-start gap-3 px-4 py-3 hover:bg-muted transition-colors cursor-pointer border-b border-border last:border-0
                      ${n.unread ? 'bg-primary/5' : ''}`}
                  >
                    <div className={`w-2 h-2 rounded-full mt-1.5 flex-shrink-0 ${
                      n.type === 'alert' ? 'bg-danger' :
                      n.type === 'info' ? 'bg-primary' : 'bg-warning'
                    }`} />
                    <div className="flex-1">
                      <p className="text-sm text-foreground leading-snug">{n.text}</p>
                      <p className="text-xs text-muted-foreground mt-0.5">{n.time}</p>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        {/* User menu with logout */}
        <div className="relative">
          <button
            onClick={() => { setUserMenuOpen((p) => !p); setNotifOpen(false); }}
            className="flex items-center gap-2 px-2 py-1.5 rounded-xl hover:bg-muted transition-colors"
          >
            <div className="w-7 h-7 rounded-full bg-primary/20 flex items-center justify-center">
              <span className="text-xs font-700 text-primary">{initials}</span>
            </div>
            <ChevronDown size={14} className="text-muted-foreground hidden sm:block" />
          </button>

          {userMenuOpen && (
            <div className="absolute right-0 top-12 w-52 bg-card border border-border rounded-2xl shadow-xl z-50 overflow-hidden">
              <div className="px-4 py-3 border-b border-border">
                <p className="text-sm font-600 text-foreground truncate">{profile?.full_name || 'Usuario'}</p>
                <p className="text-xs text-muted-foreground truncate">{profile?.email || ''}</p>
              </div>
              <button
                onClick={handleSignOut}
                className="w-full flex items-center gap-3 px-4 py-3 text-sm font-500 text-danger hover:bg-danger/10 transition-colors"
              >
                <LogOut size={16} />
                <span>Cerrar sesión</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}