import React, { useMemo, useState } from 'react';
import { LayoutDashboard, Users, Landmark, Activity, AlertTriangle } from 'lucide-react';
import { AppShell, type NavItem } from '../components/AppShell';
import { useApp } from '../context/AppContext';
import { AttendanceSection } from '../components/hr/AttendanceSection';
import { TeamDirectorySection } from '../components/hr/TeamDirectorySection';
import { OutreachTrackerSection } from '../components/hr/OutreachTrackerSection';
import { ResourcesAndRequestsSection } from '../components/hr/ResourcesAndRequestsSection';
import { RegistrationsSection } from '../components/finance/RegistrationsSection';

export const DGIPanel: React.FC = () => {
  const {
    teamMembers,
    attendance,
    latestAttendanceDate,
    consecutiveAbsenceAlerts,
    registrations,
    activityLog,
  } = useApp();

  const [activeTab, setActiveTab] = useState('overview');
  const [hrSubTab, setHrSubTab] = useState<
    'attendance' | 'directory' | 'outreach' | 'resources' | 'requests'
  >('attendance');

  const hrStats = useMemo(() => {
    const today = attendance[latestAttendanceDate] || {};
    const vals = Object.values(today);
    return {
      total: teamMembers.length,
      present: vals.filter((v) => v === 'Present').length,
      absent: vals.filter((v) => v === 'Absent').length,
      leave: vals.filter((v) => v === 'Leave').length,
      alerts: consecutiveAbsenceAlerts.length,
    };
  }, [teamMembers, attendance, latestAttendanceDate, consecutiveAbsenceAlerts]);

  const financeStats = useMemo(
    () => ({
      total: registrations.length,
      approved: registrations.filter((r) => r.status === 'Approved').length,
      pending: registrations.filter((r) => r.status === 'Pending').length,
      rejected: registrations.filter((r) => r.status === 'Rejected').length,
    }),
    [registrations]
  );

  const navItems: NavItem[] = [
    {
      id: 'overview',
      label: 'Overview',
      icon: <LayoutDashboard className="w-4 h-4" />,
    },
    {
      id: 'hr-overview',
      label: 'HR & Outreach',
      icon: <Users className="w-4 h-4" />,
      badge: hrStats.alerts || undefined,
      badgeVariant: 'crimson',
    },
    {
      id: 'finance-overview',
      label: 'Finance & Reg',
      icon: <Landmark className="w-4 h-4" />,
      badge: financeStats.pending || undefined,
      badgeVariant: 'gold',
    },
    {
      id: 'activity',
      label: 'Activity Log',
      icon: <Activity className="w-4 h-4" />,
    },
  ];

  return (
    <AppShell
      panelTitle="DGI Admin"
      accentColor="gold"
      navItems={navItems}
      activeTab={activeTab}
      onTabChange={setActiveTab}
      readOnly={activeTab === 'hr-overview' || activeTab === 'finance-overview'}
    >
      {activeTab === 'overview' && (
        <div className="space-y-6">
          {/* Alert Bar */}
          {consecutiveAbsenceAlerts.length > 0 && (
            <div className="rounded-xl bg-[#FBECEC] border border-[#821D20]/30 px-4 py-3 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2 text-xs font-semibold text-[#821D20]">
                <AlertTriangle className="w-4 h-4 shrink-0" />
                <span>
                  Absence Alert:{' '}
                  {consecutiveAbsenceAlerts
                    .map((a) => `${a.member.fullName} (${a.consecutiveAbsences}d)`)
                    .join(', ')}
                </span>
              </div>
              <button
                onClick={() => {
                  setActiveTab('hr-overview');
                  setHrSubTab('attendance');
                }}
                className="text-xs font-semibold text-[#821D20] hover:underline cursor-pointer shrink-0"
              >
                View →
              </button>
            </div>
          )}

          {/* HR Stats */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between">
              <h2 className="font-serif text-lg font-bold text-[#1E2317]">HR &amp; Outreach</h2>
              <button
                onClick={() => setActiveTab('hr-overview')}
                className="text-xs font-semibold text-[#465426] hover:underline cursor-pointer"
              >
                Open →
              </button>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
              <div className="bg-white rounded-xl border border-[#DFD5BE] px-4 py-3">
                <div className="text-xs text-[#555C4C]">Team</div>
                <div className="font-serif text-2xl font-bold text-[#1E2317]">{hrStats.total}</div>
              </div>
              <div className="bg-white rounded-xl border border-[#DFD5BE] px-4 py-3">
                <div className="text-xs text-[#465426]">Present</div>
                <div className="font-serif text-2xl font-bold text-[#323D1A]">
                  {hrStats.present}
                </div>
              </div>
              <div className="bg-white rounded-xl border border-[#DFD5BE] px-4 py-3">
                <div className="text-xs text-[#821D20]">Absent</div>
                <div className="font-serif text-2xl font-bold text-[#821D20]">{hrStats.absent}</div>
              </div>
              <div className="bg-white rounded-xl border border-[#DFD5BE] px-4 py-3">
                <div className="text-xs text-[#8E6D2A]">Leave</div>
                <div className="font-serif text-2xl font-bold text-[#8E6D2A]">{hrStats.leave}</div>
              </div>
              <div className="bg-[#FBECEC]/60 rounded-xl border border-[#821D20]/30 px-4 py-3">
                <div className="text-xs font-semibold text-[#821D20]">Alerts</div>
                <div className="font-serif text-2xl font-bold text-[#821D20]">{hrStats.alerts}</div>
              </div>
            </div>
          </div>

          {/* Finance Stats */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between">
              <h2 className="font-serif text-lg font-bold text-[#1E2317]">Registrations</h2>
              <button
                onClick={() => setActiveTab('finance-overview')}
                className="text-xs font-semibold text-[#821D20] hover:underline cursor-pointer"
              >
                Open →
              </button>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="bg-white rounded-xl border border-[#DFD5BE] px-4 py-3">
                <div className="text-xs text-[#555C4C]">Total</div>
                <div className="font-serif text-2xl font-bold text-[#1E2317]">
                  {financeStats.total}
                </div>
              </div>
              <div className="bg-white rounded-xl border border-[#DFD5BE] px-4 py-3">
                <div className="text-xs text-[#465426]">Approved</div>
                <div className="font-serif text-2xl font-bold text-[#323D1A]">
                  {financeStats.approved}
                </div>
              </div>
              <div className="bg-white rounded-xl border border-[#DFD5BE] px-4 py-3">
                <div className="text-xs text-[#8E6D2A]">Pending</div>
                <div className="font-serif text-2xl font-bold text-[#8E6D2A]">
                  {financeStats.pending}
                </div>
              </div>
              <div className="bg-white rounded-xl border border-[#DFD5BE] px-4 py-3">
                <div className="text-xs text-[#821D20]">Rejected</div>
                <div className="font-serif text-2xl font-bold text-[#821D20]">
                  {financeStats.rejected}
                </div>
              </div>
            </div>
          </div>

          {/* Recent Activity */}
          <div className="bg-white rounded-2xl border border-[#DFD5BE] overflow-hidden">
            <div className="px-4 py-3 bg-[#FCF9F2] border-b border-[#E7DEC9] flex items-center justify-between">
              <h2 className="font-serif text-lg font-bold text-[#1E2317]">Recent Activity</h2>
              <button
                onClick={() => setActiveTab('activity')}
                className="text-xs font-semibold text-[#465426] hover:underline cursor-pointer"
              >
                All ({activityLog.length})
              </button>
            </div>
            <div className="divide-y divide-[#EFE7D4]">
              {activityLog.slice(0, 6).map((item) => (
                <div
                  key={item.id}
                  className="px-4 py-3 flex flex-wrap items-center justify-between gap-2 text-xs"
                >
                  <span className="text-[#1E2317]">{item.action}</span>
                  <span className="font-mono text-[11px] text-[#6B705C]">{item.timestamp}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {activeTab === 'hr-overview' && (
        <div className="space-y-4">
          <div className="flex flex-wrap gap-1.5">
            {(
              [
                ['attendance', 'Attendance'],
                ['directory', 'Team'],
                ['outreach', 'Outreach'],
                ['resources', 'Resources'],
                ['requests', 'Requests'],
              ] as const
            ).map(([key, label]) => (
              <button
                key={key}
                onClick={() => setHrSubTab(key)}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
                  hrSubTab === key
                    ? 'bg-[#465426] text-white'
                    : 'bg-white border border-[#DFD5BE] text-[#555C4C]'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          {hrSubTab === 'attendance' && <AttendanceSection readOnly />}
          {hrSubTab === 'directory' && <TeamDirectorySection readOnly />}
          {hrSubTab === 'outreach' && <OutreachTrackerSection readOnly />}
          {hrSubTab === 'resources' && <ResourcesAndRequestsSection mode="resources" readOnly />}
          {hrSubTab === 'requests' && <ResourcesAndRequestsSection mode="requests" readOnly />}
        </div>
      )}

      {activeTab === 'finance-overview' && <RegistrationsSection readOnly />}

      {activeTab === 'activity' && (
        <div className="bg-white rounded-2xl border border-[#DFD5BE] divide-y divide-[#EFE7D4] overflow-hidden">
          {activityLog.map((item) => (
            <div
              key={item.id}
              className="px-4 py-3 flex flex-wrap items-center justify-between gap-2 text-xs"
            >
              <div>
                <span className="text-[#1E2317] font-medium">{item.action}</span>
                <span className="text-[#6B705C]"> · {item.actor}</span>
              </div>
              <span className="font-mono text-[11px] text-[#6B705C]">{item.timestamp}</span>
            </div>
          ))}
        </div>
      )}
    </AppShell>
  );
};
