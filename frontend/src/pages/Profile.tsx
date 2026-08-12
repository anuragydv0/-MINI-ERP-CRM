import React from 'react';
import { PageHeader } from '../components/layout/PageHeader';
import { User, Mail, Shield, BadgeCheck, ShieldAlert } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';

export const Profile: React.FC = () => {
  const { user } = useAuth();
  
  if (!user) return null;

  const userInitial = (user.name || user.email || 'U').charAt(0).toUpperCase();

  const getRoleBadge = (role: string) => {
    switch (role) {
      case 'ADMIN':
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-label-md font-bold bg-[#FEF2F2] text-[#DC2626] uppercase tracking-wider border border-[#DC2626]/20">
            <ShieldAlert size={14} /> {role}
          </span>
        );
      case 'SALES':
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-label-md font-bold bg-[#ECFDF5] text-[#059669] uppercase tracking-wider border border-[#059669]/20">
            <BadgeCheck size={14} /> {role}
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-label-md font-bold bg-primary-container/20 text-primary uppercase tracking-wider border border-primary/20">
            <Shield size={14} /> {role}
          </span>
        );
    }
  };

  return (
    <>
      <PageHeader 
        title="My Profile" 
        description="View your personal account information and permissions" 
      />

      <div className="max-w-4xl space-y-6 mx-auto w-full pt-4">
        
        {/* Profile Header Card */}
        <div className="bg-surface border border-outline-variant rounded-2xl p-8 flex flex-col md:flex-row items-center md:items-start gap-8 shadow-sm">
          <div className="w-24 h-24 rounded-full bg-primary-container text-on-primary-container flex items-center justify-center font-black text-display-md flex-shrink-0 border-4 border-surface shadow-sm">
            {userInitial}
          </div>
          <div className="text-center md:text-left flex-1">
            <h2 className="text-display-sm font-display-sm font-bold text-on-surface mb-2">
              {user.name || 'User'}
            </h2>
            <p className="text-title-sm font-title-sm text-secondary mb-4">
              {user.email}
            </p>
            <div className="flex justify-center md:justify-start">
              {getRoleBadge(user.role)}
            </div>
          </div>
        </div>

        {/* Account Details */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-surface border border-outline-variant rounded-xl p-6 shadow-sm hover:shadow-md transition-shadow">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-lg bg-surface-container border border-outline-variant text-secondary flex items-center justify-center">
                <User size={20} />
              </div>
              <h3 className="text-title-md font-title-md font-bold text-on-surface">Personal Info</h3>
            </div>
            <div className="space-y-4">
              <div>
                <label className="text-label-md font-label-md text-secondary block mb-1">Full Name</label>
                <div className="text-body-md font-medium text-on-surface">{user.name || 'Not provided'}</div>
              </div>
            </div>
          </div>

          <div className="bg-surface border border-outline-variant rounded-xl p-6 shadow-sm hover:shadow-md transition-shadow">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-lg bg-surface-container border border-outline-variant text-secondary flex items-center justify-center">
                <Mail size={20} />
              </div>
              <h3 className="text-title-md font-title-md font-bold text-on-surface">Contact</h3>
            </div>
            <div className="space-y-4">
              <div>
                <label className="text-label-md font-label-md text-secondary block mb-1">Email Address</label>
                <div className="text-body-md font-medium text-on-surface">{user.email}</div>
              </div>
            </div>
          </div>
        </div>
        
      </div>
    </>
  );
};
