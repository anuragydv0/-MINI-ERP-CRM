import { useState, useEffect, useCallback } from 'react';
import { customerService } from '../services/customer.service';
import { productService } from '../services/product.service';
import { challanService } from '../services/challan.service';
import type { ChallanSummary, Challan } from '../types/challan';
import type { Product } from '../types/product';

interface DashboardState {
  totalCustomers: number | null;
  totalProducts: number | null;
  lowStockProducts: Product[];
  challanSummary: ChallanSummary | null;
  recentChallans: Challan[];
  isLoading: boolean;
  errors: {
    customers?: string;
    products?: string;
    lowStock?: string;
    challanSummary?: string;
    recentChallans?: string;
  };
}

export const useDashboard = () => {
  const [state, setState] = useState<DashboardState>({
    totalCustomers: null,
    totalProducts: null,
    lowStockProducts: [],
    challanSummary: null,
    recentChallans: [],
    isLoading: true,
    errors: {}
  });

  const fetchData = useCallback(async () => {
    setState(prev => ({ ...prev, isLoading: true, errors: {} }));

    try {
      const [
        customersRes,
        productsRes,
        lowStockRes,
        summaryRes,
        recentRes
      ] = await Promise.allSettled([
        customerService.getCustomers({ limit: 1 }),
        productService.getProducts({ limit: 1 }),
        productService.getLowStockProducts(),
        challanService.getChallanSummary(),
        challanService.getChallans({ limit: 5 })
      ]);

      const newState: Partial<DashboardState> = { isLoading: false };
      const newErrors: DashboardState['errors'] = {};

      if (customersRes.status === 'fulfilled' && customersRes.value.success) {
        newState.totalCustomers = customersRes.value.meta?.total || 0;
      } else {
        newErrors.customers = 'Failed to load customer count';
      }

      if (productsRes.status === 'fulfilled' && productsRes.value.success) {
        newState.totalProducts = productsRes.value.meta?.total || 0;
      } else {
        newErrors.products = 'Failed to load product count';
      }

      if (lowStockRes.status === 'fulfilled' && lowStockRes.value.success) {
        newState.lowStockProducts = lowStockRes.value.data || [];
      } else {
        newErrors.lowStock = 'Failed to load low stock products';
      }

      if (summaryRes.status === 'fulfilled' && summaryRes.value.success) {
        newState.challanSummary = summaryRes.value.data;
      } else {
        newErrors.challanSummary = 'Failed to load challan summary';
      }

      if (recentRes.status === 'fulfilled' && recentRes.value.success) {
        newState.recentChallans = recentRes.value.data || [];
      } else {
        newErrors.recentChallans = 'Failed to load recent challans';
      }

      newState.errors = newErrors;
      
      setState(prev => ({ ...prev, ...newState }));
    } catch (error) {
      // Errors handled per-resource
    } finally {
      setState(prev => ({ ...prev, isLoading: false }));
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  return { ...state, refresh: fetchData };
};
