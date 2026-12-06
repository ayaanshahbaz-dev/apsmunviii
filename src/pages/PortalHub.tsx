import React from 'react';
import { Link } from 'react-router-dom';
import { Shield, Users, Landmark, FileCheck2, Building2, ArrowRight } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { getHomeRouteForRole } from '../components/ProtectedRoute';
import { DEPARTMENT_DIRECTORY } from '../types';

export const PortalHub: React.FC = () => {
  const { currentUser } = useApp();

  const executiveAndMasterPortals = [
    {
      title: 'Executive Command',
      meta: 'dgi.admin · president · vp.aps',
      to:
        currentUser && ['dgi', 'president', 'vp'].includes(currentUser.role)
          ? '/command'
          : '/login/command',
      icon: Shield,
      borderAccent: 'border-t-2 border-t-[#B89242]',
    },
    {
      title: 'HR Master Panel',
      meta: 'hr.outreach · All 7 Units',
      to: currentUser?.role === 'hr' ? '/hr' : '/login/hr',
      icon: Users,
      borderAccent: 'border-t-2 border-t-[#364620]',
    },
    {
      title: 'Finance & Registrations',
      meta: 'finance.reg · Delegate Fees',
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
        <div className="max-w-6xl mx-auto px-6 py-3.5 flex items-center justify-between gap-4">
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

      <main className="flex-1 flex items-center justify-center px-6 py-8">
        <div className="w-full max-w-6xl space-y-8">
          {/* Executive, HR Master, Finance & Public */}
          <section className="space-y-3">
            <div className="flex items-center justify-between">
              <h1 className="font-serif text-lg font-semibold text-[#1C2118]">
                Command &amp; Operations Portals
              </h1>
              <span className="text-xs font-mono text-[#5E6458]">PKT (UTC+5)</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
              {executiveAndMasterPortals.map((portal) => {
                const Icon = portal.icon;
                return (
                  <Link
                    key={portal.title}
                    to={portal.to}
                    className={`group bg-white rounded-md border border-[#E2DAC9] ${portal.borderAccent} p-4 hover:border-[#B9AE96] transition-colors flex flex-col justify-between gap-4`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="w-8 h-8 rounded border border-[#E2DAC9] bg-[#F6F3EB] flex items-center justify-center text-[#222B15]">
                        <Icon className="w-4 h-4" strokeWidth={1.75} />
                      </div>
                      <span className="text-[10px] font-mono text-[#5E6458] text-right">
                        {portal.meta}
                      </span>
                    </div>

                    <div className="flex items-center justify-between pt-2 border-t border-[#F0EAE0]">
                      <span className="font-serif text-sm font-semibold text-[#1C2118]">
                        {portal.title}
                      </span>
                      <ArrowRight className="w-3.5 h-3.5 text-[#5E6458] group-hover:text-[#1C2118] group-hover:translate-x-0.5 transition-transform" />
                    </div>
                  </Link>
                );
              })}
            </div>
          </section>

          {/* All 6 Directorate Council Department Portals */}
          <section className="space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="font-serif text-lg font-semibold text-[#1C2118]">
                Directorate Council Portals (6 Departments)
              </h2>
              <span className="text-xs font-mono text-[#5E6458]">
                Attendance &amp; Daily Reports
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
              {DEPARTMENT_DIRECTORY.map((dept) => {
                const targetPath = `/dept/${dept.slug}`;
                const canDirectOpen =
                  currentUser &&
                  (currentUser.role === 'dgi' ||
                    currentUser.department === dept.name ||
                    (currentUser.role === 'hr' && dept.slug === 'hr') ||
                    (currentUser.role === 'finance' && dept.slug === 'finance'));

                return (
                  <Link
                    key={dept.slug}
                    to={canDirectOpen ? targetPath : '/login/dept'}
                    state={canDirectOpen ? undefined : { from: targetPath, deptName: dept.name }}
                    className="group bg-white rounded-md border border-[#E2DAC9] border-t-2 border-t-[#364620] p-4 hover:border-[#B9AE96] transition-colors flex flex-col justify-between gap-3"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="w-8 h-8 rounded border border-[#E2DAC9] bg-[#F6F3EB] flex items-center justify-center text-[#364620]">
                        <Building2 className="w-4 h-4" strokeWidth={1.75} />
                      </div>
                      <span className="px-2 py-0.5 rounded bg-[#F6F3EB] border border-[#E2DAC9] text-[10px] font-mono text-[#5E6458]">
                        {dept.username}
                      </span>
                    </div>

                    <div className="flex items-center justify-between pt-2 border-t border-[#F0EAE0]">
                      <div>
                        <div className="font-serif text-sm font-semibold text-[#1C2118]">
                          {dept.name}
                        </div>
                        <div className="text-[11px] font-mono text-[#5E6458]">{targetPath}</div>
                      </div>
                      <ArrowRight className="w-3.5 h-3.5 text-[#5E6458] group-hover:text-[#1C2118] group-hover:translate-x-0.5 transition-transform" />
                    </div>
                  </Link>
                );
              })}
            </div>
          </section>
        </div>
      </main>
    </div>
  );
};
