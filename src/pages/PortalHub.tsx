import React from 'react';
import { Link } from 'react-router-dom';
import { Shield, Users, Landmark, FileCheck2, ArrowRight } from 'lucide-react';
import { useApp } from '../context/AppContext';

export const PortalHub: React.FC = () => {
  const { currentUser, teamMembers, registrations, consecutiveAbsenceAlerts } = useApp();

  const pendingCount = registrations.filter((r) => r.status === 'Pending').length;

  const portals = [
    {
      title: 'DGI Admin',
      description: 'View attendance stats, registration stats, alerts and recent activity.',
      cta: currentUser?.role === 'dgi' ? 'Open DGI Admin' : 'DGI Sign in',
      meta:
        consecutiveAbsenceAlerts.length > 0
          ? `${consecutiveAbsenceAlerts.length} active alert`
          : 'All clear',
      metaStyle:
        consecutiveAbsenceAlerts.length > 0
          ? 'bg-[#FBF0F0] text-[#8C2327]'
          : 'bg-[#EDF1E6] text-[#364620]',
      accentTop: 'border-t-[#B89242]',
      iconBg: 'bg-[#FBF6E8] text-[#8F6E2A]',
      to: currentUser?.role === 'dgi' ? '/dgi' : '/login/dgi',
      icon: Shield,
    },
    {
      title: 'HR & Outreach',
      description: 'Mark daily attendance, manage team records, school outreach and resources.',
      cta: currentUser?.role === 'hr' ? 'Open HR & Outreach' : 'HR Sign in',
      meta: `${teamMembers.length} team members`,
      metaStyle: 'bg-[#EDF1E6] text-[#364620]',
      accentTop: 'border-t-[#364620]',
      iconBg: 'bg-[#EDF1E6] text-[#364620]',
      to: currentUser?.role === 'hr' ? '/hr' : '/login/hr',
      icon: Users,
    },
    {
      title: 'Finance & Registrations',
      description: 'Review APS NMC student cards, approve delegates and issue MUN8 IDs.',
      cta: currentUser?.role === 'finance' ? 'Open Finance Panel' : 'Finance Sign in',
      meta: `${pendingCount} pending review`,
      metaStyle: 'bg-[#FBF6E8] text-[#8F6E2A]',
      accentTop: 'border-t-[#8C2327]',
      iconBg: 'bg-[#FBF0F0] text-[#8C2327]',
      to: currentUser?.role === 'finance' ? '/finance' : '/login/finance',
      icon: Landmark,
    },
    {
      title: 'Student Registration',
      description: 'Public form for APS NMC students to register and upload their student card.',
      cta: 'Open Registration Form',
      meta: 'No login required',
      metaStyle: 'bg-[#F1ECE0] text-[#5E6458]',
      accentTop: 'border-t-[#222B15]',
      iconBg: 'bg-[#EFEADE] text-[#222B15]',
      to: '/register',
      icon: FileCheck2,
    },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-[#F6F3EB]">
      {/* Slim Executive Header */}
      <header className="bg-[#222B15] text-white border-b border-[#B89242]/40">
        <div className="max-w-5xl mx-auto px-6 py-3.5 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <img
              src="/apsmun-logo.png"
              alt="APS MUN VIII"
              className="w-10 h-10 rounded-lg object-cover ring-1 ring-[#C9A457]/50"
            />
            <div className="leading-tight">
              <div className="font-serif text-lg font-semibold text-white">
                APS MUN <span className="text-[#DEC07A]">VIII</span>
              </div>
              <div className="text-xs text-[#C5CCB8]">Internal Management System</div>
            </div>
          </div>

          <span className="px-3 py-1 rounded-full bg-white/10 text-xs font-medium text-[#DEC07A]">
            APS NMC · Demo
          </span>
        </div>
      </header>

      {/* Centered 4 Separate Cards */}
      <main className="flex-1 flex items-center justify-center px-6 py-10">
        <div className="w-full max-w-5xl space-y-6">
          <div className="flex flex-wrap items-end justify-between gap-2">
            <h1 className="font-serif text-2xl sm:text-3xl font-semibold text-[#1C2118]">
              Choose a Portal
            </h1>
            <span className="text-xs text-[#6F7568]">
              Fictional demo data · Proposed by Ayaan Shahbaz
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {portals.map((portal) => {
              const Icon = portal.icon;
              return (
                <Link
                  key={portal.title}
                  to={portal.to}
                  className={`group bg-white rounded-2xl border border-[#E2DAC9] border-t-4 ${portal.accentTop} p-6 sm:p-7 shadow-xs hover:shadow-md hover:border-[#CFC5B0] transition-[box-shadow,border-color] duration-150 flex flex-col justify-between gap-6`}
                >
                  <div className="space-y-4">
                    <div className="flex items-center justify-between gap-3">
                      <div
                        className={`w-11 h-11 rounded-xl flex items-center justify-center ${portal.iconBg}`}
                      >
                        <Icon className="w-5 h-5" strokeWidth={1.75} />
                      </div>
                      <span
                        className={`px-2.5 py-1 rounded-full font-mono text-xs font-medium tabular-nums ${portal.metaStyle}`}
                      >
                        {portal.meta}
                      </span>
                    </div>

                    <div>
                      <h2 className="font-serif text-xl font-semibold text-[#1C2118]">
                        {portal.title}
                      </h2>
                      <p className="text-sm text-[#5E6458] mt-1.5 leading-relaxed">
                        {portal.description}
                      </p>
                    </div>
                  </div>

                  <div className="pt-4 border-t border-[#EFE9DC] flex items-center justify-between text-sm font-medium text-[#222B15] group-hover:text-[#364620]">
                    <span>{portal.cta}</span>
                    <ArrowRight
                      className="w-4 h-4 text-[#8C8470] group-hover:text-[#222B15] group-hover:translate-x-1 transition-[transform,color] duration-150"
                      strokeWidth={1.75}
                    />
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
