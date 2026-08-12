import React, { useEffect } from 'react';
import { useFollowUps } from '../../hooks/useFollowUps';
import { useAuth } from '../../hooks/useAuth';
import { FollowUpCard } from './FollowUpCard';
import { Skeleton } from '../common/Skeleton';
import { ErrorState } from '../common/ErrorState';
import { CheckCircle2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { ROUTES } from '../../utils/constants';

export const DashboardFollowUps: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const {
    followUps,
    isLoading,
    error,
    fetchGlobalFollowUps,
    updateFollowUpStatus,
    deleteFollowUp
  } = useFollowUps();

  useEffect(() => {
    if (user?.role === 'ADMIN' || user?.role === 'SALES') {
      fetchGlobalFollowUps();
    }
  }, [user, fetchGlobalFollowUps]);

  if (user?.role !== 'ADMIN' && user?.role !== 'SALES') {
    return null; // Hide completely for WAREHOUSE and ACCOUNTS
  }

  if (isLoading && followUps.length === 0) {
    return (
      <div className="bg-surface-container-lowest border border-outline-variant rounded-xl shadow-sm p-6">
        <Skeleton className="h-[150px] w-full" />
      </div>
    );
  }

  if (error && followUps.length === 0) {
    return (
      <ErrorState message={error} onRetry={fetchGlobalFollowUps} />
    );
  }

  // Filter for Pending followups that are OVERDUE or DUE TODAY
  const now = new Date();
  const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const todayEnd = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 23, 59, 59, 999);

  const relevantFollowUps = followUps.filter(fu => {
    if (fu.status !== 'PENDING') return false;
    if (!fu.followUpAt) return false;
    
    const fuDate = new Date(fu.followUpAt);
    
    const isOverdue = fuDate < now;
    const isDueToday = fuDate >= todayStart && fuDate <= todayEnd;
    
    return isOverdue || isDueToday;
  });

  // Sort: Overdue first (oldest first), then Today's (earliest first)
  relevantFollowUps.sort((a, b) => {
    return new Date(a.followUpAt!).getTime() - new Date(b.followUpAt!).getTime();
  });

  return (
    <div className="bg-surface-container-lowest border border-outline-variant rounded-xl shadow-sm overflow-hidden flex flex-col h-full">
      <div className="p-5 border-b border-outline-variant bg-surface-container-lowest">
        <h2 className="text-title-lg font-title-lg font-bold text-on-surface">Today's Follow-ups</h2>
      </div>
      
      <div className="p-6 flex-1 overflow-y-auto">
        {relevantFollowUps.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-8 text-center">
            <div className="text-success mb-2">
              <CheckCircle2 size={32} />
            </div>
            <p className="text-sm font-semibold text-on-surface">All caught up</p>
            <p className="text-xs text-secondary mt-1 max-w-[200px]">No pending follow-ups due today or overdue.</p>
          </div>
        ) : (
          <div className="flex flex-col gap-4">
            {relevantFollowUps.map(fu => (
              <FollowUpCard 
                key={fu.id}
                followUp={fu}
                showCustomer={true}
                onCustomerClick={(id) => navigate(`${ROUTES.CUSTOMERS}/${id}`)}
                onStatusChange={user?.role === 'ADMIN' || fu.assignedToId === user?.id ? updateFollowUpStatus : undefined}
                onDelete={user?.role === 'ADMIN' ? deleteFollowUp : undefined}
                // No onEdit on dashboard to keep it compact, they can click customer
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
