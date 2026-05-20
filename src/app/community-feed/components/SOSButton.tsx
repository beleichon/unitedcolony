'use client';
import React from 'react';
import { AlertOctagon } from 'lucide-react';

export default function SOSButton({ onClick }: { onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      aria-label="Activar alerta SOS de emergencia"
      className="fixed bottom-24 right-6 lg:bottom-8 lg:right-8 z-30 w-16 h-16 rounded-full sos-btn text-white flex flex-col items-center justify-center gap-0.5 transition-all duration-150 animate-pulse-ring"
    >
      <AlertOctagon size={22} />
      <span className="text-[9px] font-800 tracking-widest">SOS</span>
    </button>
  );
}