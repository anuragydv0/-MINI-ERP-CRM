import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { PageHeader } from '../../components/layout/PageHeader';
import { Button } from '../../components/common/Button';
import { ArrowLeft, ArrowDownCircle, ArrowUpCircle, Plus, Minus, CheckCircle, AlertCircle, PlusCircle, MinusCircle } from 'lucide-react';
import { ROUTES } from '../../utils/constants';
import { useStockMovements } from '../../hooks/useStockMovements';
import { useInventory } from '../../hooks/useInventory';
import { useProduct } from '../../hooks/useProduct';
import { ErrorState } from '../../components/common/ErrorState';
import { Modal } from '../../components/common/Modal';
import { Input } from '../../components/common/Input';
import { Can } from '../../components/auth/Can';

export const StockMovements: React.FC = () => {
  const { productId } = useParams<{ productId: string }>();
  const navigate = useNavigate();
  
  const { movements, isLoading: isLoadingMovements, error: movementsError, fetchMovements } = useStockMovements();
  const { product, isLoading: isLoadingProduct, error: productError, fetchProduct } = useProduct();
  const { stockIn, stockOut, isLoading: isOperationLoading, error: operationError, validationErrors } = useInventory();

  const [modalType, setModalType] = useState<'IN' | 'OUT' | null>(null);
  const [quantity, setQuantity] = useState<number | ''>('');
  const [reason, setReason] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  useEffect(() => {
    if (productId) {
      fetchProduct(productId);
      fetchMovements(productId);
    }
  }, [productId, fetchProduct, fetchMovements]);

  const handleCloseModal = () => {
    setModalType(null);
    setQuantity('');
    setReason('');
  };

  const handleSubmitOperation = async () => {
    if (!productId || typeof quantity !== 'number' || quantity <= 0) return;
    setSuccessMessage('');
    
    try {
      if (modalType === 'IN') {
        const result = await stockIn(productId, { quantity, reason });
        if (result) {
          setSuccessMessage(`Successfully added ${quantity} units to stock.`);
        }
      } else if (modalType === 'OUT') {
        const result = await stockOut(productId, { quantity, reason });
        if (result) {
          setSuccessMessage(`Successfully removed ${quantity} units from stock.`);
        }
      }
      
      handleCloseModal();
      // Refetch data to ensure backend is source of truth
      fetchProduct(productId);
      fetchMovements(productId);
      
      // Clear success message after 5 seconds
      setTimeout(() => setSuccessMessage(''), 5000);
    } catch (err) {
      // The hook handles populating operationError and validationErrors
    }
  };

  if (isLoadingProduct && !product) {
    return (
      <div className="p-8 space-y-6 max-w-4xl animate-pulse">
        <div className="h-10 bg-surface-variant rounded w-1/3"></div>
        <div className="h-40 bg-surface-variant/50 rounded-xl w-full border border-outline-variant/30"></div>
      </div>
    );
  }

  if (productError || !product) {
    return (
      <div className="p-8 w-full max-w-2xl mx-auto mt-12">
        <div className="bg-surface-container-lowest border border-outline-variant rounded-xl p-8 text-center shadow-sm">
          <div className="w-16 h-16 bg-error-container text-error rounded-full flex items-center justify-center mx-auto mb-4">
            <AlertCircle size={32} />
          </div>
          <h2 className="text-display-sm font-display-sm text-on-surface font-bold mb-2">Product Not Found</h2>
          <p className="text-body-lg font-body-lg text-secondary mb-8">
            {productError || "The requested product could not be found."}
          </p>
          <Button variant="secondary" onClick={() => navigate(ROUTES.INVENTORY)} className="mx-auto flex items-center gap-2">
            <ArrowLeft size={16} />
            Back to Inventory
          </Button>
        </div>
      </div>
    );
  }

  return (
    <>
      <div className="mb-4">
        <button 
          onClick={() => navigate(ROUTES.INVENTORY)}
          className="flex items-center gap-2 text-label-md font-label-md text-secondary hover:text-primary transition-colors"
        >
          <ArrowLeft size={16} />
          Back to Inventory
        </button>
      </div>

      <PageHeader 
        title="Stock Management" 
        description={`Manage inventory for ${product.name}`} 
      />

      <div className="space-y-6">
        {/* Success Feedback */}
        {successMessage && (
          <div className="p-4 bg-[#ECFDF5] text-[#059669] border border-[#059669]/20 rounded-lg flex items-center gap-3">
            <CheckCircle size={20} className="text-[#059669] flex-shrink-0" />
            <span className="font-medium font-body-md text-body-md">{successMessage}</span>
          </div>
        )}

        {/* Product Overview Card */}
        <div className="bg-surface-container-lowest border border-outline-variant rounded-xl shadow-sm p-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div>
              <h2 className="text-headline-sm font-headline-sm font-bold text-on-surface mb-1">{product.name}</h2>
              <div className="flex items-center gap-3 text-body-sm font-body-sm text-secondary">
                <span className="font-mono-sm">SKU: {product.sku}</span>
                <span className="px-1.5 py-0.5 bg-surface-container-high rounded text-xs">{product.warehouse}</span>
              </div>
            </div>
            
            <div className="flex items-center gap-8 bg-surface-container-low p-4 rounded-xl border border-outline-variant">
              <div>
                <p className="text-label-md font-label-md text-secondary uppercase tracking-wider mb-1">Current Stock</p>
                <div className="flex items-baseline gap-2">
                  <span className={`text-display-lg font-display-lg font-black ${product.currentStock === 0 ? 'text-error' : product.currentStock <= product.minimumStock ? 'text-tertiary-container' : 'text-on-surface'}`}>
                    {product.currentStock}
                  </span>
                  <span className="text-body-sm font-body-sm text-secondary font-medium">units</span>
                </div>
              </div>
              
              <div className="h-12 w-px bg-outline-variant"></div>
              
              <div className="flex flex-col gap-2">
                <Can permission="STOCK_IN">
                  <Button variant="primary" onClick={() => setModalType('IN')} className="flex items-center justify-center gap-2 py-1.5 px-3 h-8 text-label-md font-label-md w-full">
                    <Plus size={14} /> Stock IN
                  </Button>
                </Can>
                <Can permission="STOCK_OUT">
                  <Button onClick={() => setModalType('OUT')} variant="secondary" className="flex items-center justify-center gap-2 py-1.5 px-3 h-8 text-label-md font-label-md border-error/50 text-error hover:bg-error-container/50 w-full" disabled={product.currentStock === 0}>
                    <Minus size={14} /> Stock OUT
                  </Button>
                </Can>
              </div>
            </div>
          </div>
        </div>

        {/* Movement History */}
        <div className="bg-surface-container-lowest border border-outline-variant rounded-xl shadow-sm overflow-hidden flex flex-col min-h-[400px]">
          <div className="p-5 border-b border-outline-variant bg-surface-container-lowest">
            <h3 className="text-title-lg font-title-lg font-bold text-on-surface">Movement History</h3>
          </div>

          <div className="flex-1 overflow-x-auto custom-scrollbar bg-surface relative">
            {movementsError ? (
              <div className="p-8 h-full flex flex-col items-center justify-center">
                <ErrorState title="Error Loading History" message={movementsError} onRetry={() => fetchMovements(productId!)} />
              </div>
            ) : isLoadingMovements ? (
              <div className="p-6 space-y-4">
                {Array.from({ length: 4 }).map((_, i) => (
                  <div key={i} className="animate-pulse h-12 bg-surface-variant/50 rounded w-full border border-outline-variant/30"></div>
                ))}
              </div>
            ) : movements.length === 0 ? (
              <div className="py-12 text-center flex flex-col items-center justify-center h-full">
                <p className="text-body-lg text-secondary font-medium">No stock movements found for this product.</p>
              </div>
            ) : (
              <table className="w-full text-left border-collapse min-w-[700px]">
                <thead className="bg-surface-container-low sticky top-0">
                  <tr className="border-b border-outline-variant">
                    <th className="px-6 py-3 text-label-md font-label-md text-secondary font-semibold uppercase tracking-wider">
                      Type
                    </th>
                    <th className="px-6 py-3 text-label-md font-label-md text-secondary font-semibold uppercase tracking-wider">
                      Quantity
                    </th>
                    <th className="px-6 py-3 text-label-md font-label-md text-secondary font-semibold uppercase tracking-wider hidden sm:table-cell">
                      Reason
                    </th>
                    <th className="px-6 py-3 text-right text-label-md font-label-md text-secondary font-semibold uppercase tracking-wider">
                      Date
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-outline-variant">
                  {movements.map((movement) => (
                    <tr key={movement.id} className="hover:bg-surface-container-low/50 transition-colors">
                      <td className="px-6 py-4">
                        {movement.type === 'IN' ? (
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-[#ECFDF5] text-[#059669] uppercase tracking-wider border border-[#059669]/20">
                            <ArrowDownCircle size={12} /> STOCK IN
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-[#FEF2F2] text-[#DC2626] uppercase tracking-wider border border-[#DC2626]/20">
                            <ArrowUpCircle size={12} /> STOCK OUT
                          </span>
                        )}
                      </td>
                      <td className="px-6 py-4">
                        <span className={`text-body-md font-bold font-mono ${movement.type === 'IN' ? 'text-[#059669]' : 'text-[#DC2626]'}`}>
                          {movement.type === 'IN' ? '+' : '-'}{movement.quantity}
                        </span>
                      </td>
                      <td className="px-6 py-4 hidden sm:table-cell">
                        <div className="text-body-sm text-on-surface max-w-md truncate" title={movement.reason}>
                          {movement.reason}
                        </div>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <div className="text-body-sm font-medium text-on-surface">
                          {new Date(movement.createdAt).toLocaleDateString()}
                        </div>
                        <div className="text-xs text-secondary mt-0.5 font-mono">
                          {new Date(movement.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      </div>

      {/* Stock Operation Modal */}
      <Modal
        isOpen={modalType !== null}
        onClose={handleCloseModal}
        title={modalType === 'IN' ? 'Confirm Stock IN' : 'Confirm Stock OUT'}
        footer={
          <>
            <Button variant="secondary" onClick={handleCloseModal} disabled={isOperationLoading}>
              Cancel
            </Button>
            <Button 
              variant="primary" 
              onClick={handleSubmitOperation}
              disabled={isOperationLoading || !quantity || quantity <= 0 || !reason.trim()}
              isLoading={isOperationLoading}
              className={modalType === 'OUT' ? 'bg-error hover:bg-error/90' : ''}
            >
              Confirm {modalType === 'IN' ? 'Stock IN' : 'Stock OUT'}
            </Button>
          </>
        }
      >
        <div className="space-y-4">
          <div className={`flex items-start gap-4 p-4 rounded-lg border mb-2 ${modalType === 'IN' ? 'bg-primary-container/10 border-primary-container/30' : 'bg-error-container/10 border-error-container/30'}`}>
            <div className={`w-10 h-10 rounded-lg flex items-center justify-center border shrink-0 ${modalType === 'IN' ? 'bg-surface-container border-primary-container text-primary' : 'bg-surface-container border-error-container text-error/70'}`}>
              {modalType === 'IN' ? <PlusCircle size={20} /> : <MinusCircle size={20} />}
            </div>
            <div>
              <h4 className="text-body-md font-semibold text-on-surface">{product.name}</h4>
              <p className="text-body-sm text-secondary mt-1">
                Current Available Stock: <span className="font-bold font-mono">{product.currentStock}</span>
              </p>
              {modalType === 'OUT' && (
                <p className="text-xs text-error mt-2 font-medium">
                  This operation will reduce the available stock.
                </p>
              )}
            </div>
          </div>

          {operationError && !validationErrors.quantity && !validationErrors.reason && (
            <div className="p-3 bg-error-container text-on-error-container border border-error-container rounded-md text-body-sm">
              {operationError}
            </div>
          )}

          <div className="space-y-4 pt-2">
            <Input
              label="Quantity"
              name="quantity"
              type="number"
              min={1}
              value={quantity}
              onChange={(e) => setQuantity(e.target.value === '' ? '' : Number(e.target.value))}
              placeholder="Enter units..."
              required
              error={validationErrors.quantity?.[0]}
            />
            
            <div>
              <label className="block text-label-md font-label-md text-on-surface font-semibold mb-1">
                Reason / Reference <span className="text-error">*</span>
              </label>
              <textarea
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                className="block w-full px-3 py-2 border border-outline-variant rounded-md focus:outline-none focus:ring-1 focus:ring-primary focus:border-primary text-body-sm text-on-surface bg-surface"
                rows={3}
                placeholder={modalType === 'IN' ? "e.g., PO-1234 Received" : "e.g., Damaged goods removed"}
                required
              />
              {validationErrors.reason && (
                <p className="mt-1 text-label-md text-error">{validationErrors.reason[0]}</p>
              )}
            </div>
          </div>
        </div>
      </Modal>
    </>
  );
};
