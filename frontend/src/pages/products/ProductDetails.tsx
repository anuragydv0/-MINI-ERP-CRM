import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { PageHeader } from '../../components/layout/PageHeader';
import { Button } from '../../components/common/Button';
import { Edit2, Trash2, Tag, Layers, Home, IndianRupee, Box, ArrowLeft, AlertCircle, Package } from 'lucide-react';
import { ROUTES } from '../../utils/constants';
import { useProduct } from '../../hooks/useProduct';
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
    }
  };

  const getStockBadge = (prod: Product) => {
    if (prod.currentStock === 0) {
      return <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold bg-[#FEF2F2] text-[#DC2626] uppercase tracking-wider">Out of Stock</span>;
    }
    if (prod.currentStock <= prod.minimumStock) {
      return <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold bg-[#FFFBEB] text-[#D97706] uppercase tracking-wider">Low Stock</span>;
    }
    return <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold bg-[#ECFDF5] text-[#059669] uppercase tracking-wider">In Stock</span>;
  };

  if (isLoading && !product) {
    return (
      <div className="p-8 space-y-6 w-full animate-pulse">
        <div className="h-10 bg-surface-variant rounded w-1/3"></div>
        <div className="h-64 bg-surface-variant/50 rounded-xl w-full border border-outline-variant/30"></div>
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="p-8 w-full max-w-2xl mx-auto mt-12">
        <div className="bg-surface-container-lowest border border-outline-variant rounded-xl p-8 text-center shadow-sm">
          <div className="w-16 h-16 bg-error-container text-error rounded-full flex items-center justify-center mx-auto mb-4">
            <AlertCircle size={32} />
          </div>
          <h2 className="text-display-sm font-display-sm text-on-surface font-bold mb-2">Product Not Found</h2>
          <p className="text-body-lg font-body-lg text-secondary mb-8">
            {error || "The requested product could not be found or you don't have permission to view it."}
          </p>
          <Button variant="secondary" onClick={() => navigate(ROUTES.PRODUCTS)} className="mx-auto flex items-center gap-2">
            <ArrowLeft size={16} />
            Back to Products
          </Button>
        </div>
      </div>
    );
  }

  return (
    <>
      <div className="mb-4">
        <button 
          onClick={() => navigate(ROUTES.PRODUCTS)}
          className="flex items-center gap-2 text-label-md font-label-md text-secondary hover:text-primary transition-colors"
        >
          <ArrowLeft size={16} />
          Back to Products
        </button>
      </div>

      <PageHeader 
        title={product.name} 
        description={`SKU: ${product.sku}`} 
      >
        <div className="flex items-center gap-3">
          <Can permission="INVENTORY_VIEW">
            <Button variant="primary" onClick={() => navigate(`${ROUTES.INVENTORY}/movements/${id}`)} className="flex items-center gap-2">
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
            <Button variant="secondary" onClick={() => setIsDeleteDialogOpen(true)} className="flex items-center gap-2 text-error border-error/50 hover:bg-error-container/50">
              <Trash2 size={16} />
              <span>Delete</span>
            </Button>
          </Can>
        </div>
      </PageHeader>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-unit-lg items-start">
        <div className="lg:col-span-8 bg-surface-container-lowest border border-outline-variant rounded-xl shadow-sm overflow-hidden">
          <div className="p-5 border-b border-outline-variant bg-surface-container-lowest">
            <h2 className="text-title-lg font-title-lg font-bold text-on-surface">Product Specifications</h2>
          </div>
          <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-y-8 gap-x-6">
            <div className="flex items-start gap-4">
              <div className="w-10 h-10 rounded-full bg-primary-container/10 flex items-center justify-center text-primary flex-shrink-0">
                <Tag size={20} />
              </div>
              <div>
                <p className="text-label-md font-label-md text-secondary uppercase tracking-wider mb-1">SKU</p>
                <p className="text-body-lg font-body-lg font-mono text-on-surface font-medium">{product.sku}</p>
              </div>
            </div>
            
            <div className="flex items-start gap-4">
              <div className="w-10 h-10 rounded-full bg-primary-container/10 flex items-center justify-center text-primary flex-shrink-0">
                <Layers size={20} />
              </div>
              <div>
                <p className="text-label-md font-label-md text-secondary uppercase tracking-wider mb-1">Category</p>
                <p className="text-body-lg font-body-lg text-on-surface font-medium">{product.category}</p>
              </div>
            </div>

            <div className="flex items-start gap-4">
              <div className="w-10 h-10 rounded-full bg-primary-container/10 flex items-center justify-center text-primary flex-shrink-0">
                <IndianRupee size={20} />
              </div>
              <div>
                <p className="text-label-md font-label-md text-secondary uppercase tracking-wider mb-1">Unit Price</p>
                <p className="text-headline-sm font-headline-sm font-bold text-on-surface mt-1">₹{Number(product.unitPrice).toLocaleString()}</p>
              </div>
            </div>
            
            <div className="flex items-start gap-4">
              <div className="w-10 h-10 rounded-full bg-primary-container/10 flex items-center justify-center text-primary flex-shrink-0">
                <Home size={20} />
              </div>
              <div>
                <p className="text-label-md font-label-md text-secondary uppercase tracking-wider mb-1">Warehouse</p>
                <p className="text-body-lg font-body-lg text-on-surface font-medium">{product.warehouse}</p>
              </div>
            </div>
          </div>
        </div>

        <div className="lg:col-span-4 flex flex-col gap-unit-lg w-full">
          <div className="bg-surface-container-lowest border border-outline-variant rounded-xl shadow-sm overflow-hidden">
            <div className="p-5 border-b border-outline-variant bg-surface-container-lowest flex justify-between items-center">
              <h2 className="text-title-lg font-title-lg font-bold text-on-surface">Inventory Status</h2>
              <Package size={24} className="text-secondary" />
            </div>
            <div className="p-6 space-y-6">
              <div>
                <p className="text-label-md font-label-md text-secondary uppercase tracking-wider mb-3">Status</p>
                {getStockBadge(product)}
              </div>
              
              <div className="bg-surface-container-low p-4 rounded-lg flex justify-between items-center border border-outline-variant/50">
                <div className="flex items-center gap-2">
                  <div className={`w-2 h-2 rounded-full ${product.currentStock === 0 ? 'bg-error' : product.currentStock <= product.minimumStock ? 'bg-warning' : 'bg-primary'}`}></div>
                  <span className="text-body-md font-body-md font-medium text-on-surface">Current Stock</span>
                </div>
                <span className={`text-display-sm font-display-sm font-bold ${product.currentStock === 0 ? 'text-error' : product.currentStock <= product.minimumStock ? 'text-warning' : 'text-on-surface'}`}>
                  {product.currentStock}
                </span>
              </div>
              
              <div className="flex justify-between items-center px-2 py-1">
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 rounded-full bg-secondary"></div>
                  <span className="text-body-sm font-body-sm text-secondary">Minimum Threshold</span>
                </div>
                <span className="text-body-md font-body-md font-mono">{product.minimumStock}</span>
              </div>
            </div>
          </div>
          
          <div className="bg-surface-container-lowest border border-outline-variant rounded-xl shadow-sm overflow-hidden">
            <div className="p-5 border-b border-outline-variant bg-surface-container-lowest">
              <h2 className="text-title-lg font-title-lg font-bold text-on-surface">System Record</h2>
            </div>
            <div className="p-6 space-y-4">
              <div className="flex justify-between items-center">
                <span className="text-label-md font-label-md text-secondary">Created At</span>
                <span className="text-body-sm font-body-sm text-on-surface font-mono">{new Date(product.createdAt).toLocaleString()}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-label-md font-label-md text-secondary">Last Updated</span>
                <span className="text-body-sm font-body-sm text-on-surface font-mono">{new Date(product.updatedAt).toLocaleString()}</span>
              </div>
            </div>
          </div>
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
