import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ShieldAlert } from 'lucide-react';
import { Button } from '../components/common/Button';
import { ROUTES } from '../utils/constants';

export const Forbidden: React.FC = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col justify-center items-center px-4 py-12">
      <div className="bg-white p-8 md:p-12 rounded-xl shadow-lg border border-[var(--color-border)] max-w-md w-full text-center">
        <div className="mx-auto w-20 h-20 bg-red-50 text-red-500 rounded-full flex items-center justify-center mb-6 shadow-inner ring-4 ring-red-50">
          <ShieldAlert size={40} />
        </div>
        
        <h1 className="text-3xl font-extrabold text-[var(--color-text-main)] mb-2">403</h1>
        <h2 className="text-xl font-bold text-slate-700 mb-4">Access Denied</h2>
        
        <p className="text-[var(--color-text-muted)] mb-8">
          You don't have permission to access this resource. If you believe this is an error, please contact your administrator.
        </p>
        
        <Button 
          onClick={() => navigate(ROUTES.DASHBOARD)} 
          className="w-full text-base py-3"
        >
          Back to Dashboard
        </Button>
      </div>
    </div>
  );
};
