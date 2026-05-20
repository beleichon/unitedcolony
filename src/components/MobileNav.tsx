'use client';
import React, { useState } from 'react';
import Link from 'next/link';
import { Home, Bell, Calendar, MessageCircle, ShoppingBag, LogOut } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { useRouter } from 'next/navigation';
import Icon from '@/components/ui/AppIcon';


const mobileNavItems = [
  { id: 'mnav-inicio', label: 'Inicio', href: '/inicio', icon: Home },
  { id: 'mnav-alerts', label: 'Alertas', href: '/alertas', icon: Bell, badge: 3 },
  { id: 'mnav-marketplace', label: 'Tienda', href: '/marketplace', icon: ShoppingBag },
  { id: 'mnav-events', label: 'Eventos', href: '/eventos', icon: Calendar },
  { id: 'mnav-messages', label: 'Mensajes', href: '/mensajes', icon: MessageCircle, badge: 3 },
];

export default function MobileNav({ activePath }: { activePath: string }) {
  const { profile, signOut } = useAuth();
  const router = useRouter();
  const [showLogout, setShowLogout] = useState(false);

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
    <>
      {/* Logout sheet */}
      {showLogout && (
        <div className="fixed inset-0 z-40" onClick={() => setShowLogout(false)}>
          <div
            className="absolute bottom-20 left-4 right-4 bg-card border border-border rounded-2xl shadow-xl p-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center">
                <span className="text-sm font-700 text-primary">{initials}</span>
              </div>
              <div>
                <p className="text-sm font-600 text-foreground">{profile?.full_name || 'Usuario'}</p>
                <p className="text-xs text-muted-foreground">{profile?.email || ''}</p>
              </div>
            </div>
            <button
              onClick={handleSignOut}
              className="w-full flex items-center justify-center gap-2 py-3 rounded-xl bg-danger/10 text-danger font-600 text-sm transition-colors hover:bg-danger/20"
            >
              <LogOut size={16} />
              Cerrar sesión
            </button>
          </div>
        </div>
      )}

      <nav className="fixed bottom-0 left-0 right-0 bg-card border-t border-border z-30 pb-safe">
        <ul className="flex items-center justify-around px-2 py-2">
          {mobileNavItems.map((item) => {
            const Icon = item.icon;
            const isActive = activePath === item.href;
            return (
              <li key={item.id}>
                <Link
                  href={item.href}
                  className={`relative flex flex-col items-center gap-0.5 px-3 py-1.5 rounded-xl transition-colors
                    ${isActive ? 'text-primary' : 'text-muted-foreground'}`}
                >
                  <div className="relative">
                    <Icon size={22} />
                    {item.badge && (
                      <span className="absolute -top-1 -right-1 w-4 h-4 bg-danger text-white text-[9px] font-700 rounded-full flex items-center justify-center">
                        {item.badge}
                      </span>
                    )}
                  </div>
                  <span className="text-[10px] font-500">{item.label}</span>
                </Link>
              </li>
            );
          })}
          {/* Profile / Logout button */}
          <li>
            <button
              onClick={() => setShowLogout((p) => !p)}
              className="relative flex flex-col items-center gap-0.5 px-3 py-1.5 rounded-xl transition-colors text-muted-foreground"
            >
              <div className="w-6 h-6 rounded-full bg-primary/20 flex items-center justify-center">
                <span className="text-[9px] font-700 text-primary">{initials}</span>
              </div>
              <span className="text-[10px] font-500">Perfil</span>
            </button>
          </li>
        </ul>
      </nav>
    </>
  );
}