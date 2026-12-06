import React, { useState } from 'react';
import { CalendarCheck, Users, Globe, Package, ClipboardList, Printer } from 'lucide-react';
import { AppShell, type NavItem } from '../components/AppShell';
import { useApp } from '../context/AppContext';
import { AttendanceSection } from '../components/hr/AttendanceSection';
import { TeamDirectorySection } from '../components/hr/TeamDirectorySection';
import { OutreachTrackerSection } from '../components/hr/OutreachTrackerSection';
import { ResourcesAndRequestsSection } from '../components/hr/ResourcesAndRequestsSection';
import { PrintOfficialSheet, type PrintSheetMode } from '../components/print/PrintOfficialSheet';

export const HRPanel: React.FC = () => {
  const {
    pktToday,
    teamMembers,
    attendance,
    dailyReports,
    consecutiveAbsenceAlerts,
    requests,
  } = useApp();

  const [activeTab, setActiveTab] = useState('attendance');
  const [selectedDate, setSelectedDate] = useState(pktToday);
  const [printMode, setPrintMode] = useState<PrintSheetMode>('attendance');

  const pendingRequests = requests.filter((r) => r.status === 'Pending').length;

  const handlePrint = (mode: PrintSheetMode) => {
    setPrintMode(mode);
    setTimeout(() => window.print(), 60);
  };

  const navItems: NavItem[] = [
    {
      id: 'attendance',
      label: 'Master Attendance',
      icon: <CalendarCheck className="w-4 h-4" />,
      badge: consecutiveAbsenceAlerts.length || undefined,
      badgeVariant: 'crimson',
    },
    {
      id: 'directory',
      label: 'Team Directory',
      icon: <Users className="w-4 h-4" />,
    },
    {
      id: 'outreach',
      label: 'Outreach',
      icon: <Globe className="w-4 h-4" />,
    },
    {
      id: 'resources',
      label: 'Resources',
      icon: <Package className="w-4 h-4" />,
    },
    {
      id: 'requests',
      label: 'Requests',
      icon: <ClipboardList className="w-4 h-4" />,
      badge: pendingRequests || undefined,
      badgeVariant: 'gold',
    },
  ];

  const headerActions = (
    <div className="flex items-center gap-1.5">
      <button
        onClick={() => handlePrint('attendance')}
        className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded text-xs font-medium bg-white border border-[#E2DAC9] hover:border-[#B9AE96] text-[#1C2118] transition-colors cursor-pointer"
      >
        <Printer className="w-3.5 h-3.5" />
        <span className="hidden lg:inline">Print Attendance Register</span>
      </button>
      <button
        onClick={() => handlePrint('report')}
        className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded text-xs font-medium bg-white border border-[#E2DAC9] hover:border-[#B9AE96] text-[#1C2118] transition-colors cursor-pointer"
      >
        <Printer className="w-3.5 h-3.5" />
        <span className="hidden lg:inline">Print Daily Report</span>
      </button>
    </div>
  );

  return (
    <AppShell
      panelTitle="HR & Outreach"
      accentColor="olive"
      navItems={navItems}
      activeTab={activeTab}
      onTabChange={setActiveTab}
      headerActions={headerActions}
    >
      <div className="print:hidden">
        {activeTab === 'attendance' && (
          <AttendanceSection selectedDate={selectedDate} onDateChange={setSelectedDate} />
        )}
        {activeTab === 'directory' && <TeamDirectorySection />}
        {activeTab === 'outreach' && <OutreachTrackerSection />}
        {activeTab === 'resources' && <ResourcesAndRequestsSection mode="resources" />}
        {activeTab === 'requests' && <ResourcesAndRequestsSection mode="requests" />}
      </div>

      <PrintOfficialSheet
        mode={printMode}
        selectedDate={selectedDate}
        members={teamMembers}
        attendance={attendance}
        dailyReports={dailyReports}
      />
    </AppShell>
  );
};
