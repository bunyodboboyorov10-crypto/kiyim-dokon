import React from 'react';
import { Navigate, Outlet, useLocation, Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { ShieldAlert, ArrowLeft } from 'lucide-react';

export const AdminRouteGuard: React.FC = () => {
  const { user, isLoading } = useAuth();
  const location = useLocation();

  if (isLoading) {
    return (
      <div className="min-h-screen bg-dark flex items-center justify-center text-white">
        <div className="animate-spin w-8 h-8 border-2 border-gold border-t-transparent rounded-full mr-3" />
        <span className="text-xs uppercase tracking-luxury text-subtle">Verifying credentials...</span>
      </div>
    );
  }

  if (!user) {
    return <Navigate to={`/login?redirect=${encodeURIComponent(location.pathname)}`} replace />;
  }

  const allowedRoles = ['super_admin', 'branch_admin', 'warehouse_manager'];
  if (!allowedRoles.includes(user.role)) {
    return (
      <div className="min-h-screen bg-soft flex items-center justify-center p-4">
        <div className="bg-white p-8 max-w-md w-full border border-borderSoft shadow-xl text-center space-y-4 rounded-sm">
          <div className="w-12 h-12 rounded-full bg-red-50 text-red-600 flex items-center justify-center mx-auto">
            <ShieldAlert className="w-6 h-6 stroke-[1.5]" />
          </div>
          <h2 className="text-xl font-bold uppercase tracking-wide text-dark">Access Restricted</h2>
          <p className="text-xs text-subtle leading-relaxed">
            Your current account role (<strong className="uppercase text-dark">{user.role}</strong>) does not have staff privileges to access the STYLESTORE Management Console.
          </p>
          <div className="pt-2">
            <Link
              to="/"
              className="inline-flex items-center space-x-2 px-6 py-2.5 bg-dark text-white text-xs uppercase tracking-luxury font-semibold hover:bg-gold transition"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back to Store</span>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return <Outlet />;
};
