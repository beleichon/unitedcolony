import React from 'react';
import AppLayout from '@/components/AppLayout';
import FeedPageContent from './components/FeedPageContent';

export default function CommunityFeedPage() {
  return (
    <AppLayout activePath="/community-feed">
      <FeedPageContent />
    </AppLayout>
  );
}