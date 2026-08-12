import React from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import type { Permission } from '../../utils/permissions';
import { hasPermission } from '../../utils/permissions';
import { ROUTES } from '../../utils/constants';

interface PermissionRouteProps {
  permission: Permission;
}

export const PermissionRoute: React.FC<PermissionRouteProps> = ({ permission }) => {
  const { user, isAuthenticated, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="flex h-screen w-full items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  // If not authenticated, let ProtectedRoute handle it (or just redirect)
  if (!isAuthenticated) {
    return <Navigate to={ROUTES.LOGIN} replace />;
  }

  // If authenticated but lacks permission, show forbidden
  if (!hasPermission(user?.role, permission)) {
    return <Navigate to="/forbidden" replace />;
  }

  return <Outlet />;
};
