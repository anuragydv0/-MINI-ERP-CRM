import { useState, useCallback } from 'react';
import { followupService } from '../services/followup.service';
import type { 
  FollowUp, 
  CreateFollowUpInput, 
  UpdateFollowUpInput, 
  FollowUpStatus 
} from '../types/followup';

export const useFollowUps = () => {
  const [followUps, setFollowUps] = useState<FollowUp[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchGlobalFollowUps = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await followupService.getFollowUps();
      setFollowUps(response.data || []);
    } catch (err: unknown) {
      const error = err as Error;
      setError(error?.message || 'Failed to fetch follow-ups');
    } finally {
      setIsLoading(false);
    }
  }, []);

  const fetchCustomerFollowUps = useCallback(async (customerId: string) => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await followupService.getCustomerFollowUps(customerId);
      setFollowUps(response.data || []);
    } catch (err: unknown) {
      const error = err as Error;
      setError(error?.message || 'Failed to fetch follow-ups');
    } finally {
      setIsLoading(false);
    }
  }, []);

  const createFollowUp = useCallback(async (customerId: string, data: CreateFollowUpInput) => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await followupService.createFollowUp(customerId, data);
      setFollowUps(prev => [response.data, ...prev]);
      return response.data;
    } catch (err: unknown) {
      const error = err as Error;
      setError(error?.message || 'Failed to create follow-up');
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, []);

  const updateFollowUp = useCallback(async (id: string, data: UpdateFollowUpInput) => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await followupService.updateFollowUp(id, data);
      setFollowUps(prev => prev.map(fu => fu.id === id ? response.data : fu));
      return response.data;
    } catch (err: unknown) {
      const error = err as Error;
      setError(error?.message || 'Failed to update follow-up');
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, []);

  const updateFollowUpStatus = useCallback(async (id: string, status: FollowUpStatus) => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await followupService.updateFollowUpStatus(id, status);
      setFollowUps(prev => prev.map(fu => fu.id === id ? response.data : fu));
      return response.data;
    } catch (err: unknown) {
      const error = err as Error;
      setError(error?.message || 'Failed to update follow-up status');
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, []);

  const deleteFollowUp = useCallback(async (id: string) => {
    setIsLoading(true);
    setError(null);
    try {
      await followupService.deleteFollowUp(id);
      setFollowUps(prev => prev.filter(fu => fu.id !== id));
      return true;
    } catch (err: unknown) {
      const error = err as Error;
      setError(error?.message || 'Failed to delete follow-up');
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, []);

  return {
    followUps,
    isLoading,
    error,
    fetchGlobalFollowUps,
    fetchCustomerFollowUps,
    createFollowUp,
    updateFollowUp,
    updateFollowUpStatus,
    deleteFollowUp
  };
};
