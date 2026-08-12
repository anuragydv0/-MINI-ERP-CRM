import React from 'react';
import { PackageOpen } from 'lucide-react';
import { Button } from './Button';

export interface EmptyStateProps {
  title: string;
  description: string;
  icon?: React.ReactNode;
  actionText?: string;
  onAction?: () => void;
  className?: string;
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  title,
  description,
  icon,
  actionText,
  onAction,
  className = ''
}) => {
  return (
    <div className={`flex flex-col items-center justify-center p-8 text-center border-2 border-dashed border-[var(--color-border)] rounded-lg bg-[var(--color-background)] ${className}`}>
      <div className="text-[var(--color-text-muted)] mb-4">
        {icon || <PackageOpen size={48} />}
      </div>
      <h3 className="h2 text-[var(--color-text-main)] mb-2">{title}</h3>
      <p className="body-text text-[var(--color-text-muted)] max-w-md mb-6">{description}</p>
      {actionText && onAction && (
        <Button onClick={onAction}>{actionText}</Button>
      )}
    </div>
  );
};
