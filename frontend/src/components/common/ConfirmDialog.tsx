import React from 'react';
import { Modal } from './Modal';
import { Button } from './Button';
import { AlertTriangle } from 'lucide-react';

export interface ConfirmDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  message: string;
  confirmText?: string;
  cancelText?: string;
  isWarning?: boolean;
  isLoading?: boolean;
}

export const ConfirmDialog: React.FC<ConfirmDialogProps> = ({
  isOpen,
  onClose,
  onConfirm,
  title,
  message,
  confirmText = 'Confirm',
  cancelText = 'Cancel',
  isWarning = false,
  isLoading = false,
}) => {
  const footer = (
    <>
      <Button variant="ghost" onClick={onClose} disabled={isLoading}>
        {cancelText}
      </Button>
      <Button 
        variant={isWarning ? 'danger' : 'primary'} 
        onClick={onConfirm} 
        isLoading={isLoading}
      >
        {confirmText}
      </Button>
    </>
  );

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={title} footer={footer}>
      <div className="flex items-start gap-4">
        {isWarning && (
          <div className="flex-shrink-0 p-2 bg-red-50 text-[var(--color-danger)] rounded-full">
            <AlertTriangle size={24} />
          </div>
        )}
        <p className="body-text text-[var(--color-text-muted)] mt-1">{message}</p>
      </div>
    </Modal>
  );
};
