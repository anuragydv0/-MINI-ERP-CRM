import React, { useState } from 'react';
import { PageHeader } from '../../components/layout/PageHeader';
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
      <div className="mb-4">
        <button 
          onClick={() => navigate(ROUTES.CHALLANS)}
          className="flex items-center gap-2 text-label-md font-label-md text-secondary hover:text-primary transition-colors"
        >
          <ArrowLeft size={16} />
          Back to Challans
        </button>
      </div>

      <PageHeader 
        title="Create Challan" 
        description="Draft a new sales challan" 
      />

      <div className="max-w-4xl mx-auto">
        {successMessage && (
          <div className="mb-6 p-4 bg-[#ECFDF5] text-[#059669] border border-[#059669]/20 rounded-lg flex items-center gap-3">
            <CheckCircle size={20} className="text-[#059669] flex-shrink-0" />
            <span className="font-medium font-body-md text-body-md">{successMessage}</span>
          </div>
        )}

        {error && !validationErrors.items && !validationErrors.customerId && (
          <div className="mb-6 p-4 bg-error-container text-on-error-container border border-error-container rounded-lg text-body-sm">
            {error}
          </div>
        )}

        <div className="bg-surface border border-outline-variant rounded-xl shadow-sm overflow-hidden">
          <form onSubmit={handleSubmit} className="divide-y divide-outline-variant">
            
            {/* Customer Selection */}
            <div className="p-6 md:p-8">
              <h3 className="text-title-md font-title-md font-semibold text-on-surface mb-6">Customer Details</h3>
              <div className="max-w-md">
                <label className="block text-label-md font-label-md text-on-surface font-semibold mb-1">
                  Select Customer <span className="text-error">*</span>
                </label>
                <select
                  value={customerId}
                  onChange={(e) => setCustomerId(e.target.value)}
                  className={`block w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-1 text-body-sm bg-surface text-on-surface
                    ${validationErrors.customerId 
                      ? 'border-error focus:ring-error focus:border-error' 
                      : 'border-outline-variant focus:ring-primary focus:border-primary'
                    }`}
                  required
                >
                  <option value="" disabled>Select a customer...</option>
                  {customers.map(c => (
                    <option key={c.id} value={c.id}>{c.name} ({c.email})</option>
                  ))}
                </select>
                {validationErrors.customerId && (
                  <p className="mt-1 text-label-md text-error">{validationErrors.customerId[0]}</p>
                )}
              </div>
            </div>

            {/* Line Items */}
            <div className="p-6 md:p-8 bg-surface-container-lowest">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-title-md font-title-md font-semibold text-on-surface">Line Items</h3>
                <Button type="button" variant="secondary" onClick={handleAddItem} className="flex items-center gap-1.5 py-1.5 px-3 text-xs">
                  <Plus size={14} /> Add Product
                </Button>
              </div>

              {items.length === 0 ? (
                <div className="p-12 text-center bg-surface border border-dashed border-outline-variant rounded-xl">
                  <p className="text-body-md text-secondary mb-4">No products added to this challan.</p>
                  <Button type="button" variant="secondary" onClick={handleAddItem}>
                    Add First Product
                  </Button>
                </div>
              ) : (
                <div className="space-y-4">
                  {items.map((item, index) => {
                    return (
                      <div key={index} className="flex flex-col sm:flex-row items-start sm:items-end gap-4 p-5 bg-surface rounded-xl border border-outline-variant relative shadow-sm group">
                        <div className="w-full sm:flex-1">
                          <label className="block text-label-md font-label-md text-secondary font-semibold mb-1.5">
                            Product
                          </label>
                          <select
                            value={item.productId}
                            onChange={(e) => handleItemChange(index, 'productId', e.target.value)}
                            className="block w-full px-3 py-2 border border-outline-variant rounded-md focus:outline-none focus:ring-1 focus:ring-primary focus:border-primary text-body-sm bg-surface text-on-surface"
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

                        <div className="hidden sm:block pb-1">
                          <Button type="button" variant="ghost" onClick={() => handleRemoveItem(index)} className="text-error hover:bg-error-container hover:text-error px-2.5 py-2">
                            <Trash2 size={18} />
                          </Button>
                        </div>
                        
                        {/* Mobile remove button */}
                        <div className="sm:hidden absolute top-3 right-3">
                          <button type="button" onClick={() => handleRemoveItem(index)} className="p-1.5 text-error rounded hover:bg-error-container">
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                  {validationErrors.items && (
                    <p className="mt-2 text-label-md text-error">{validationErrors.items[0]}</p>
                  )}
                </div>
              )}
            </div>

            <div className="flex justify-end gap-3 p-6 md:p-8 bg-surface">
              <Button 
                type="button" 
                variant="secondary" 
                onClick={() => navigate(ROUTES.CHALLANS)}
                disabled={isLoading}
              >
                Cancel
              </Button>
              <Button type="submit" variant="primary" disabled={isLoading || items.length === 0}>
                {isLoading ? 'Saving...' : 'Save Draft'}
              </Button>
            </div>
          </form>
        </div>
      </div>
    </>
  );
};
