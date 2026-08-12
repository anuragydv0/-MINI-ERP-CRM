import React from 'react';
import { Card } from '../../components/common/Card';
import type { ChallanSummary } from '../../types/challan';
import { FileEdit, CheckCircle, XCircle } from 'lucide-react';

interface ChallanSummaryCardProps {
  summary: ChallanSummary | null;
  isLoading: boolean;
  error?: string;
}

export const ChallanSummaryCard: React.FC<ChallanSummaryCardProps> = ({ summary, isLoading, error }) => {
  return (
    <Card className="border-0 shadow-sm ring-1 ring-[var(--color-border)] flex flex-col h-full">
      <div className="p-6 border-b border-[var(--color-border)]">
        <h2 className="text-lg font-semibold text-[var(--color-text-main)]">Challan Overview</h2>
        <p className="text-sm text-[var(--color-text-muted)] mt-1">Status breakdown of all sales challans</p>
      </div>
      
      <div className="p-6 flex-1 flex flex-col justify-center">
        {isLoading ? (
          <div className="space-y-4">
            {[1, 2, 3].map(i => (
              <div key={i} className="flex justify-between items-center p-3 rounded-lg bg-slate-50 animate-pulse">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-slate-200"></div>
                  <div className="h-4 w-20 bg-slate-200 rounded"></div>
                </div>
                <div className="h-6 w-10 bg-slate-200 rounded"></div>
              </div>
            ))}
          </div>
        ) : error ? (
          <div className="text-center p-4 text-[var(--color-danger)] bg-red-50 rounded-lg">
            {error}
          </div>
        ) : !summary ? (
          <div className="text-center p-4 text-[var(--color-text-muted)]">
            No data available.
          </div>
        ) : (
          <div className="space-y-4">
            <div className="flex justify-between items-center p-4 rounded-lg bg-slate-50 border border-slate-100">
              <div className="flex items-center gap-3 text-slate-700">
                <FileEdit size={20} className="text-slate-500" />
                <span className="font-medium">Draft</span>
              </div>
              <span className="text-xl font-bold text-slate-700">{summary.draft}</span>
            </div>
            
            <div className="flex justify-between items-center p-4 rounded-lg bg-blue-50 border border-blue-100">
              <div className="flex items-center gap-3 text-blue-700">
                <CheckCircle size={20} className="text-blue-600" />
                <span className="font-medium">Confirmed</span>
              </div>
              <span className="text-xl font-bold text-blue-700">{summary.confirmed}</span>
            </div>
            
            <div className="flex justify-between items-center p-4 rounded-lg bg-red-50 border border-red-100">
              <div className="flex items-center gap-3 text-red-700">
                <XCircle size={20} className="text-red-600" />
                <span className="font-medium">Cancelled</span>
              </div>
              <span className="text-xl font-bold text-red-700">{summary.cancelled}</span>
            </div>
          </div>
        )}
      </div>
    </Card>
  );
};
