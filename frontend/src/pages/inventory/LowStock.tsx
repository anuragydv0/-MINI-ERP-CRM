import React from 'react';
import { PageHeader } from '../../components/layout/PageHeader';
import { Button } from '../../components/common/Button';
import { ArrowLeft, ArrowRight, AlertTriangle, CheckCircle, ServerCrash } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { ROUTES } from '../../utils/constants';
import { useLowStock } from '../../hooks/useLowStock';
import { ErrorState } from '../../components/common/ErrorState';

export const LowStock: React.FC = () => {
  const navigate = useNavigate();
  const { products, isLoading, error, refresh } = useLowStock();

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
        title="Low Stock Products" 
        description="Products that are at or below their minimum stock threshold" 
      />

      <div className="bg-surface border border-outline-variant rounded-xl overflow-hidden shadow-sm flex flex-col h-[calc(100vh-220px)] min-h-[400px]">
        <div className="p-4 border-b border-outline-variant bg-tertiary-container/5 flex items-center gap-3">
          <div className="p-1.5 bg-tertiary-container/10 text-tertiary-container rounded-md">
            <AlertTriangle size={20} />
          </div>
          <h2 className="text-title-md font-title-md font-semibold text-tertiary-container">Action Required</h2>
        </div>

        <div className="flex-1 overflow-x-auto custom-scrollbar bg-surface relative">
          {error ? (
            <div className="p-8 h-full flex flex-col items-center justify-center">
              <ErrorState title="Error Loading Low Stock Data" message={error} onRetry={refresh} />
            </div>
          ) : isLoading ? (
            <div className="p-6 space-y-4">
              {Array.from({ length: 3 }).map((_, i) => (
                <div key={i} className="animate-pulse flex items-center justify-between border-b border-outline-variant pb-4">
                  <div>
                    <div className="h-4 bg-surface-variant rounded w-48 mb-2"></div>
                    <div className="h-3 bg-surface-variant/50 rounded w-24"></div>
                  </div>
                  <div className="h-8 bg-surface-variant rounded w-28"></div>
                </div>
              ))}
            </div>
          ) : products.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 px-4 h-full">
              <div className="h-16 w-16 bg-[#ECFDF5] rounded-full flex items-center justify-center mb-4">
                <CheckCircle className="text-[#059669]" size={32} />
              </div>
              <h3 className="text-title-lg font-title-lg font-medium text-on-surface mb-1">All Clear!</h3>
              <p className="text-body-md text-secondary text-center max-w-sm">
                All products are sufficiently stocked. There are currently no items below their minimum stock threshold.
              </p>
            </div>
          ) : (
            <table className="w-full text-left border-collapse min-w-[700px]">
              <thead className="bg-surface-container-low sticky top-0 z-10">
                <tr className="border-b border-outline-variant">
                  <th className="px-4 py-3 text-label-md font-label-md text-secondary font-semibold uppercase tracking-wider">
                    Product
                  </th>
                  <th className="px-4 py-3 text-label-md font-label-md text-secondary font-semibold uppercase tracking-wider hidden sm:table-cell">
                    Warehouse
                  </th>
                  <th className="px-4 py-3 text-right text-label-md font-label-md text-secondary font-semibold uppercase tracking-wider">
                    Deficit
                  </th>
                  <th className="px-4 py-3 text-right text-label-md font-label-md text-secondary font-semibold uppercase tracking-wider">
                    Action
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-outline-variant">
                {products.map((product) => (
                  <tr key={product.id} className="hover:bg-tertiary-container/5 transition-colors group">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <div className={`w-10 h-10 rounded-lg flex items-center justify-center border shrink-0 ${product.currentStock === 0 ? 'bg-error-container/10 border-error-container text-error/70' : 'bg-tertiary-container/10 border-tertiary-container/30 text-tertiary-container'}`}>
                          {product.currentStock === 0 ? <ServerCrash size={20} /> : <AlertTriangle size={20} />}
                        </div>
                        <div className="min-w-0">
                          <p className={`text-body-md font-semibold truncate transition-colors cursor-pointer ${product.currentStock === 0 ? 'text-error/90 hover:text-error' : 'text-on-surface hover:text-primary'}`}>{product.name}</p>
                          <p className="text-label-md text-secondary font-mono-sm mt-0.5 truncate">SKU: {product.sku}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 hidden sm:table-cell text-body-md text-on-surface">
                      {product.warehouse}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="flex flex-col items-end">
                        <span className={`text-display-sm font-display-sm font-bold leading-none ${product.currentStock === 0 ? 'text-error' : 'text-tertiary-container'}`}>
                          {product.currentStock}
                        </span>
                        <span className="text-label-md text-secondary mt-1">
                          Minimum: {product.minimumStock}
                        </span>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <Button 
                        variant="primary"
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
      </div>
    </>
  );
};
