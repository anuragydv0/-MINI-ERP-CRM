import React, { useState } from 'react';
import { Sidebar } from './Sidebar';
import { MobileSidebar } from './MobileSidebar';
import { Header } from './Header';
import { Outlet, useLocation } from 'react-router-dom';
import { ROUTES } from '../../utils/constants';

export const Layout: React.FC = () => {
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const location = useLocation();

  const getPageTitle = () => {
    switch (location.pathname) {
      case ROUTES.DASHBOARD: return 'Dashboard';
      case ROUTES.CUSTOMERS: return 'Customers';
      case ROUTES.PRODUCTS: return 'Products';
      case ROUTES.INVENTORY: return 'Inventory';
      case ROUTES.CHALLANS: return 'Challans';
      default: return 'Mini ERP';
    }
  };

  return (
    <div className="flex h-screen overflow-hidden bg-[var(--color-background)] font-sans">
      {/* Desktop Sidebar */}
      <div className="hidden md:flex flex-shrink-0 z-20 shadow-lg relative">
        <Sidebar 
          isCollapsed={isSidebarCollapsed} 
          onToggleCollapse={() => setIsSidebarCollapsed(!isSidebarCollapsed)} 
        />
      </div>
      
      {/* Mobile Sidebar */}
      <MobileSidebar 
        isOpen={isMobileSidebarOpen} 
        onClose={() => setIsMobileSidebarOpen(false)} 
      />
      
      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden relative">
        <Header 
          onMenuClick={() => setIsMobileSidebarOpen(true)} 
          title={getPageTitle()}
        />
        
        <main className="flex-1 overflow-y-auto overflow-x-hidden p-4 sm:p-6 lg:p-8 bg-slate-50/50">
          <div className="max-w-7xl mx-auto w-full pb-10">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
};
