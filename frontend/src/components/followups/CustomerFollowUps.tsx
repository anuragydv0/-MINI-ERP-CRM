import React, { useEffect, useState } from 'react';
import { useFollowUps } from '../../hooks/useFollowUps';
import { useAuth } from '../../hooks/useAuth';
import { FollowUpCard } from './FollowUpCard';
import { FollowUpModal } from './FollowUpModal';
import { Button } from '../common/Button';
import { Skeleton } from '../common/Skeleton';
import { EmptyState } from '../common/EmptyState';
import { ErrorState } from '../common/ErrorState';
import { Calendar, Plus } from 'lucide-react';
import type { FollowUp } from '../../types/followup';

interface CustomerFollowUpsProps {
  customerId: string;
}

export const CustomerFollowUps: React.FC<CustomerFollowUpsProps> = ({ customerId }) => {
  const { user } = useAuth();
  const {
    followUps,
    isLoading,
    error,
    fetchCustomerFollowUps,
    createFollowUp,
    updateFollowUp,
    updateFollowUpStatus,
    deleteFollowUp
  } = useFollowUps();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingFollowUp, setEditingFollowUp] = useState<FollowUp | undefined>(undefined);

  useEffect(() => {
    if (customerId) {
      fetchCustomerFollowUps(customerId);
    }
  }, [customerId, fetchCustomerFollowUps]);

  const canManageFollowUps = user?.role === 'ADMIN' || user?.role === 'SALES';

  const handleOpenCreate = () => {
    setEditingFollowUp(undefined);
    setIsModalOpen(true);
  };

  const handleOpenEdit = (fu: FollowUp) => {
    setEditingFollowUp(fu);
    setIsModalOpen(true);
  };

  const handleSubmit = async (data: any) => {
    if (editingFollowUp) {
      await updateFollowUp(editingFollowUp.id, data);
    } else {
      await createFollowUp(customerId, data);
    }
  };

  if (isLoading && followUps.length === 0) {
    return (
      <div className="bg-surface-container-lowest border border-outline-variant rounded-xl shadow-sm p-6 mt-6">
        <Skeleton className="h-[200px] w-full" />
      </div>
    );
  }

  if (error && followUps.length === 0) {
    return (
      <div className="mt-6">
        <ErrorState message={error} onRetry={() => fetchCustomerFollowUps(customerId)} />
      </div>
    );
  }

  return (
    <div className="bg-surface-container-lowest border border-outline-variant rounded-xl shadow-sm overflow-hidden mt-6">
      <div className="p-5 border-b border-outline-variant bg-surface-container-lowest flex items-center justify-between">
        <h2 className="text-title-lg font-title-lg font-bold text-on-surface">Follow-ups</h2>
        {canManageFollowUps && (
          <Button variant="primary" onClick={handleOpenCreate} className="flex items-center gap-2">
            <Plus size={16} />
            <span>Add Follow-up</span>
          </Button>
        )}
      </div>
      
      <div className="p-6">
        {followUps.length === 0 ? (
          <EmptyState 
            title="No follow-ups yet" 
            description="Schedule a follow-up to keep this customer engaged."
            icon={<Calendar size={48} />}
            actionText={canManageFollowUps ? "Add Follow-up" : undefined}
            onAction={canManageFollowUps ? handleOpenCreate : undefined}
          />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {followUps.map(fu => (
              <FollowUpCard 
                key={fu.id}
                followUp={fu}
                onEdit={canManageFollowUps && (user.role === 'ADMIN' || fu.assignedToId === user.id) ? handleOpenEdit : undefined}
                onDelete={user?.role === 'ADMIN' ? deleteFollowUp : undefined}
                onStatusChange={canManageFollowUps && (user.role === 'ADMIN' || fu.assignedToId === user.id) ? updateFollowUpStatus : undefined}
              />
            ))}
          </div>
        )}
      </div>

      <FollowUpModal 
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSubmit={handleSubmit}
        initialData={editingFollowUp}
        customerId={customerId}
      />
    </div>
  );
};
