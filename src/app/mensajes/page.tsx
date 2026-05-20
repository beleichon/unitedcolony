import React from 'react';
import AppLayout from '@/components/AppLayout';
import MensajesContent from './components/MensajesContent';

export default function MensajesPage() {
  return (
    <AppLayout activePath="/mensajes">
      <MensajesContent />
    </AppLayout>
  );
}
