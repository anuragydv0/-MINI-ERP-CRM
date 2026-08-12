import React from 'react';
import { Users, Package, AlertTriangle, FileText } from 'lucide-react';

interface KpiCardsProps {
  totalCustomers: number | null;
  totalProducts: number | null;
  lowStockCount: number;
  totalChallans: number | null;
  isLoading: boolean;
}

export const KpiCards: React.FC<KpiCardsProps> = ({
  totalCustomers,
  totalProducts,
  lowStockCount,
  totalChallans,
  isLoading
}) => {
  const cards = [
    {
      title: 'Total Customers',
      value: totalCustomers,
      icon: Users,
      color: 'text-primary',
      bgColor: 'bg-primary-container/10',
    },
    {
      title: 'Total Products',
      value: totalProducts,
      icon: Package,
      color: 'text-info',
      bgColor: 'bg-info-bg',
    },
    {
      title: 'Low Stock Items',
      value: lowStockCount,
      icon: AlertTriangle,
      color: lowStockCount > 0 ? 'text-warning' : 'text-success',
      bgColor: lowStockCount > 0 ? 'bg-warning-bg' : 'bg-success-bg',
    },
    {
      title: 'Total Challans',
      value: totalChallans,
      icon: FileText,
      color: 'text-primary',
      bgColor: 'bg-primary-container/10',
    },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6 w-full">
      {cards.map((card, index) => {
        const Icon = card.icon;
        
        return (
          <div key={index} className="bg-white border border-outline-variant rounded-lg p-4 flex flex-col justify-between hover:border-primary/30 transition-colors h-28 shadow-sm">
            <div className="flex justify-between items-start">
              <span className="text-sm font-medium text-secondary">{card.title}</span>
              <div className={`p-1.5 rounded-md ${card.bgColor} ${card.color}`}>
                <Icon size={18} />
              </div>
            </div>
            <div>
              {isLoading ? (
                <div className="h-8 w-16 bg-surface-variant rounded animate-pulse mt-2"></div>
              ) : (
                <div className="text-2xl font-bold text-on-surface tracking-tight mt-1">
                  {card.value !== null ? card.value : '0'}
                </div>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
};
