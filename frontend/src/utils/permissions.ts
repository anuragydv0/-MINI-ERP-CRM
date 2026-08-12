import type { UserRole } from '../types/auth';

export type Permission =
  | 'CUSTOMERS_VIEW'
  | 'CUSTOMERS_CREATE'
  | 'CUSTOMERS_UPDATE'
  | 'CUSTOMERS_DELETE'
  | 'PRODUCTS_VIEW'
  | 'PRODUCTS_CREATE'
  | 'PRODUCTS_UPDATE'
  | 'PRODUCTS_DELETE'
  | 'INVENTORY_VIEW'
  | 'STOCK_IN'
  | 'STOCK_OUT'
  | 'STOCK_MOVEMENTS'
  | 'LOW_STOCK_VIEW'
  | 'CHALLANS_VIEW'
  | 'CHALLANS_CREATE'
  | 'CHALLANS_CONFIRM'
  | 'CHALLANS_CANCEL';

type RolePermissions = Record<UserRole, Permission[]>;

export const ROLE_PERMISSIONS: RolePermissions = {
  ADMIN: [
    'CUSTOMERS_VIEW', 'CUSTOMERS_CREATE', 'CUSTOMERS_UPDATE', 'CUSTOMERS_DELETE',
    'PRODUCTS_VIEW', 'PRODUCTS_CREATE', 'PRODUCTS_UPDATE', 'PRODUCTS_DELETE',
    'INVENTORY_VIEW', 'STOCK_IN', 'STOCK_OUT', 'STOCK_MOVEMENTS', 'LOW_STOCK_VIEW',
    'CHALLANS_VIEW', 'CHALLANS_CREATE', 'CHALLANS_CONFIRM', 'CHALLANS_CANCEL'
  ],
  SALES: [
    'CUSTOMERS_VIEW', 'CUSTOMERS_CREATE', 'CUSTOMERS_UPDATE',
    'PRODUCTS_VIEW',
    'INVENTORY_VIEW', 'STOCK_MOVEMENTS', 'LOW_STOCK_VIEW',
    'CHALLANS_VIEW', 'CHALLANS_CREATE', 'CHALLANS_CONFIRM', 'CHALLANS_CANCEL'
  ],
  WAREHOUSE: [
    'CUSTOMERS_VIEW',
    'PRODUCTS_VIEW', 'PRODUCTS_CREATE', 'PRODUCTS_UPDATE',
    'INVENTORY_VIEW', 'STOCK_IN', 'STOCK_OUT', 'STOCK_MOVEMENTS', 'LOW_STOCK_VIEW',
    'CHALLANS_VIEW'
  ],
  ACCOUNTS: [
    'CUSTOMERS_VIEW',
    'PRODUCTS_VIEW',
    'INVENTORY_VIEW', 'STOCK_MOVEMENTS', 'LOW_STOCK_VIEW',
    'CHALLANS_VIEW'
  ]
};

export const hasPermission = (userRole: UserRole | undefined, permission: Permission): boolean => {
  if (!userRole) return false;
  const permissions = ROLE_PERMISSIONS[userRole];
  if (!permissions) return false;
  return permissions.includes(permission);
};

export const hasRole = (userRole: UserRole | undefined, allowedRoles: UserRole[]): boolean => {
  if (!userRole) return false;
  return allowedRoles.includes(userRole);
};
