import { useState, useCallback, useEffect } from 'react';
import { productService } from '../services/product.service';
import type { Product, ProductListQuery } from '../types/product';
import type { PaginationMeta } from '../types/api';

export const useProducts = (initialQuery: ProductListQuery = { page: 1, limit: 10 }) => {
  const [products, setProducts] = useState<Product[]>([]);
  const [meta, setMeta] = useState<PaginationMeta | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [query, setQuery] = useState<ProductListQuery>(initialQuery);

  const fetchProducts = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await productService.getProducts(query);
      if (response.success) {
        setProducts(response.data);
        if (response.meta) {
          setMeta(response.meta);
        }
      } else {
        setError(response.message || 'Failed to fetch products');
      }
    } catch (err: any) {
      setError(err?.response?.data?.message || 'An error occurred while fetching products');
    } finally {
      setIsLoading(false);
    }
  }, [query]);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  const handlePageChange = useCallback((newPage: number) => {
    setQuery(prev => ({ ...prev, page: newPage }));
  }, []);

  const handleSearch = useCallback((searchTerm: string) => {
    setQuery(prev => ({ ...prev, search: searchTerm, page: 1 }));
  }, []);
  
  const handleFilter = useCallback((filters: Partial<ProductListQuery>) => {
    setQuery(prev => ({ ...prev, ...filters, page: 1 }));
  }, []);

  return {
    products,
    meta,
    isLoading,
    error,
    query,
    handlePageChange,
    handleSearch,
    handleFilter,
    refresh: fetchProducts
  };
};
