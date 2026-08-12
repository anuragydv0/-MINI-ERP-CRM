import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ShieldAlert } from 'lucide-react';
import { Button } from '../components/common/Button';
import { ROUTES } from '../utils/constants';

export const Forbidden: React.FC = () => {
  const navigate = useNavigate();

  return (
    <div className="h-[calc(100vh-64px)] w-full flex flex-col justify-center items-center px-4">
      <div className="bg-surface p-8 md:p-12 rounded-2xl shadow-sm border border-outline-variant max-w-md w-full text-center">
        <div className="mx-auto w-20 h-20 bg-error-container text-error rounded-full flex items-center justify-center mb-6">
          <ShieldAlert size={40} />
        </div>
        
        <h1 className="text-display-sm font-display-sm font-black text-on-surface mb-2">403</h1>
        <h2 className="text-headline-sm font-headline-sm font-bold text-on-surface mb-4">Access Denied</h2>
        
        <p className="text-body-md text-secondary mb-8 leading-relaxed">
          You don't have permission to access this page. If you believe this is an error, please contact your administrator.
        </p>
        
        <Button 
          variant="primary"
          onClick={() => navigate(ROUTES.DASHBOARD)} 
          className="w-full text-label-lg py-3"
        >
          Back to Dashboard
        </Button>
      </div>
    </div>
  );
};
