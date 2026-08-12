import React, { useState } from 'react';
import { PageHeader } from '../../components/layout/PageHeader';
import { Card } from '../../components/common/Card';
import { Button } from '../../components/common/Button';
import { Input } from '../../components/common/Input';
import { ArrowLeft, Plus, Trash2, CheckCircle } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { ROUTES } from '../../utils/constants';
import { useChallan } from '../../hooks/useChallan';
import { useCustomers } from '../../hooks/useCustomers';
import { useProducts } from '../../hooks/useProducts';

export const CreateChallan: React.FC = () => {
  const navigate = useNavigate();
  const { createChallan, isLoading, error, validationErrors } = useChallan();
  
  // We set limit to 100 to get a usable dropdown for this simple app, 
  // normally we'd use a Typeahead async selector
  const { customers } = useCustomers({ page: 1, limit: 100 });
  const { products } = useProducts({ page: 1, limit: 100 });

  const [customerId, setCustomerId] = useState('');
  const [items, setItems] = useState<Array<{ productId: string; quantity: number | '' }>>([]);
  const [successMessage, setSuccessMessage] = useState('');

  const handleAddItem = () => {
    setItems([...items, { productId: '', quantity: 1 }]);
  };

  const handleRemoveItem = (index: number) => {
    const newItems = [...items];
    newItems.splice(index, 1);
    setItems(newItems);
  };

  const handleItemChange = (index: number, field: 'productId' | 'quantity', value: string | number) => {
    const newItems = [...items];
    if (field === 'quantity') {
      newItems[index][field] = value === '' ? '' : Number(value);
    } else {
      newItems[index][field] = value as string;
    }
    setItems(newItems);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSuccessMessage('');

    // Filter out invalid items before submitting
    const validItems = items
      .filter(item => item.productId && typeof item.quantity === 'number' && item.quantity > 0)
      .map(item => ({ productId: item.productId, quantity: item.quantity as number }));

    if (validItems.length === 0) {
      return; // Will be caught by Zod anyway, but let's avoid bad UX
    }

    try {
      const challan = await createChallan({
        customerId,
        items: validItems
      });

      if (challan) {
        setSuccessMessage('Draft Challan created successfully!');
        setTimeout(() => navigate(`${ROUTES.CHALLANS}/${challan.id}`), 1000);
      }
    } catch (err) {
      // Handled by hook
    }
  };

  return (
    <>
      <PageHeader 
        title="Create Challan" 
        description="Draft a new sales challan" 
      >
        <Button variant="secondary" className="flex items-center gap-2" onClick={() => navigate(ROUTES.CHALLANS)}>
          <ArrowLeft size={16} />
          <span>Back</span>
        </Button>
      </PageHeader>

      <div className="max-w-4xl">
        {successMessage && (
          <div className="mb-6 p-4 bg-green-50 text-green-700 border border-green-200 rounded-lg flex items-center gap-3">
            <CheckCircle size={20} className="text-green-600 flex-shrink-0" />
            <span className="font-medium">{successMessage}</span>
          </div>
        )}

        {error && !validationErrors.items && !validationErrors.customerId && (
          <div className="mb-6 p-4 bg-red-50 text-red-700 border border-red-200 rounded-lg">
            {error}
          </div>
        )}

        <Card className="border-0 shadow-sm ring-1 ring-[var(--color-border)] p-6 md:p-8">
          <form onSubmit={handleSubmit} className="space-y-8">
            
            {/* Customer Selection */}
            <div>
              <h3 className="text-sm font-semibold text-[var(--color-text-main)] border-b pb-2 mb-4">Customer Details</h3>
              <div className="max-w-md">
                <label className="block text-sm font-medium text-[var(--color-text-main)] mb-1">
                  Select Customer <span className="text-red-500">*</span>
                </label>
                <select
                  value={customerId}
                  onChange={(e) => setCustomerId(e.target.value)}
                  className={`block w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-1 sm:text-sm
                    ${validationErrors.customerId 
                      ? 'border-[var(--color-danger)] focus:ring-[var(--color-danger)] focus:border-[var(--color-danger)]' 
                      : 'border-[var(--color-border)] focus:ring-[var(--color-primary)] focus:border-[var(--color-primary)]'
                    }`}
                  required
                >
                  <option value="" disabled>Select a customer...</option>
                  {customers.map(c => (
                    <option key={c.id} value={c.id}>{c.name} ({c.email})</option>
                  ))}
                </select>
                {validationErrors.customerId && (
                  <p className="mt-1 text-sm text-[var(--color-danger)]">{validationErrors.customerId[0]}</p>
                )}
              </div>
            </div>

            {/* Line Items */}
            <div>
              <div className="flex items-center justify-between border-b pb-2 mb-4">
                <h3 className="text-sm font-semibold text-[var(--color-text-main)]">Line Items</h3>
                <Button type="button" variant="secondary" onClick={handleAddItem} className="flex items-center gap-1.5 py-1 px-3 text-xs">
                  <Plus size={14} /> Add Product
                </Button>
              </div>

              {items.length === 0 ? (
                <div className="p-8 text-center bg-slate-50 border border-dashed border-[var(--color-border)] rounded-lg">
                  <p className="text-[var(--color-text-muted)] mb-3">No products added to this challan.</p>
                  <Button type="button" variant="secondary" onClick={handleAddItem}>
                    Add First Product
                  </Button>
                </div>
              ) : (
                <div className="space-y-4">
                  {items.map((item, index) => {
                    return (
                      <div key={index} className="flex flex-col sm:flex-row items-start sm:items-end gap-4 p-4 bg-slate-50 rounded-lg border border-[var(--color-border)] relative">
                        <div className="w-full sm:flex-1">
                          <label className="block text-xs font-medium text-[var(--color-text-muted)] mb-1">
                            Product
                          </label>
                          <select
                            value={item.productId}
                            onChange={(e) => handleItemChange(index, 'productId', e.target.value)}
                            className="block w-full px-3 py-2 border border-[var(--color-border)] rounded-md focus:outline-none focus:ring-1 focus:ring-[var(--color-primary)] focus:border-[var(--color-primary)] sm:text-sm bg-white"
                            required
                          >
                            <option value="" disabled>Select a product...</option>
                            {products.map(p => (
                              <option key={p.id} value={p.id}>
                                {p.name} - {p.sku} (Stock: {p.currentStock})
                              </option>
                            ))}
                          </select>
                        </div>
                        
                        <div className="w-full sm:w-32">
                          <Input
                            label="Quantity"
                            name={`quantity-${index}`}
                            type="number"
                            min={1}
                            value={item.quantity}
                            onChange={(e) => handleItemChange(index, 'quantity', e.target.value)}
                            placeholder="1"
                            required
                          />
                        </div>

                        <div className="hidden sm:block pb-1.5">
                          <Button type="button" variant="ghost" onClick={() => handleRemoveItem(index)} className="text-red-500 hover:bg-red-50 hover:text-red-700 px-2">
                            <Trash2 size={18} />
                          </Button>
                        </div>
                        
                        {/* Mobile remove button */}
                        <div className="sm:hidden absolute top-2 right-2">
                          <button type="button" onClick={() => handleRemoveItem(index)} className="p-1 text-red-500 rounded hover:bg-red-50">
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                  {validationErrors.items && (
                    <p className="mt-1 text-sm text-[var(--color-danger)]">{validationErrors.items[0]}</p>
                  )}
                </div>
              )}
            </div>

            <div className="flex justify-end gap-3 pt-4 border-t border-[var(--color-border)]">
              <Button 
                type="button" 
                variant="secondary" 
                onClick={() => navigate(ROUTES.CHALLANS)}
                disabled={isLoading}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={isLoading || items.length === 0}>
                {isLoading ? 'Saving...' : 'Save Draft'}
              </Button>
            </div>
          </form>
        </Card>
      </div>
    </>
  );
};
