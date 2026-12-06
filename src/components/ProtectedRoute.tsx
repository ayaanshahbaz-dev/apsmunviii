import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { DEPT_NAME_TO_SLUG, type DepartmentName, type UserRole } from '../types';

export function getHomeRouteForRole(role: UserRole, department: string | null): string {
  if (role === 'dgi' || role === 'president' || role === 'vp') return '/command';
  if (role === 'hr') return '/hr';
  if (role === 'finance') return '/finance';
  if (role === 'director' && department && department in DEPT_NAME_TO_SLUG) {
    return `/dept/${DEPT_NAME_TO_SLUG[department as DepartmentName]}`;
  }
  return '/';
}

interface ProtectedRouteProps {
  allowedRoles: UserRole[];
  children: React.ReactNode;
}

export const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ allowedRoles, children }) => {
  const { currentUser, authLoading } = useApp();
  const location = useLocation();

  if (authLoading) {
    return (
      <div className="min-h-screen bg-[#F6F3EB] flex items-center justify-center">
        <div className="bg-white border border-[#E2DAC9] rounded-md px-5 py-3 text-xs font-mono text-[#5E6458]">
          Verifying session...
        </div>
      </div>
    );
  }

  if (!currentUser) {
    return <Navigate to="/login" state={{ from: location.pathname }} replace />;
  }

  if (!allowedRoles.includes(currentUser.role)) {
    return <Navigate to={getHomeRouteForRole(currentUser.role, currentUser.department)} replace />;
  }

  return <>{children}</>;
};
