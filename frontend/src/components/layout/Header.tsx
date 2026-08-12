import React, { useState, useRef, useEffect } from 'react';
import { Menu, Search, Bell, User, LogOut, Settings, ChevronDown } from 'lucide-react';
import { SearchInput } from '../common/SearchInput';
import { useAuth } from '../../hooks/useAuth';

export interface HeaderProps {
  onMenuClick: () => void;
  title?: string;
}

export const Header: React.FC<HeaderProps> = ({ onMenuClick, title }) => {
  const { user, logout } = useAuth();
  const [searchQuery, setSearchQuery] = useState('');
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsDropdownOpen(false);
      }
    };
    
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  // Handle ESC to close dropdown
  useEffect(() => {
    const handleEsc = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && isDropdownOpen) {
        setIsDropdownOpen(false);
      }
    };
    
    document.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('keydown', handleEsc);
    };
  }, [isDropdownOpen]);

  const handleLogout = () => {
    setIsDropdownOpen(false);
    logout();
  };

  return (
    <header className="h-14 bg-surface-container-lowest border-b border-outline-variant flex items-center justify-between px-4 sm:px-6 z-10 sticky top-0 shadow-sm">
      <div className="flex items-center gap-4 min-w-0">
        <button 
          onClick={onMenuClick}
          className="md:hidden flex-shrink-0 text-[var(--color-text-muted)] hover:text-[var(--color-text-main)] transition-colors"
          aria-label="Toggle menu"
        >
          <Menu size={24} />
        </button>
        {title && <h1 className="text-lg sm:text-xl font-semibold text-[var(--color-text-main)] truncate">{title}</h1>}
      </div>
      
      <div className="flex items-center gap-2 sm:gap-6 ml-4">
        <div className="hidden md:block w-64">
          <SearchInput 
            value={searchQuery} 
            onChange={setSearchQuery} 
            placeholder="Search..." 
          />
        </div>
        
        <button className="md:hidden p-2 text-[var(--color-text-muted)] hover:text-[var(--color-text-main)] rounded-full hover:bg-[var(--color-background)] transition-colors">
          <Search size={20} />
        </button>
        
        <button className="relative p-2 text-[var(--color-text-muted)] hover:text-[var(--color-text-main)] rounded-full hover:bg-[var(--color-background)] transition-colors mr-2 sm:mr-0">
          <Bell size={20} />
          <span className="absolute top-1.5 right-1.5 w-2.5 h-2.5 bg-[var(--color-danger)] rounded-full border-2 border-white"></span>
        </button>
        
        {/* User Dropdown */}
        <div className="relative border-l border-outline-variant pl-2 sm:pl-4" ref={dropdownRef}>
          <button 
            onClick={() => setIsDropdownOpen(!isDropdownOpen)}
            className="flex items-center gap-2 hover:bg-[var(--color-background)] p-1.5 rounded-lg transition-colors"
            aria-haspopup="true"
            aria-expanded={isDropdownOpen}
          >
            <div className="hidden sm:block text-right">
              <p className="text-sm font-semibold text-[var(--color-text-main)] leading-none truncate max-w-[120px]">
                {user?.name || user?.email || 'User'}
              </p>
              <p className="text-xs text-[var(--color-text-muted)] mt-1 font-medium">{user?.role || 'ROLE'}</p>
            </div>
            
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-full bg-primary-container flex items-center justify-center text-on-primary-container border border-outline-variant flex-shrink-0">
                <span className="font-bold text-sm">
                  {(user?.name || user?.email || 'U').charAt(0).toUpperCase()}
                </span>
              </div>
              <ChevronDown size={16} className={`text-[var(--color-text-muted)] transition-transform duration-200 ${isDropdownOpen ? 'rotate-180' : ''}`} />
            </div>
          </button>
          
          {/* Dropdown Menu */}
          {isDropdownOpen && (
            <div className="absolute right-0 mt-2 w-56 bg-white rounded-lg shadow-lg border border-[var(--color-border)] overflow-hidden z-50 transform origin-top-right transition-all animate-in fade-in slide-in-from-top-2">
              <div className="px-4 py-3 border-b border-[var(--color-border)] bg-[var(--color-background)]">
                <p className="text-sm font-semibold text-[var(--color-text-main)] truncate">{user?.name || 'User'}</p>
                <p className="text-xs text-[var(--color-text-muted)] truncate">{user?.email}</p>
              </div>
              
              <div className="py-1">
                <button 
                  className="w-full text-left px-4 py-2 text-sm text-[var(--color-text-main)] hover:bg-[var(--color-background)] flex items-center gap-2 transition-colors"
                  onClick={() => setIsDropdownOpen(false)}
                >
                  <User size={16} className="text-[var(--color-text-muted)]" />
                  My Profile
                </button>
                <button 
                  className="w-full text-left px-4 py-2 text-sm text-[var(--color-text-main)] hover:bg-[var(--color-background)] flex items-center gap-2 transition-colors"
                  onClick={() => setIsDropdownOpen(false)}
                >
                  <Settings size={16} className="text-[var(--color-text-muted)]" />
                  Account Settings
                </button>
              </div>
              
              <div className="border-t border-[var(--color-border)] py-1">
                <button 
                  onClick={handleLogout}
                  className="w-full text-left px-4 py-2 text-sm text-[var(--color-danger)] hover:bg-red-50 flex items-center gap-2 transition-colors"
                >
                  <LogOut size={16} />
                  Logout
                </button>
              </div>
            </div>
          )}
        </div>
        
      </div>
    </header>
  );
};
