import React from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { Settings, LogOut, X, ChevronLeft, ChevronRight } from 'lucide-react';

import { navigationItems } from '../../config/navigation';
import { useAuth } from '../../hooks/useAuth';
import { hasPermission } from '../../utils/permissions';

interface SidebarProps {
  onClose?: () => void;
  isCollapsed?: boolean;
  onToggleCollapse?: () => void;
  isMobile?: boolean;
}

export const Sidebar: React.FC<SidebarProps> = ({ 
  onClose, 
  isCollapsed = false, 
  onToggleCollapse,
  isMobile = false
}) => {
  const { user, logout } = useAuth();
  const location = useLocation();

  const handleLogout = (e: React.MouseEvent) => {
    e.preventDefault();
    logout();
  };

  const filteredNavItems = navigationItems.filter(item => {
    if (!item.requiredPermission) return true;
    return hasPermission(user?.role, item.requiredPermission);
  });

  return (
    <div className={`flex flex-col h-full bg-surface-container-lowest border-r border-outline-variant transition-all duration-300 flex-shrink-0 ${isCollapsed && !isMobile ? 'w-20' : 'w-64'}`}>
      <div className={`flex items-center h-16 px-6 border-b border-outline-variant ${isCollapsed && !isMobile ? 'justify-center px-0' : 'justify-between'}`}>
        {(!isCollapsed || isMobile) && (
          <span className="text-xl font-bold text-on-surface tracking-wider truncate">MINI ERP</span>
        )}
        {isCollapsed && !isMobile && (
          <span className="text-xl font-bold text-on-surface tracking-wider">ME</span>
        )}
        
        {isMobile && onClose && (
          <button onClick={onClose} className="text-secondary hover:text-on-surface" aria-label="Close menu">
            <X size={24} />
          </button>
        )}
      </div>
      
      <div className="flex-1 overflow-y-auto py-4 overflow-x-hidden">
        <nav className="px-3 space-y-1">
          {filteredNavItems.map((item) => {
            const Icon = item.icon;
            const isActive = location.pathname.startsWith(item.path);
            
            return (
              <NavLink
                key={item.path}
                to={item.path}
                onClick={isMobile ? onClose : undefined}
                className={`flex items-center gap-3 py-2 px-3 mb-1 rounded-lg transition-colors text-sm font-medium relative group ${
                  isCollapsed && !isMobile ? 'justify-center px-0' : ''
                } ${
                  isActive 
                    ? 'bg-primary-container text-on-primary-container font-semibold' 
                    : 'text-secondary hover:bg-surface-variant hover:text-on-surface'
                }`}
                title={isCollapsed && !isMobile ? item.label : undefined}
              >
                <Icon size={20} className="flex-shrink-0" />
                {(!isCollapsed || isMobile) && (
                  <span className="truncate">{item.label}</span>
                )}
              </NavLink>
            );
          })}
        </nav>
      </div>
      
      <div className="p-4 border-t border-outline-variant">
        <nav className="space-y-1">
          <NavLink
            to="/settings"
            onClick={isMobile ? onClose : undefined}
            className={`flex items-center gap-3 py-2 px-3 rounded-lg transition-colors text-secondary hover:bg-surface-variant hover:text-on-surface text-sm font-medium ${
              isCollapsed && !isMobile ? 'justify-center px-0' : ''
            }`}
            title={isCollapsed && !isMobile ? 'Settings' : undefined}
          >
            <Settings size={20} className="flex-shrink-0" />
            {(!isCollapsed || isMobile) && <span className="truncate">Settings</span>}
          </NavLink>
          
          <button
            onClick={handleLogout}
            className={`w-full flex items-center gap-3 py-2 px-3 rounded-lg transition-colors text-sm font-medium text-error hover:bg-error-container hover:text-on-error-container ${
              isCollapsed && !isMobile ? 'justify-center px-0' : ''
            }`}
            title={isCollapsed && !isMobile ? 'Logout' : undefined}
          >
            <LogOut size={20} className="flex-shrink-0" />
            {(!isCollapsed || isMobile) && <span className="truncate">Logout</span>}
          </button>
        </nav>
        
        {!isMobile && onToggleCollapse && (
          <div className="mt-4 flex justify-center">
            <button
              onClick={onToggleCollapse}
              className="p-1.5 rounded-md bg-surface-variant text-secondary hover:text-on-surface transition-colors border border-outline-variant"
              aria-label={isCollapsed ? "Expand sidebar" : "Collapse sidebar"}
            >
              {isCollapsed ? <ChevronRight size={16} /> : <ChevronLeft size={16} />}
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
