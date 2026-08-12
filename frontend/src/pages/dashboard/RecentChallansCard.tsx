import React from 'react';
import { Card } from '../../components/common/Card';
import type { Challan } from '../../types/challan';
import { ArrowRight, Clock } from 'lucide-react';
import { Link } from 'react-router-dom';
import { ROUTES } from '../../utils/constants';

interface RecentChallansCardProps {
  challans: Challan[];
  isLoading: boolean;
  error?: string;
}

const getStatusBadge = (status: string) => {
  switch (status) {
    case 'CONFIRMED':
      return <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800 border border-blue-200">CONFIRMED</span>;
    case 'CANCELLED':
      return <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-800 border border-red-200">CANCELLED</span>;
    case 'DRAFT':
    default:
      return <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-slate-100 text-slate-800 border border-slate-200">DRAFT</span>;
  }
};

export const RecentChallansCard: React.FC<RecentChallansCardProps> = ({ challans, isLoading, error }) => {
  return (
    <Card className="border-0 shadow-sm ring-1 ring-[var(--color-border)] flex flex-col h-full">
      <div className="p-6 border-b border-[var(--color-border)] flex justify-between items-center">
        <div>
          <h2 className="text-lg font-semibold text-[var(--color-text-main)]">Recent Challans</h2>
          <p className="text-sm text-[var(--color-text-muted)] mt-1">Latest dispatch records</p>
        </div>
        <Link 
          to={ROUTES.CHALLANS} 
          className="text-sm font-medium text-[var(--color-primary)] hover:text-blue-700 flex items-center gap-1"
        >
          View all <ArrowRight size={16} />
        </Link>
      </div>
      
      <div className="flex-1 overflow-x-auto">
        {isLoading ? (
          <div className="p-6 space-y-4">
            {[1, 2, 3, 4].map(i => (
              <div key={i} className="flex justify-between items-center border-b border-slate-100 pb-4 last:border-0 last:pb-0 animate-pulse">
                <div className="space-y-2">
                  <div className="h-4 w-32 bg-slate-200 rounded"></div>
                  <div className="h-3 w-24 bg-slate-100 rounded"></div>
                </div>
                <div className="h-6 w-20 bg-slate-200 rounded-full"></div>
              </div>
            ))}
          </div>
        ) : error ? (
          <div className="p-6 text-center text-[var(--color-danger)] bg-red-50 m-4 rounded-lg">
            {error}
          </div>
        ) : challans.length === 0 ? (
          <div className="p-10 flex flex-col items-center justify-center text-center h-full">
            <div className="w-12 h-12 bg-slate-100 text-slate-400 rounded-full flex items-center justify-center mb-3">
              <Clock size={24} />
            </div>
            <p className="text-[var(--color-text-main)] font-medium">No challans yet.</p>
            <p className="text-sm text-[var(--color-text-muted)] mt-1">Create a challan to see it here.</p>
          </div>
        ) : (
          <table className="min-w-full divide-y divide-[var(--color-border)]">
            <thead className="bg-slate-50">
              <tr>
                <th scope="col" className="px-6 py-3 text-left text-xs font-semibold text-[var(--color-text-muted)] uppercase tracking-wider">
                  Challan
                </th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-semibold text-[var(--color-text-muted)] uppercase tracking-wider hidden sm:table-cell">
                  Date
                </th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-semibold text-[var(--color-text-muted)] uppercase tracking-wider">
                  Items
                </th>
                <th scope="col" className="px-6 py-3 text-right text-xs font-semibold text-[var(--color-text-muted)] uppercase tracking-wider">
                  Status
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-[var(--color-border)]">
              {challans.map((challan) => (
                <tr key={challan.id} className="hover:bg-slate-50 transition-colors">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm font-medium text-[var(--color-text-main)]">{challan.challanNumber}</div>
                    <div className="text-xs text-[var(--color-text-muted)] sm:hidden mt-1">
                      {new Date(challan.createdAt).toLocaleDateString()}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap hidden sm:table-cell">
                    <div className="text-sm text-[var(--color-text-muted)]">
                      {new Date(challan.createdAt).toLocaleDateString()}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-[var(--color-text-muted)]">{challan.totalQuantity} units</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-right">
                    {getStatusBadge(challan.status)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </Card>
  );
};
