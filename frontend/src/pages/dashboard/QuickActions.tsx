import React from 'react';
import { Card } from '../../components/common/Card';
import { UserPlus, PackagePlus, ArrowDownToLine, FilePlus } from 'lucide-react';
import { Link } from 'react-router-dom';
import { ROUTES } from '../../utils/constants';

import { Can } from '../../components/auth/Can';
import type { Permission } from '../../utils/permissions';

export const QuickActions: React.FC = () => {
  const actions: Array<{label: string, icon: any, path: string, color: string, bgColor: string, hover: string, permission: Permission}> = [
    { label: 'New Customer', icon: UserPlus, path: `${ROUTES.CUSTOMERS}/new`, color: 'text-blue-600', bgColor: 'bg-blue-50', hover: 'hover:bg-blue-100', permission: 'CUSTOMERS_CREATE' },
    { label: 'New Product', icon: PackagePlus, path: `${ROUTES.PRODUCTS}/new`, color: 'text-purple-600', bgColor: 'bg-purple-50', hover: 'hover:bg-purple-100', permission: 'PRODUCTS_CREATE' },
    { label: 'Manage Stock', icon: ArrowDownToLine, path: ROUTES.INVENTORY, color: 'text-green-600', bgColor: 'bg-green-50', hover: 'hover:bg-green-100', permission: 'INVENTORY_VIEW' },
    { label: 'New Challan', icon: FilePlus, path: `${ROUTES.CHALLANS}/new`, color: 'text-indigo-600', bgColor: 'bg-indigo-50', hover: 'hover:bg-indigo-100', permission: 'CHALLANS_CREATE' },
  ];

  return (
    <Card className="border-0 shadow-sm ring-1 ring-[var(--color-border)] h-full">
      <div className="p-6 border-b border-[var(--color-border)]">
        <h2 className="text-lg font-semibold text-[var(--color-text-main)]">Quick Actions</h2>
        <p className="text-sm text-[var(--color-text-muted)] mt-1">Common tasks and operations</p>
      </div>
      <div className="p-6 grid grid-cols-2 gap-4">
        {actions.map((action, index) => {
          const Icon = action.icon;
          return (
            <Can key={index} permission={action.permission}>
              <Link 
                to={action.path}
                className={`flex flex-col items-center justify-center p-4 rounded-xl ${action.bgColor} ${action.hover} transition-colors border border-transparent hover:border-black/5`}
              >
                <Icon size={24} className={`${action.color} mb-3`} />
                <span className="text-sm font-medium text-slate-700 text-center">{action.label}</span>
              </Link>
            </Can>
          );
        })}
      </div>
    </Card>
  );
};
