import React from 'react';
import { PageHeader } from '../../components/layout/PageHeader';
import { Card } from '../../components/common/Card';
import { Button } from '../../components/common/Button';
import { ArrowLeft, ArrowRight, AlertTriangle, CheckCircle } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { ROUTES } from '../../utils/constants';
import { useLowStock } from '../../hooks/useLowStock';
import { ErrorState } from '../../components/common/ErrorState';

export const LowStock: React.FC = () => {
  const navigate = useNavigate();
  const { products, isLoading, error, refresh } = useLowStock();

  return (
    <>
      <PageHeader 
        title="Low Stock Products" 
        description="Products that are at or below their minimum stock threshold" 
      >
        <Button variant="secondary" className="flex items-center gap-2" onClick={() => navigate(ROUTES.INVENTORY)}>
          <ArrowLeft size={16} />
          <span>Back to Inventory</span>
        </Button>
      </PageHeader>

      <Card className="border-0 shadow-sm ring-1 ring-red-200 overflow-hidden flex flex-col">
        <div className="p-4 border-b border-red-100 bg-red-50 flex items-center gap-3">
          <AlertTriangle className="text-red-600" size={20} />
          <h2 className="text-sm font-semibold text-red-800">Action Required</h2>
        </div>

        <div className="flex-1 overflow-auto bg-white">
          {error ? (
            <div className="p-8">
              <ErrorState title="Error Loading Low Stock Data" message={error} onRetry={refresh} />
            </div>
          ) : isLoading ? (
            <div className="p-6 space-y-4">
              {Array.from({ length: 3 }).map((_, i) => (
                <div key={i} className="animate-pulse flex items-center justify-between border-b pb-4">
                  <div>
                    <div className="h-4 bg-slate-200 rounded w-48 mb-2"></div>
                    <div className="h-3 bg-slate-100 rounded w-24"></div>
                  </div>
                  <div className="h-8 bg-slate-200 rounded w-28"></div>
                </div>
              ))}
            </div>
          ) : products.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 px-4">
              <div className="h-16 w-16 bg-green-50 rounded-full flex items-center justify-center mb-4">
                <CheckCircle className="text-green-500" size={32} />
              </div>
              <h3 className="text-lg font-medium text-[var(--color-text-main)] mb-1">All Clear!</h3>
              <p className="text-[var(--color-text-muted)] text-center max-w-sm">
                All products are sufficiently stocked. There are currently no items below their minimum stock threshold.
              </p>
            </div>
          ) : (
            <table className="min-w-full divide-y divide-[var(--color-border)]">
              <thead className="bg-slate-50 sticky top-0">
                <tr>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-semibold text-[var(--color-text-muted)] uppercase tracking-wider">
                    Product
                  </th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-semibold text-[var(--color-text-muted)] uppercase tracking-wider hidden sm:table-cell">
                    Warehouse
                  </th>
                  <th scope="col" className="px-6 py-3 text-right text-xs font-semibold text-[var(--color-text-muted)] uppercase tracking-wider">
                    Deficit
                  </th>
                  <th scope="col" className="px-6 py-3 text-right text-xs font-semibold text-[var(--color-text-muted)] uppercase tracking-wider">
                    Action
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--color-border)]">
                {products.map((product) => (
                  <tr key={product.id} className="hover:bg-red-50/30 transition-colors">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-medium text-[var(--color-text-main)]">{product.name}</div>
                      <div className="text-xs text-[var(--color-text-muted)] mt-1">SKU: {product.sku}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap hidden sm:table-cell">
                      <div className="text-sm text-[var(--color-text-main)]">{product.warehouse}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right">
                      <div className="flex flex-col items-end">
                        <span className="text-lg font-bold text-red-600 leading-none">
                          {product.currentStock}
                        </span>
                        <span className="text-[10px] text-[var(--color-text-muted)] uppercase mt-1">
                          Minimum: {product.minimumStock}
                        </span>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right">
                      <Button 
                        className="flex items-center gap-1.5 ml-auto text-xs py-1.5 px-3"
                        onClick={() => navigate(`${ROUTES.INVENTORY}/movements/${product.id}`)}
                      >
                        Stock IN <ArrowRight size={14} />
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </Card>
    </>
  );
};
