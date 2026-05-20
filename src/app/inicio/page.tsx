import React from 'react';
import AppLayout from '@/components/AppLayout';
import InicioContent from './components/InicioContent';

export default function InicioPage() {
  return (
    <AppLayout activePath="/inicio">
      <InicioContent />
    </AppLayout>
  );
}
