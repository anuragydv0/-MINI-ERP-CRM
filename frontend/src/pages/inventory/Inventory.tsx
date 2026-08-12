import React, { useState, useEffect } from 'react';
import { PageHeader } from '../../components/layout/PageHeader';
import { Button } from '../../components/common/Button';
import { Pagination } from '../../components/common/Pagination';
import { ArrowRight, AlertTriangle, Search, Package, ServerCrash } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { ROUTES } from '../../utils/constants';
import { useProducts } from '../../hooks/useProducts';
import { ErrorState } from '../../components/common/ErrorState';
import type { Product } from '../../types/product';

export const Inventory: React.FC = () => {
  const navigate = useNavigate();
  const { products, meta, isLoading, error, handlePageChange, handleSearch, refresh } = useProducts();
  const [searchTerm, setSearchTerm] = useState('');

  // Debounce search
  useEffect(() => {
    const timer = setTimeout(() => {
      handleSearch(searchTerm);
    }, 400);
    return () => clearTimeout(timer);
  }, [searchTerm, handleSearch]);

  const getStockBadge = (product: Product) => {
    if (product.currentStock === 0) {
      return (
        <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-medium bg-[#FEF2F2] text-[#DC2626] border border-[#DC2626]/20">
          Out of Stock
        </span>
      );
    }
    if (product.currentStock <= product.minimumStock) {
      return (
        <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-medium bg-[#FFFBEB] text-[#D97706] border border-[#D97706]/20">
          Low Stock
        </span>
      );
    }
    return (
      <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-medium bg-[#ECFDF5] text-[#059669] border border-[#059669]/20">
        Optimal
      </span>
    );
  };

  const getStockRowClass = (product: Product) => {
    if (product.currentStock === 0) return 'bg-error-container/5 hover:bg-error-container/10';
    if (product.currentStock <= product.minimumStock) return 'bg-tertiary-container/5 hover:bg-tertiary-container/10';
    return 'hover:bg-surface-container-low/50';
  };

  const getProductIcon = (product: Product) => {
    if (product.currentStock === 0) {
      return <ServerCrash size={20} />;
    }
    if (product.currentStock <= product.minimumStock) {
      return <AlertTriangle size={20} />;
    }
    return <Package size={20} />;
  };

  return (
    <>
      <PageHeader 
        title="Inventory Overview" 
        description="Monitor stock levels and access stock operations" 
      >
        <Button className="flex items-center gap-2" variant="primary" onClick={() => navigate(`${ROUTES.INVENTORY}/low-stock`)}>
          <AlertTriangle size={16} />
          <span>View Low Stock</span>
        </Button>
      </PageHeader>

      <div className="bg-surface border border-outline-variant rounded-xl overflow-hidden shadow-sm flex flex-col w-full">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-surface p-4 border-b border-outline-variant">
          <div className="flex items-center gap-2 overflow-x-auto w-full sm:w-auto pb-2 sm:pb-0 custom-scrollbar">
            <button className="px-3 py-1.5 bg-surface-container-high text-on-surface rounded-md text-body-sm font-medium border border-transparent whitespace-nowrap">All Items</button>
          </div>
          <div className="relative w-full sm:w-64">
            <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 text-outline" size={18} />
            <input 
              className="w-full pl-9 pr-3 py-1.5 bg-surface border border-outline-variant rounded-md text-body-sm focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-all text-on-surface" 
              placeholder="Search items..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              type="text"
            />
          </div>
        </div>

        <div className="w-full overflow-x-auto custom-scrollbar">
          {error ? (
            <div className="p-8 h-full flex flex-col items-center justify-center">
              <ErrorState title="Error Loading Inventory" message={error} onRetry={refresh} />
            </div>
          ) : (
            <table className="w-full text-left border-collapse min-w-[800px]">
              <thead>
                <tr className="bg-surface-container-low border-b border-outline-variant">
                  <th className="px-6 py-4 text-label-md font-label-md text-secondary font-semibold uppercase tracking-wider w-[40%]">Item Details</th>
                  <th className="px-6 py-4 text-label-md font-label-md text-secondary font-semibold uppercase tracking-wider text-right w-[15%]">In Stock</th>
                  <th className="px-6 py-4 text-label-md font-label-md text-secondary font-semibold uppercase tracking-wider text-center w-[15%]">Status</th>
                  <th className="px-6 py-4 text-label-md font-label-md text-secondary font-semibold uppercase tracking-wider hidden sm:table-cell w-[15%]">Warehouse</th>
                  <th className="px-6 py-4 text-label-md font-label-md text-secondary font-semibold uppercase tracking-wider text-center w-[15%]">Operations</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-outline-variant bg-surface">
                {isLoading ? (
                  Array.from({ length: 5 }).map((_, i) => (
                    <tr key={i} className="animate-pulse">
                      <td className="px-6 py-4"><div className="h-4 bg-surface-variant rounded w-3/4 mb-2"></div><div className="h-3 bg-surface-variant/50 rounded w-1/2"></div></td>
                      <td className="px-6 py-4 text-right"><div className="h-5 bg-surface-variant rounded w-16 ml-auto mb-1"></div><div className="h-3 bg-surface-variant/50 rounded w-10 ml-auto"></div></td>
                      <td className="px-6 py-4 text-center"><div className="h-5 bg-surface-variant rounded-full w-16 mx-auto"></div></td>
                      <td className="px-6 py-4 hidden sm:table-cell"><div className="h-4 bg-surface-variant rounded w-20"></div></td>
                      <td className="px-6 py-4"><div className="h-8 bg-surface-variant rounded w-24 mx-auto"></div></td>
                    </tr>
                  ))
                ) : products.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-6 py-12 text-center">
                      <p className="text-body-lg font-medium text-on-surface">
                        {searchTerm ? "No products match your search." : "No products found in inventory."}
                      </p>
                      {searchTerm && (
                        <Button variant="secondary" onClick={() => setSearchTerm('')} className="mt-4">
                          Clear Search
                        </Button>
                      )}
                    </td>
                  </tr>
                ) : (
                  products.map((product) => (
                    <tr key={product.id} className={`${getStockRowClass(product)} transition-colors group`}>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-4">
                          <div className={`w-10 h-10 rounded-lg flex items-center justify-center border shrink-0 ${product.currentStock === 0 ? 'bg-error-container/20 border-error-container text-error' : 'bg-surface-container border-outline-variant text-secondary'}`}>
                            {getProductIcon(product)}
                          </div>
                          <div className="min-w-0 flex-1">
                            <p className={`text-body-md font-semibold truncate transition-colors cursor-pointer ${product.currentStock === 0 ? 'text-error/90 hover:text-error' : 'text-on-surface hover:text-primary'}`}>{product.name}</p>
                            <p className="text-label-md text-secondary font-mono-sm mt-0.5 truncate">SKU: {product.sku}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <p className={`text-title-md font-title-md font-bold ${product.currentStock === 0 ? 'text-error' : product.currentStock <= product.minimumStock ? 'text-tertiary-container' : 'text-on-surface'}`}>{product.currentStock}</p>
                        <p className="text-label-md text-secondary">Min: {product.minimumStock}</p>
                      </td>
                      <td className="px-6 py-4 text-center">
                        {getStockBadge(product)}
                      </td>
                      <td className="px-6 py-4 hidden sm:table-cell text-body-md text-on-surface truncate">
                        {product.warehouse}
                      </td>
                      <td className="px-6 py-4 text-center">
                        <Button 
                          variant="secondary" 
                          className="flex items-center justify-center gap-1.5 text-xs py-1.5 px-3 mx-auto border-outline-variant w-full max-w-[120px]"
                          onClick={() => navigate(`${ROUTES.INVENTORY}/movements/${product.id}`)}
                        >
                          Manage <ArrowRight size={14} />
                        </Button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          )}
        </div>
        
        {/* Pagination Footer */}
        {!isLoading && !error && meta && meta.totalPages > 1 && (
          <div className="px-4 py-3 border-t border-outline-variant bg-surface-container-lowest flex items-center justify-between">
            <p className="text-label-md text-secondary hidden sm:block">
              Showing {(meta.page - 1) * meta.limit + 1} to {Math.min(meta.page * meta.limit, meta.total)} of {meta.total} items
            </p>
            <div className="flex-1 flex justify-end">
              <Pagination 
                currentPage={meta.page}
                totalPages={meta.totalPages}
                onPageChange={handlePageChange}
              />
            </div>
          </div>
        )}
      </div>
    </>
  );
};
