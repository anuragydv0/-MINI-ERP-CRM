import React, { useState } from 'react';
import { Outlet } from 'react-router-dom';
import { Sidebar } from './Sidebar';
import { MobileDrawer } from './MobileDrawer';
import { Header } from './Header';

export const AppShell: React.FC = () => {
  const [isMobileDrawerOpen, setIsMobileDrawerOpen] = useState(false);

  return (
    <div className="bg-background text-on-background font-body-md text-body-md antialiased min-h-screen flex">
      {/* Tablet/Desktop Sidebar */}
      <Sidebar />

      {/* Mobile drawer */}
      <MobileDrawer
        isOpen={isMobileDrawerOpen}
        onClose={() => setIsMobileDrawerOpen(false)}
      />

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col min-h-screen bg-background min-w-0">
        <Header
          onMenuClick={() => setIsMobileDrawerOpen(true)}
        />

        <div className="flex-1 overflow-y-auto overflow-x-hidden">
          <div className="p-4 md:p-[var(--spacing-page)] max-w-[1440px] mx-auto w-full flex flex-col gap-unit-lg">
            <Outlet />
          </div>
        </div>
      </main>
    </div>
  );
};
