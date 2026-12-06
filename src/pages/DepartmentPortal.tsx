import React, { useEffect, useMemo, useState } from 'react';
import { Navigate, useParams } from 'react-router-dom';
import { Calendar, CalendarCheck, CheckCheck, FileText, Lock, Save } from 'lucide-react';
import { AppShell, type NavItem } from '../components/AppShell';
import { useApp } from '../context/AppContext';
import {
  DEPT_SLUG_TO_NAME,
  type AttendanceStatus,
  type DepartmentSlug,
} from '../types';
import { formatPktTime } from '../utils/pktDate';

export const DepartmentPortal: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const {
    currentUser,
    pktToday,
    teamMembers,
    attendance,
    dailyReports,
    setAttendance,
    markAllPresent,
    saveDailyReport,
  } = useApp();

  const [activeTab, setActiveTab] = useState<'attendance' | 'report'>('attendance');
  const [selectedDate, setSelectedDate] = useState(pktToday);
  const [savingId, setSavingId] = useState<string | null>(null);
  const [bulkSaving, setBulkSaving] = useState(false);

  // Report state
  const [summary, setSummary] = useState('');
  const [blockers, setBlockers] = useState('');
  const [reportSaving, setReportSaving] = useState(false);
  const [reportError, setReportError] = useState<string | null>(null);
  const [reportSavedAt, setReportSavedAt] = useState<string | null>(null);

  const departmentName =
    slug && slug in DEPT_SLUG_TO_NAME ? DEPT_SLUG_TO_NAME[slug as DepartmentSlug] : null;

  // Enforce department match for directors
  const isAuthorizedForDept = useMemo(() => {
    if (!currentUser || !departmentName) return false;
    if (currentUser.role === 'dgi') return true;
    if (currentUser.role === 'hr' && departmentName === 'HR & Outreach') return true;
    if (currentUser.role === 'finance' && departmentName === 'Finance & Registrations') return true;
    if (currentUser.role === 'director' && currentUser.department === departmentName) return true;
    return false;
  }, [currentUser, departmentName]);

  const deptMembers = useMemo(
    () =>
      teamMembers.filter((m) => m.isActive && m.department === departmentName),
    [teamMembers, departmentName]
  );

  const existingReport = useMemo(
    () =>
      dailyReports.find(
        (r) => r.department === departmentName && r.reportDate === selectedDate
      ) ?? null,
    [dailyReports, departmentName, selectedDate]
  );

  useEffect(() => {
    if (existingReport) {
      setSummary(existingReport.summary);
      setBlockers(existingReport.blockers || '');
      setReportSavedAt(formatPktTime(existingReport.updatedAt));
    } else {
      setSummary('');
      setBlockers('');
      setReportSavedAt(null);
    }
    setReportError(null);
  }, [existingReport, selectedDate]);

  if (!departmentName || !isAuthorizedForDept) {
    return <Navigate to="/" replace />;
  }

  const isPastDate = selectedDate !== pktToday;
  const canEditPast = currentUser?.role === 'dgi' || currentUser?.role === 'hr';
  const isLocked = isPastDate && !canEditPast;
  const dateAttendance = attendance[selectedDate] || {};

  const handleMarkStatus = async (memberId: string, status: AttendanceStatus) => {
    if (isLocked) return;
    setSavingId(memberId);
    await setAttendance(memberId, departmentName, selectedDate, status);
    setSavingId(null);
  };

  const handleMarkAllPresent = async () => {
    if (isLocked || deptMembers.length === 0) return;
    setBulkSaving(true);
    await markAllPresent(
      departmentName,
      selectedDate,
      deptMembers.map((m) => m.id)
    );
    setBulkSaving(false);
  };

  const handleSaveReport = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isLocked) return;
    if (!summary.trim()) {
      setReportError('Please enter a brief summary of today’s progress.');
      return;
    }

    setReportError(null);
    setReportSaving(true);
    const res = await saveDailyReport(departmentName, selectedDate, summary, blockers || null);
    setReportSaving(false);

    if (!res.ok) {
      setReportError(res.error || 'Failed to save report.');
    } else if (res.report) {
      setReportSavedAt(formatPktTime(res.report.updatedAt));
    }
  };

  const navItems: NavItem[] = [
    {
      id: 'attendance',
      label: 'Daily Attendance',
      icon: <CalendarCheck className="w-4 h-4" />,
    },
    {
      id: 'report',
      label: 'Daily Progress Report',
      icon: <FileText className="w-4 h-4" />,
    },
  ];

  const headerActions = (
    <div className="flex items-center gap-1.5 bg-white border border-[#E2DAC9] rounded px-2 py-1">
      <Calendar className="w-3.5 h-3.5 text-[#5E6458]" />
      <input
        type="date"
        value={selectedDate}
        max={pktToday}
        onChange={(e) => setSelectedDate(e.target.value || pktToday)}
        className="text-xs font-mono text-[#1C2118] bg-transparent focus:outline-none"
      />
    </div>
  );

  return (
    <AppShell
      panelTitle={departmentName}
      accentColor="olive"
      navItems={navItems}
      activeTab={activeTab}
      onTabChange={(id) => setActiveTab(id as 'attendance' | 'report')}
      readOnly={isLocked}
      headerActions={headerActions}
    >
      <div className="space-y-4">
        {isLocked && (
          <div className="flex items-center gap-2 px-3.5 py-2.5 rounded-md border border-[#B89242]/40 bg-[#FBF6E8] text-xs font-medium text-[#8F6E2A]">
            <Lock className="w-4 h-4 shrink-0" />
            <span>Locked — Contact HR or DGI to edit past records</span>
          </div>
        )}

        {activeTab === 'attendance' && (
          <div className="bg-white border border-[#E2DAC9] rounded-md overflow-hidden">
            <div className="px-4 py-2.5 border-b border-[#E2DAC9] flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="text-xs font-semibold text-[#1C2118]">{departmentName}</span>
                <span className="text-[11px] font-mono text-[#5E6458]">
                  {selectedDate} · {deptMembers.length} active
                </span>
              </div>

              {!isLocked && deptMembers.length > 0 && (
                <button
                  onClick={() => void handleMarkAllPresent()}
                  disabled={bulkSaving}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded bg-[#364620] hover:bg-[#222B15] text-white text-xs font-medium cursor-pointer disabled:opacity-50"
                >
                  <CheckCheck className="w-3.5 h-3.5" />
                  {bulkSaving ? 'Marking...' : 'Mark All Present'}
                </button>
              )}
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-[#E2DAC9] bg-[#F6F3EB] text-[11px] font-mono uppercase text-[#5E6458]">
                    <th className="px-4 py-2">Member</th>
                    <th className="px-4 py-2">Role</th>
                    <th className="px-4 py-2 text-right">Attendance</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EFEADE]">
                  {deptMembers.map((member) => {
                    const currentStatus = dateAttendance[member.id];
                    const busy = savingId === member.id;
                    return (
                      <tr key={member.id} className="hover:bg-[#F6F3EB]/40">
                        <td className="px-4 py-2.5 font-medium text-[#1C2118]">
                          {member.fullName}
                        </td>
                        <td className="px-4 py-2.5 text-[#5E6458]">{member.roleTitle}</td>
                        <td className="px-4 py-2.5 text-right">
                          <div className="inline-flex gap-1">
                            {(['Present', 'Absent', 'Late'] as AttendanceStatus[]).map((status) => {
                              const active = currentStatus === status;
                              const activeClass =
                                status === 'Present'
                                  ? 'bg-[#364620] text-white border-[#364620]'
                                  : status === 'Late'
                                    ? 'bg-[#8F6E2A] text-white border-[#8F6E2A]'
                                    : 'bg-[#8C2327] text-white border-[#8C2327]';

                              return (
                                <button
                                  key={status}
                                  disabled={isLocked || busy}
                                  onClick={() => void handleMarkStatus(member.id, status)}
                                  className={`px-2.5 py-1 rounded text-[11px] font-mono border transition-colors ${
                                    active
                                      ? activeClass
                                      : 'bg-white text-[#5E6458] border-[#E2DAC9] hover:border-[#1C2118]'
                                  } ${isLocked ? 'opacity-60 cursor-not-allowed' : 'cursor-pointer'}`}
                                >
                                  {status}
                                </button>
                              );
                            })}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                  {deptMembers.length === 0 && (
                    <tr>
                      <td colSpan={3} className="px-4 py-6 text-center text-[#5E6458]">
                        No active members assigned to {departmentName}. Contact HR to import roster.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {activeTab === 'report' && (
          <form
            onSubmit={handleSaveReport}
            className="bg-white border border-[#E2DAC9] rounded-md p-5 space-y-4 max-w-3xl"
          >
            <div className="flex items-center justify-between border-b border-[#EFEADE] pb-3">
              <div className="text-xs font-semibold text-[#1C2118]">
                {departmentName} — Daily Progress Report ({selectedDate})
              </div>
              {reportSavedAt && (
                <span className="font-mono text-[11px] text-[#364620]">
                  Last saved at {reportSavedAt}
                </span>
              )}
            </div>

            {reportError && (
              <div className="p-2.5 rounded border border-[#8C2327]/30 bg-[#FBF0F0] text-xs text-[#8C2327]">
                {reportError}
              </div>
            )}

            <div>
              <label className="block text-xs font-medium text-[#3C4233] mb-1.5">
                What did your department accomplish today?
              </label>
              <textarea
                rows={5}
                value={summary}
                onChange={(e) => setSummary(e.target.value)}
                disabled={isLocked}
                placeholder="Summarize key tasks completed, milestones, and deliverables..."
                className="w-full px-3 py-2 rounded border border-[#D8CEB6] bg-white text-sm focus:outline-none focus:border-[#364620] disabled:bg-[#F6F3EB] disabled:text-[#5E6458]"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#3C4233] mb-1.5">
                Blockers / Support Needed from DGI (Optional)
              </label>
              <input
                type="text"
                value={blockers}
                onChange={(e) => setBlockers(e.target.value)}
                disabled={isLocked}
                placeholder="Any blockers, approvals, or cross-department support needed..."
                className="w-full px-3 py-2 rounded border border-[#D8CEB6] bg-white text-sm focus:outline-none focus:border-[#364620] disabled:bg-[#F6F3EB] disabled:text-[#5E6458]"
              />
            </div>

            {!isLocked && (
              <div className="flex justify-end">
                <button
                  type="submit"
                  disabled={reportSaving}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded bg-[#364620] hover:bg-[#222B15] text-white text-xs font-medium cursor-pointer disabled:opacity-50"
                >
                  <Save className="w-3.5 h-3.5" />
                  {reportSaving ? 'Saving...' : 'Save / Update Report'}
                </button>
              </div>
            )}
          </form>
        )}
      </div>
    </AppShell>
  );
};

