import { useState, useCallback, useEffect } from 'react';
import { customerService } from '../services/customer.service';
import type { Customer, CustomerListQuery } from '../types/customer';
import type { PaginationMeta } from '../types/api';

export const useCustomers = (initialQuery: CustomerListQuery = { page: 1, limit: 10 }) => {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [meta, setMeta] = useState<PaginationMeta | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [query, setQuery] = useState<CustomerListQuery>(initialQuery);

  const fetchCustomers = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await customerService.getCustomers(query);
      if (response.success) {
        setCustomers(response.data);
        if (response.meta) {
          setMeta(response.meta);
        }
      } else {
        setError(response.message || 'Failed to fetch customers');
      }
    } catch (err: any) {
      setError(err?.response?.data?.message || 'An error occurred while fetching customers');
    } finally {
      setIsLoading(false);
    }
  }, [query]);

  useEffect(() => {
    fetchCustomers();
  }, [fetchCustomers]);

  const handlePageChange = useCallback((newPage: number) => {
    setQuery(prev => ({ ...prev, page: newPage }));
  }, []);

  const handleSearch = useCallback((searchTerm: string) => {
    setQuery(prev => ({ ...prev, search: searchTerm, page: 1 }));
  }, []);
  
  const handleFilter = useCallback((filters: Partial<CustomerListQuery>) => {
    setQuery(prev => ({ ...prev, ...filters, page: 1 }));
  }, []);

  return {
    customers,
    meta,
    isLoading,
    error,
    query,
    handlePageChange,
    handleSearch,
    handleFilter,
    refresh: fetchCustomers
  };
};
