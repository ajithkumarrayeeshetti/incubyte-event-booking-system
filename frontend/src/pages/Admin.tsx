import React from 'react';
import { useAuth } from '../features/auth/AuthContext';
import { ShieldCheck } from 'lucide-react';

export const Admin: React.FC = () => {
  const { user } = useAuth();

  if (user?.role !== 'ADMIN') {
    return (
      <div className="max-w-md mx-auto bg-white rounded-dialog border border-border p-10 text-center space-y-3">
        <ShieldCheck size={40} className="mx-auto text-text-secondary" />
        <h2 className="font-heading font-bold text-xl text-brand-navy">Admins only</h2>
        <p className="text-sm text-text-secondary">This area is reserved for administrator accounts.</p>
      </div>
    );
  }

  return (
    <div className="max-w-md mx-auto bg-white rounded-dialog border border-border p-10 text-center space-y-3">
      <ShieldCheck size={40} className="mx-auto text-brand-crimson" />
      <h2 className="font-heading font-bold text-xl text-brand-navy">Admin Dashboard</h2>
      <p className="text-sm text-text-secondary">
        The event management dashboard (create, update, delete and seat management) is part of the next
        development phase. Your admin access is active — check the events API in the meantime.
      </p>
    </div>
  );
};