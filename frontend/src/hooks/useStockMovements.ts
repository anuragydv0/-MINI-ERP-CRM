import { useState, useCallback } from 'react';
import { inventoryService } from '../services/inventory.service';
import type { StockMovement } from '../types/inventory';

export const useStockMovements = () => {
  const [movements, setMovements] = useState<StockMovement[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchMovements = useCallback(async (productId: string) => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await inventoryService.getStockMovements(productId);
      if (response.success) {
        setMovements(response.data);
      } else {
        setError(response.message || 'Failed to fetch stock movements');
      }
    } catch (err: any) {
      setError(err?.response?.data?.message || 'An error occurred while fetching stock movements');
    } finally {
      setIsLoading(false);
    }
  }, []);

  return {
    movements,
    isLoading,
    error,
    fetchMovements
  };
};
