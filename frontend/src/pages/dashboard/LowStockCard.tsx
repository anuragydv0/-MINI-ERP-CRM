import React from 'react';
import { Card } from '../../components/common/Card';
import type { Product } from '../../types/product';
import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { ROUTES } from '../../utils/constants';

interface LowStockCardProps {
  products: Product[];
  isLoading: boolean;
  error?: string;
}

export const LowStockCard: React.FC<LowStockCardProps> = ({ products, isLoading, error }) => {
  return (
    <Card className="border-0 shadow-sm ring-1 ring-[var(--color-border)] flex flex-col h-full">
      <div className="p-6 border-b border-[var(--color-border)] flex justify-between items-center">
        <div>
          <h2 className="text-lg font-semibold text-[var(--color-text-main)] flex items-center gap-2">
            Low Stock Alerts
            {products.length > 0 && !isLoading && (
              <span className="bg-amber-100 text-amber-700 text-xs font-bold px-2 py-0.5 rounded-full">
                {products.length}
              </span>
            )}
          </h2>
          <p className="text-sm text-[var(--color-text-muted)] mt-1">Products below minimum threshold</p>
        </div>
        <Link 
          to={ROUTES.INVENTORY} 
          className="text-sm font-medium text-[var(--color-primary)] hover:text-blue-700 flex items-center gap-1"
        >
          View all <ArrowRight size={16} />
        </Link>
      </div>
      
      <div className="flex-1 overflow-auto p-0">
        {isLoading ? (
          <div className="p-6 space-y-4">
            {[1, 2, 3].map(i => (
              <div key={i} className="flex justify-between items-center border-b border-slate-100 pb-4 last:border-0 last:pb-0 animate-pulse">
                <div className="space-y-2">
                  <div className="h-4 w-32 bg-slate-200 rounded"></div>
                  <div className="h-3 w-20 bg-slate-100 rounded"></div>
                </div>
                <div className="h-6 w-16 bg-slate-200 rounded-full"></div>
              </div>
            ))}
          </div>
        ) : error ? (
          <div className="p-6 text-center text-[var(--color-danger)] bg-red-50 m-4 rounded-lg">
            {error}
          </div>
        ) : products.length === 0 ? (
          <div className="p-10 flex flex-col items-center justify-center text-center h-full">
            <div className="w-12 h-12 bg-green-100 text-green-600 rounded-full flex items-center justify-center mb-3">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>
            </div>
            <p className="text-[var(--color-text-main)] font-medium">All good!</p>
            <p className="text-sm text-[var(--color-text-muted)] mt-1">All products are sufficiently stocked.</p>
          </div>
        ) : (
          <ul className="divide-y divide-[var(--color-border)]">
            {products.map(product => (
              <li key={product.id} className="p-4 sm:px-6 hover:bg-slate-50 transition-colors">
                <div className="flex items-center justify-between">
                  <div className="min-w-0 flex-1 pr-4">
                    <p className="text-sm font-medium text-[var(--color-text-main)] truncate">{product.name}</p>
                    <p className="text-xs text-[var(--color-text-muted)] mt-0.5 truncate">
                      SKU: {product.sku} {product.warehouse ? `• WH: ${product.warehouse}` : ''}
                    </p>
                  </div>
                  <div className="flex-shrink-0 flex items-center gap-3">
                    <div className="text-right">
                      <p className="text-sm font-bold text-amber-600">{product.currentStock}</p>
                      <p className="text-[10px] text-[var(--color-text-muted)] uppercase tracking-wider">/ {product.minimumStock} min</p>
                    </div>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </Card>
  );
};
