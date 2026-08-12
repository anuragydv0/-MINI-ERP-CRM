import React from 'react';

export interface CardProps {
  title?: string;
  description?: string;
  children: React.ReactNode;
  className?: string;
  headerRight?: React.ReactNode;
}

export const Card: React.FC<CardProps> = ({ title, description, children, className = '', headerRight }) => {
  return (
    <div className={`bg-white rounded-lg border border-[var(--color-border)] shadow-sm overflow-hidden ${className}`}>
      {(title || description || headerRight) && (
        <div className="px-6 py-4 border-b border-[var(--color-border)] flex justify-between items-start">
          <div>
            {title && <h3 className="h2 text-[var(--color-text-main)]">{title}</h3>}
            {description && <p className="body-text text-[var(--color-text-muted)] mt-1">{description}</p>}
          </div>
          {headerRight && <div>{headerRight}</div>}
        </div>
      )}
      <div className="p-6">
        {children}
      </div>
    </div>
  );
};
