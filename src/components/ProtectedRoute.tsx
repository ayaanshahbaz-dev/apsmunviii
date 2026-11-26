import React from 'react';
import { Navigate, Link } from 'react-router-dom';
import { ShieldAlert, ArrowLeft, LogOut } from 'lucide-react';
import { useApp } from '../context/AppContext';
import type { UserRole } from '../types';

interface ProtectedRouteProps {
  allowedRole: UserRole;
  children: React.ReactNode;
}

const ROLE_LABELS: Record<UserRole, { name: string; home: string; login: string }> = {
  dgi: { name: 'DGI Administrative Panel', home: '/dgi', login: '/login/dgi' },
  hr: { name: 'HR & Outreach Panel', home: '/hr', login: '/login/hr' },
  finance: { name: 'Finance & Registrations Panel', home: '/finance', login: '/login/finance' },
};

export const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ allowedRole, children }) => {
  const { currentUser, logout } = useApp();

  if (!currentUser) {
    return <Navigate to={ROLE_LABELS[allowedRole].login} replace />;
  }

  if (currentUser.role !== allowedRole) {
    const currentHome = ROLE_LABELS[currentUser.role].home;
    const currentLabel = ROLE_LABELS[currentUser.role].name;
    const targetLabel = ROLE_LABELS[allowedRole].name;

    return (
      <div className="min-h-screen bg-parchment-texture flex items-center justify-center p-6">
        <div className="max-w-md w-full bg-white border border-[#DFD5BE] rounded-2xl shadow-sm p-8 text-center">
          <div className="w-14 h-14 mx-auto rounded-full bg-[#FBECEC] border border-[#821D20]/20 flex items-center justify-center mb-4">
            <ShieldAlert className="w-7 h-7 text-[#821D20]" />
          </div>
          <p className="text-xs font-semibold uppercase tracking-widest text-[#821D20] mb-1">
            Role-Based Access Control
          </p>
          <h1 className="font-serif text-2xl font-bold text-[#1E2317] mb-2">
            Access Restricted
          </h1>
          <p className="text-sm text-[#555C4C] leading-relaxed mb-6">
            You are currently signed in as <strong className="text-[#1E2317]">{currentUser.name}</strong> ({currentUser.title}), which does not have permission to open the <strong className="text-[#1E2317]">{targetLabel}</strong>.
          </p>
          <div className="flex flex-col gap-2.5">
            <Link
              to={currentHome}
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-[#465426] hover:bg-[#323D1A] text-white text-sm font-medium transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              Return to {currentLabel}
            </Link>
            <button
              onClick={logout}
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg border border-[#DFD5BE] hover:bg-[#F8F4EA] text-[#1E2317] text-sm font-medium transition-colors cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
              Sign Out & Switch Account
            </button>
          </div>
        </div>
      </div>
    );
  }

  return <>{children}</>;
};
