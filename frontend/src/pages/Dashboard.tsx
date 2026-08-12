import React from 'react';
import { PageHeader } from '../components/layout/PageHeader';
import { Button } from '../components/common/Button';
import { RefreshCcw } from 'lucide-react';
import { useDashboard } from '../hooks/useDashboard';
import { KpiCards } from './dashboard/KpiCards';
import { ChallanSummaryCard } from './dashboard/ChallanSummaryCard';
import { LowStockCard } from './dashboard/LowStockCard';
import { RecentChallansCard } from './dashboard/RecentChallansCard';
import { QuickActions } from './dashboard/QuickActions';
import { useAuth } from '../hooks/useAuth';

export const Dashboard: React.FC = () => {
  const { user } = useAuth();
  const dashboard = useDashboard();

  return (
    <>
      <PageHeader 
        title="Dashboard" 
        description={`Welcome back, ${user?.name || 'User'}! Here's an overview of your ERP operations.`} 
      >
        <Button 
          variant="secondary" 
          className="flex items-center gap-2"
          onClick={dashboard.refresh}
          disabled={dashboard.isLoading}
        >
          <RefreshCcw size={16} className={dashboard.isLoading ? "animate-spin" : ""} />
          <span>Refresh</span>
        </Button>
      </PageHeader>
      
      {/* KPI Section */}
      <KpiCards 
        totalCustomers={dashboard.totalCustomers}
        totalProducts={dashboard.totalProducts}
        lowStockCount={dashboard.lowStockProducts.length}
        totalChallans={dashboard.challanSummary?.total || dashboard.recentChallans.length || 0}
        isLoading={dashboard.isLoading}
      />
      
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
        {/* Main Column - Takes 2/3 space on large screens */}
        <div className="lg:col-span-2 space-y-6">
          <RecentChallansCard 
            challans={dashboard.recentChallans} 
            isLoading={dashboard.isLoading} 
            error={dashboard.errors.recentChallans} 
          />
        </div>
        
        {/* Side Column - Takes 1/3 space on large screens */}
        <div className="space-y-6">
          <ChallanSummaryCard 
            summary={dashboard.challanSummary} 
            isLoading={dashboard.isLoading} 
            error={dashboard.errors.challanSummary} 
          />
          <QuickActions />
        </div>
      </div>
      
      <div className="grid grid-cols-1 gap-6">
        <LowStockCard 
          products={dashboard.lowStockProducts} 
          isLoading={dashboard.isLoading} 
          error={dashboard.errors.lowStock} 
        />
      </div>
    </>
  );
};
