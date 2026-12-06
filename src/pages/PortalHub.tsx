import React from 'react';
import { Link } from 'react-router-dom';
import { Shield, Users, Landmark, FileCheck2, Building2, ArrowRight } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { getHomeRouteForRole } from '../components/ProtectedRoute';

export const PortalHub: React.FC = () => {
  const { currentUser } = useApp();

  const portals = [
    {
      title: 'Executive Command',
      meta: 'DGI · President · VP',
      to:
        currentUser && ['dgi', 'president', 'vp'].includes(currentUser.role)
          ? '/command'
          : '/login/command',
      icon: Shield,
      borderAccent: 'border-t-2 border-t-[#B89242]',
    },
    {
      title: 'Department Director',
      meta: '5 Directorate Units',
      to:
        currentUser?.role === 'director'
          ? getHomeRouteForRole(currentUser.role, currentUser.department)
          : '/login/dept',
      icon: Building2,
      borderAccent: 'border-t-2 border-t-[#364620]',
    },
    {
      title: 'HR & Outreach',
      meta: 'Master Attendance · Roster',
      to: currentUser?.role === 'hr' ? '/hr' : '/login/hr',
      icon: Users,
      borderAccent: 'border-t-2 border-t-[#364620]',
    },
    {
      title: 'Finance & Registrations',
      meta: 'Delegate Verification · Fees',
      to: currentUser?.role === 'finance' ? '/finance' : '/login/finance',
      icon: Landmark,
      borderAccent: 'border-t-2 border-t-[#8C2327]',
    },
    {
      title: 'Student Registration',
      meta: 'Public Form · Status Check',
      to: '/register',
      icon: FileCheck2,
      borderAccent: 'border-t-2 border-t-[#222B15]',
    },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-[#F6F3EB]">
      <header className="bg-[#222B15] text-white border-b border-[#B89242]/40">
        <div className="max-w-5xl mx-auto px-6 py-3.5 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <img
              src="/apsmun-logo.png"
              alt="APS MUN VIII"
              className="w-9 h-9 rounded object-cover ring-1 ring-[#C9A457]/50"
            />
            <div className="font-serif text-base font-semibold text-white">
              APS MUN <span className="text-[#DEC07A]">VIII</span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {currentUser ? (
              <Link
                to={getHomeRouteForRole(currentUser.role, currentUser.department)}
                className="px-3 py-1.5 rounded bg-white/10 hover:bg-white/15 text-xs font-mono text-[#DEC07A]"
              >
                {currentUser.username} →
              </Link>
            ) : (
              <span className="text-xs font-mono text-[#C5CCB8]">APS NMC</span>
            )}
          </div>
        </div>
      </header>

      <main className="flex-1 flex items-center justify-center px-6 py-10">
        <div className="w-full max-w-5xl space-y-5">
          <div className="flex items-center justify-between">
            <h1 className="font-serif text-xl font-semibold text-[#1C2118]">Internal Portals</h1>
            <span className="text-xs font-mono text-[#5E6458]">PKT (UTC+5)</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {portals.map((portal) => {
              const Icon = portal.icon;
              return (
                <Link
                  key={portal.title}
                  to={portal.to}
                  className={`group bg-white rounded-md border border-[#E2DAC9] ${portal.borderAccent} p-5 hover:border-[#B9AE96] transition-colors flex flex-col justify-between gap-5`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="w-9 h-9 rounded border border-[#E2DAC9] bg-[#F6F3EB] flex items-center justify-center text-[#222B15]">
                      <Icon className="w-4 h-4" strokeWidth={1.75} />
                    </div>
                    <span className="text-[11px] font-mono text-[#5E6458]">{portal.meta}</span>
                  </div>

                  <div className="flex items-center justify-between pt-2 border-t border-[#F0EAE0]">
                    <span className="font-serif text-base font-semibold text-[#1C2118]">
                      {portal.title}
                    </span>
                    <ArrowRight className="w-4 h-4 text-[#5E6458] group-hover:text-[#1C2118] group-hover:translate-x-0.5 transition-transform" />
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </main>
    </div>
  );
};
