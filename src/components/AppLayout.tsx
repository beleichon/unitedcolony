'use client';
import React, { useState } from 'react';
import Sidebar from './Sidebar';
import Topbar from './Topbar';
import MobileNav from './MobileNav';
import { ThemeProvider } from './ThemeProvider';

interface AppLayoutProps {
  children: React.ReactNode;
  activePath: string;
}

export default function AppLayout({ children, activePath }: AppLayoutProps) {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <ThemeProvider>
      <div className="flex h-screen overflow-hidden bg-background">
        {/* Sidebar — hidden on mobile */}
        <div className="hidden lg:block">
          <Sidebar
            collapsed={sidebarCollapsed}
            onToggle={() => setSidebarCollapsed((p) => !p)}
            activePath={activePath}
          />
        </div>

        {/* Mobile overlay */}
        {mobileMenuOpen && (
          <div
            className="fixed inset-0 z-40 bg-black/50 lg:hidden animate-fade-in"
            onClick={() => setMobileMenuOpen(false)}
          />
        )}
        {mobileMenuOpen && (
          <div className="fixed inset-y-0 left-0 z-50 lg:hidden animate-slide-up">
            <Sidebar
              collapsed={false}
              onToggle={() => setMobileMenuOpen(false)}
              activePath={activePath}
            />
          </div>
        )}

        {/* Main content */}
        <div className="flex-1 flex flex-col overflow-hidden">
          <Topbar
            onMenuClick={() => setMobileMenuOpen(true)}
            sidebarCollapsed={sidebarCollapsed}
          />
          <main className="flex-1 overflow-y-auto">
            <div className="max-w-screen-2xl mx-auto px-4 sm:px-6 lg:px-8 xl:px-10 py-6">
              {children}
            </div>
          </main>
        </div>

        {/* Mobile bottom nav */}
        <div className="lg:hidden">
          <MobileNav activePath={activePath} />
        </div>
      </div>
    </ThemeProvider>
  );
}