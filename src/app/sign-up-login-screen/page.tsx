import React from 'react';
import { ThemeProvider } from '@/components/ThemeProvider';
import AuthPageContent from './components/AuthPageContent';

export default function SignUpLoginPage() {
  return (
    <ThemeProvider>
      <AuthPageContent />
    </ThemeProvider>
  );
}