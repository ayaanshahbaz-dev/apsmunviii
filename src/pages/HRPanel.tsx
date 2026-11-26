import React, { useState } from 'react';
import { CalendarCheck, Users, Globe, Package, ClipboardList } from 'lucide-react';
import { AppShell, type NavItem } from '../components/AppShell';
import { useApp } from '../context/AppContext';
import { AttendanceSection } from '../components/hr/AttendanceSection';
import { TeamDirectorySection } from '../components/hr/TeamDirectorySection';
import { OutreachTrackerSection } from '../components/hr/OutreachTrackerSection';
import { ResourcesAndRequestsSection } from '../components/hr/ResourcesAndRequestsSection';

export const HRPanel: React.FC = () => {
  const { consecutiveAbsenceAlerts, requests } = useApp();
  const [activeTab, setActiveTab] = useState('attendance');

  const pendingRequests = requests.filter((r) => r.status === 'Pending').length;

  const navItems: NavItem[] = [
    {
      id: 'attendance',
      label: 'Attendance',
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

  return (
    <AppShell
      panelTitle="HR & Outreach"
      accentColor="olive"
      navItems={navItems}
      activeTab={activeTab}
      onTabChange={setActiveTab}
    >
      {activeTab === 'attendance' && <AttendanceSection />}
      {activeTab === 'directory' && <TeamDirectorySection />}
      {activeTab === 'outreach' && <OutreachTrackerSection />}
      {activeTab === 'resources' && <ResourcesAndRequestsSection mode="resources" />}
      {activeTab === 'requests' && <ResourcesAndRequestsSection mode="requests" />}
    </AppShell>
  );
};
