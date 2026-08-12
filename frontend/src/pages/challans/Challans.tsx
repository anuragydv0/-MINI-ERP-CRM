import React, { useState, useEffect } from 'react';
import { PageHeader } from '../../components/layout/PageHeader';
import { Button } from '../../components/common/Button';
import { Pagination } from '../../components/common/Pagination';
import { Plus, Eye, FileText, CheckCircle, XCircle, Clock, Search, Receipt } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { ROUTES } from '../../utils/constants';
import { useChallans } from '../../hooks/useChallans';
import { ErrorState } from '../../components/common/ErrorState';
import type { ChallanStatus } from '../../types/challan';
import { Can } from '../../components/auth/Can';

export const Challans: React.FC = () => {
  const navigate = useNavigate();
  const { challans, summary, meta, isLoading, error, query, handlePageChange, handleSearch, handleStatusFilter, refresh } = useChallans();
  const [searchTerm, setSearchTerm] = useState('');

  // Debounce search
  useEffect(() => {
    const timer = setTimeout(() => {
      handleSearch(searchTerm);
    }, 400);
    return () => clearTimeout(timer);
  }, [searchTerm, handleSearch]);

  const getStatusBadge = (status: ChallanStatus) => {
    switch (status) {
      case 'DRAFT':
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-[#FFFBEB] text-[#D97706] uppercase tracking-wider border border-[#D97706]/20">
            <Clock size={12} /> DRAFT
          </span>
        );
      case 'CONFIRMED':
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-[#ECFDF5] text-[#059669] uppercase tracking-wider border border-[#059669]/20">
            <CheckCircle size={12} /> CONFIRMED
          </span>
        );
      case 'CANCELLED':
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-[#FEF2F2] text-[#DC2626] uppercase tracking-wider border border-[#DC2626]/20">
            <XCircle size={12} /> CANCELLED
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-surface-variant text-on-surface-variant uppercase tracking-wider border border-outline-variant/50">
            {status}
          </span>
        );
    }
  };

  return (
    <>
      <PageHeader 
        title="Sales Challans" 
        description="Manage sales orders and track fulfillment status" 
      >
        <Can permission="CHALLANS_CREATE">
          <Button variant="primary" className="flex items-center gap-2" onClick={() => navigate(`${ROUTES.CHALLANS}/new`)}>
            <Plus size={16} />
            <span>Create Challan</span>
          </Button>
        </Can>
      </PageHeader>

      {/* Summary Widgets */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <div className="bg-surface border border-outline-variant rounded-xl p-4 flex items-center gap-4 shadow-sm hover:shadow-md transition-shadow">
          <div className="w-12 h-12 bg-primary-container/20 text-primary rounded-lg flex items-center justify-center shrink-0">
            <FileText size={24} />
          </div>
          <div>
            <p className="text-label-md font-label-md text-secondary uppercase tracking-wider mb-0.5">Total Challans</p>
            <h3 className="text-headline-sm font-headline-sm font-bold text-on-surface">
              {summary ? summary.total : '-'}
            </h3>
          </div>
        </div>
        <div className="bg-surface border border-outline-variant rounded-xl p-4 flex items-center gap-4 shadow-sm hover:shadow-md transition-shadow">
          <div className="w-12 h-12 bg-[#FFFBEB] text-[#D97706] border border-[#D97706]/10 rounded-lg flex items-center justify-center shrink-0">
            <Clock size={24} />
          </div>
          <div>
            <p className="text-label-md font-label-md text-secondary uppercase tracking-wider mb-0.5">Drafts</p>
            <h3 className="text-headline-sm font-headline-sm font-bold text-on-surface">
              {summary ? summary.draft : '-'}
            </h3>
          </div>
        </div>
        <div className="bg-surface border border-outline-variant rounded-xl p-4 flex items-center gap-4 shadow-sm hover:shadow-md transition-shadow">
          <div className="w-12 h-12 bg-[#ECFDF5] text-[#059669] border border-[#059669]/10 rounded-lg flex items-center justify-center shrink-0">
            <CheckCircle size={24} />
          </div>
          <div>
            <p className="text-label-md font-label-md text-secondary uppercase tracking-wider mb-0.5">Confirmed</p>
            <h3 className="text-headline-sm font-headline-sm font-bold text-on-surface">
              {summary ? summary.confirmed : '-'}
            </h3>
          </div>
        </div>
        <div className="bg-surface border border-outline-variant rounded-xl p-4 flex items-center gap-4 shadow-sm hover:shadow-md transition-shadow">
          <div className="w-12 h-12 bg-[#FEF2F2] text-[#DC2626] border border-[#DC2626]/10 rounded-lg flex items-center justify-center shrink-0">
            <XCircle size={24} />
          </div>
          <div>
            <p className="text-label-md font-label-md text-secondary uppercase tracking-wider mb-0.5">Cancelled</p>
            <h3 className="text-headline-sm font-headline-sm font-bold text-on-surface">
              {summary ? summary.cancelled : '-'}
            </h3>
          </div>
        </div>
      </div>

      <div className="bg-surface border border-outline-variant rounded-xl overflow-hidden shadow-sm flex flex-col w-full">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-surface p-4 border-b border-outline-variant">
          <div className="relative w-full sm:max-w-sm">
            <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 text-outline" size={18} />
            <input 
              className="w-full pl-9 pr-3 py-1.5 bg-surface border border-outline-variant rounded-md text-body-sm focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-all text-on-surface" 
              placeholder="Search challan number..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              type="text"
            />
          </div>
          <div className="w-full sm:w-auto">
            <select
              value={query.status || ''}
              onChange={(e) => handleStatusFilter(e.target.value ? e.target.value as ChallanStatus : undefined)}
              className="w-full sm:w-auto pl-3 pr-8 py-1.5 text-body-sm font-medium border border-outline-variant rounded-md bg-surface text-on-surface focus:outline-none focus:ring-1 focus:ring-primary focus:border-primary"
            >
              <option value="">All Statuses</option>
              <option value="DRAFT">Draft</option>
              <option value="CONFIRMED">Confirmed</option>
              <option value="CANCELLED">Cancelled</option>
            </select>
          </div>
        </div>

        <div className="w-full overflow-x-auto custom-scrollbar">
          {error ? (
            <div className="p-8 h-full flex flex-col items-center justify-center">
              <ErrorState title="Error Loading Challans" message={error} onRetry={refresh} />
            </div>
          ) : (
            <table className="w-full text-left border-collapse min-w-[700px]">
              <thead>
                <tr className="bg-surface-container-low border-b border-outline-variant">
                  <th className="px-6 py-4 text-label-md font-label-md text-secondary font-semibold uppercase tracking-wider w-[35%]">
                    Challan No
                  </th>
                  <th className="px-6 py-4 text-label-md font-label-md text-secondary font-semibold uppercase tracking-wider w-[20%]">
                    Date
                  </th>
                  <th className="px-6 py-4 text-right text-label-md font-label-md text-secondary font-semibold uppercase tracking-wider hidden sm:table-cell w-[15%]">
                    Total Qty
                  </th>
                  <th className="px-6 py-4 text-center text-label-md font-label-md text-secondary font-semibold uppercase tracking-wider w-[15%]">
                    Status
                  </th>
                  <th className="px-6 py-4 text-right text-label-md font-label-md text-secondary font-semibold uppercase tracking-wider w-[15%]">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-outline-variant bg-surface">
                {isLoading ? (
                  Array.from({ length: 5 }).map((_, i) => (
                    <tr key={i} className="animate-pulse">
                      <td className="px-6 py-4"><div className="h-4 bg-surface-variant rounded w-24 mb-2"></div><div className="h-3 bg-surface-variant/50 rounded w-16"></div></td>
                      <td className="px-6 py-4"><div className="h-4 bg-surface-variant rounded w-20"></div></td>
                      <td className="px-6 py-4 text-right hidden sm:table-cell"><div className="h-4 bg-surface-variant rounded w-12 ml-auto"></div></td>
                      <td className="px-6 py-4"><div className="h-5 bg-surface-variant rounded-full w-20 mx-auto"></div></td>
                      <td className="px-6 py-4 text-right"><div className="h-8 bg-surface-variant rounded w-8 ml-auto"></div></td>
                    </tr>
                  ))
                ) : challans.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-6 py-12 text-center">
                      <p className="text-body-lg font-medium text-on-surface">
                        {searchTerm || query.status ? "No challans match your filters." : "No challans found."}
                      </p>
                      {(searchTerm || query.status) && (
                        <Button variant="secondary" onClick={() => { setSearchTerm(''); handleStatusFilter(undefined); }} className="mt-4">
                          Clear Filters
                        </Button>
                      )}
                    </td>
                  </tr>
                ) : (
                  challans.map((challan) => (
                    <tr key={challan.id} className="hover:bg-surface-container-low/50 transition-colors group">
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-4">
                          <div className="w-10 h-10 rounded-lg flex items-center justify-center border shrink-0 bg-surface-container border-outline-variant text-secondary">
                            <Receipt size={20} />
                          </div>
                          <div className="min-w-0 flex-1">
                            <p className="text-body-md font-semibold text-on-surface group-hover:text-primary transition-colors cursor-pointer">{challan.challanNumber}</p>
                            <p className="text-label-md text-secondary font-mono-sm mt-0.5 truncate" title={challan.customerId}>
                              Customer ID: {challan.customerId.substring(0, 8)}...
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-body-md font-medium text-on-surface">
                        {new Date(challan.createdAt).toLocaleDateString()}
                      </td>
                      <td className="px-6 py-4 text-right hidden sm:table-cell">
                        <div className="text-body-md font-bold text-on-surface">{challan.totalQuantity}</div>
                      </td>
                      <td className="px-6 py-4 text-center">
                        {getStatusBadge(challan.status)}
                      </td>
                      <td className="px-6 py-4 text-right">
                        <Link 
                          to={`${ROUTES.CHALLANS}/${challan.id}`} 
                          className="inline-flex p-2 text-secondary hover:text-primary hover:bg-primary-container/10 rounded-lg transition-colors"
                          title="View Details"
                        >
                          <Eye size={18} />
                        </Link>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          )}
        </div>
        
        {/* Pagination Footer */}
        {!isLoading && !error && meta && meta.totalPages > 1 && (
          <div className="px-4 py-3 border-t border-outline-variant bg-surface-container-lowest flex items-center justify-between">
            <p className="text-label-md text-secondary hidden sm:block">
              Showing {(meta.page - 1) * meta.limit + 1} to {Math.min(meta.page * meta.limit, meta.total)} of {meta.total} items
            </p>
            <div className="flex-1 flex justify-end">
              <Pagination 
                currentPage={meta.page}
                totalPages={meta.totalPages}
                onPageChange={handlePageChange}
              />
            </div>
          </div>
        )}
      </div>
    </>
  );
};
