import React from 'react';
import { UserPlus, PackagePlus, ArrowDownToLine, FilePlus } from 'lucide-react';
import { Link } from 'react-router-dom';
import { ROUTES } from '../../utils/constants';

import { Can } from '../../components/auth/Can';
import type { Permission } from '../../utils/permissions';

export const QuickActions: React.FC = () => {
  const actions: Array<{label: string, icon: any, path: string, color: string, bgColor: string, hover: string, permission: Permission}> = [
    { label: 'New Customer', icon: UserPlus, path: `${ROUTES.CUSTOMERS}/new`, color: 'text-primary', bgColor: 'bg-primary-container/10', hover: 'hover:bg-primary-container/20', permission: 'CUSTOMERS_CREATE' },
    { label: 'New Product', icon: PackagePlus, path: `${ROUTES.PRODUCTS}/new`, color: 'text-info', bgColor: 'bg-info-bg', hover: 'hover:bg-info-bg/80', permission: 'PRODUCTS_CREATE' },
    { label: 'Manage Stock', icon: ArrowDownToLine, path: ROUTES.INVENTORY, color: 'text-success', bgColor: 'bg-success-bg', hover: 'hover:bg-success-bg/80', permission: 'INVENTORY_VIEW' },
    { label: 'New Challan', icon: FilePlus, path: `${ROUTES.CHALLANS}/new`, color: 'text-primary', bgColor: 'bg-primary-container/10', hover: 'hover:bg-primary-container/20', permission: 'CHALLANS_CREATE' },
  ];

  return (
    <div className="bg-surface-container-lowest border border-outline-variant rounded-xl flex flex-col h-full shadow-sm w-full">
      <div className="p-5 border-b border-outline-variant bg-surface-container-lowest">
        <h2 className="text-title-lg font-title-lg font-bold text-on-surface">Quick Actions</h2>
      </div>
      <div className="p-5 grid grid-cols-2 gap-4">
        {actions.map((action, index) => {
          const Icon = action.icon;
          return (
            <Can key={index} permission={action.permission}>
              <Link 
                to={action.path}
                className={`flex flex-col items-center justify-center p-4 rounded-xl ${action.bgColor} ${action.hover} transition-colors border border-outline-variant/30 hover:border-outline-variant/60 shadow-sm`}
              >
                <Icon size={24} className={`${action.color} mb-3`} />
                <span className="font-label-md text-label-md text-on-surface text-center">{action.label}</span>
              </Link>
            </Can>
          );
        })}
      </div>
    </div>
  );
};
