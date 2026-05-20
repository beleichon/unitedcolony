'use client';
import React from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import AppLogo from '@/components/ui/AppLogo';
import {
  Home,
  Bell,
  Calendar,
  MessageCircle,
  ChevronLeft,
  ChevronRight,
  LayoutDashboard,
  ShoppingBag,
  MapPin,
  LogOut,
} from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import Icon from '@/components/ui/AppIcon';


interface NavItem {
  id: string;
  label: string;
  href: string;
  icon: React.ComponentType<{ size?: number; className?: string }>;
  badge?: number;
  roles?: string[];
}

const mainNavItems: NavItem[] = [
  { id: 'nav-inicio', label: 'Inicio', href: '/inicio', icon: Home },
  { id: 'nav-alerts', label: 'Alertas', href: '/alertas', icon: Bell, badge: 3 },
  { id: 'nav-marketplace', label: 'Marketplace', href: '/marketplace', icon: ShoppingBag },
  { id: 'nav-events', label: 'Eventos', href: '/eventos', icon: Calendar },
  { id: 'nav-messages', label: 'Mensajes', href: '/mensajes', icon: MessageCircle, badge: 3 },
];

const managementNavItems: NavItem[] = [
  { id: 'nav-feed', label: 'Noticias', href: '/community-feed', icon: MapPin },
  { id: 'nav-admin', label: 'Administración', href: '/admin-dashboard', icon: LayoutDashboard, roles: ['admin'] },
];

interface SidebarProps {
  collapsed: boolean;
  onToggle: () => void;
  activePath: string;
}

export default function Sidebar({ collapsed, onToggle, activePath }: SidebarProps) {
  const { profile, signOut } = useAuth();
  const router = useRouter();

  const handleSignOut = async () => {
    try {
      await signOut();
      router.push('/sign-up-login-screen');
    } catch {
      router.push('/sign-up-login-screen');
    }
  };

  const initials = profile?.full_name
    ? profile.full_name.split(' ').map((n: string) => n[0]).slice(0, 2).join('').toUpperCase()
    : 'UC';

  const roleLabel =
    profile?.role === 'admin' ? 'Administrador' :
    profile?.role === 'security' ? 'Seguridad' : 'Vecino';

  return (
    <aside
      className="relative flex flex-col h-full bg-card border-r border-border transition-all duration-300 ease-smooth"
      style={{ width: collapsed ? 72 : 240 }}
    >
      {/* Logo */}
      <div className="flex items-center gap-3 px-4 py-5 border-b border-border min-h-[72px]">
        <div className="flex-shrink-0">
          <AppLogo size={36} />
        </div>
        {!collapsed && (
          <div className="overflow-hidden">
            <span className="font-bold text-base text-foreground leading-tight block">
              UnitedColony
            </span>
            <span className="text-xs text-muted-foreground truncate block">
              Otay Constituyentes
            </span>
          </div>
        )}
      </div>

      {/* Nav items */}
      <nav className="flex-1 overflow-y-auto py-4 scrollbar-hide">
        {!collapsed && (
          <p className="px-4 mb-2 text-[10px] font-600 uppercase tracking-widest text-muted-foreground">
            Principal
          </p>
        )}
        <ul className="space-y-1 px-2">
          {mainNavItems.map((item) => {
            const Icon = item.icon;
            const isActive = activePath === item.href;
            return (
              <li key={item.id}>
                <Link
                  href={item.href}
                  className={`group relative flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-500 transition-all duration-150
                    ${isActive
                      ? 'bg-primary/10 text-primary' :'text-secondary-foreground hover:bg-muted hover:text-foreground'
                    }`}
                  title={collapsed ? item.label : undefined}
                >
                  <Icon size={20} className="flex-shrink-0" />
                  {!collapsed && (
                    <span className="flex-1 truncate">{item.label}</span>
                  )}
                  {!collapsed && item.badge && (
                    <span className="ml-auto bg-danger text-white text-[10px] font-700 px-1.5 py-0.5 rounded-full min-w-[18px] text-center">
                      {item.badge}
                    </span>
                  )}
                  {collapsed && item.badge && (
                    <span className="absolute top-1 right-1 w-2 h-2 bg-danger rounded-full" />
                  )}
                </Link>
              </li>
            );
          })}
        </ul>

        {!collapsed && (
          <p className="px-4 mt-5 mb-2 text-[10px] font-600 uppercase tracking-widest text-muted-foreground">
            Más
          </p>
        )}
        {!collapsed && <div className="px-4 mb-2"><div className="h-px bg-border" /></div>}
        <ul className="space-y-1 px-2 mt-2">
          {managementNavItems.map((item) => {
            const Icon = item.icon;
            const isActive = activePath === item.href;
            return (
              <li key={item.id}>
                <Link
                  href={item.href}
                  className={`group flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-500 transition-all duration-150
                    ${isActive
                      ? 'bg-primary/10 text-primary' :'text-secondary-foreground hover:bg-muted hover:text-foreground'
                    }`}
                  title={collapsed ? item.label : undefined}
                >
                  <Icon size={20} className="flex-shrink-0" />
                  {!collapsed && <span className="flex-1 truncate">{item.label}</span>}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      {/* User footer */}
      <div className="border-t border-border p-3 space-y-1">
        {!collapsed ? (
          <>
            <div className="flex items-center gap-3 px-2 py-2 rounded-xl">
              <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center flex-shrink-0">
                <span className="text-xs font-700 text-primary">{initials}</span>
              </div>
              <div className="flex-1 overflow-hidden">
                <p className="text-sm font-600 text-foreground truncate">{profile?.full_name || 'Usuario'}</p>
                <p className="text-xs text-muted-foreground truncate">{roleLabel}</p>
              </div>
            </div>
            <button
              onClick={handleSignOut}
              className="w-full flex items-center gap-3 px-3 py-2 rounded-xl text-sm font-500 text-danger hover:bg-danger/10 transition-colors"
            >
              <LogOut size={16} className="flex-shrink-0" />
              <span>Cerrar sesión</span>
            </button>
          </>
        ) : (
          <div className="flex flex-col items-center gap-2">
            <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center cursor-pointer">
              <span className="text-xs font-700 text-primary">{initials}</span>
            </div>
            <button
              onClick={handleSignOut}
              className="w-8 h-8 flex items-center justify-center rounded-xl text-danger hover:bg-danger/10 transition-colors"
              title="Cerrar sesión"
            >
              <LogOut size={16} />
            </button>
          </div>
        )}
      </div>

      {/* Collapse toggle */}
      <button
        onClick={onToggle}
        className="absolute -right-3 top-20 w-6 h-6 bg-card border border-border rounded-full flex items-center justify-center shadow-sm hover:bg-muted transition-colors z-10"
        aria-label={collapsed ? 'Expandir menú' : 'Colapsar menú'}
      >
        {collapsed ? <ChevronRight size={12} /> : <ChevronLeft size={12} />}
      </button>
    </aside>
  );
}