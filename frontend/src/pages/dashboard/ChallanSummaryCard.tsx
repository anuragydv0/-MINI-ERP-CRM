import React from 'react';
import type { ChallanSummary } from '../../types/challan';
import { FileEdit, CheckCircle, XCircle } from 'lucide-react';

interface ChallanSummaryCardProps {
  summary: ChallanSummary | null;
  isLoading: boolean;
  error?: string;
}

export const ChallanSummaryCard: React.FC<ChallanSummaryCardProps> = ({ summary, isLoading, error }) => {
  return (
    <div className="bg-surface-container-lowest border border-outline-variant rounded-xl flex flex-col h-full shadow-sm w-full">
      <div className="p-5 border-b border-outline-variant bg-surface-container-lowest">
        <h2 className="text-title-lg font-title-lg font-bold text-on-surface">Challan Overview</h2>
      </div>
      
      <div className="p-5 flex-1 flex flex-col justify-center">
        {isLoading ? (
          <div className="space-y-3">
            {[1, 2, 3].map(i => (
              <div key={i} className="flex justify-between items-center p-3 rounded-lg border border-outline-variant/30 animate-pulse">
                <div className="flex items-center gap-3">
                  <div className="w-5 h-5 rounded bg-surface-variant"></div>
                  <div className="h-4 w-20 bg-surface-variant rounded"></div>
                </div>
                <div className="h-5 w-8 bg-surface-variant rounded"></div>
              </div>
            ))}
          </div>
        ) : error ? (
          <div className="text-center p-4 text-error bg-error-container rounded-lg font-body-md text-body-md">
            {error}
          </div>
        ) : !summary ? (
          <div className="text-center p-4 text-secondary font-body-md text-body-md">
            No data available.
          </div>
        ) : (
          <div className="space-y-3">
            <div className="flex justify-between items-center p-3 rounded-lg border border-outline-variant hover:bg-surface-container-low/50 transition-colors">
              <div className="flex items-center gap-3 text-secondary">
                <FileEdit size={18} className="text-secondary" />
                <span className="font-label-md text-label-md">Draft</span>
              </div>
              <span className="text-title-lg font-title-lg font-bold text-on-surface">{summary.draft}</span>
            </div>
            
            <div className="flex justify-between items-center p-3 rounded-lg border border-success/30 bg-success-bg/30 hover:bg-success-bg/50 transition-colors">
              <div className="flex items-center gap-3 text-success">
                <CheckCircle size={18} className="text-success" />
                <span className="font-label-md text-label-md text-on-surface">Confirmed</span>
              </div>
              <span className="text-title-lg font-title-lg font-bold text-success">{summary.confirmed}</span>
            </div>
            
            <div className="flex justify-between items-center p-3 rounded-lg border border-error/30 bg-error-container/30 hover:bg-error-container/50 transition-colors">
              <div className="flex items-center gap-3 text-error">
                <XCircle size={18} className="text-error" />
                <span className="font-label-md text-label-md text-on-surface">Cancelled</span>
              </div>
              <span className="text-title-lg font-title-lg font-bold text-error">{summary.cancelled}</span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
