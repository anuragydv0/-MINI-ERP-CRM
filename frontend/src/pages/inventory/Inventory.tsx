import React, { useState, useEffect } from 'react';
import { PageHeader } from '../../components/layout/PageHeader';
import { Card } from '../../components/common/Card';
import { Button } from '../../components/common/Button';
import { SearchInput } from '../../components/common/SearchInput';
import { Pagination } from '../../components/common/Pagination';
import { ArrowRight, AlertTriangle } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { ROUTES } from '../../utils/constants';
import { useProducts } from '../../hooks/useProducts';
import { Badge } from '../../components/common/Badge';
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

  const getStockStatus = (product: Product) => {
    if (product.currentStock === 0) {
      return <Badge variant="danger">Out of Stock</Badge>;
    }
    if (product.currentStock <= product.minimumStock) {
      return <Badge variant="warning">Low Stock</Badge>;
    }
    return <Badge variant="success">In Stock</Badge>;
  };

  return (
    <>
      <PageHeader 
        title="Inventory Overview" 
        description="Monitor stock levels and access stock operations" 
      >
        <Button className="flex items-center gap-2" variant="secondary" onClick={() => navigate(`${ROUTES.INVENTORY}/low-stock`)}>
          <AlertTriangle size={16} className="text-amber-600" />
          <span>View Low Stock</span>
        </Button>
      </PageHeader>

      <Card className="border-0 shadow-sm ring-1 ring-[var(--color-border)] overflow-hidden flex flex-col h-full">
        <div className="p-4 border-b border-[var(--color-border)] bg-white flex justify-between items-center">
          <div className="w-full max-w-sm">
            <SearchInput 
              value={searchTerm} 
              onChange={setSearchTerm} 
              placeholder="Search products by name or SKU..." 
            />
          </div>
        </div>

        <div className="flex-1 overflow-auto">
          {error ? (
            <div className="p-8">
              <ErrorState title="Error Loading Inventory" message={error} onRetry={refresh} />
            </div>
          ) : (
            <table className="min-w-full divide-y divide-[var(--color-border)]">
              <thead className="bg-slate-50 sticky top-0 z-10 shadow-sm">
                <tr>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-semibold text-[var(--color-text-muted)] uppercase tracking-wider">
                    Product Info
                  </th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-semibold text-[var(--color-text-muted)] uppercase tracking-wider hidden sm:table-cell">
                    Warehouse
                  </th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-semibold text-[var(--color-text-muted)] uppercase tracking-wider hidden lg:table-cell">
                    Status
                  </th>
                  <th scope="col" className="px-6 py-3 text-right text-xs font-semibold text-[var(--color-text-muted)] uppercase tracking-wider">
                    Stock Levels
                  </th>
                  <th scope="col" className="px-6 py-3 text-right text-xs font-semibold text-[var(--color-text-muted)] uppercase tracking-wider">
                    Operations
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-[var(--color-border)]">
                {isLoading ? (
                  Array.from({ length: 5 }).map((_, i) => (
                    <tr key={i} className="animate-pulse">
                      <td className="px-6 py-4"><div className="h-4 bg-slate-200 rounded w-3/4 mb-2"></div><div className="h-3 bg-slate-100 rounded w-1/2"></div></td>
                      <td className="px-6 py-4 hidden sm:table-cell"><div className="h-4 bg-slate-200 rounded w-20"></div></td>
                      <td className="px-6 py-4 hidden lg:table-cell"><div className="h-5 bg-slate-200 rounded-full w-20"></div></td>
                      <td className="px-6 py-4 text-right"><div className="h-5 bg-slate-200 rounded w-16 ml-auto mb-1"></div><div className="h-3 bg-slate-100 rounded w-10 ml-auto"></div></td>
                      <td className="px-6 py-4 text-right"><div className="h-8 bg-slate-200 rounded w-28 ml-auto"></div></td>
                    </tr>
                  ))
                ) : products.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-6 py-12 text-center">
                      <p className="text-[var(--color-text-main)] font-medium">
                        {searchTerm ? "No products match your search." : "No products found in inventory."}
                      </p>
                      {searchTerm && (
                        <Button variant="ghost" onClick={() => setSearchTerm('')} className="mt-4">
                          Clear Search
                        </Button>
                      )}
                    </td>
                  </tr>
                ) : (
                  products.map((product) => (
                    <tr key={product.id} className="hover:bg-slate-50 transition-colors">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm font-medium text-[var(--color-text-main)] truncate max-w-[200px]">{product.name}</div>
                        <div className="text-xs text-[var(--color-text-muted)] mt-1">SKU: {product.sku}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap hidden sm:table-cell">
                        <div className="text-sm text-[var(--color-text-main)]">{product.warehouse}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap hidden lg:table-cell">
                        {getStockStatus(product)}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-right">
                        <div className={`text-sm font-bold ${product.currentStock === 0 ? 'text-red-600' : product.currentStock <= product.minimumStock ? 'text-amber-600' : 'text-[var(--color-text-main)]'}`}>
                          {product.currentStock}
                        </div>
                        <div className="text-[10px] text-[var(--color-text-muted)] uppercase">/ {product.minimumStock} min</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-right">
                        <Button 
                          variant="secondary" 
                          className="flex items-center gap-1.5 ml-auto text-xs py-1.5 px-3"
                          onClick={() => navigate(`${ROUTES.INVENTORY}/movements/${product.id}`)}
                        >
                          Manage Stock <ArrowRight size={14} />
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
          <div className="p-4 border-t border-[var(--color-border)] bg-slate-50 flex items-center justify-between">
            <div className="text-sm text-[var(--color-text-muted)] hidden sm:block">
              Showing <span className="font-medium">{(meta.page - 1) * meta.limit + 1}</span> to <span className="font-medium">{Math.min(meta.page * meta.limit, meta.total)}</span> of <span className="font-medium">{meta.total}</span> results
            </div>
            <Pagination 
              currentPage={meta.page}
              totalPages={meta.totalPages}
              onPageChange={handlePageChange}
            />
          </div>
        )}
      </Card>
    </>
  );
};
