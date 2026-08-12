import React from 'react';
import { AlertCircle } from 'lucide-react';
import { Button } from './Button';

export interface ErrorStateProps {
  title?: string;
  message: string;
  onRetry?: () => void;
  className?: string;
}

export const ErrorState: React.FC<ErrorStateProps> = ({
  title = 'An error occurred',
  message,
  onRetry,
  className = ''
}) => {
  return (
    <div className={`flex flex-col items-center justify-center p-8 text-center border border-[var(--color-danger)] rounded-lg bg-red-50 ${className}`}>
      <div className="text-[var(--color-danger)] mb-4">
        <AlertCircle size={48} />
      </div>
      <h3 className="h2 text-[var(--color-danger)] mb-2">{title}</h3>
      <p className="body-text text-[var(--color-text-main)] max-w-md mb-6">{message}</p>
      {onRetry && (
        <Button variant="secondary" onClick={onRetry}>Try Again</Button>
      )}
    </div>
  );
};
