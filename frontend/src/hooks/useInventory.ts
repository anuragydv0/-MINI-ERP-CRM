import { useState, useCallback } from 'react';
import { inventoryService } from '../services/inventory.service';
import type { StockInInput, StockOutInput, StockMovement } from '../types/inventory';

export const useInventory = () => {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [validationErrors, setValidationErrors] = useState<Record<string, string[]>>({});

  const stockIn = useCallback(async (productId: string, data: StockInInput): Promise<StockMovement | null> => {
    setIsLoading(true);
    setError(null);
    setValidationErrors({});
    try {
      const response = await inventoryService.stockIn(productId, data);
      if (response.success) {
        return response.data;
      }
      return null;
    } catch (err: any) {
      if (err?.response?.data?.errors) {
        setValidationErrors(err.response.data.errors.fieldErrors || {});
      }
      setError(err?.response?.data?.message || 'Failed to process Stock IN');
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, []);

  const stockOut = useCallback(async (productId: string, data: StockOutInput): Promise<StockMovement | null> => {
    setIsLoading(true);
    setError(null);
    setValidationErrors({});
    try {
      const response = await inventoryService.stockOut(productId, data);
      if (response.success) {
        return response.data;
      }
      return null;
    } catch (err: any) {
      if (err?.response?.data?.errors) {
        setValidationErrors(err.response.data.errors.fieldErrors || {});
      }
      // Specific check for insufficient stock or business conflict can go here if needed
      setError(err?.response?.data?.message || 'Failed to process Stock OUT');
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, []);

  return {
    isLoading,
    error,
    validationErrors,
    stockIn,
    stockOut
  };
};
