import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { PageHeader } from '../../components/layout/PageHeader';
import { Card } from '../../components/common/Card';
import { Button } from '../../components/common/Button';
import { Input } from '../../components/common/Input';
import { Select } from '../../components/common/Select';
import { ROUTES } from '../../utils/constants';
import { useCustomer } from '../../hooks/useCustomer';
import type { CreateCustomerInput } from '../../types/customer';
import { CheckCircle } from 'lucide-react';

export const CustomerForm: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const isEditMode = Boolean(id);
  const navigate = useNavigate();
  
  const { 
    customer, 
    isLoading, 
    error, 
    validationErrors, 
    fetchCustomer, 
    createCustomer, 
    updateCustomer 
  } = useCustomer();

  const [formData, setFormData] = useState<CreateCustomerInput>({
    name: '',
    mobile: '',
    email: '',
    businessName: '',
    gstNumber: '',
    customerType: 'RETAIL',
    address: '',
    status: 'ACTIVE',
    followUpDate: '',
    notes: ''
  });

  const [successMessage, setSuccessMessage] = useState('');

  useEffect(() => {
    if (isEditMode && id) {
      fetchCustomer(id).then(data => {
        if (data) {
          setFormData({
            name: data.name,
            mobile: data.mobile,
            email: data.email || '',
            businessName: data.businessName || '',
            gstNumber: data.gstNumber || '',
            customerType: data.customerType,
            address: data.address,
            status: data.status,
            followUpDate: data.followUpDate ? data.followUpDate.split('T')[0] : '', // simple date format for date input
            notes: data.notes || ''
          });
        }
      });
    }
  }, [id, isEditMode, fetchCustomer]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSuccessMessage('');
    
    // Formatting data for backend if needed
    const submitData = { ...formData };
    
    try {
      if (isEditMode && id) {
        await updateCustomer(id, submitData);
        setSuccessMessage('Customer updated successfully');
        setTimeout(() => navigate(`${ROUTES.CUSTOMERS}/${id}`), 1500);
      } else {
        const newCustomer = await createCustomer(submitData);
        if (newCustomer) {
          setSuccessMessage('Customer created successfully');
          setTimeout(() => navigate(`${ROUTES.CUSTOMERS}/${newCustomer.id}`), 1500);
        }
      }
    } catch (err) {
      // The hook will populate validationErrors and error state
    }
  };

  if (isLoading && isEditMode && !customer) {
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
        title={isEditMode ? "Edit Customer" : "New Customer"} 
        description={isEditMode ? "Update existing customer records" : "Add a new customer to the database"} 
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
              <h3 className="text-sm font-semibold text-[var(--color-text-main)] border-b pb-2 mb-4">Essential Information</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <Input
                  label="Customer Name"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  placeholder="e.g. John Doe"
                  required
                  error={validationErrors.name?.[0]}
                />
                <Input
                  label="Mobile Number"
                  name="mobile"
                  value={formData.mobile}
                  onChange={handleChange}
                  placeholder="10-digit mobile number"
                  required
                  error={validationErrors.mobile?.[0]}
                />
                <Input
                  label="Email Address"
                  name="email"
                  type="email"
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="Optional email"
                  error={validationErrors.email?.[0]}
                />
                <Select
                  label="Customer Type"
                  name="customerType"
                  value={formData.customerType}
                  onChange={handleChange}
                  error={validationErrors.customerType?.[0]}
                  options={[
                    { value: 'RETAIL', label: 'Retail' },
                    { value: 'WHOLESALE', label: 'Wholesale' },
                    { value: 'DISTRIBUTOR', label: 'Distributor' }
                  ]}
                />
              </div>
            </div>

            {/* Business Details */}
            <div>
              <h3 className="text-sm font-semibold text-[var(--color-text-main)] border-b pb-2 mb-4">Business Details</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <Input
                  label="Business Name"
                  name="businessName"
                  value={formData.businessName}
                  onChange={handleChange}
                  placeholder="Optional business name"
                  error={validationErrors.businessName?.[0]}
                />
                <Input
                  label="GST Number"
                  name="gstNumber"
                  value={formData.gstNumber}
                  onChange={handleChange}
                  placeholder="Optional GST"
                  error={validationErrors.gstNumber?.[0]}
                />
                <div className="md:col-span-2">
                  <Input
                    label="Full Address"
                    name="address"
                    value={formData.address}
                    onChange={handleChange}
                    placeholder="Complete physical address"
                    required
                    error={validationErrors.address?.[0]}
                  />
                </div>
              </div>
            </div>

            {/* Status & Follow up */}
            <div>
              <h3 className="text-sm font-semibold text-[var(--color-text-main)] border-b pb-2 mb-4">Tracking</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <Select
                  label="Status"
                  name="status"
                  value={formData.status}
                  onChange={handleChange}
                  error={validationErrors.status?.[0]}
                  options={[
                    { value: 'LEAD', label: 'Lead' },
                    { value: 'ACTIVE', label: 'Active' },
                    { value: 'INACTIVE', label: 'Inactive' }
                  ]}
                />
                <Input
                  label="Follow-up Date"
                  name="followUpDate"
                  type="date"
                  value={formData.followUpDate}
                  onChange={handleChange}
                  error={validationErrors.followUpDate?.[0]}
                />
                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-[var(--color-text-main)] mb-1">
                    Notes
                  </label>
                  <textarea
                    name="notes"
                    value={formData.notes}
                    onChange={handleChange}
                    className="block w-full px-3 py-2 border border-[var(--color-border)] rounded-md focus:outline-none focus:ring-1 focus:ring-[var(--color-primary)] focus:border-[var(--color-primary)] sm:text-sm"
                    rows={4}
                    placeholder="Any additional notes..."
                  />
                  {validationErrors.notes && (
                    <p className="mt-1 text-sm text-[var(--color-danger)]">{validationErrors.notes[0]}</p>
                  )}
                </div>
              </div>
            </div>

            <div className="flex justify-end gap-3 pt-4 border-t border-[var(--color-border)]">
              <Button 
                type="button" 
                variant="secondary" 
                onClick={() => navigate(isEditMode ? `${ROUTES.CUSTOMERS}/${id}` : ROUTES.CUSTOMERS)}
                disabled={isLoading}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={isLoading}>
                {isLoading ? 'Saving...' : isEditMode ? 'Update Customer' : 'Create Customer'}
              </Button>
            </div>
          </form>
        </Card>
      </div>
    </>
  );
};
