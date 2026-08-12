import React, { useState, useEffect } from 'react';
import { PageHeader } from '../components/layout/PageHeader';
import { Card } from '../components/common/Card';
import { Button } from '../components/common/Button';
import { SearchInput } from '../components/common/SearchInput';
import { Pagination } from '../components/common/Pagination';
import { Plus, Eye, Edit2 } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { ROUTES } from '../utils/constants';
import { useCustomers } from '../hooks/useCustomers';
import { Badge } from '../components/common/Badge';
import { ErrorState } from '../components/common/ErrorState';
import { Can } from '../components/auth/Can';

export const Customers: React.FC = () => {
  const navigate = useNavigate();
  const { customers, meta, isLoading, error, handlePageChange, handleSearch, refresh } = useCustomers();
  const [searchTerm, setSearchTerm] = useState('');

  // Debounce search
  useEffect(() => {
    const timer = setTimeout(() => {
      handleSearch(searchTerm);
    }, 400);
    return () => clearTimeout(timer);
  }, [searchTerm, handleSearch]);

  const getStatusBadgeVariant = (status: string) => {
    switch (status) {
      case 'ACTIVE': return 'success';
      case 'INACTIVE': return 'danger';
      case 'LEAD': return 'warning';
      default: return 'default';
    }
  };

  return (
    <>
      <PageHeader 
        title="Customers" 
        description="Manage your customer records and follow-ups" 
      >
        <Can permission="CUSTOMERS_CREATE">
          <Button className="flex items-center gap-2" onClick={() => navigate(`${ROUTES.CUSTOMERS}/new`)}>
            <Plus size={16} />
            <span>Add Customer</span>
          </Button>
        </Can>
      </PageHeader>

      <Card className="border-0 shadow-sm ring-1 ring-[var(--color-border)] overflow-hidden flex flex-col h-full">
        <div className="p-4 border-b border-[var(--color-border)] bg-white flex justify-between items-center">
          <div className="w-full max-w-sm">
            <SearchInput 
              value={searchTerm} 
              onChange={setSearchTerm} 
              placeholder="Search by name, mobile or email..." 
            />
          </div>
        </div>

        <div className="flex-1 overflow-auto">
          {error ? (
            <div className="p-8">
              <ErrorState title="Error Loading Customers" message={error} onRetry={refresh} />
            </div>
          ) : (
            <table className="min-w-full divide-y divide-[var(--color-border)]">
              <thead className="bg-slate-50 sticky top-0 z-10 shadow-sm">
                <tr>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-semibold text-[var(--color-text-muted)] uppercase tracking-wider">
                    Customer Info
                  </th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-semibold text-[var(--color-text-muted)] uppercase tracking-wider hidden md:table-cell">
                    Contact
                  </th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-semibold text-[var(--color-text-muted)] uppercase tracking-wider hidden sm:table-cell">
                    Type
                  </th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-semibold text-[var(--color-text-muted)] uppercase tracking-wider hidden lg:table-cell">
                    Status
                  </th>
                  <th scope="col" className="px-6 py-3 text-right text-xs font-semibold text-[var(--color-text-muted)] uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-[var(--color-border)]">
                {isLoading ? (
                  // Skeletons
                  Array.from({ length: 5 }).map((_, i) => (
                    <tr key={i} className="animate-pulse">
                      <td className="px-6 py-4"><div className="h-4 bg-slate-200 rounded w-3/4 mb-2"></div><div className="h-3 bg-slate-100 rounded w-1/2"></div></td>
                      <td className="px-6 py-4 hidden md:table-cell"><div className="h-4 bg-slate-200 rounded w-full mb-2"></div><div className="h-3 bg-slate-100 rounded w-2/3"></div></td>
                      <td className="px-6 py-4 hidden sm:table-cell"><div className="h-5 bg-slate-200 rounded-full w-20"></div></td>
                      <td className="px-6 py-4 hidden lg:table-cell"><div className="h-5 bg-slate-200 rounded-full w-16"></div></td>
                      <td className="px-6 py-4 text-right"><div className="h-8 bg-slate-200 rounded w-24 ml-auto"></div></td>
                    </tr>
                  ))
                ) : customers.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-6 py-12 text-center">
                      <p className="text-[var(--color-text-main)] font-medium">
                        {searchTerm ? "No customers match your search." : "No customers found."}
                      </p>
                      {searchTerm && (
                        <Button variant="ghost" onClick={() => setSearchTerm('')} className="mt-4">
                          Clear Search
                        </Button>
                      )}
                    </td>
                  </tr>
                ) : (
                  customers.map((customer) => (
                    <tr key={customer.id} className="hover:bg-slate-50 transition-colors">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm font-medium text-[var(--color-text-main)] truncate max-w-[200px]">{customer.name}</div>
                        {customer.businessName && (
                          <div className="text-xs text-[var(--color-text-muted)] truncate max-w-[200px]">{customer.businessName}</div>
                        )}
                        {/* Mobile view only items */}
                        <div className="md:hidden text-xs text-[var(--color-text-muted)] mt-1">{customer.mobile}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap hidden md:table-cell">
                        <div className="text-sm text-[var(--color-text-main)]">{customer.mobile}</div>
                        {customer.email && <div className="text-xs text-[var(--color-text-muted)]">{customer.email}</div>}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap hidden sm:table-cell">
                        <div className="text-sm text-[var(--color-text-muted)]">{customer.customerType}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap hidden lg:table-cell">
                        <Badge variant={getStatusBadgeVariant(customer.status)}>{customer.status}</Badge>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                        <div className="flex items-center justify-end gap-2">
                          <Link 
                            to={`${ROUTES.CUSTOMERS}/${customer.id}`} 
                            className="p-1.5 text-slate-400 hover:text-blue-600 rounded transition-colors"
                            title="View Details"
                          >
                            <Eye size={18} />
                          </Link>
                          <Can permission="CUSTOMERS_UPDATE">
                            <Link 
                              to={`${ROUTES.CUSTOMERS}/${customer.id}/edit`} 
                              className="p-1.5 text-slate-400 hover:text-amber-600 rounded transition-colors"
                              title="Edit"
                            >
                              <Edit2 size={18} />
                            </Link>
                          </Can>
                        </div>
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
