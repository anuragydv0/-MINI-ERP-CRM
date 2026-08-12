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
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-unit-lg mb-unit-lg w-full">
      {cards.map((card, index) => {
        const Icon = card.icon;
        
        return (
          <div key={index} className="bg-surface-container-lowest border border-outline-variant rounded-xl p-5 flex flex-col justify-between hover:shadow-popover transition-shadow min-h-[150px]">
            <div className="flex justify-between items-start mb-4">
              <span className="text-label-md font-label-md text-secondary">{card.title}</span>
              <div className={`p-2 rounded-lg ${card.bgColor} ${card.color}`}>
                <Icon size={20} />
              </div>
            </div>
            <div>
              {isLoading ? (
                <div className="h-11 w-24 bg-surface-variant rounded animate-pulse"></div>
              ) : (
                <div className="text-display-lg font-display-lg text-on-surface leading-none tracking-tight">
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
