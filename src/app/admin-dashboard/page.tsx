import React from 'react';
import AppLayout from '@/components/AppLayout';
import AdminDashboardContent from './components/AdminDashboardContent';

export default function AdminDashboardPage() {
  return (
    <AppLayout activePath="/admin-dashboard">
      <AdminDashboardContent />
    </AppLayout>
  );
}