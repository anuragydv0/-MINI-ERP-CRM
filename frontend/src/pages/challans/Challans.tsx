import React, { useState, useEffect } from 'react';
import { PageHeader } from '../../components/layout/PageHeader';
import { Card } from '../../components/common/Card';
import { Button } from '../../components/common/Button';
import { SearchInput } from '../../components/common/SearchInput';
import { Pagination } from '../../components/common/Pagination';
import { Plus, Eye, FileText, CheckCircle, XCircle, Clock } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { ROUTES } from '../../utils/constants';
import { useChallans } from '../../hooks/useChallans';
import { Badge } from '../../components/common/Badge';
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
        return <Badge variant="warning" className="flex w-fit items-center gap-1.5"><Clock size={12} /> DRAFT</Badge>;
      case 'CONFIRMED':
        return <Badge variant="success" className="flex w-fit items-center gap-1.5"><CheckCircle size={12} /> CONFIRMED</Badge>;
      case 'CANCELLED':
        return <Badge variant="danger" className="flex w-fit items-center gap-1.5"><XCircle size={12} /> CANCELLED</Badge>;
      default:
        return <Badge variant="default">{status}</Badge>;
    }
  };

  return (
    <>
      <PageHeader 
        title="Sales Challans" 
        description="Manage sales orders and track fulfillment status" 
      >
        <Can permission="CHALLANS_CREATE">
          <Button className="flex items-center gap-2" onClick={() => navigate(`${ROUTES.CHALLANS}/new`)}>
            <Plus size={16} />
            <span>Create Challan</span>
          </Button>
        </Can>
      </PageHeader>

      {/* Summary Widgets */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <Card className="border-0 shadow-sm ring-1 ring-[var(--color-border)] p-4 flex items-center gap-4">
          <div className="w-12 h-12 bg-blue-50 text-blue-600 rounded-lg flex items-center justify-center">
            <FileText size={24} />
          </div>
          <div>
            <p className="text-sm text-[var(--color-text-muted)] font-medium">Total Challans</p>
            <h3 className="text-2xl font-bold text-[var(--color-text-main)]">
              {summary ? summary.total : '-'}
            </h3>
          </div>
        </Card>
        <Card className="border-0 shadow-sm ring-1 ring-[var(--color-border)] p-4 flex items-center gap-4">
          <div className="w-12 h-12 bg-amber-50 text-amber-600 rounded-lg flex items-center justify-center">
            <Clock size={24} />
          </div>
          <div>
            <p className="text-sm text-[var(--color-text-muted)] font-medium">Drafts</p>
            <h3 className="text-2xl font-bold text-[var(--color-text-main)]">
              {summary ? summary.draft : '-'}
            </h3>
          </div>
        </Card>
        <Card className="border-0 shadow-sm ring-1 ring-[var(--color-border)] p-4 flex items-center gap-4">
          <div className="w-12 h-12 bg-green-50 text-green-600 rounded-lg flex items-center justify-center">
            <CheckCircle size={24} />
          </div>
          <div>
            <p className="text-sm text-[var(--color-text-muted)] font-medium">Confirmed</p>
            <h3 className="text-2xl font-bold text-[var(--color-text-main)]">
              {summary ? summary.confirmed : '-'}
            </h3>
          </div>
        </Card>
        <Card className="border-0 shadow-sm ring-1 ring-[var(--color-border)] p-4 flex items-center gap-4">
          <div className="w-12 h-12 bg-red-50 text-red-600 rounded-lg flex items-center justify-center">
            <XCircle size={24} />
          </div>
          <div>
            <p className="text-sm text-[var(--color-text-muted)] font-medium">Cancelled</p>
            <h3 className="text-2xl font-bold text-[var(--color-text-main)]">
              {summary ? summary.cancelled : '-'}
            </h3>
          </div>
        </Card>
      </div>

      <Card className="border-0 shadow-sm ring-1 ring-[var(--color-border)] overflow-hidden flex flex-col min-h-[400px]">
        <div className="p-4 border-b border-[var(--color-border)] bg-white flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div className="w-full sm:max-w-sm">
            <SearchInput 
              value={searchTerm} 
              onChange={setSearchTerm} 
              placeholder="Search challan number..." 
            />
          </div>
          <div className="w-full sm:w-auto">
            <select
              value={query.status || ''}
              onChange={(e) => handleStatusFilter(e.target.value ? e.target.value as ChallanStatus : undefined)}
              className="w-full sm:w-auto pl-3 pr-8 py-2 text-sm border border-[var(--color-border)] rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
            >
              <option value="">All Statuses</option>
              <option value="DRAFT">Draft</option>
              <option value="CONFIRMED">Confirmed</option>
              <option value="CANCELLED">Cancelled</option>
            </select>
          </div>
        </div>

        <div className="flex-1 overflow-auto">
          {error ? (
            <div className="p-8">
              <ErrorState title="Error Loading Challans" message={error} onRetry={refresh} />
            </div>
          ) : (
            <table className="min-w-full divide-y divide-[var(--color-border)]">
              <thead className="bg-slate-50 sticky top-0 z-10 shadow-sm">
                <tr>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-semibold text-[var(--color-text-muted)] uppercase tracking-wider">
                    Challan No
                  </th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-semibold text-[var(--color-text-muted)] uppercase tracking-wider">
                    Date
                  </th>
                  <th scope="col" className="px-6 py-3 text-right text-xs font-semibold text-[var(--color-text-muted)] uppercase tracking-wider hidden sm:table-cell">
                    Total Qty
                  </th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-semibold text-[var(--color-text-muted)] uppercase tracking-wider">
                    Status
                  </th>
                  <th scope="col" className="px-6 py-3 text-right text-xs font-semibold text-[var(--color-text-muted)] uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-[var(--color-border)]">
                {isLoading ? (
                  Array.from({ length: 5 }).map((_, i) => (
                    <tr key={i} className="animate-pulse">
                      <td className="px-6 py-4"><div className="h-4 bg-slate-200 rounded w-24 mb-2"></div><div className="h-3 bg-slate-100 rounded w-16"></div></td>
                      <td className="px-6 py-4"><div className="h-4 bg-slate-200 rounded w-20"></div></td>
                      <td className="px-6 py-4 text-right hidden sm:table-cell"><div className="h-4 bg-slate-200 rounded w-12 ml-auto"></div></td>
                      <td className="px-6 py-4"><div className="h-5 bg-slate-200 rounded-full w-20"></div></td>
                      <td className="px-6 py-4 text-right"><div className="h-8 bg-slate-200 rounded w-8 ml-auto"></div></td>
                    </tr>
                  ))
                ) : challans.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-6 py-12 text-center">
                      <p className="text-[var(--color-text-main)] font-medium">
                        {searchTerm || query.status ? "No challans match your filters." : "No challans found."}
                      </p>
                      {(searchTerm || query.status) && (
                        <Button variant="ghost" onClick={() => { setSearchTerm(''); handleStatusFilter(undefined); }} className="mt-4">
                          Clear Filters
                        </Button>
                      )}
                    </td>
                  </tr>
                ) : (
                  challans.map((challan) => (
                    <tr key={challan.id} className="hover:bg-slate-50 transition-colors">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm font-bold text-[var(--color-text-main)]">{challan.challanNumber}</div>
                        {/* We don't have customer name eagerly loaded in the Challan type from the prompt, 
                            so we'll just show the ID or omit it if it looks ugly. 
                            Wait, the actual backend might return customer details. Let's just show ID if name not present. */}
                        <div className="text-xs text-[var(--color-text-muted)] mt-1 truncate max-w-[150px]" title={challan.customerId}>
                          Cust: {challan.customerId.substring(0, 8)}...
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-[var(--color-text-main)] font-medium">
                          {new Date(challan.createdAt).toLocaleDateString()}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-right hidden sm:table-cell">
                        <div className="text-sm text-[var(--color-text-main)] font-medium">{challan.totalQuantity}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        {getStatusBadge(challan.status)}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                        <Link 
                          to={`${ROUTES.CHALLANS}/${challan.id}`} 
                          className="inline-flex p-1.5 text-slate-400 hover:text-blue-600 rounded transition-colors"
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
          <div className="p-4 border-t border-[var(--color-border)] bg-slate-50 flex items-center justify-between">
            <div className="text-sm text-[var(--color-text-muted)] hidden sm:block">
              Showing <span className="font-medium">{(meta.page - 1) * meta.limit + 1}</span> to <span className="font-medium">{Math.min(meta.page * meta.limit, meta.total)}</span> of <span className="font-medium">{meta.total}</span> results
            </div>
            <Pagination 
              currentPage={meta.page}
              totalPages={meta.totalPages}
              onPageChange={handlePageChange}
            />
          </div>
        )}
      </Card>
    </>
  );
};
