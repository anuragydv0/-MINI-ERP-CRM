import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { PageHeader } from '../../components/layout/PageHeader';
import { Card } from '../../components/common/Card';
import { Button } from '../../components/common/Button';
import { Input } from '../../components/common/Input';
import { ROUTES } from '../../utils/constants';
import { useProduct } from '../../hooks/useProduct';
import type { CreateProductInput } from '../../types/product';
import { CheckCircle } from 'lucide-react';

export const ProductForm: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const isEditMode = Boolean(id);
  const navigate = useNavigate();
  
  const { 
    product, 
    isLoading, 
    error, 
    validationErrors, 
    fetchProduct, 
    createProduct, 
    updateProduct 
  } = useProduct();

  const [formData, setFormData] = useState<CreateProductInput>({
    name: '',
    sku: '',
    category: '',
    unitPrice: 0,
    currentStock: 0,
    minimumStock: 0,
    warehouse: ''
  });

  const [successMessage, setSuccessMessage] = useState('');

  useEffect(() => {
    if (isEditMode && id) {
      fetchProduct(id).then(data => {
        if (data) {
          setFormData({
            name: data.name,
            sku: data.sku,
            category: data.category,
            unitPrice: data.unitPrice,
            currentStock: data.currentStock,
            minimumStock: data.minimumStock,
            warehouse: data.warehouse
          });
        }
      });
    }
  }, [id, isEditMode, fetchProduct]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value, type } = e.target;
    setFormData(prev => ({ 
      ...prev, 
      [name]: type === 'number' ? Number(value) : value 
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSuccessMessage('');
    
    // Formatting data for backend
    const submitData = { ...formData };
    
    try {
      if (isEditMode && id) {
        await updateProduct(id, submitData);
        setSuccessMessage('Product updated successfully');
        setTimeout(() => navigate(`${ROUTES.PRODUCTS}/${id}`), 1500);
      } else {
        const newProduct = await createProduct(submitData);
        if (newProduct) {
          setSuccessMessage('Product created successfully');
          setTimeout(() => navigate(`${ROUTES.PRODUCTS}/${newProduct.id}`), 1500);
        }
      }
    } catch (err) {
      // The hook will populate validationErrors and error state
    }
  };

  if (isLoading && isEditMode && !product) {
    return (
      <div className="p-8 space-y-6 max-w-4xl animate-pulse">
        <div className="h-10 bg-slate-200 rounded w-1/3"></div>
        <div className="h-96 bg-slate-100 rounded-xl w-full"></div>
      </div>
    );
  }

  return (
    <>
      <PageHeader 
        title={isEditMode ? "Edit Product" : "New Product"} 
        description={isEditMode ? "Update existing product specifications" : "Add a new product to the catalog"} 
      />

      <div className="max-w-4xl">
        {successMessage && (
          <div className="mb-6 p-4 bg-green-50 text-green-700 border border-green-200 rounded-lg flex items-center gap-3">
            <CheckCircle size={20} className="text-green-600" />
            <span className="font-medium">{successMessage}</span>
          </div>
        )}

        {error && !validationErrors && (
          <div className="mb-6 p-4 bg-red-50 text-red-700 border border-red-200 rounded-lg">
            {error}
          </div>
        )}

        <Card className="border-0 shadow-sm ring-1 ring-[var(--color-border)] p-6 md:p-8">
          <form onSubmit={handleSubmit} className="space-y-8">
            
            {/* Essential Info */}
            <div>
              <h3 className="text-sm font-semibold text-[var(--color-text-main)] border-b pb-2 mb-4">Product Details</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="md:col-span-2">
                  <Input
                    label="Product Name"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    placeholder="e.g. Industrial Motor 5HP"
                    required
                    error={validationErrors.name?.[0]}
                  />
                </div>
                <Input
                  label="SKU (Stock Keeping Unit)"
                  name="sku"
                  value={formData.sku}
                  onChange={handleChange}
                  placeholder="e.g. MTR-001"
                  required
                  error={validationErrors.sku?.[0]}
                />
                <Input
                  label="Category"
                  name="category"
                  value={formData.category}
                  onChange={handleChange}
                  placeholder="e.g. Motors"
                  required
                  error={validationErrors.category?.[0]}
                />
                <Input
                  label="Unit Price (₹)"
                  name="unitPrice"
                  type="number"
                  step="0.01"
                  value={formData.unitPrice || ''}
                  onChange={handleChange}
                  placeholder="0.00"
                  required
                  error={validationErrors.unitPrice?.[0]}
                />
                <Input
                  label="Warehouse"
                  name="warehouse"
                  value={formData.warehouse}
                  onChange={handleChange}
                  placeholder="e.g. Main Warehouse"
                  required
                  error={validationErrors.warehouse?.[0]}
                />
              </div>
            </div>

            {/* Inventory thresholds */}
            <div>
              <h3 className="text-sm font-semibold text-[var(--color-text-main)] border-b pb-2 mb-4">Inventory Initial State</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <Input
                  label="Current Stock"
                  name="currentStock"
                  type="number"
                  value={formData.currentStock}
                  onChange={handleChange}
                  placeholder="0"
                  required
                  error={validationErrors.currentStock?.[0]}
                />
                <Input
                  label="Minimum Stock Threshold"
                  name="minimumStock"
                  type="number"
                  value={formData.minimumStock}
                  onChange={handleChange}
                  placeholder="0"
                  required
                  error={validationErrors.minimumStock?.[0]}
                />
              </div>
            </div>

            <div className="flex justify-end gap-3 pt-4 border-t border-[var(--color-border)]">
              <Button 
                type="button" 
                variant="secondary" 
                onClick={() => navigate(isEditMode ? `${ROUTES.PRODUCTS}/${id}` : ROUTES.PRODUCTS)}
                disabled={isLoading}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={isLoading}>
                {isLoading ? 'Saving...' : isEditMode ? 'Update Product' : 'Create Product'}
              </Button>
            </div>
          </form>
        </Card>
      </div>
    </>
  );
};
