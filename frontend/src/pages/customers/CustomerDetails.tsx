import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { PageHeader } from '../../components/layout/PageHeader';
import { Card } from '../../components/common/Card';
import { Button } from '../../components/common/Button';
import { Edit2, Trash2, MapPin, Phone, Mail, Building, FileText, Calendar } from 'lucide-react';
import { ROUTES } from '../../utils/constants';
import { useCustomer } from '../../hooks/useCustomer';
import { ErrorState } from '../../components/common/ErrorState';
import { Badge } from '../../components/common/Badge';
import { ConfirmDialog } from '../../components/common/ConfirmDialog';
import { Can } from '../../components/auth/Can';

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

  if (isLoading && !customer) {
    return (
      <div className="p-8 space-y-6 max-w-4xl animate-pulse">
        <div className="h-10 bg-slate-200 rounded w-1/3"></div>
        <div className="h-64 bg-slate-100 rounded-xl w-full"></div>
      </div>
    );
  }

  if (error || !customer) {
    return (
      <div className="p-8">
        <ErrorState 
          title="Customer Not Found" 
          message={error || "The requested customer could not be found or you don't have permission to view it."}
          onRetry={() => navigate(ROUTES.CUSTOMERS)}
        />
        <div className="mt-4 flex justify-center">
          <Button variant="secondary" onClick={() => navigate(ROUTES.CUSTOMERS)}>Back to Customers</Button>
        </div>
      </div>
    );
  }

  return (
    <>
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
            <Button variant="danger" onClick={() => setIsDeleteDialogOpen(true)} className="flex items-center gap-2">
              <Trash2 size={16} />
              <span>Delete</span>
            </Button>
          </Can>
        </div>
      </PageHeader>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-2 border-0 shadow-sm ring-1 ring-[var(--color-border)] p-6">
          <h2 className="text-lg font-semibold text-[var(--color-text-main)] mb-6 border-b pb-2">Contact Information</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-y-6 gap-x-4">
            <div className="flex items-start gap-3">
              <Phone className="text-slate-400 mt-0.5" size={18} />
              <div>
                <p className="text-xs text-[var(--color-text-muted)] uppercase tracking-wider font-semibold">Mobile</p>
                <p className="text-sm text-[var(--color-text-main)] font-medium mt-1">{customer.mobile}</p>
              </div>
            </div>
            
            <div className="flex items-start gap-3">
              <Mail className="text-slate-400 mt-0.5" size={18} />
              <div>
                <p className="text-xs text-[var(--color-text-muted)] uppercase tracking-wider font-semibold">Email</p>
                <p className="text-sm text-[var(--color-text-main)] font-medium mt-1">{customer.email || '—'}</p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <MapPin className="text-slate-400 mt-0.5" size={18} />
              <div>
                <p className="text-xs text-[var(--color-text-muted)] uppercase tracking-wider font-semibold">Address</p>
                <p className="text-sm text-[var(--color-text-main)] font-medium mt-1 whitespace-pre-wrap">{customer.address}</p>
              </div>
            </div>
            
            <div className="flex items-start gap-3">
              <Building className="text-slate-400 mt-0.5" size={18} />
              <div>
                <p className="text-xs text-[var(--color-text-muted)] uppercase tracking-wider font-semibold">Business Name</p>
                <p className="text-sm text-[var(--color-text-main)] font-medium mt-1">{customer.businessName || '—'}</p>
              </div>
            </div>
            
            <div className="flex items-start gap-3">
              <FileText className="text-slate-400 mt-0.5" size={18} />
              <div>
                <p className="text-xs text-[var(--color-text-muted)] uppercase tracking-wider font-semibold">GST Number</p>
                <p className="text-sm text-[var(--color-text-main)] font-medium mt-1">{customer.gstNumber || '—'}</p>
              </div>
            </div>
          </div>
        </Card>

        <div className="space-y-6">
          <Card className="border-0 shadow-sm ring-1 ring-[var(--color-border)] p-6">
            <h2 className="text-lg font-semibold text-[var(--color-text-main)] mb-6 border-b pb-2">Status & Tags</h2>
            <div className="space-y-4">
              <div>
                <p className="text-xs text-[var(--color-text-muted)] uppercase tracking-wider font-semibold mb-2">Customer Status</p>
                <Badge variant={customer.status === 'ACTIVE' ? 'success' : customer.status === 'INACTIVE' ? 'danger' : 'warning'}>
                  {customer.status}
                </Badge>
              </div>
              
              <div>
                <p className="text-xs text-[var(--color-text-muted)] uppercase tracking-wider font-semibold mb-2">Customer Type</p>
                <Badge variant="default">{customer.customerType}</Badge>
              </div>
              
              {customer.followUpDate && (
                <div className="flex items-center gap-2 text-sm text-blue-700 bg-blue-50 p-3 rounded-lg border border-blue-100">
                  <Calendar size={16} />
                  <span>Follow-up: <strong>{new Date(customer.followUpDate).toLocaleDateString()}</strong></span>
                </div>
              )}
            </div>
          </Card>
          
          <Card className="border-0 shadow-sm ring-1 ring-[var(--color-border)] p-6">
            <h2 className="text-lg font-semibold text-[var(--color-text-main)] mb-4 border-b pb-2">Notes</h2>
            {customer.notes ? (
              <p className="text-sm text-[var(--color-text-main)] whitespace-pre-wrap">{customer.notes}</p>
            ) : (
              <p className="text-sm text-[var(--color-text-muted)] italic">No additional notes.</p>
            )}
          </Card>
        </div>
      </div>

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
