import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { PageHeader } from '../../components/layout/PageHeader';
import { Button } from '../../components/common/Button';
import { Edit2, Trash2, MapPin, Phone, Mail, Building, FileText, Calendar, ArrowLeft, AlertCircle } from 'lucide-react';
import { ROUTES } from '../../utils/constants';
import { useCustomer } from '../../hooks/useCustomer';
import { ConfirmDialog } from '../../components/common/ConfirmDialog';
import { Can } from '../../components/auth/Can';
import { CustomerFollowUps } from '../../components/followups/CustomerFollowUps';

export const CustomerDetails: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { customer, isLoading, error, fetchCustomer, deleteCustomer } = useCustomer();
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    if (id) {
      fetchCustomer(id);
    }
  }, [id, fetchCustomer]);

  const handleDelete = async () => {
    if (!id) return;
    setIsDeleting(true);
    try {
      await deleteCustomer(id);
      navigate(ROUTES.CUSTOMERS);
    } catch (error) {
      // hook manages error state
    } finally {
      setIsDeleting(false);
      setIsDeleteDialogOpen(false);
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'ACTIVE': 
        return <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold bg-success-bg text-success border border-success/20 uppercase tracking-wider">ACTIVE</span>;
      case 'INACTIVE': 
        return <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold bg-error-container text-on-error-container border border-error/20 uppercase tracking-wider">INACTIVE</span>;
      case 'LEAD': 
        return <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold bg-warning-bg text-warning border border-warning/20 uppercase tracking-wider">LEAD</span>;
      default: 
        return <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold bg-surface-variant text-on-surface-variant border border-outline-variant uppercase tracking-wider">{status}</span>;
    }
  };

  if (isLoading && !customer) {
    return (
      <div className="p-8 space-y-6 w-full animate-pulse">
        <div className="h-10 bg-surface-variant rounded w-1/3"></div>
        <div className="h-64 bg-surface-variant/50 rounded-xl w-full border border-outline-variant/30"></div>
      </div>
    );
  }

  if (error || !customer) {
    return (
      <div className="p-8 w-full max-w-2xl mx-auto mt-12">
        <div className="bg-surface-container-lowest border border-outline-variant rounded-xl p-8 text-center shadow-sm">
          <div className="w-16 h-16 bg-error-container text-error rounded-full flex items-center justify-center mx-auto mb-4">
            <AlertCircle size={32} />
          </div>
          <h2 className="text-display-sm font-display-sm text-on-surface font-bold mb-2">Customer Not Found</h2>
          <p className="text-body-lg font-body-lg text-secondary mb-8">
            {error || "The requested customer could not be found or you don't have permission to view it."}
          </p>
          <Button variant="secondary" onClick={() => navigate(ROUTES.CUSTOMERS)} className="mx-auto flex items-center gap-2">
            <ArrowLeft size={16} />
            Back to Customers
          </Button>
        </div>
      </div>
    );
  }

  return (
    <>
      <div className="mb-4">
        <button 
          onClick={() => navigate(ROUTES.CUSTOMERS)}
          className="flex items-center gap-2 text-label-md font-label-md text-secondary hover:text-primary transition-colors"
        >
          <ArrowLeft size={16} />
          Back to Customers
        </button>
      </div>

      <PageHeader 
        title={customer.name} 
        description={customer.businessName || "Customer Details"} 
      >
        <div className="flex items-center gap-3">
          <Can permission="CUSTOMERS_UPDATE">
            <Button variant="secondary" onClick={() => navigate(`${ROUTES.CUSTOMERS}/${id}/edit`)} className="flex items-center gap-2">
              <Edit2 size={16} />
              <span>Edit</span>
            </Button>
          </Can>
          <Can permission="CUSTOMERS_DELETE">
            <Button variant="secondary" onClick={() => setIsDeleteDialogOpen(true)} className="flex items-center gap-2 text-error border-error/50 hover:bg-error-container/50">
              <Trash2 size={16} />
              <span>Delete</span>
            </Button>
          </Can>
        </div>
      </PageHeader>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-unit-lg items-start">
        <div className="lg:col-span-2 bg-surface-container-lowest border border-outline-variant rounded-xl shadow-sm overflow-hidden">
          <div className="p-5 border-b border-outline-variant bg-surface-container-lowest">
            <h2 className="text-title-lg font-title-lg font-bold text-on-surface">Contact Information</h2>
          </div>
          <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-y-8 gap-x-6">
            <div className="flex items-start gap-4">
              <div className="w-10 h-10 rounded-full bg-primary-container/10 flex items-center justify-center text-primary flex-shrink-0">
                <Phone size={20} />
              </div>
              <div>
                <p className="text-label-md font-label-md text-secondary uppercase tracking-wider mb-1">Mobile</p>
                <p className="text-body-lg font-body-lg text-on-surface font-medium">{customer.mobile}</p>
              </div>
            </div>
            
            <div className="flex items-start gap-4">
              <div className="w-10 h-10 rounded-full bg-primary-container/10 flex items-center justify-center text-primary flex-shrink-0">
                <Mail size={20} />
              </div>
              <div>
                <p className="text-label-md font-label-md text-secondary uppercase tracking-wider mb-1">Email</p>
                <p className="text-body-lg font-body-lg text-on-surface font-medium">{customer.email || '—'}</p>
              </div>
            </div>

            <div className="flex items-start gap-4">
              <div className="w-10 h-10 rounded-full bg-primary-container/10 flex items-center justify-center text-primary flex-shrink-0">
                <MapPin size={20} />
              </div>
              <div>
                <p className="text-label-md font-label-md text-secondary uppercase tracking-wider mb-1">Address</p>
                <p className="text-body-lg font-body-lg text-on-surface font-medium whitespace-pre-wrap leading-relaxed">{customer.address}</p>
              </div>
            </div>
            
            <div className="flex items-start gap-4">
              <div className="w-10 h-10 rounded-full bg-primary-container/10 flex items-center justify-center text-primary flex-shrink-0">
                <Building size={20} />
              </div>
              <div>
                <p className="text-label-md font-label-md text-secondary uppercase tracking-wider mb-1">Business Name</p>
                <p className="text-body-lg font-body-lg text-on-surface font-medium">{customer.businessName || '—'}</p>
              </div>
            </div>
            
            <div className="flex items-start gap-4">
              <div className="w-10 h-10 rounded-full bg-primary-container/10 flex items-center justify-center text-primary flex-shrink-0">
                <FileText size={20} />
              </div>
              <div>
                <p className="text-label-md font-label-md text-secondary uppercase tracking-wider mb-1">GST Number</p>
                <p className="text-body-lg font-body-lg text-on-surface font-medium uppercase">{customer.gstNumber || '—'}</p>
              </div>
            </div>
          </div>
        </div>

        <div className="flex flex-col gap-unit-lg w-full">
          <div className="bg-surface-container-lowest border border-outline-variant rounded-xl shadow-sm overflow-hidden">
            <div className="p-5 border-b border-outline-variant bg-surface-container-lowest">
              <h2 className="text-title-lg font-title-lg font-bold text-on-surface">Status & Tags</h2>
            </div>
            <div className="p-6 space-y-6">
              <div>
                <p className="text-label-md font-label-md text-secondary uppercase tracking-wider mb-3">Customer Status</p>
                {getStatusBadge(customer.status)}
              </div>
              
              <div>
                <p className="text-label-md font-label-md text-secondary uppercase tracking-wider mb-3">Customer Type</p>
                <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-surface-variant text-on-surface-variant">
                  {customer.customerType}
                </span>
              </div>
              
              {customer.followUpDate && (
                <div>
                  <p className="text-label-md font-label-md text-secondary uppercase tracking-wider mb-3">Follow-up Date</p>
                  <div className="flex items-center gap-3 text-body-md font-body-md text-info bg-info-bg p-3 rounded-lg border border-info/20">
                    <Calendar size={18} />
                    <span className="font-medium">{new Date(customer.followUpDate).toLocaleDateString()}</span>
                  </div>
                </div>
              )}
            </div>
          </div>
          
          <div className="bg-surface-container-lowest border border-outline-variant rounded-xl shadow-sm overflow-hidden">
            <div className="p-5 border-b border-outline-variant bg-surface-container-lowest">
              <h2 className="text-title-lg font-title-lg font-bold text-on-surface">Notes</h2>
            </div>
            <div className="p-6">
              {customer.notes ? (
                <p className="text-body-md font-body-md text-on-surface whitespace-pre-wrap leading-relaxed">{customer.notes}</p>
              ) : (
                <p className="text-body-md font-body-md text-secondary italic">No additional notes.</p>
              )}
            </div>
          </div>
        </div>
      </div>

      {id && <CustomerFollowUps customerId={id} />}

      <ConfirmDialog 
        isOpen={isDeleteDialogOpen}
        title="Delete Customer?"
        message={`Are you sure you want to delete ${customer.name}? This action cannot be undone and will fail if the customer has existing challans.`}
        confirmText="Delete"
        cancelText="Cancel"
        onConfirm={handleDelete}
        onClose={() => setIsDeleteDialogOpen(false)}
        isLoading={isDeleting}
        isWarning={true}
      />
    </>
  );
};
