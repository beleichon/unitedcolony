'use client';
import React, { useState } from 'react';
import { AlertOctagon, X, Phone, MapPin, AlertTriangle } from 'lucide-react';
import { toast } from 'sonner';

const emergencyTypes = [
  { id: 'sos-intruder', label: 'Intruso / Robo', icon: '🚨', color: 'border-danger bg-danger/5' },
  { id: 'sos-fire', label: 'Incendio', icon: '🔥', color: 'border-orange-400 bg-orange-50 dark:bg-orange-900/10' },
  { id: 'sos-medical', label: 'Emergencia médica', icon: '🏥', color: 'border-blue-400 bg-blue-50 dark:bg-blue-900/10' },
  { id: 'sos-accident', label: 'Accidente', icon: '🚗', color: 'border-yellow-400 bg-yellow-50 dark:bg-yellow-900/10' },
  { id: 'sos-other', label: 'Otra emergencia', icon: '⚠️', color: 'border-border bg-muted' },
];

export default function SOSModal({ onClose }: { onClose: () => void }) {
  const [selected, setSelected] = useState<string | null>(null);
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);

  const handleSend = async () => {
    if (!selected) return;
    setSending(true);
    // BACKEND INTEGRATION: Trigger Supabase realtime broadcast + push notification to all residents
    await new Promise((r) => setTimeout(r, 1500));
    setSent(true);
    setSending(false);
    toast.error('🚨 ALERTA SOS ENVIADA', {
      description: 'Todos los vecinos y seguridad han sido notificados.',
      duration: 6000,
    });
    setTimeout(onClose, 2500);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 animate-fade-in">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />
      <div className="relative bg-card border border-border rounded-2xl shadow-2xl w-full max-w-md animate-scale-in overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-border bg-danger/5">
          <div className="flex items-center gap-2">
            <AlertOctagon size={20} className="text-danger" />
            <span className="font-700 text-danger text-lg">Alerta SOS</span>
          </div>
          <button onClick={onClose} className="p-1.5 rounded-xl hover:bg-muted transition-colors">
            <X size={18} className="text-muted-foreground" />
          </button>
        </div>

        <div className="p-5 space-y-5">
          {sent ? (
            <div className="text-center py-4">
              <div className="w-16 h-16 rounded-full bg-danger/10 flex items-center justify-center mx-auto mb-4">
                <AlertOctagon size={32} className="text-danger" />
              </div>
              <p className="font-700 text-lg text-foreground mb-1">¡Alerta enviada!</p>
              <p className="text-sm text-muted-foreground">
                Todos los vecinos y el personal de seguridad han sido notificados. Mantente en un lugar seguro.
              </p>
            </div>
          ) : (
            <>
              <div className="flex items-start gap-3 p-3 bg-danger/10 rounded-xl">
                <AlertTriangle size={16} className="text-danger mt-0.5 flex-shrink-0" />
                <p className="text-sm text-danger font-500">
                  Esta alerta notificará a <strong>todos los vecinos</strong> y al personal de seguridad de Otay Constituyentes de inmediato.
                </p>
              </div>

              <div>
                <p className="text-sm font-600 text-foreground mb-3">¿Tipo de emergencia?</p>
                <div className="space-y-2">
                  {emergencyTypes.map((type) => (
                    <button
                      key={type.id}
                      onClick={() => setSelected(type.id)}
                      className={`w-full flex items-center gap-3 p-3 rounded-xl border-2 transition-all duration-150 text-left
                        ${selected === type.id ? type.color + ' border-current' : 'border-border hover:bg-muted'}`}
                    >
                      <span className="text-xl">{type.icon}</span>
                      <span className="font-600 text-sm text-foreground">{type.label}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex items-center gap-2 p-3 bg-muted rounded-xl">
                <MapPin size={14} className="text-muted-foreground flex-shrink-0" />
                <span className="text-xs text-muted-foreground">Ubicación: Otay Constituyentes (se enviará automáticamente)</span>
              </div>

              <div className="grid grid-cols-2 gap-3 pt-1">
                <button
                  onClick={onClose}
                  className="py-3 rounded-xl border border-border text-sm font-600 text-secondary-foreground hover:bg-muted transition-colors active:scale-95"
                >
                  Cancelar
                </button>
                <button
                  onClick={handleSend}
                  disabled={!selected || sending}
                  className="py-3 rounded-xl bg-danger text-white text-sm font-700 transition-all duration-150 hover:opacity-90 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                >
                  {sending ? (
                    <svg className="animate-spin w-4 h-4" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.37 0 0 5.37 0 12h4z" />
                    </svg>
                  ) : (
                    <>
                      <Phone size={16} />
                      Enviar SOS
                    </>
                  )}
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}