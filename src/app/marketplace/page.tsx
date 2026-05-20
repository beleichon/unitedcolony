import React from 'react';
import AppLayout from '@/components/AppLayout';
import MarketplaceContent from './components/MarketplaceContent';

export default function MarketplacePage() {
  return (
    <AppLayout activePath="/marketplace">
      <MarketplaceContent />
    </AppLayout>
  );
}
