import React from 'react';
import AppLayout from '@/components/AppLayout';
import EventosContent from './components/EventosContent';

export default function EventosPage() {
  return (
    <AppLayout activePath="/eventos">
      <EventosContent />
    </AppLayout>
  );
}
