import React from 'react';
import AppLayout from '@/components/AppLayout';
import InicioContent from './inicio/components/InicioContent';

export default function HomePage() {
  return (
    <AppLayout activePath="/inicio">
      <InicioContent />
    </AppLayout>
  );
}