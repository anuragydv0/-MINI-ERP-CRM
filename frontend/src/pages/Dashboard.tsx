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
import { DashboardFollowUps } from '../components/followups/DashboardFollowUps';

export const Dashboard: React.FC = () => {
  const { user } = useAuth();
  const dashboard = useDashboard();

  return (
    <>
      <PageHeader 
        title="Dashboard" 
        description={`Welcome back, ${user?.name || 'System Admin'}. Here's an overview of your ERP operations.`} 
      >
        <Button 
          variant="primary" 
          className="flex items-center gap-2 bg-primary hover:bg-primary-container text-on-primary shadow-sm"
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
      
      <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,2fr)_minmax(300px,1fr)] gap-6 mb-6 items-start">
        {/* Main Column */}
        <div className="flex flex-col w-full gap-6">
          <RecentChallansCard 
            challans={dashboard.recentChallans} 
            isLoading={dashboard.isLoading} 
            error={dashboard.errors.recentChallans} 
          />
          <LowStockCard 
            products={dashboard.lowStockProducts} 
            isLoading={dashboard.isLoading} 
            error={dashboard.errors.lowStock} 
          />
        </div>
        
        {/* Side Column */}
        <div className="flex flex-col w-full gap-6">
          <DashboardFollowUps />
          <ChallanSummaryCard 
            summary={dashboard.challanSummary} 
            isLoading={dashboard.isLoading} 
            error={dashboard.errors.challanSummary} 
          />
          <QuickActions />
        </div>
      </div>
    </>
  );
};
