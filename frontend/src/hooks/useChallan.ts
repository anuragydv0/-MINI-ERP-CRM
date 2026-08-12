import { useState, useCallback } from 'react';
import { challanService } from '../services/challan.service';
import type { Challan, CreateChallanInput } from '../types/challan';

export const useChallan = () => {
  const [challan, setChallan] = useState<Challan | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [validationErrors, setValidationErrors] = useState<Record<string, string[]>>({});

  const fetchChallan = useCallback(async (id: string) => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await challanService.getChallanById(id);
      if (response.success) {
        setChallan(response.data);
      } else {
        setError(response.message || 'Failed to fetch challan');
      }
    } catch (err: any) {
      setError(err?.response?.data?.message || 'An error occurred while fetching challan');
    } finally {
      setIsLoading(false);
    }
  }, []);

  const createChallan = useCallback(async (data: CreateChallanInput): Promise<Challan | null> => {
    setIsLoading(true);
    setError(null);
    setValidationErrors({});
    try {
      const response = await challanService.createChallan(data);
      if (response.success) {
        return response.data;
      }
      return null;
    } catch (err: any) {
      if (err?.response?.data?.errors) {
        setValidationErrors(err.response.data.errors.fieldErrors || {});
      }
      setError(err?.response?.data?.message || 'Failed to create challan');
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, []);

  const confirmChallan = useCallback(async (id: string): Promise<boolean> => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await challanService.confirmChallan(id);
      if (response.success) {
        setChallan(response.data);
        return true;
      }
      return false;
    } catch (err: any) {
      setError(err?.response?.data?.message || 'Failed to confirm challan');
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, []);

  const cancelChallan = useCallback(async (id: string): Promise<boolean> => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await challanService.cancelChallan(id);
      if (response.success) {
        setChallan(response.data);
        return true;
      }
      return false;
    } catch (err: any) {
      setError(err?.response?.data?.message || 'Failed to cancel challan');
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, []);

  return {
    challan,
    isLoading,
    error,
    validationErrors,
    fetchChallan,
    createChallan,
    confirmChallan,
    cancelChallan
  };
};
