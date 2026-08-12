import React from 'react';
import { Search, X } from 'lucide-react';

export interface SearchInputProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  className?: string;
}

export const SearchInput: React.FC<SearchInputProps> = ({ 
  value, 
  onChange, 
  placeholder = 'Search...',
  className = ''
}) => {
  return (
    <div className={`relative ${className}`}>
      <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
        <Search size={16} className="text-[var(--color-text-muted)]" />
      </div>
      <input
        type="text"
        className="block w-full pl-10 pr-10 py-2 border border-[var(--color-border)] rounded-md leading-5 bg-white placeholder-[var(--color-text-muted)] focus:outline-none focus:ring-1 focus:ring-[var(--color-primary)] focus:border-[var(--color-primary)] text-base sm:text-sm transition-colors"
        placeholder={placeholder}
        value={value}
        onChange={(e) => onChange(e.target.value)}
      />
      {value && (
        <div className="absolute inset-y-0 right-0 pr-3 flex items-center">
          <button
            type="button"
            onClick={() => onChange('')}
            className="text-[var(--color-text-muted)] hover:text-[var(--color-text-main)]"
            aria-label="Clear search"
          >
            <X size={16} />
          </button>
        </div>
      )}
    </div>
  );
};
