import React from 'react';
import { Card } from '../../components/common/Card';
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
      color: 'text-blue-600',
      bgColor: 'bg-blue-100',
    },
    {
      title: 'Total Products',
      value: totalProducts,
      icon: Package,
      color: 'text-purple-600',
      bgColor: 'bg-purple-100',
    },
    {
      title: 'Low Stock Items',
      value: lowStockCount,
      icon: AlertTriangle,
      color: lowStockCount > 0 ? 'text-amber-600' : 'text-green-600',
      bgColor: lowStockCount > 0 ? 'bg-amber-100' : 'bg-green-100',
    },
    {
      title: 'Total Challans',
      value: totalChallans,
      icon: FileText,
      color: 'text-indigo-600',
      bgColor: 'bg-indigo-100',
    },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
      {cards.map((card, index) => {
        const Icon = card.icon;
        
        return (
          <Card key={index} className="flex items-center p-6 border-0 shadow-sm ring-1 ring-[var(--color-border)]">
            <div className={`p-4 rounded-xl ${card.bgColor} ${card.color} mr-4 flex-shrink-0`}>
              <Icon size={24} />
            </div>
            <div>
              <p className="text-sm font-medium text-[var(--color-text-muted)] mb-1">{card.title}</p>
              {isLoading ? (
                <div className="h-8 w-16 bg-slate-200 rounded animate-pulse"></div>
              ) : (
                <h3 className="text-2xl font-bold text-[var(--color-text-main)]">
                  {card.value !== null ? card.value : '--'}
                </h3>
              )}
            </div>
          </Card>
        );
      })}
    </div>
  );
};
