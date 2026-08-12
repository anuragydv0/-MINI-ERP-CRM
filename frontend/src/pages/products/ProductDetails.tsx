import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { PageHeader } from '../../components/layout/PageHeader';
import { Card } from '../../components/common/Card';
import { Button } from '../../components/common/Button';
import { Edit2, Trash2, Tag, Layers, Home, IndianRupee, Box } from 'lucide-react';
import { ROUTES } from '../../utils/constants';
import { useProduct } from '../../hooks/useProduct';
import { ErrorState } from '../../components/common/ErrorState';
import { Badge } from '../../components/common/Badge';
import { ConfirmDialog } from '../../components/common/ConfirmDialog';
import type { Product } from '../../types/product';
import { Can } from '../../components/auth/Can';

export const ProductDetails: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { product, isLoading, error, fetchProduct, deleteProduct } = useProduct();
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    if (id) {
      fetchProduct(id);
    }
  }, [id, fetchProduct]);

  const handleDelete = async () => {
    if (!id) return;
    setIsDeleting(true);
    try {
      await deleteProduct(id);
      navigate(ROUTES.PRODUCTS);
    } catch (error) {
      // hook manages error state
    } finally {
      setIsDeleting(false);
      setIsDeleteDialogOpen(false);
      // Let the hook surface the error (could add toast here later)
    }
  };

  const getStockStatus = (prod: Product) => {
    if (prod.currentStock === 0) {
      return <Badge variant="danger">Out of Stock</Badge>;
    }
    if (prod.currentStock <= prod.minimumStock) {
      return <Badge variant="warning">Low Stock</Badge>;
    }
    return <Badge variant="success">In Stock</Badge>;
  };

  if (isLoading && !product) {
    return (
      <div className="p-8 space-y-6 max-w-4xl animate-pulse">
        <div className="h-10 bg-slate-200 rounded w-1/3"></div>
        <div className="h-64 bg-slate-100 rounded-xl w-full"></div>
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="p-8">
        <ErrorState 
          title="Product Not Found" 
          message={error || "The requested product could not be found or you don't have permission to view it."}
          onRetry={() => navigate(ROUTES.PRODUCTS)}
        />
        <div className="mt-4 flex justify-center">
          <Button variant="secondary" onClick={() => navigate(ROUTES.PRODUCTS)}>Back to Products</Button>
        </div>
      </div>
    );
  }

  return (
    <>
      <PageHeader 
        title={product.name} 
        description={`SKU: ${product.sku}`} 
      >
        <div className="flex items-center gap-3">
          <Can permission="INVENTORY_VIEW">
            <Button variant="secondary" onClick={() => navigate(`${ROUTES.INVENTORY}/movements/${id}`)} className="flex items-center gap-2">
              <Box size={16} />
              <span>Manage Stock</span>
            </Button>
          </Can>
          <Can permission="PRODUCTS_UPDATE">
            <Button variant="secondary" onClick={() => navigate(`${ROUTES.PRODUCTS}/${id}/edit`)} className="flex items-center gap-2">
              <Edit2 size={16} />
              <span>Edit</span>
            </Button>
          </Can>
          <Can permission="PRODUCTS_DELETE">
            <Button variant="danger" onClick={() => setIsDeleteDialogOpen(true)} className="flex items-center gap-2">
              <Trash2 size={16} />
              <span>Delete</span>
            </Button>
          </Can>
        </div>
      </PageHeader>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-2 border-0 shadow-sm ring-1 ring-[var(--color-border)] p-6">
          <h2 className="text-lg font-semibold text-[var(--color-text-main)] mb-6 border-b pb-2">Product Information</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-y-6 gap-x-4">
            <div className="flex items-start gap-3">
              <Tag className="text-slate-400 mt-0.5" size={18} />
              <div>
                <p className="text-xs text-[var(--color-text-muted)] uppercase tracking-wider font-semibold">SKU</p>
                <p className="text-sm text-[var(--color-text-main)] font-medium mt-1">{product.sku}</p>
              </div>
            </div>
            
            <div className="flex items-start gap-3">
              <Layers className="text-slate-400 mt-0.5" size={18} />
              <div>
                <p className="text-xs text-[var(--color-text-muted)] uppercase tracking-wider font-semibold">Category</p>
                <p className="text-sm text-[var(--color-text-main)] font-medium mt-1">{product.category}</p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <IndianRupee className="text-slate-400 mt-0.5" size={18} />
              <div>
                <p className="text-xs text-[var(--color-text-muted)] uppercase tracking-wider font-semibold">Unit Price</p>
                <p className="text-lg text-[var(--color-text-main)] font-bold mt-1">₹{Number(product.unitPrice).toLocaleString()}</p>
              </div>
            </div>
            
            <div className="flex items-start gap-3">
              <Home className="text-slate-400 mt-0.5" size={18} />
              <div>
                <p className="text-xs text-[var(--color-text-muted)] uppercase tracking-wider font-semibold">Warehouse</p>
                <p className="text-sm text-[var(--color-text-main)] font-medium mt-1">{product.warehouse}</p>
              </div>
            </div>
          </div>
        </Card>

        <div className="space-y-6">
          <Card className="border-0 shadow-sm ring-1 ring-[var(--color-border)] p-6">
            <h2 className="text-lg font-semibold text-[var(--color-text-main)] mb-6 border-b pb-2">Inventory Status</h2>
            <div className="space-y-4">
              <div>
                <p className="text-xs text-[var(--color-text-muted)] uppercase tracking-wider font-semibold mb-2">Status</p>
                {getStockStatus(product)}
              </div>
              
              <div className="flex justify-between items-center p-3 bg-slate-50 rounded-lg border border-[var(--color-border)]">
                <div className="flex items-center gap-2">
                  <Box className="text-slate-500" size={16} />
                  <span className="text-sm font-medium text-slate-700">Current Stock</span>
                </div>
                <span className={`text-lg font-bold ${product.currentStock === 0 ? 'text-red-600' : product.currentStock <= product.minimumStock ? 'text-amber-600' : 'text-slate-800'}`}>
                  {product.currentStock}
                </span>
              </div>
              
              <div className="flex justify-between items-center p-3 bg-slate-50 rounded-lg border border-[var(--color-border)]">
                <span className="text-sm text-slate-600">Minimum Stock Threshold</span>
                <span className="text-sm font-medium text-slate-800">{product.minimumStock}</span>
              </div>
            </div>
          </Card>
          
          <Card className="border-0 shadow-sm ring-1 ring-[var(--color-border)] p-6">
            <h2 className="text-lg font-semibold text-[var(--color-text-main)] mb-4 border-b pb-2">Record Info</h2>
            <div className="space-y-3">
              <div className="flex justify-between">
                <span className="text-xs text-[var(--color-text-muted)]">Created At</span>
                <span className="text-xs text-[var(--color-text-main)]">{new Date(product.createdAt).toLocaleString()}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-xs text-[var(--color-text-muted)]">Last Updated</span>
                <span className="text-xs text-[var(--color-text-main)]">{new Date(product.updatedAt).toLocaleString()}</span>
              </div>
            </div>
          </Card>
        </div>
      </div>

      <ConfirmDialog 
        isOpen={isDeleteDialogOpen}
        title="Delete Product?"
        message={`Are you sure you want to delete ${product.name}? This action cannot be undone and will fail if the product has existing challans.`}
        confirmText="Delete"
        cancelText="Cancel"
        onConfirm={handleDelete}
        onClose={() => setIsDeleteDialogOpen(false)}
        isLoading={isDeleting}
        isWarning={true}
      />
    </>
  );
};
