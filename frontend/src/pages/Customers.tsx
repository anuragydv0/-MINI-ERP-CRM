import React, { useState, useEffect } from 'react';
import { PageHeader } from '../components/layout/PageHeader';
import { Button } from '../components/common/Button';
import { SearchInput } from '../components/common/SearchInput';
import { Pagination } from '../components/common/Pagination';
import { Eye, Edit2, Search, Filter, Download, Plus } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { ROUTES } from '../utils/constants';
import { useCustomers } from '../hooks/useCustomers';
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

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'ACTIVE': 
        return <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-bold bg-success-bg text-success border border-success/20 uppercase tracking-wider">ACTIVE</span>;
      case 'INACTIVE': 
        return <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-bold bg-error-container text-on-error-container border border-error/20 uppercase tracking-wider">INACTIVE</span>;
      case 'LEAD': 
        return <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-bold bg-warning-bg text-warning border border-warning/20 uppercase tracking-wider">LEAD</span>;
      default: 
        return <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-bold bg-surface-variant text-on-surface-variant border border-outline-variant uppercase tracking-wider">{status}</span>;
    }
  };

  const getInitials = (name: string) => {
    return name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase();
  };

  return (
    <>
      <PageHeader 
        title="Customers" 
        description="Manage your customer records and follow-ups" 
      >
        <Can permission="CUSTOMERS_CREATE">
          <Button 
            variant="primary" 
            className="flex items-center gap-2 bg-primary hover:bg-primary-container text-on-primary shadow-sm"
            onClick={() => navigate(`${ROUTES.CUSTOMERS}/new`)}
          >
            <Plus size={18} />
            <span>Add Customer</span>
          </Button>
        </Can>
      </PageHeader>

      <div className="bg-surface-container-lowest border border-outline-variant rounded-xl flex flex-col w-full overflow-hidden shadow-sm h-full">
        {/* Filter Bar */}
        <div className="p-4 border-b border-outline-variant bg-surface-container-lowest flex flex-col sm:flex-row gap-4 items-center justify-between">
          <div className="w-full sm:w-72">
            <SearchInput 
              value={searchTerm} 
              onChange={setSearchTerm} 
              placeholder="Search customers..." 
            />
          </div>
          <div className="flex items-center gap-3 w-full sm:w-auto hidden sm:flex">
            <Button variant="secondary" className="flex items-center gap-2 text-secondary bg-surface-container-lowest">
              <Filter size={16} />
              <span>Filter</span>
            </Button>
            <Button variant="secondary" className="flex items-center gap-2 text-secondary bg-surface-container-lowest">
              <Download size={16} />
              <span>Export</span>
            </Button>
          </div>
        </div>

        {/* Data Table */}
        <div className="flex-1 overflow-x-auto w-full">
          {error ? (
            <div className="p-8">
              <ErrorState title="Error Loading Customers" message={error} onRetry={refresh} />
            </div>
          ) : (
            <table className="w-full text-left border-collapse">
              <thead className="sticky top-0 z-10 bg-surface-container-lowest shadow-sm">
                <tr className="border-b border-outline-variant text-label-md font-label-md text-secondary uppercase tracking-wider bg-surface-container-low/50">
                  <th scope="col" className="px-6 py-4 font-medium whitespace-nowrap">
                    Customer
                  </th>
                  <th scope="col" className="px-6 py-4 font-medium whitespace-nowrap hidden md:table-cell">
                    Contact
                  </th>
                  <th scope="col" className="px-6 py-4 font-medium whitespace-nowrap hidden sm:table-cell">
                    Type
                  </th>
                  <th scope="col" className="px-6 py-4 font-medium whitespace-nowrap hidden lg:table-cell">
                    Status
                  </th>
                  <th scope="col" className="px-6 py-4 font-medium whitespace-nowrap hidden xl:table-cell">
                    Created
                  </th>
                  <th scope="col" className="px-6 py-4 font-medium whitespace-nowrap text-right">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="bg-surface-container-lowest divide-y divide-outline-variant/50">
                {isLoading ? (
                  Array.from({ length: 5 }).map((_, i) => (
                    <tr key={i} className="animate-pulse">
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded bg-surface-variant flex-shrink-0"></div>
                          <div className="w-full">
                            <div className="h-4 bg-surface-variant rounded w-3/4 mb-1.5"></div>
                            <div className="h-3 bg-surface-variant/70 rounded w-1/2"></div>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 hidden md:table-cell"><div className="h-4 bg-surface-variant rounded w-full mb-1.5"></div><div className="h-3 bg-surface-variant/70 rounded w-2/3"></div></td>
                      <td className="px-6 py-4 hidden sm:table-cell"><div className="h-5 bg-surface-variant rounded w-20"></div></td>
                      <td className="px-6 py-4 hidden lg:table-cell"><div className="h-5 bg-surface-variant rounded-full w-16"></div></td>
                      <td className="px-6 py-4 hidden xl:table-cell"><div className="h-4 bg-surface-variant rounded w-24"></div></td>
                      <td className="px-6 py-4 text-right"><div className="h-8 bg-surface-variant rounded w-24 ml-auto"></div></td>
                    </tr>
                  ))
                ) : customers.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-6 py-16 text-center">
                      <div className="flex flex-col items-center justify-center">
                        <div className="w-12 h-12 bg-surface-container text-secondary rounded-full flex items-center justify-center mb-3">
                          <Search size={24} />
                        </div>
                        <p className="text-on-surface font-medium font-body-md text-body-md">
                          {searchTerm ? "No customers match your search." : "No customers found."}
                        </p>
                        <p className="text-sm font-body-sm text-secondary mt-1 mb-4">
                          {searchTerm ? "Try adjusting your filters or search term." : "Add your first customer to get started."}
                        </p>
                        {searchTerm ? (
                          <Button variant="secondary" onClick={() => setSearchTerm('')} className="bg-surface-container-lowest">
                            Clear Search
                          </Button>
                        ) : (
                          <Can permission="CUSTOMERS_CREATE">
                            <Button variant="primary" onClick={() => navigate(`${ROUTES.CUSTOMERS}/new`)}>
                              Add Customer
                            </Button>
                          </Can>
                        )}
                      </div>
                    </td>
                  </tr>
                ) : (
                  customers.map((customer) => (
                    <tr key={customer.id} className="hover:bg-surface-container-low/30 transition-colors group">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded bg-primary-fixed-dim text-primary flex items-center justify-center font-bold font-label-md text-label-md flex-shrink-0">
                            {getInitials(customer.name)}
                          </div>
                          <div>
                            <div className="text-body-md font-body-md font-semibold text-on-surface truncate max-w-[200px]">{customer.name}</div>
                            {customer.businessName && (
                              <div className="text-body-sm font-body-sm text-secondary truncate max-w-[200px]">{customer.businessName}</div>
                            )}
                            <div className="md:hidden text-body-sm font-body-sm text-secondary mt-0.5">{customer.mobile}</div>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap hidden md:table-cell">
                        <div className="text-body-md font-body-md text-on-surface">{customer.mobile}</div>
                        {customer.email && <div className="text-body-sm font-body-sm text-secondary">{customer.email}</div>}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap hidden sm:table-cell">
                        <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-surface-variant text-on-surface-variant">
                          {customer.customerType}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap hidden lg:table-cell">
                        {getStatusBadge(customer.status)}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap hidden xl:table-cell text-body-sm font-body-sm text-secondary">
                        {new Date(customer.createdAt).toLocaleDateString()}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-right">
                        <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                          <Link 
                            to={`${ROUTES.CUSTOMERS}/${customer.id}`} 
                            className="p-1.5 text-secondary hover:text-primary hover:bg-primary-container/10 rounded transition-colors"
                            title="View Details"
                          >
                            <Eye size={18} />
                          </Link>
                          <Can permission="CUSTOMERS_UPDATE">
                            <Link 
                              to={`${ROUTES.CUSTOMERS}/${customer.id}/edit`} 
                              className="p-1.5 text-secondary hover:text-warning hover:bg-warning-bg rounded transition-colors"
                              title="Edit"
                            >
                              <Edit2 size={18} />
                            </Link>
                          </Can>
                        </div>
                        {/* Mobile visible actions */}
                        <div className="flex items-center justify-end gap-2 sm:hidden">
                          <Link 
                            to={`${ROUTES.CUSTOMERS}/${customer.id}`} 
                            className="p-1.5 text-secondary hover:text-primary"
                          >
                            <Eye size={18} />
                          </Link>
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
          <div className="p-4 border-t border-outline-variant bg-surface-container-lowest flex items-center justify-between">
            <div className="text-body-sm font-body-sm text-secondary hidden sm:block">
              Showing <span className="font-medium text-on-surface">{(meta.page - 1) * meta.limit + 1}</span> to <span className="font-medium text-on-surface">{Math.min(meta.page * meta.limit, meta.total)}</span> of <span className="font-medium text-on-surface">{meta.total}</span> results
            </div>
            <Pagination 
              currentPage={meta.page}
              totalPages={meta.totalPages}
              onPageChange={handlePageChange}
            />
          </div>
        )}
      </div>
    </>
  );
};
