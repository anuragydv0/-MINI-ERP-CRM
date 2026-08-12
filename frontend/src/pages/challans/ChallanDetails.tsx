import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { PageHeader } from '../../components/layout/PageHeader';
import { Button } from '../../components/common/Button';
import { CheckCircle, XCircle, Clock, User, ArrowLeft, Receipt } from 'lucide-react';
import { ROUTES } from '../../utils/constants';
import { useChallan } from '../../hooks/useChallan';
import { ErrorState } from '../../components/common/ErrorState';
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
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-label-md font-bold bg-[#FFFBEB] text-[#D97706] uppercase tracking-wider border border-[#D97706]/20">
            <Clock size={14} /> DRAFT
          </span>
        );
      case 'CONFIRMED':
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-label-md font-bold bg-[#ECFDF5] text-[#059669] uppercase tracking-wider border border-[#059669]/20">
            <CheckCircle size={14} /> CONFIRMED
          </span>
        );
      case 'CANCELLED':
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-label-md font-bold bg-[#FEF2F2] text-[#DC2626] uppercase tracking-wider border border-[#DC2626]/20">
            <XCircle size={14} /> CANCELLED
          </span>
        );
      default:
        return null;
    }
  };

  if (isLoading && !challan) {
    return (
      <div className="p-8 space-y-6 max-w-5xl animate-pulse">
        <div className="h-10 bg-surface-variant rounded w-1/3"></div>
        <div className="h-64 bg-surface-container-low border border-outline-variant rounded-xl w-full"></div>
      </div>
    );
  }

  if (error && !challan) {
    return (
      <div className="p-8 h-full flex flex-col items-center justify-center">
        <ErrorState 
          title="Challan Not Found" 
          message={error || "The requested challan could not be found."}
          onRetry={() => navigate(ROUTES.CHALLANS)}
        />
        <div className="mt-6 flex justify-center">
          <Button variant="secondary" onClick={() => navigate(ROUTES.CHALLANS)}>Back to Challans</Button>
        </div>
      </div>
    );
  }

  if (!challan) return null;

  return (
    <>
      <div className="mb-4">
        <button 
          onClick={() => navigate(ROUTES.CHALLANS)}
          className="flex items-center gap-2 text-label-md font-label-md text-secondary hover:text-primary transition-colors"
        >
          <ArrowLeft size={16} />
          Back to List
        </button>
      </div>

      <PageHeader 
        title={`Challan ${challan.challanNumber}`} 
        description="View sales details and manage fulfillment" 
      />

      <div className="max-w-5xl space-y-6">
        {successMessage && (
          <div className="p-4 bg-[#ECFDF5] text-[#059669] border border-[#059669]/20 rounded-lg flex items-center gap-3">
            <CheckCircle size={20} className="text-[#059669] flex-shrink-0" />
            <span className="font-medium font-body-md text-body-md">{successMessage}</span>
          </div>
        )}

        {/* Transition Error Banner */}
        {error && challan && (
          <div className="p-4 bg-error-container text-on-error-container border border-error-container rounded-lg flex items-start gap-3">
            <XCircle size={20} className="text-error flex-shrink-0 mt-0.5" />
            <div>
              <h4 className="font-bold font-title-sm text-title-sm">Action Failed</h4>
              <p className="mt-1 text-body-sm">{error}</p>
            </div>
          </div>
        )}

        <div className="flex flex-col md:flex-row gap-6">
          {/* Main Document Details */}
          <div className="flex-1 space-y-6">
            <div className="bg-surface border border-outline-variant rounded-xl shadow-sm overflow-hidden">
              <div className="p-6 md:p-8">
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center border-b border-outline-variant pb-6 mb-6">
                  <div>
                    <h2 className="text-display-sm font-display-sm font-bold text-on-surface flex items-center gap-2">
                      <Receipt className="text-secondary" size={28} /> 
                      {challan.challanNumber}
                    </h2>
                    <p className="text-body-sm text-secondary mt-1">
                      Created: {new Date(challan.createdAt).toLocaleString()}
                    </p>
                  </div>
                  <div className="mt-4 sm:mt-0">
                    {getStatusBadge(challan.status)}
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
                  <div>
                    <h3 className="text-label-md font-label-md font-semibold text-secondary uppercase tracking-wider mb-3 flex items-center gap-2">
                      <User size={16} /> Customer Information
                    </h3>
                    <div className="bg-surface-container-lowest p-4 rounded-xl border border-outline-variant">
                      {/* For now we just have ID from the type, in a real app this would be populated by Prisma include */}
                      <p className="text-body-md font-semibold text-on-surface truncate" title={challan.customerId}>
                        Customer ID: {challan.customerId}
                      </p>
                    </div>
                  </div>
                  
                  <div>
                    <h3 className="text-label-md font-label-md font-semibold text-secondary uppercase tracking-wider mb-3">
                      Summary Metrics
                    </h3>
                    <div className="bg-surface-container-lowest p-4 rounded-xl border border-outline-variant flex justify-between items-center h-[58px]">
                      <span className="text-body-md font-medium text-secondary">Total Quantity</span>
                      <span className="text-title-lg font-title-lg font-bold text-on-surface">{challan.totalQuantity} units</span>
                    </div>
                  </div>
                </div>

                <div>
                  <h3 className="text-title-md font-title-md font-semibold text-on-surface mb-4">Line Items</h3>
                  <div className="overflow-x-auto rounded-xl border border-outline-variant">
                    <table className="min-w-full text-left divide-y divide-outline-variant">
                      <thead className="bg-surface-container-low">
                        <tr>
                          <th className="px-4 py-3 text-label-md font-label-md font-semibold text-secondary uppercase tracking-wider">Product</th>
                          <th className="px-4 py-3 text-label-md font-label-md font-semibold text-secondary uppercase tracking-wider">SKU</th>
                          <th className="px-4 py-3 text-right text-label-md font-label-md font-semibold text-secondary uppercase tracking-wider">Unit Price</th>
                          <th className="px-4 py-3 text-right text-label-md font-label-md font-semibold text-secondary uppercase tracking-wider">Quantity</th>
                          <th className="px-4 py-3 text-right text-label-md font-label-md font-semibold text-secondary uppercase tracking-wider">Total</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-outline-variant bg-surface">
                        {challan.items.map((item) => (
                          <tr key={item.id} className="hover:bg-surface-container-low/50">
                            <td className="px-4 py-3 text-body-md font-medium text-on-surface">{item.productName}</td>
                            <td className="px-4 py-3 text-body-sm text-secondary">{item.sku}</td>
                            <td className="px-4 py-3 text-body-md font-medium text-on-surface text-right">₹{Number(item.unitPrice).toLocaleString()}</td>
                            <td className="px-4 py-3 text-body-md font-bold text-on-surface text-right">{item.quantity}</td>
                            <td className="px-4 py-3 text-body-md font-bold text-on-surface text-right">₹{Number(item.total).toLocaleString()}</td>
                          </tr>
                        ))}
                      </tbody>
                      <tfoot className="bg-surface-container-low border-t border-outline-variant">
                        <tr>
                          <td colSpan={4} className="px-4 py-4 text-right text-title-sm font-bold text-secondary uppercase tracking-wider">Grand Total</td>
                          <td className="px-4 py-4 text-right text-headline-sm font-black text-on-surface">
                            ₹{challan.items.reduce((sum, item) => sum + Number(item.total), 0).toLocaleString()}
                          </td>
                        </tr>
                      </tfoot>
                    </table>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Action Sidebar */}
          {challan.status === 'DRAFT' && (
            <div className="w-full md:w-80">
              <div className="bg-surface border border-outline-variant rounded-xl shadow-sm p-6 sticky top-6">
                <h3 className="text-title-sm font-title-sm font-bold text-on-surface mb-2 border-b border-outline-variant pb-2">Actions</h3>
                <p className="text-body-sm text-secondary mb-6">
                  Review the challan details. Confirming will finalize the sale and deduct inventory stock.
                </p>
                <div className="flex flex-col gap-3">
                  <Can permission="CHALLANS_CONFIRM">
                    <Button 
                      variant="primary"
                      className="w-full flex justify-center items-center gap-2 py-2.5" 
                      onClick={() => setIsConfirmDialogOpen(true)}
                    >
                      <CheckCircle size={18} /> Confirm Challan
                    </Button>
                  </Can>
                  <Can permission="CHALLANS_CANCEL">
                    <Button 
                      variant="danger" 
                      className="w-full flex justify-center items-center gap-2 py-2.5 bg-surface text-error border border-error-container hover:bg-error-container hover:border-error-container" 
                      onClick={() => setIsCancelDialogOpen(true)}
                    >
                      <XCircle size={18} /> Cancel Draft
                    </Button>
                  </Can>
                </div>
              </div>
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
