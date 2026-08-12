import React from 'react';
import type { Product } from '../../types/product';
import { ArrowRight, CheckCircle2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import { ROUTES } from '../../utils/constants';

interface LowStockCardProps {
  products: Product[];
  isLoading: boolean;
  error?: string;
}

export const LowStockCard: React.FC<LowStockCardProps> = ({ products, isLoading, error }) => {
  return (
    <div className="bg-surface-container-lowest border border-outline-variant rounded-xl flex flex-col h-full shadow-sm w-full">
      <div className="p-5 border-b border-outline-variant bg-surface-container-lowest flex justify-between items-center">
        <div>
          <h2 className="text-title-lg font-title-lg font-bold text-on-surface flex items-center gap-2">
            Low Stock Alerts
            {products.length > 0 && !isLoading && (
              <span className="bg-warning-bg text-warning text-[10px] font-bold px-2 py-0.5 rounded-full">
                {products.length}
              </span>
            )}
          </h2>
        </div>
        <Link 
          to={ROUTES.INVENTORY} 
          className="text-label-md font-label-md text-primary hover:text-primary-container flex items-center gap-1 transition-colors"
        >
          View all <ArrowRight size={16} />
        </Link>
      </div>
      
      <div className="flex-1 overflow-auto w-full">
        {isLoading ? (
          <div className="p-5 space-y-3">
            {[1, 2, 3].map(i => (
              <div key={i} className="flex justify-between items-center border-b border-outline-variant/30 pb-3 last:border-0 last:pb-0 animate-pulse">
                <div className="space-y-2">
                  <div className="h-4 w-32 bg-surface-variant rounded"></div>
                  <div className="h-3 w-20 bg-surface-variant/70 rounded"></div>
                </div>
                <div className="h-5 w-16 bg-surface-variant rounded-full"></div>
              </div>
            ))}
          </div>
        ) : error ? (
          <div className="p-5 text-center text-error bg-error-container m-4 rounded-lg font-body-md text-body-md">
            {error}
          </div>
        ) : products.length === 0 ? (
          <div className="p-8 flex flex-col items-center justify-center text-center h-full">
            <div className="w-10 h-10 bg-success-bg/50 text-success rounded-full flex items-center justify-center mb-3">
              <CheckCircle2 size={20} />
            </div>
            <p className="text-on-surface font-medium font-body-md text-body-md">All good!</p>
            <p className="text-sm font-body-sm text-secondary mt-1">All products are sufficiently stocked.</p>
          </div>
        ) : (
          <ul className="divide-y divide-outline-variant/50">
            {products.map(product => (
              <li key={product.id} className="p-4 sm:px-5 hover:bg-surface-container-low/30 transition-colors">
                <div className="flex items-center justify-between">
                  <div className="min-w-0 flex-1 pr-4">
                    <p className="text-body-md font-body-md font-medium text-on-surface truncate">{product.name}</p>
                    <p className="text-body-sm font-body-sm text-secondary mt-0.5 truncate">
                      SKU: {product.sku} {product.warehouse ? `• WH: ${product.warehouse}` : ''}
                    </p>
                  </div>
                  <div className="flex-shrink-0 flex items-center gap-3">
                    <div className="text-right">
                      <p className="text-body-md font-body-md font-bold text-warning">{product.currentStock}</p>
                      <p className="text-[10px] font-label-md text-secondary uppercase tracking-wider">/ {product.minimumStock} min</p>
                    </div>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
};
