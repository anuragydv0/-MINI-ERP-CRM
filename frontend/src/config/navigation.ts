import {
  LayoutDashboard,
  Users,
  Package,
  Archive,
  FileText,
} from "lucide-react";

import type { LucideIcon } from "lucide-react";
import { ROUTES } from '../utils/constants';
import type { Permission } from '../utils/permissions';

export interface NavItem {
  label: string;
  path: string;
  icon: LucideIcon;
  requiredPermission?: Permission;
}

export const navigationItems: NavItem[] = [
  {
    label: 'Dashboard',
    path: ROUTES.DASHBOARD,
    icon: LayoutDashboard,
  },
  {
    label: 'Customers',
    path: ROUTES.CUSTOMERS,
    icon: Users,
    requiredPermission: 'CUSTOMERS_VIEW'
  },
  {
    label: 'Products',
    path: ROUTES.PRODUCTS,
    icon: Package,
    requiredPermission: 'PRODUCTS_VIEW'
  },
  {
    label: 'Inventory',
    path: ROUTES.INVENTORY,
    icon: Archive,
    requiredPermission: 'INVENTORY_VIEW'
  },
  {
    label: 'Challans',
    path: ROUTES.CHALLANS,
    icon: FileText,
    requiredPermission: 'CHALLANS_VIEW'
  },
];
