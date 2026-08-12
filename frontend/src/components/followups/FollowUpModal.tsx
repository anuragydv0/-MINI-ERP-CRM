import React, { useState, useEffect } from 'react';
import { Modal } from '../common/Modal';
import { Input } from '../common/Input';
import { Select } from '../common/Select';
import { Button } from '../common/Button';
import { userService, type AssignableUser } from '../../services/user.service';
import type { FollowUp } from '../../types/followup';

interface FollowUpModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: any) => Promise<void>;
  initialData?: FollowUp;
  customerId: string;
}

export const FollowUpModal: React.FC<FollowUpModalProps> = ({
  isOpen,
  onClose,
  onSubmit,
  initialData
}) => {
  const [note, setNote] = useState('');
  const [followUpDate, setFollowUpDate] = useState('');
  const [followUpTime, setFollowUpTime] = useState('');
  const [assignedToId, setAssignedToId] = useState('');
  
  const [users, setUsers] = useState<AssignableUser[]>([]);
  const [isUsersLoading, setIsUsersLoading] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      fetchUsers();
      if (initialData) {
        setNote(initialData.note);
        if (initialData.followUpAt) {
          const date = new Date(initialData.followUpAt);
          setFollowUpDate(date.toISOString().split('T')[0]);
          setFollowUpTime(date.toTimeString().slice(0, 5));
        } else {
          setFollowUpDate('');
          setFollowUpTime('');
        }
        setAssignedToId(initialData.assignedToId || '');
      } else {
        setNote('');
        setFollowUpDate('');
        setFollowUpTime('');
        setAssignedToId('');
      }
      setError(null);
    }
  }, [isOpen, initialData]);

  const fetchUsers = async () => {
    setIsUsersLoading(true);
    try {
      const response = await userService.getAssignableUsers();
      setUsers(response.data || []);
    } catch (err: unknown) {
      console.error('Failed to fetch assignable users', err);
    } finally {
      setIsUsersLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!note.trim()) {
      setError('Note is required');
      return;
    }

    let followUpAt = null;
    if (followUpDate) {
      if (!followUpTime) {
        setError('Time is required if date is provided');
        return;
      }
      followUpAt = new Date(`${followUpDate}T${followUpTime}:00`).toISOString();
    }

    setIsSubmitting(true);
    setError(null);

    try {
      await onSubmit({
        note: note.trim(),
        followUpAt,
        assignedToId: assignedToId || null
      });
      onClose();
    } catch (err: unknown) {
      const error = err as Error;
      setError(error?.message || 'Failed to save follow-up');
    } finally {
      setIsSubmitting(false);
    }
  };

  const userOptions = [
    { value: '', label: 'Unassigned (or self-assigned)' },
    ...users.map(u => ({ value: u.id, label: `${u.name} (${u.role})` }))
  ];

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={initialData ? "Edit Follow-up" : "Add Follow-up"}
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {error && (
          <div className="p-3 bg-error-container text-error rounded-lg text-sm">
            {error}
          </div>
        )}

        <div className="space-y-1">
          <label className="text-label-md font-label-md text-on-surface">Note *</label>
          <textarea
            value={note}
            onChange={(e) => setNote(e.target.value)}
            required
            rows={4}
            className="w-full px-3 py-2 bg-surface border border-outline-variant rounded-lg text-body-md text-on-surface focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary transition-shadow resize-none"
            placeholder="Follow-up details..."
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Input
            label="Follow-up Date"
            type="date"
            value={followUpDate}
            onChange={(e) => setFollowUpDate(e.target.value)}
          />
          <Input
            label="Follow-up Time"
            type="time"
            value={followUpTime}
            onChange={(e) => setFollowUpTime(e.target.value)}
            disabled={!followUpDate}
          />
        </div>

        <Select
          label={isUsersLoading ? "Loading Assignees..." : "Assignee"}
          value={assignedToId}
          onChange={(e) => setAssignedToId(e.target.value)}
          options={userOptions}
          disabled={isUsersLoading}
        />

        <div className="flex justify-end gap-3 pt-4 border-t border-outline-variant mt-6">
          <Button type="button" variant="secondary" onClick={onClose} disabled={isSubmitting}>
            Cancel
          </Button>
          <Button type="submit" variant="primary" disabled={isSubmitting || !note.trim()}>
            {isSubmitting ? 'Saving...' : 'Save Follow-up'}
          </Button>
        </div>
      </form>
    </Modal>
  );
};
