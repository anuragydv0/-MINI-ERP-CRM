import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { PageHeader } from '../../components/layout/PageHeader';
import { Button } from '../../components/common/Button';
import { Input } from '../../components/common/Input';
import { Select } from '../../components/common/Select';
import { ROUTES } from '../../utils/constants';
import { useCustomer } from '../../hooks/useCustomer';
import type { CreateCustomerInput } from '../../types/customer';
import { CheckCircle, ArrowLeft } from 'lucide-react';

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
    if (submitData.followUpDate) {
      submitData.followUpDate = new Date(submitData.followUpDate).toISOString();
    }
    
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
        <div className="h-10 bg-surface-variant rounded w-1/3"></div>
        <div className="h-96 bg-surface-variant/50 rounded-xl w-full border border-outline-variant/30"></div>
      </div>
    );
  }

  return (
    <>
      <div className="mb-4">
        <button 
          onClick={() => navigate(isEditMode ? `${ROUTES.CUSTOMERS}/${id}` : ROUTES.CUSTOMERS)}
          className="flex items-center gap-2 text-label-md font-label-md text-secondary hover:text-primary transition-colors"
        >
          <ArrowLeft size={16} />
          {isEditMode ? "Back to Customer Details" : "Back to Customers"}
        </button>
      </div>

      <PageHeader 
        title={isEditMode ? "Edit Customer" : "New Customer"} 
        description={isEditMode ? "Update existing customer records" : "Add a new customer to the database"} 
      />

      <div className="max-w-4xl pb-10">
        {successMessage && (
          <div className="mb-6 p-4 bg-success-bg text-success border border-success/30 rounded-lg flex items-center gap-3 shadow-sm">
            <CheckCircle size={20} />
            <span className="font-body-md text-body-md font-medium">{successMessage}</span>
          </div>
        )}

        {error && !validationErrors && (
          <div className="mb-6 p-4 bg-error-container text-error border border-error/30 rounded-lg shadow-sm font-body-md text-body-md">
            {error}
          </div>
        )}

        <div className="bg-surface-container-lowest border border-outline-variant rounded-xl p-6 md:p-8 shadow-sm">
          <form onSubmit={handleSubmit} className="space-y-10">
            
            {/* Essential Info */}
            <div>
              <h3 className="text-title-lg font-title-lg font-bold text-on-surface border-b border-outline-variant pb-3 mb-6">Essential Information</h3>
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
              <h3 className="text-title-lg font-title-lg font-bold text-on-surface border-b border-outline-variant pb-3 mb-6">Business Details</h3>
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
              <h3 className="text-title-lg font-title-lg font-bold text-on-surface border-b border-outline-variant pb-3 mb-6">Tracking</h3>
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
                  <label className="block text-label-md font-label-md font-medium text-on-surface mb-1">
                    Notes
                  </label>
                  <textarea
                    name="notes"
                    value={formData.notes}
                    onChange={handleChange}
                    className="block w-full px-3 py-2 bg-surface-container-lowest border border-outline-variant rounded-md text-body-md font-body-md focus:outline-none focus:border-primary-container focus:ring-1 focus:ring-primary-container transition-all"
                    rows={4}
                    placeholder="Any additional notes..."
                  />
                  {validationErrors.notes && (
                    <p className="mt-1 text-sm font-body-sm text-error">{validationErrors.notes[0]}</p>
                  )}
                </div>
              </div>
            </div>

            <div className="flex justify-end gap-3 pt-6 border-t border-outline-variant">
              <Button 
                type="button" 
                variant="secondary" 
                onClick={() => navigate(isEditMode ? `${ROUTES.CUSTOMERS}/${id}` : ROUTES.CUSTOMERS)}
                disabled={isLoading}
              >
                Cancel
              </Button>
              <Button type="submit" variant="primary" disabled={isLoading} className="min-w-[140px]">
                {isLoading ? 'Saving...' : isEditMode ? 'Update Customer' : 'Create Customer'}
              </Button>
            </div>
          </form>
        </div>
      </div>
    </>
  );
};
