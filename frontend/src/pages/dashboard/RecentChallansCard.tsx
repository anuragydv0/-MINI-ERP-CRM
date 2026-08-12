import React from 'react';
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
      return <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-bold bg-success-bg text-success border border-success/20 uppercase tracking-wider">CONFIRMED</span>;
    case 'CANCELLED':
      return <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-bold bg-error-container text-on-error-container border border-error/20 uppercase tracking-wider">CANCELLED</span>;
    case 'DRAFT':
    default:
      return <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-bold bg-surface-variant text-on-surface-variant border border-outline-variant uppercase tracking-wider">DRAFT</span>;
  }
};

export const RecentChallansCard: React.FC<RecentChallansCardProps> = ({ challans, isLoading, error }) => {
  return (
    <div className="bg-surface-container-lowest border border-outline-variant rounded-xl flex flex-col h-full overflow-hidden shadow-sm w-full">
      <div className="p-5 border-b border-outline-variant flex justify-between items-center bg-surface-container-lowest">
        <div>
          <h2 className="text-title-lg font-title-lg font-bold text-on-surface">Recent Challans</h2>
        </div>
        <Link 
          to={ROUTES.CHALLANS} 
          className="text-label-md font-label-md text-primary hover:text-primary-container flex items-center gap-1 transition-colors"
        >
          View all <ArrowRight size={16} />
        </Link>
      </div>
      
      <div className="flex-1 overflow-x-auto w-full">
        {isLoading ? (
          <div className="p-6 space-y-4">
            {[1, 2, 3, 4].map(i => (
              <div key={i} className="flex justify-between items-center border-b border-outline-variant/50 pb-4 last:border-0 last:pb-0 animate-pulse">
                <div className="space-y-2">
                  <div className="h-4 w-32 bg-surface-variant rounded"></div>
                  <div className="h-3 w-24 bg-surface-variant/70 rounded"></div>
                </div>
                <div className="h-5 w-20 bg-surface-variant rounded-full"></div>
              </div>
            ))}
          </div>
        ) : error ? (
          <div className="p-6 text-center text-error bg-error-container m-4 rounded-lg font-body-md text-body-md">
            {error}
          </div>
        ) : challans.length === 0 ? (
          <div className="p-10 flex flex-col items-center justify-center text-center h-full">
            <div className="w-12 h-12 bg-surface-container text-secondary rounded-full flex items-center justify-center mb-3">
              <Clock size={24} />
            </div>
            <p className="text-on-surface font-medium font-body-md text-body-md">No challans yet.</p>
            <p className="text-sm font-body-sm text-secondary mt-1">Create a challan to see it here.</p>
          </div>
        ) : (
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-outline-variant bg-surface-container-low/50">
                <th className="px-5 py-3 text-label-md font-label-md text-secondary font-medium">Challan</th>
                <th className="px-5 py-3 text-label-md font-label-md text-secondary font-medium hidden sm:table-cell">Date</th>
                <th className="px-5 py-3 text-label-md font-label-md text-secondary font-medium">Items</th>
                <th className="px-5 py-3 text-label-md font-label-md text-secondary font-medium text-right">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-outline-variant/50 bg-surface-container-lowest">
              {challans.map((challan) => (
                <tr key={challan.id} className="hover:bg-surface-container-low/30 transition-colors group">
                  <td className="px-5 py-4 whitespace-nowrap">
                    <div className="text-body-md font-body-md font-medium text-on-surface">{challan.challanNumber}</div>
                    <div className="text-body-sm font-body-sm text-secondary sm:hidden mt-0.5">
                      {new Date(challan.createdAt).toLocaleDateString()}
                    </div>
                  </td>
                  <td className="px-5 py-4 whitespace-nowrap hidden sm:table-cell">
                    <div className="text-body-md font-body-md text-secondary">
                      {new Date(challan.createdAt).toLocaleDateString()}
                    </div>
                  </td>
                  <td className="px-5 py-4 whitespace-nowrap">
                    <div className="text-body-md font-body-md text-secondary">{challan.totalQuantity} units</div>
                  </td>
                  <td className="px-5 py-4 whitespace-nowrap text-right">
                    {getStatusBadge(challan.status)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
};
