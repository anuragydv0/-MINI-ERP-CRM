import { useState, useCallback, useEffect } from 'react';
import { challanService } from '../services/challan.service';
import type { Challan, ChallanListQuery, ChallanSummary } from '../types/challan';
import type { PaginationMeta } from '../types/api';

export const useChallans = () => {
  const [challans, setChallans] = useState<Challan[]>([]);
  const [summary, setSummary] = useState<ChallanSummary | null>(null);
  const [meta, setMeta] = useState<PaginationMeta | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  
  const [query, setQuery] = useState<ChallanListQuery>({
    page: 1,
    limit: 10,
    search: '',
    status: undefined
  });

  const fetchChallans = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await challanService.getChallans(query);
      if (response.success) {
        setChallans(response.data);
        setMeta(response.meta || null);
      } else {
        setError(response.message || 'Failed to fetch challans');
      }
    } catch (err: any) {
      setError(err?.response?.data?.message || 'An error occurred while fetching challans');
    } finally {
      setIsLoading(false);
    }
  }, [query]);

  const fetchSummary = useCallback(async () => {
    try {
      const response = await challanService.getChallanSummary();
      if (response.success) {
        setSummary(response.data);
      }
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to load challan summary');
    }
  }, []);

  useEffect(() => {
    fetchChallans();
  }, [fetchChallans]);

  useEffect(() => {
    fetchSummary();
  }, [fetchSummary]);

  const handlePageChange = useCallback((page: number) => {
    setQuery(prev => ({ ...prev, page }));
  }, []);

  const handleSearch = useCallback((search: string) => {
    setQuery(prev => ({ ...prev, search, page: 1 }));
  }, []);

  const handleStatusFilter = useCallback((status: ChallanListQuery['status']) => {
    setQuery(prev => ({ ...prev, status, page: 1 }));
  }, []);

  return {
    challans,
    summary,
    meta,
    isLoading,
    error,
    query,
    handlePageChange,
    handleSearch,
    handleStatusFilter,
    refresh: () => {
      fetchChallans();
      fetchSummary();
    }
  };
};
