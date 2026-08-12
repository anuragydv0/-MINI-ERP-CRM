import { useState, useCallback, useEffect } from 'react';
import { inventoryService } from '../services/inventory.service';
import type { Product } from '../types/product';

export const useLowStock = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchLowStock = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await inventoryService.getLowStockProducts();
      if (response.success) {
        setProducts(response.data);
      } else {
        setError(response.message || 'Failed to fetch low stock products');
      }
    } catch (err: any) {
      setError(err?.response?.data?.message || 'An error occurred while fetching low stock products');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchLowStock();
  }, [fetchLowStock]);

  return {
    products,
    isLoading,
    error,
    refresh: fetchLowStock
  };
};
