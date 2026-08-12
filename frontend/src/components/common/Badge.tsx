import React from 'react';

export interface BadgeProps {
  children: React.ReactNode;
  variant?: 'default' | 'success' | 'warning' | 'danger' | 'info';
  className?: string;
}

export const Badge: React.FC<BadgeProps> = ({ children, variant = 'default', className = '' }) => {
  const variantStyles = {
    default: 'bg-[var(--color-background)] text-[var(--color-text-muted)] border-[var(--color-border)]',
    success: 'bg-green-50 text-[var(--color-success)] border-[var(--color-success)]',
    warning: 'bg-yellow-50 text-[var(--color-warning)] border-[var(--color-warning)]',
    danger: 'bg-red-50 text-[var(--color-danger)] border-[var(--color-danger)]',
    info: 'bg-blue-50 text-[var(--color-info)] border-[var(--color-info)]',
  };

  return (
    <span className={`inline-flex items-center px-2 py-0.5 rounded-full meta-text font-medium border ${variantStyles[variant]} ${className}`}>
      {children}
    </span>
  );
};
