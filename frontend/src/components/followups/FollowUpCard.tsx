import React from 'react';
import { Badge } from '../common/Badge';
import { Edit2, Trash2, Calendar, User, CheckCircle, XCircle } from 'lucide-react';
import type { FollowUp, FollowUpStatus } from '../../types/followup';

interface FollowUpCardProps {
  followUp: FollowUp;
  onEdit?: (followUp: FollowUp) => void;
  onDelete?: (id: string) => void;
  onStatusChange?: (id: string, status: FollowUpStatus) => void;
  showCustomer?: boolean;
  onCustomerClick?: (customerId: string) => void;
}

export const FollowUpCard: React.FC<FollowUpCardProps> = ({
  followUp,
  onEdit,
  onDelete,
  onStatusChange,
  showCustomer = false,
  onCustomerClick
}) => {
  const isOverdue = followUp.status === 'PENDING' && 
                    followUp.followUpAt && 
                    new Date(followUp.followUpAt) < new Date();

  return (
    <div className={`p-4 border rounded-xl shadow-sm bg-surface-container-lowest flex flex-col gap-3 transition-shadow hover:shadow-md ${isOverdue ? 'border-error/50' : 'border-outline-variant'}`}>
      
      {/* Header Row: Status, Overdue, Actions */}
      <div className="flex items-start justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          {followUp.status === 'PENDING' && <Badge variant="warning">Scheduled</Badge>}
          {followUp.status === 'COMPLETED' && <Badge variant="success">Completed</Badge>}
          {followUp.status === 'CANCELLED' && <Badge variant="danger">Cancelled</Badge>}
          
          {isOverdue && (
            <Badge variant="danger" className="animate-pulse">
              OVERDUE
            </Badge>
          )}
        </div>

        <div className="flex items-center gap-1">
          {followUp.status === 'PENDING' && onStatusChange && (
            <>
              <button 
                title="Mark Completed" 
                onClick={() => onStatusChange(followUp.id, 'COMPLETED')}
                className="p-1 text-secondary hover:text-success transition-colors"
              >
                <CheckCircle size={18} />
              </button>
              <button 
                title="Cancel Follow-up" 
                onClick={() => onStatusChange(followUp.id, 'CANCELLED')}
                className="p-1 text-secondary hover:text-error transition-colors"
              >
                <XCircle size={18} />
              </button>
            </>
          )}
          
          {followUp.status !== 'PENDING' && onStatusChange && (
            <button 
              title="Reopen" 
              onClick={() => onStatusChange(followUp.id, 'PENDING')}
              className="p-1 text-secondary hover:text-primary transition-colors text-xs font-medium uppercase tracking-wider"
            >
              Reopen
            </button>
          )}

          {onEdit && (
            <button 
              title="Edit" 
              onClick={() => onEdit(followUp)}
              className="p-1 text-secondary hover:text-primary transition-colors ml-1"
            >
              <Edit2 size={16} />
            </button>
          )}
          
          {onDelete && (
            <button 
              title="Delete" 
              onClick={() => onDelete(followUp.id)}
              className="p-1 text-secondary hover:text-error transition-colors"
            >
              <Trash2 size={16} />
            </button>
          )}
        </div>
      </div>

      {/* Main Content: Note */}
      <div className="text-body-md font-body-md text-on-surface whitespace-pre-wrap">
        {followUp.note}
      </div>

      {/* Footer: Date, Assignee, Customer(optional) */}
      <div className="flex flex-col sm:flex-row sm:flex-wrap items-start sm:items-center gap-y-2 gap-x-4 mt-2 text-label-md font-label-md text-secondary">
        
        {followUp.followUpAt && (
          <div className={`flex items-center gap-1.5 ${isOverdue ? 'text-error font-medium' : ''}`}>
            <Calendar size={14} />
            <span>{new Date(followUp.followUpAt).toLocaleString(undefined, {
              dateStyle: 'medium',
              timeStyle: 'short'
            })}</span>
          </div>
        )}

        <div className="flex items-center gap-1.5">
          <User size={14} />
          <span>{followUp.assignedTo?.name || 'Unassigned'}</span>
        </div>

        {showCustomer && followUp.customer && (
          <div 
            className={`flex items-center gap-1.5 ${onCustomerClick ? 'cursor-pointer hover:text-primary transition-colors' : ''}`}
            onClick={() => onCustomerClick?.(followUp.customer!.id)}
          >
            <span className="bg-surface-variant px-2 py-0.5 rounded text-xs font-medium text-on-surface-variant truncate max-w-[150px]">
              {followUp.customer.businessName || followUp.customer.name}
            </span>
          </div>
        )}
      </div>
    </div>
  );
};
