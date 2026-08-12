import { useState, useCallback } from 'react';
import { customerService } from '../services/customer.service';
import type { Customer, CreateCustomerInput, UpdateCustomerInput } from '../types/customer';

export const useCustomer = () => {
  const [customer, setCustomer] = useState<Customer | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [validationErrors, setValidationErrors] = useState<Record<string, string[]>>({});

  const fetchCustomer = useCallback(async (id: string) => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await customerService.getCustomerById(id);
      if (response.success) {
        setCustomer(response.data);
        return response.data;
      } else {
        setError(response.message || 'Customer not found');
        return null;
      }
    } catch (err: any) {
      setError(err?.response?.data?.message || 'An error occurred');
      return null;
    } finally {
      setIsLoading(false);
    }
  }, []);

  const createCustomer = useCallback(async (data: CreateCustomerInput) => {
    setIsLoading(true);
    setError(null);
    setValidationErrors({});
    try {
      const response = await customerService.createCustomer(data);
      if (response.success) {
        return response.data;
      }
      return null;
    } catch (err: any) {
      if (err?.response?.data?.errors) {
        setValidationErrors(err.response.data.errors.fieldErrors || {});
      }
      setError(err?.response?.data?.message || 'Failed to create customer');
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, []);

  const updateCustomer = useCallback(async (id: string, data: UpdateCustomerInput) => {
    setIsLoading(true);
    setError(null);
    setValidationErrors({});
    try {
      const response = await customerService.updateCustomer(id, data);
      if (response.success) {
        setCustomer(response.data);
        return response.data;
      }
      return null;
    } catch (err: any) {
      if (err?.response?.data?.errors) {
        setValidationErrors(err.response.data.errors.fieldErrors || {});
      }
      setError(err?.response?.data?.message || 'Failed to update customer');
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, []);

  const deleteCustomer = useCallback(async (id: string) => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await customerService.deleteCustomer(id);
      return response.success;
    } catch (err: any) {
      setError(err?.response?.data?.message || 'Failed to delete customer');
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, []);

  return {
    customer,
    isLoading,
    error,
    validationErrors,
    fetchCustomer,
    createCustomer,
    updateCustomer,
    deleteCustomer
  };
};
