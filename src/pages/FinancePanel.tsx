import React, { useState } from 'react';
import { FileCheck2 } from 'lucide-react';
import { AppShell, type NavItem } from '../components/AppShell';
import { useApp } from '../context/AppContext';
import { RegistrationsSection } from '../components/finance/RegistrationsSection';

export const FinancePanel: React.FC = () => {
  const { registrations } = useApp();
  const [activeTab, setActiveTab] = useState('registrations');
  const pendingCount = registrations.filter((r) => r.status === 'Pending').length;

  const navItems: NavItem[] = [
    {
      id: 'registrations',
      label: 'Registrations',
      icon: <FileCheck2 className="w-4 h-4" />,
      badge: pendingCount || undefined,
      badgeVariant: 'gold',
    },
  ];

  return (
    <AppShell
      panelTitle="Finance & Reg"
      accentColor="crimson"
      navItems={navItems}
      activeTab={activeTab}
      onTabChange={setActiveTab}
    >
      <RegistrationsSection />
    </AppShell>
  );
};
