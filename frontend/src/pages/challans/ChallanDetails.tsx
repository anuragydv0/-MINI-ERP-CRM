import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { PageHeader } from '../../components/layout/PageHeader';
import { Card } from '../../components/common/Card';
import { Button } from '../../components/common/Button';
import { CheckCircle, XCircle, Clock, FileText, User, ArrowLeft } from 'lucide-react';
import { ROUTES } from '../../utils/constants';
import { useChallan } from '../../hooks/useChallan';
import { ErrorState } from '../../components/common/ErrorState';
import { Badge } from '../../components/common/Badge';
import { ConfirmDialog } from '../../components/common/ConfirmDialog';
import type { ChallanStatus } from '../../types/challan';
import { Can } from '../../components/auth/Can';

export const ChallanDetails: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { challan, isLoading, error, fetchChallan, confirmChallan, cancelChallan } = useChallan();
  
  const [isConfirmDialogOpen, setIsConfirmDialogOpen] = useState(false);
  const [isCancelDialogOpen, setIsCancelDialogOpen] = useState(false);
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');

  useEffect(() => {
    if (id) {
      fetchChallan(id);
    }
  }, [id, fetchChallan]);

  const handleConfirm = async () => {
    if (!id) return;
    setIsTransitioning(true);
    setSuccessMessage('');
    try {
      const success = await confirmChallan(id);
      if (success) {
        setSuccessMessage('Challan confirmed successfully. Stock has been deducted.');
        setTimeout(() => setSuccessMessage(''), 5000);
      }
    } catch (err) {
      // The hook handles the error state, which we will display
    } finally {
      setIsTransitioning(false);
      setIsConfirmDialogOpen(false);
    }
  };

  const handleCancel = async () => {
    if (!id) return;
    setIsTransitioning(true);
    setSuccessMessage('');
    try {
      const success = await cancelChallan(id);
      if (success) {
        setSuccessMessage('Challan has been cancelled.');
        setTimeout(() => setSuccessMessage(''), 5000);
      }
    } catch (err) {
      // The hook handles the error state
    } finally {
      setIsTransitioning(false);
      setIsCancelDialogOpen(false);
    }
  };

  const getStatusBadge = (status: ChallanStatus) => {
    switch (status) {
      case 'DRAFT':
        return <Badge variant="warning" className="flex items-center gap-1.5 px-3 py-1 text-sm"><Clock size={14} /> DRAFT</Badge>;
      case 'CONFIRMED':
        return <Badge variant="success" className="flex items-center gap-1.5 px-3 py-1 text-sm"><CheckCircle size={14} /> CONFIRMED</Badge>;
      case 'CANCELLED':
        return <Badge variant="danger" className="flex items-center gap-1.5 px-3 py-1 text-sm"><XCircle size={14} /> CANCELLED</Badge>;
      default:
        return null;
    }
  };

  if (isLoading && !challan) {
    return (
      <div className="p-8 space-y-6 max-w-4xl animate-pulse">
        <div className="h-10 bg-slate-200 rounded w-1/3"></div>
        <div className="h-64 bg-slate-100 rounded-xl w-full"></div>
      </div>
    );
  }

  if (error && !challan) {
    return (
      <div className="p-8">
        <ErrorState 
          title="Challan Not Found" 
          message={error || "The requested challan could not be found."}
          onRetry={() => navigate(ROUTES.CHALLANS)}
        />
        <div className="mt-4 flex justify-center">
          <Button variant="secondary" onClick={() => navigate(ROUTES.CHALLANS)}>Back to Challans</Button>
        </div>
      </div>
    );
  }

  if (!challan) return null;

  return (
    <>
      <PageHeader 
        title={`Challan ${challan.challanNumber}`} 
        description="View sales details and manage fulfillment" 
      >
        <Button variant="secondary" className="flex items-center gap-2" onClick={() => navigate(ROUTES.CHALLANS)}>
          <ArrowLeft size={16} />
          <span>Back to List</span>
        </Button>
      </PageHeader>

      <div className="max-w-5xl space-y-6">
        {successMessage && (
          <div className="p-4 bg-green-50 text-green-700 border border-green-200 rounded-lg flex items-center gap-3">
            <CheckCircle size={20} className="text-green-600 flex-shrink-0" />
            <span className="font-medium">{successMessage}</span>
          </div>
        )}

        {/* Transition Error Banner */}
        {error && challan && (
          <div className="p-4 bg-red-50 text-red-700 border border-red-200 rounded-lg flex items-start gap-3">
            <XCircle size={20} className="text-red-600 flex-shrink-0 mt-0.5" />
            <div>
              <h4 className="font-bold text-red-800">Action Failed</h4>
              <p className="mt-1">{error}</p>
            </div>
          </div>
        )}

        <div className="flex flex-col md:flex-row gap-6">
          {/* Main Document Details */}
          <div className="flex-1 space-y-6">
            <Card className="border-0 shadow-sm ring-1 ring-[var(--color-border)] p-6 md:p-8">
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center border-b border-[var(--color-border)] pb-6 mb-6">
                <div>
                  <h2 className="text-2xl font-bold text-[var(--color-text-main)] flex items-center gap-2">
                    <FileText className="text-slate-400" /> 
                    {challan.challanNumber}
                  </h2>
                  <p className="text-sm text-[var(--color-text-muted)] mt-1">
                    Created: {new Date(challan.createdAt).toLocaleString()}
                  </p>
                </div>
                <div className="mt-4 sm:mt-0">
                  {getStatusBadge(challan.status)}
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-8">
                <div>
                  <h3 className="text-sm font-semibold text-[var(--color-text-muted)] uppercase tracking-wider mb-3 flex items-center gap-2">
                    <User size={16} /> Customer Information
                  </h3>
                  <div className="bg-slate-50 p-4 rounded-lg border border-[var(--color-border)]">
                    {/* For now we just have ID from the type, in a real app this would be populated by Prisma include */}
                    <p className="font-medium text-[var(--color-text-main)] truncate" title={challan.customerId}>
                      Customer ID: {challan.customerId}
                    </p>
                  </div>
                </div>
                
                <div>
                  <h3 className="text-sm font-semibold text-[var(--color-text-muted)] uppercase tracking-wider mb-3">
                    Summary Metrics
                  </h3>
                  <div className="bg-slate-50 p-4 rounded-lg border border-[var(--color-border)] flex justify-between items-center">
                    <span className="text-[var(--color-text-main)] font-medium">Total Quantity</span>
                    <span className="text-xl font-bold text-slate-800">{challan.totalQuantity} units</span>
                  </div>
                </div>
              </div>

              <div>
                <h3 className="text-lg font-semibold text-[var(--color-text-main)] mb-4">Line Items</h3>
                <div className="overflow-x-auto">
                  <table className="min-w-full divide-y divide-[var(--color-border)]">
                    <thead className="bg-slate-50">
                      <tr>
                        <th scope="col" className="px-4 py-3 text-left text-xs font-semibold text-[var(--color-text-muted)] uppercase">Product</th>
                        <th scope="col" className="px-4 py-3 text-left text-xs font-semibold text-[var(--color-text-muted)] uppercase">SKU</th>
                        <th scope="col" className="px-4 py-3 text-right text-xs font-semibold text-[var(--color-text-muted)] uppercase">Unit Price</th>
                        <th scope="col" className="px-4 py-3 text-right text-xs font-semibold text-[var(--color-text-muted)] uppercase">Quantity</th>
                        <th scope="col" className="px-4 py-3 text-right text-xs font-semibold text-[var(--color-text-muted)] uppercase">Total</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[var(--color-border)]">
                      {challan.items.map((item) => (
                        <tr key={item.id} className="hover:bg-slate-50/50">
                          <td className="px-4 py-3 text-sm font-medium text-[var(--color-text-main)]">{item.productName}</td>
                          <td className="px-4 py-3 text-sm text-[var(--color-text-muted)]">{item.sku}</td>
                          <td className="px-4 py-3 text-sm text-[var(--color-text-main)] text-right">₹{Number(item.unitPrice).toLocaleString()}</td>
                          <td className="px-4 py-3 text-sm font-bold text-[var(--color-text-main)] text-right">{item.quantity}</td>
                          <td className="px-4 py-3 text-sm font-bold text-slate-800 text-right">₹{Number(item.total).toLocaleString()}</td>
                        </tr>
                      ))}
                    </tbody>
                    <tfoot className="bg-slate-50 border-t-2 border-[var(--color-border)]">
                      <tr>
                        <td colSpan={4} className="px-4 py-4 text-right text-sm font-bold text-[var(--color-text-main)]">Grand Total</td>
                        <td className="px-4 py-4 text-right text-lg font-black text-slate-900">
                          ₹{challan.items.reduce((sum, item) => sum + Number(item.total), 0).toLocaleString()}
                        </td>
                      </tr>
                    </tfoot>
                  </table>
                </div>
              </div>
            </Card>
          </div>

          {/* Action Sidebar */}
          {challan.status === 'DRAFT' && (
            <div className="w-full md:w-80">
              <Card className="border-0 shadow-sm ring-1 ring-[var(--color-border)] p-6 sticky top-6">
                <h3 className="text-base font-bold text-[var(--color-text-main)] mb-2 border-b pb-2">Actions</h3>
                <p className="text-sm text-[var(--color-text-muted)] mb-6">
                  Review the challan details. Confirming will finalize the sale and deduct inventory stock.
                </p>
                <div className="flex flex-col gap-3">
                  <Can permission="CHALLANS_CONFIRM">
                    <Button 
                      className="w-full flex justify-center items-center gap-2 py-2.5" 
                      onClick={() => setIsConfirmDialogOpen(true)}
                    >
                      <CheckCircle size={18} /> Confirm Challan
                    </Button>
                  </Can>
                  <Can permission="CHALLANS_CANCEL">
                    <Button 
                      variant="danger" 
                      className="w-full flex justify-center items-center gap-2 py-2.5 bg-white text-red-600 border border-red-200 hover:bg-red-50 hover:border-red-300" 
                      onClick={() => setIsCancelDialogOpen(true)}
                    >
                      <XCircle size={18} /> Cancel Draft
                    </Button>
                  </Can>
                </div>
              </Card>
            </div>
          )}
        </div>
      </div>

      <ConfirmDialog 
        isOpen={isConfirmDialogOpen}
        title="Confirm Challan?"
        message={`Are you sure you want to confirm Challan ${challan.challanNumber}? This will deduct stock from inventory and mark the sale as finalized. This action cannot be reversed.`}
        confirmText="Confirm"
        cancelText="Cancel"
        onConfirm={handleConfirm}
        onClose={() => setIsConfirmDialogOpen(false)}
        isLoading={isTransitioning}
      />

      <ConfirmDialog 
        isOpen={isCancelDialogOpen}
        title="Cancel Draft?"
        message="Are you sure you want to cancel this draft challan? It will be marked as cancelled."
        confirmText="Cancel Challan"
        cancelText="Keep Draft"
        onConfirm={handleCancel}
        onClose={() => setIsCancelDialogOpen(false)}
        isLoading={isTransitioning}
        isWarning={true}
      />
    </>
  );
};
