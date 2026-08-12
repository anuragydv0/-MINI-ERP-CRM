import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { Layout } from '../components/layout/Layout';
import { ProtectedRoute } from './ProtectedRoute';
import { PermissionRoute } from '../components/auth/PermissionRoute';
import { Login } from '../pages/auth/Login';
import { Forbidden } from '../pages/Forbidden';
import { Dashboard } from '../pages/Dashboard';
import { Customers } from '../pages/Customers';
import { CustomerDetails } from '../pages/customers/CustomerDetails';
import { CustomerForm } from '../pages/customers/CustomerForm';
import { Products } from '../pages/Products';
import { ProductDetails } from '../pages/products/ProductDetails';
import { ProductForm } from '../pages/products/ProductForm';
import { Inventory } from '../pages/inventory/Inventory';
import { LowStock } from '../pages/inventory/LowStock';
import { StockMovements } from '../pages/inventory/StockMovements';
import { Challans } from '../pages/challans/Challans';
import { CreateChallan } from '../pages/challans/CreateChallan';
import { ChallanDetails } from '../pages/challans/ChallanDetails';
import { Profile } from '../pages/Profile';
import { ROUTES } from '../utils/constants';

export const AppRoutes: React.FC = () => {
  return (
    <Routes>
      <Route path={ROUTES.LOGIN} element={<Login />} />
      
          {/* Protected Routes Wrapper */}
      <Route element={<ProtectedRoute />}>
        <Route element={<Layout />}>
          <Route path="/" element={<Navigate to={ROUTES.DASHBOARD} replace />} />
          <Route path={ROUTES.DASHBOARD} element={<Dashboard />} />
          <Route path="/forbidden" element={<Forbidden />} />
          
          <Route path={ROUTES.CUSTOMERS} element={<Customers />} />
          <Route element={<PermissionRoute permission="CUSTOMERS_CREATE" />}>
            <Route path={`${ROUTES.CUSTOMERS}/new`} element={<CustomerForm />} />
          </Route>
          <Route path={`${ROUTES.CUSTOMERS}/:id`} element={<CustomerDetails />} />
          <Route element={<PermissionRoute permission="CUSTOMERS_UPDATE" />}>
            <Route path={`${ROUTES.CUSTOMERS}/:id/edit`} element={<CustomerForm />} />
          </Route>
          
          <Route path={ROUTES.PRODUCTS} element={<Products />} />
          <Route element={<PermissionRoute permission="PRODUCTS_CREATE" />}>
            <Route path={`${ROUTES.PRODUCTS}/new`} element={<ProductForm />} />
          </Route>
          <Route path={`${ROUTES.PRODUCTS}/:id`} element={<ProductDetails />} />
          <Route element={<PermissionRoute permission="PRODUCTS_UPDATE" />}>
            <Route path={`${ROUTES.PRODUCTS}/:id/edit`} element={<ProductForm />} />
          </Route>
          
          <Route path={ROUTES.INVENTORY} element={<Inventory />} />
          <Route path={`${ROUTES.INVENTORY}/low-stock`} element={<LowStock />} />
          <Route path={`${ROUTES.INVENTORY}/movements/:productId`} element={<StockMovements />} />
          
          <Route path={ROUTES.CHALLANS} element={<Challans />} />
          <Route element={<PermissionRoute permission="CHALLANS_CREATE" />}>
            <Route path={`${ROUTES.CHALLANS}/new`} element={<CreateChallan />} />
          </Route>
          <Route path={`${ROUTES.CHALLANS}/:id`} element={<ChallanDetails />} />
          
          <Route path={ROUTES.PROFILE} element={<Profile />} />
        </Route>
      </Route>
      
      {/* Fallback */}
      <Route path="*" element={<Navigate to={ROUTES.DASHBOARD} replace />} />
    </Routes>
  );
};
