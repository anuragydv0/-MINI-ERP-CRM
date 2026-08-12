import { useState, useCallback } from 'react';
import { productService } from '../services/product.service';
import type { Product, CreateProductInput, UpdateProductInput } from '../types/product';

export const useProduct = () => {
  const [product, setProduct] = useState<Product | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [validationErrors, setValidationErrors] = useState<Record<string, string[]>>({});

  const fetchProduct = useCallback(async (id: string) => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await productService.getProductById(id);
      if (response.success) {
        setProduct(response.data);
        return response.data;
      } else {
        setError(response.message || 'Product not found');
        return null;
      }
    } catch (err: any) {
      setError(err?.response?.data?.message || 'An error occurred');
      return null;
    } finally {
      setIsLoading(false);
    }
  }, []);

  const createProduct = useCallback(async (data: CreateProductInput) => {
    setIsLoading(true);
    setError(null);
    setValidationErrors({});
    try {
      const response = await productService.createProduct(data);
      if (response.success) {
        return response.data;
      }
      return null;
    } catch (err: any) {
      if (err?.response?.data?.errors) {
        setValidationErrors(err.response.data.errors.fieldErrors || {});
      }
      setError(err?.response?.data?.message || 'Failed to create product');
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, []);

  const updateProduct = useCallback(async (id: string, data: UpdateProductInput) => {
    setIsLoading(true);
    setError(null);
    setValidationErrors({});
    try {
      const response = await productService.updateProduct(id, data);
      if (response.success) {
        setProduct(response.data);
        return response.data;
      }
      return null;
    } catch (err: any) {
      if (err?.response?.data?.errors) {
        setValidationErrors(err.response.data.errors.fieldErrors || {});
      }
      setError(err?.response?.data?.message || 'Failed to update product');
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, []);

  const deleteProduct = useCallback(async (id: string) => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await productService.deleteProduct(id);
      return response.success;
    } catch (err: any) {
      setError(err?.response?.data?.message || 'Failed to delete product');
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, []);

  return {
    product,
    isLoading,
    error,
    validationErrors,
    fetchProduct,
    createProduct,
    updateProduct,
    deleteProduct
  };
};
