import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { PageHeader } from '../../components/layout/PageHeader';
import { Card } from '../../components/common/Card';
import { Button } from '../../components/common/Button';
import { ArrowLeft, ArrowDownCircle, ArrowUpCircle, AlertCircle, Plus, Minus, CheckCircle } from 'lucide-react';
import { ROUTES } from '../../utils/constants';
import { useStockMovements } from '../../hooks/useStockMovements';
import { useInventory } from '../../hooks/useInventory';
import { useProduct } from '../../hooks/useProduct';
import { ErrorState } from '../../components/common/ErrorState';
import { Badge } from '../../components/common/Badge';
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
        <div className="h-10 bg-slate-200 rounded w-1/3"></div>
        <div className="h-40 bg-slate-100 rounded-xl w-full"></div>
      </div>
    );
  }

  if (productError || !product) {
    return (
      <div className="p-8">
        <ErrorState 
          title="Product Not Found" 
          message={productError || "The requested product could not be found."}
          onRetry={() => navigate(ROUTES.INVENTORY)}
        />
        <div className="mt-4 flex justify-center">
          <Button variant="secondary" onClick={() => navigate(ROUTES.INVENTORY)}>Back to Inventory</Button>
        </div>
      </div>
    );
  }

  return (
    <>
      <PageHeader 
        title="Stock Management" 
        description={`Manage inventory for ${product.name}`} 
      >
        <Button variant="secondary" className="flex items-center gap-2" onClick={() => navigate(ROUTES.INVENTORY)}>
          <ArrowLeft size={16} />
          <span>Back to Inventory</span>
        </Button>
      </PageHeader>

      <div className="space-y-6">
        {/* Success Feedback */}
        {successMessage && (
          <div className="p-4 bg-green-50 text-green-700 border border-green-200 rounded-lg flex items-center gap-3">
            <CheckCircle size={20} className="text-green-600 flex-shrink-0" />
            <span className="font-medium">{successMessage}</span>
          </div>
        )}

        {/* Product Overview Card */}
        <Card className="border-0 shadow-sm ring-1 ring-[var(--color-border)] p-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div>
              <h2 className="text-xl font-bold text-[var(--color-text-main)] mb-1">{product.name}</h2>
              <div className="flex items-center gap-3 text-sm text-[var(--color-text-muted)]">
                <span>SKU: {product.sku}</span>
                <span className="px-1.5 py-0.5 bg-slate-100 rounded text-xs">{product.warehouse}</span>
              </div>
            </div>
            
            <div className="flex items-center gap-8 bg-slate-50 p-4 rounded-xl border border-[var(--color-border)]">
              <div>
                <p className="text-xs text-[var(--color-text-muted)] uppercase tracking-wider font-semibold mb-1">Current Stock</p>
                <div className="flex items-baseline gap-2">
                  <span className={`text-3xl font-black ${product.currentStock === 0 ? 'text-red-600' : product.currentStock <= product.minimumStock ? 'text-amber-600' : 'text-slate-800'}`}>
                    {product.currentStock}
                  </span>
                  <span className="text-sm text-slate-500 font-medium">units</span>
                </div>
              </div>
              
              <div className="h-12 w-px bg-slate-200"></div>
              
              <div className="flex flex-col gap-2">
                <Can permission="STOCK_IN">
                  <Button onClick={() => setModalType('IN')} className="flex items-center justify-center gap-2 py-1.5 px-3 h-8">
                    <Plus size={14} /> Stock IN
                  </Button>
                </Can>
                <Can permission="STOCK_OUT">
                  <Button onClick={() => setModalType('OUT')} variant="danger" className="flex items-center justify-center gap-2 py-1.5 px-3 h-8" disabled={product.currentStock === 0}>
                    <Minus size={14} /> Stock OUT
                  </Button>
                </Can>
              </div>
            </div>
          </div>
        </Card>

        {/* Movement History */}
        <Card className="border-0 shadow-sm ring-1 ring-[var(--color-border)] overflow-hidden flex flex-col">
          <div className="p-5 border-b border-[var(--color-border)] bg-white">
            <h3 className="text-lg font-semibold text-[var(--color-text-main)]">Movement History</h3>
          </div>

          <div className="flex-1 overflow-auto bg-slate-50/50">
            {movementsError ? (
              <div className="p-8">
                <ErrorState title="Error Loading History" message={movementsError} onRetry={() => fetchMovements(productId!)} />
              </div>
            ) : isLoadingMovements ? (
              <div className="p-6 space-y-4">
                {Array.from({ length: 4 }).map((_, i) => (
                  <div key={i} className="animate-pulse h-12 bg-slate-200 rounded w-full"></div>
                ))}
              </div>
            ) : movements.length === 0 ? (
              <div className="py-12 text-center">
                <p className="text-[var(--color-text-muted)] font-medium">No stock movements found for this product.</p>
              </div>
            ) : (
              <table className="min-w-full divide-y divide-[var(--color-border)]">
                <thead className="bg-slate-50">
                  <tr>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-semibold text-[var(--color-text-muted)] uppercase tracking-wider">
                      Type
                    </th>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-semibold text-[var(--color-text-muted)] uppercase tracking-wider">
                      Quantity
                    </th>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-semibold text-[var(--color-text-muted)] uppercase tracking-wider hidden sm:table-cell">
                      Reason
                    </th>
                    <th scope="col" className="px-6 py-3 text-right text-xs font-semibold text-[var(--color-text-muted)] uppercase tracking-wider">
                      Date
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-[var(--color-border)]">
                  {movements.map((movement) => (
                    <tr key={movement.id} className="hover:bg-slate-50 transition-colors">
                      <td className="px-6 py-4 whitespace-nowrap">
                        {movement.type === 'IN' ? (
                          <Badge variant="success" className="flex w-fit items-center gap-1.5"><ArrowDownCircle size={12} /> STOCK IN</Badge>
                        ) : (
                          <Badge variant="danger" className="flex w-fit items-center gap-1.5"><ArrowUpCircle size={12} /> STOCK OUT</Badge>
                        )}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`text-sm font-bold ${movement.type === 'IN' ? 'text-green-700' : 'text-red-700'}`}>
                          {movement.type === 'IN' ? '+' : '-'}{movement.quantity}
                        </span>
                      </td>
                      <td className="px-6 py-4 hidden sm:table-cell">
                        <div className="text-sm text-[var(--color-text-main)] max-w-md truncate" title={movement.reason}>
                          {movement.reason}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-right">
                        <div className="text-sm text-[var(--color-text-main)]">
                          {new Date(movement.createdAt).toLocaleDateString()}
                        </div>
                        <div className="text-xs text-[var(--color-text-muted)] mt-0.5">
                          {new Date(movement.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </Card>
      </div>

      {/* Stock Operation Modal */}
      <Modal
        isOpen={modalType !== null}
        onClose={handleCloseModal}
        title={modalType === 'IN' ? 'Confirm Stock IN' : 'Confirm Stock OUT'}
        footer={
          <>
            <Button variant="ghost" onClick={handleCloseModal} disabled={isOperationLoading}>
              Cancel
            </Button>
            <Button 
              variant={modalType === 'IN' ? 'primary' : 'danger'} 
              onClick={handleSubmitOperation}
              disabled={isOperationLoading || !quantity || quantity <= 0 || !reason.trim()}
              isLoading={isOperationLoading}
            >
              Confirm {modalType === 'IN' ? 'Stock IN' : 'Stock OUT'}
            </Button>
          </>
        }
      >
        <div className="space-y-4">
          <div className="flex items-start gap-4 p-4 bg-slate-50 rounded-lg border border-[var(--color-border)] mb-2">
            <AlertCircle size={24} className="text-blue-600 flex-shrink-0 mt-0.5" />
            <div>
              <h4 className="text-sm font-semibold text-slate-800">Product: {product.name}</h4>
              <p className="text-sm text-slate-600 mt-1">
                Current Available Stock: <span className="font-bold">{product.currentStock}</span>
              </p>
              {modalType === 'OUT' && (
                <p className="text-xs text-amber-600 mt-2 font-medium">
                  This operation will reduce the available stock.
                </p>
              )}
            </div>
          </div>

          {operationError && !validationErrors.quantity && !validationErrors.reason && (
            <div className="p-3 bg-red-50 text-red-700 border border-red-200 rounded-md text-sm">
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
              <label className="block text-sm font-medium text-[var(--color-text-main)] mb-1">
                Reason / Reference <span className="text-red-500">*</span>
              </label>
              <textarea
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                className="block w-full px-3 py-2 border border-[var(--color-border)] rounded-md focus:outline-none focus:ring-1 focus:ring-[var(--color-primary)] focus:border-[var(--color-primary)] sm:text-sm"
                rows={3}
                placeholder={modalType === 'IN' ? "e.g., PO-1234 Received" : "e.g., Damaged goods removed"}
                required
              />
              {validationErrors.reason && (
                <p className="mt-1 text-sm text-[var(--color-danger)]">{validationErrors.reason[0]}</p>
              )}
            </div>
          </div>
        </div>
      </Modal>
    </>
  );
};
