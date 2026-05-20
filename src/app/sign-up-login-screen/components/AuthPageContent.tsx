'use client';
import React, { useState } from 'react';
import LoginForm from './LoginForm';
import RegisterForm from './RegisterForm';
import { Sun, Moon } from 'lucide-react';
import { useTheme } from '@/components/ThemeProvider';
import AppLogo from '@/components/ui/AppLogo';

export default function AuthPageContent() {
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const { theme, toggleTheme } = useTheme();

  return (
    <div className="min-h-screen bg-background flex flex-col lg:flex-row">
      {/* Left branding panel */}
      <div className="hidden lg:flex lg:w-1/2 xl:w-[55%] relative overflow-hidden flex-col justify-between p-10"
      style={{ background: 'linear-gradient(135deg, #1E3A5F 0%, #2563EB 60%, #1D4ED8 100%)' }}>
        {/* Background decoration */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute -top-20 -right-20 w-96 h-96 rounded-full"
          style={{ background: 'rgba(255,255,255,0.05)' }} />
          <div className="absolute bottom-10 -left-20 w-80 h-80 rounded-full"
          style={{ background: 'rgba(255,255,255,0.04)' }} />
          <div className="absolute top-1/2 right-10 w-48 h-48 rounded-full"
          style={{ background: 'rgba(16,185,129,0.12)' }} />
        </div>

        {/* Logo */}
        <div className="relative flex items-center gap-3">
          <AppLogo size={44} />
          <div>
            <span className="font-800 text-xl text-white block">UnitedColony</span>
            <span className="text-xs text-blue-200 block">Otay Constituyentes</span>
          </div>
        </div>

        {/* Hero text */}
        <div className="relative space-y-6">
          <div>
            <h1 className="text-4xl xl:text-5xl font-800 text-white leading-tight mb-4">
              Tu colonia,<br />
              <span className="text-green-300">conectada</span> y<br />
              segura.
            </h1>
            <p className="text-blue-100 text-lg leading-relaxed max-w-sm">
              Comunícate con tus vecinos, reporta incidentes y mantente al tanto de todo lo que pasa en tu comunidad.
            </p>
          </div>

          {/* Feature pills */}
          <div className="flex flex-wrap gap-2">
            {[
            '🔔 Alertas en tiempo real',
            '🗓️ Eventos comunitarios',
            '🚨 Botón SOS',
            '📋 Reportes de incidentes',
            '💬 Chat vecinal'].
            map((feat) =>
            <span
              key={`feat-${feat.slice(0, 8)}`}
              className="text-sm px-3 py-1.5 rounded-full font-500"
              style={{ background: 'rgba(255,255,255,0.15)', color: '#E0F2FE' }}>

                {feat}
              </span>
            )}
          </div>
        </div>

        {/* Bottom stats */}
        <div className="relative grid grid-cols-3 gap-4">
          {[
          { value: '847', label: 'Vecinos activos' },
          { value: '1,240', label: 'Publicaciones' },
          { value: '98%', label: 'Incidentes resueltos' }].
          map((stat) =>
          <div key={`stat-${stat.value}`} className="text-center">
              <p className="text-2xl font-800 text-white font-tabular">{stat.value}</p>
              <p className="text-xs text-blue-200 mt-0.5">{stat.label}</p>
            </div>
          )}
        </div>
      </div>

      {/* Right form panel */}
      <div className="flex-1 flex flex-col">
        {/* Theme toggle */}
        <div className="flex justify-end p-4">
          <button
            onClick={toggleTheme}
            className="p-2 rounded-xl bg-muted hover:bg-border transition-colors"
            aria-label="Cambiar tema">

            {theme === 'dark' ?
            <Sun size={18} className="text-warning" /> :

            <Moon size={18} className="text-muted-foreground" />
            }
          </button>
        </div>

        <div className="flex-1 flex items-center justify-center p-6 sm:p-10">
          <div className="w-full max-w-md">
            {/* Mobile logo */}
            <div className="lg:hidden flex items-center gap-2 mb-8 justify-center">
              <AppLogo size={36} />
              <div>
                <span className="font-800 text-lg text-foreground block">United Colony</span>
                <span className="text-xs text-muted-foreground block">Uniendo Comunidades inteligentes</span>
              </div>
            </div>

            {/* Tab switcher */}
            <div className="flex bg-muted rounded-2xl p-1 mb-8">
              {(['login', 'register'] as const).map((m) =>
              <button
                key={`tab-${m}`}
                onClick={() => setMode(m)}
                className={`flex-1 py-2.5 text-sm font-600 rounded-xl transition-all duration-200
                    ${mode === m ?
                'bg-card text-foreground shadow-sm' :
                'text-muted-foreground hover:text-foreground'}`
                }>

                  {m === 'login' ? 'Iniciar sesión' : 'Registrarse'}
                </button>
              )}
            </div>

            {mode === 'login' ? <LoginForm /> : <RegisterForm onSuccess={() => setMode('login')} />}
          </div>
        </div>
      </div>
    </div>);

}