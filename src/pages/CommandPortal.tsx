import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Calendar,
  Check,
  ChevronDown,
  ChevronRight,
  Copy,
  FileText,
  LayoutDashboard,
  Printer,
  Users,
} from 'lucide-react';
import { AppShell, type NavItem } from '../components/AppShell';
import { useApp } from '../context/AppContext';
import {
  ALL_UNITS,
  REPORTING_DEPARTMENTS,
  type AttendanceStatus,
  type UnitName,
} from '../types';
import { formatPktTime } from '../utils/pktDate';
import { PrintOfficialSheet, type PrintSheetMode } from '../components/print/PrintOfficialSheet';

export const CommandPortal: React.FC = () => {
  const {
    currentUser,
    pktToday,
    teamMembers,
    attendance,
    dailyReports,
    registrations,
    consecutiveAbsenceAlerts,
    auditLogs,
    setAttendance,
  } = useApp();

  const [activeTab, setActiveTab] = useState('overview');
  const [selectedDate, setSelectedDate] = useState(pktToday);
  const [expandedUnit, setExpandedUnit] = useState<UnitName | null>(null);
  const [copiedBrief, setCopiedBrief] = useState(false);
  const [printMode, setPrintMode] = useState<PrintSheetMode>('attendance');

  const isReadOnly = currentUser?.role === 'president' || currentUser?.role === 'vp';
  const isDgi = currentUser?.role === 'dgi';

  const activeMembers = useMemo(() => teamMembers.filter((m) => m.isActive), [teamMembers]);
  const dateAttendance = useMemo(() => attendance[selectedDate] || {}, [attendance, selectedDate]);

  const unitBreakdown = useMemo(() => {
    return ALL_UNITS.map((unit) => {
      const members = activeMembers.filter((m) => m.department === unit);
      let present = 0;
      let absent = 0;
      let late = 0;
      for (const m of members) {
        const st = dateAttendance[m.id];
        if (st === 'Present') present += 1;
        else if (st === 'Absent') absent += 1;
        else if (st === 'Late') late += 1;
      }
      const total = members.length;
      const pct = total > 0 ? Math.round(((present + late) / total) * 100) : 0;
      return { unit, members, total, present, absent, late, pct };
    });
  }, [activeMembers, dateAttendance]);

  const overallStats = useMemo(() => {
    const total = activeMembers.length;
    let present = 0;
    let absent = 0;
    let late = 0;
    for (const m of activeMembers) {
      const st = dateAttendance[m.id];
      if (st === 'Present') present += 1;
      else if (st === 'Absent') absent += 1;
      else if (st === 'Late') late += 1;
    }
    const pct = total > 0 ? Math.round(((present + late) / total) * 100) : 0;
    return { total, present, absent, late, pct };
  }, [activeMembers, dateAttendance]);

  const reportsForDate = useMemo(() => {
    return REPORTING_DEPARTMENTS.map((dept) => {
      const report = dailyReports.find(
        (r) => r.department === dept && r.reportDate === selectedDate
      );
      return { dept, report: report ?? null };
    });
  }, [dailyReports, selectedDate]);

  const submittedReportCount = reportsForDate.filter((r) => r.report !== null).length;

  const handlePrint = (mode: PrintSheetMode) => {
    setPrintMode(mode);
    setTimeout(() => window.print(), 60);
  };

  const handleCopyWhatsAppBrief = async () => {
    const deptLines = unitBreakdown
      .map((u) => `• ${u.unit}: ${u.present + u.late}/${u.total} (${u.pct}%)`)
      .join('\n');

    const reportLines = reportsForDate
      .map(
        (r) =>
          `• ${r.dept}: ${r.report ? `Submitted (${formatPktTime(r.report.updatedAt)})` : 'Pending'}`
      )
      .join('\n');

    const text = [
      `*APS MUN VIII — Daily Command Brief (${selectedDate})*`,
      ``,
      `*Overall Attendance:* ${overallStats.present + overallStats.late}/${overallStats.total} (${overallStats.pct}%) | Present: ${overallStats.present} · Late: ${overallStats.late} · Absent: ${overallStats.absent}`,
      ``,
      `*Unit Breakdown:*`,
      deptLines,
      ``,
      `*Daily Reports (${submittedReportCount}/6):*`,
      reportLines,
    ].join('\n');

    try {
      await navigator.clipboard.writeText(text);
      setCopiedBrief(true);
      setTimeout(() => setCopiedBrief(false), 2000);
    } catch {
      // Fallback ignored if clipboard denied
    }
  };

  const navItems: NavItem[] = [
    {
      id: 'overview',
      label: 'Command Overview',
      icon: <LayoutDashboard className="w-4 h-4" />,
    },
    {
      id: 'reports',
      label: 'Daily Reports',
      icon: <FileText className="w-4 h-4" />,
      badge: `${submittedReportCount}/6`,
      badgeVariant: submittedReportCount === 6 ? 'olive' : 'gold',
    },
    {
      id: 'attendance',
      label: 'Attendance Matrix',
      icon: <Users className="w-4 h-4" />,
      badge: consecutiveAbsenceAlerts.length || undefined,
      badgeVariant: 'crimson',
    },
  ];

  const headerActions = (
    <div className="flex items-center gap-1.5">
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

      <button
        onClick={() => void handleCopyWhatsAppBrief()}
        className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded text-xs font-medium bg-[#364620] hover:bg-[#222B15] text-white transition-colors cursor-pointer"
      >
        {copiedBrief ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
        <span className="hidden md:inline">{copiedBrief ? 'Copied Brief' : 'Copy WhatsApp Brief'}</span>
      </button>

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
      panelTitle="Executive Command"
      accentColor="gold"
      navItems={navItems}
      activeTab={activeTab}
      onTabChange={setActiveTab}
      readOnly={isReadOnly}
      headerActions={headerActions}
    >
      {/* Screen UI */}
      <div className="space-y-5 print:hidden">
        {/* Top Metrics Strip */}
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
          <div className="bg-white border border-[#E2DAC9] rounded-md px-3.5 py-2.5">
            <div className="text-[11px] text-[#5E6458]">Active Roster</div>
            <div className="font-mono text-xl font-semibold text-[#1C2118] tabular-nums">
              {overallStats.total}
            </div>
          </div>
          <div className="bg-white border border-[#E2DAC9] rounded-md px-3.5 py-2.5">
            <div className="text-[11px] text-[#5E6458]">Present / Late</div>
            <div className="font-mono text-xl font-semibold text-[#364620] tabular-nums">
              {overallStats.present + overallStats.late}{' '}
              <span className="text-xs font-normal text-[#5E6458]">({overallStats.pct}%)</span>
            </div>
          </div>
          <div className="bg-white border border-[#E2DAC9] rounded-md px-3.5 py-2.5">
            <div className="text-[11px] text-[#5E6458]">Absent</div>
            <div className="font-mono text-xl font-semibold text-[#8C2327] tabular-nums">
              {overallStats.absent}
            </div>
          </div>
          <div className="bg-white border border-[#E2DAC9] rounded-md px-3.5 py-2.5">
            <div className="text-[11px] text-[#5E6458]">Reports Submitted</div>
            <div className="font-mono text-xl font-semibold text-[#1C2118] tabular-nums">
              {submittedReportCount} / 6
            </div>
          </div>
          <div className="bg-white border border-[#E2DAC9] rounded-md px-3.5 py-2.5">
            <div className="text-[11px] text-[#5E6458]">Delegates Registered</div>
            <div className="font-mono text-xl font-semibold text-[#1C2118] tabular-nums">
              {registrations.length}
            </div>
          </div>
        </div>

        {/* 5-Department Report Status Strip */}
        <div className="bg-white border border-[#E2DAC9] rounded-md p-3">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5">
            <span className="text-xs font-semibold text-[#1C2118]">
              Departmental Report Status
            </span>
            <span className="text-[11px] font-mono text-[#5E6458]">{selectedDate}</span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
            {reportsForDate.map(({ dept, report }) => (
              <div
                key={dept}
                className="flex items-center justify-between gap-2 px-2.5 py-2 rounded border border-[#E2DAC9] bg-[#F6F3EB]/50"
              >
                <span className="text-xs font-medium text-[#1C2118] truncate">{dept}</span>
                {report ? (
                  <span className="shrink-0 px-1.5 py-0.5 rounded bg-[#EDF1E6] text-[#364620] border border-[#364620]/20 font-mono text-[10px] font-semibold">
                    Submitted ({formatPktTime(report.updatedAt)})
                  </span>
                ) : (
                  <span className="shrink-0 px-1.5 py-0.5 rounded bg-[#EFEADE] text-[#5E6458] border border-[#D8CEB6] font-mono text-[10px]">
                    Pending
                  </span>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Consecutive Absence Alerts */}
        {consecutiveAbsenceAlerts.length > 0 && (
          <div className="bg-[#FBF0F0] border border-[#8C2327]/30 rounded-md p-3">
            <div className="flex items-center gap-2 text-xs font-semibold text-[#8C2327] mb-1.5">
              <AlertTriangle className="w-4 h-4" />
              Consecutive Absence Flags ({consecutiveAbsenceAlerts.length})
            </div>
            <div className="flex flex-wrap gap-2">
              {consecutiveAbsenceAlerts.map((alert) => (
                <span
                  key={alert.member.id}
                  className="px-2 py-1 rounded bg-white border border-[#8C2327]/25 text-xs text-[#1C2118]"
                >
                  <strong>{alert.member.fullName}</strong> ({alert.member.department}) ·{' '}
                  <span className="font-mono text-[#8C2327]">
                    {alert.consecutiveAbsences}d absent
                  </span>
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Attendance Overview Table (shown on overview & attendance tabs) */}
        {(activeTab === 'overview' || activeTab === 'attendance') && (
          <div className="bg-white border border-[#E2DAC9] rounded-md overflow-hidden">
            <div className="px-4 py-2.5 border-b border-[#E2DAC9] flex items-center justify-between">
              <h2 className="text-xs font-semibold uppercase tracking-wider text-[#1C2118]">
                Complete Attendance Overview
              </h2>
              <span className="text-[11px] font-mono text-[#5E6458]">
                Click a row to expand member statuses
              </span>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-[#E2DAC9] bg-[#F6F3EB] text-[11px] font-mono uppercase text-[#5E6458]">
                    <th className="px-4 py-2">Unit / Department</th>
                    <th className="px-3 py-2 text-right">Total</th>
                    <th className="px-3 py-2 text-right">Present</th>
                    <th className="px-3 py-2 text-right">Late</th>
                    <th className="px-3 py-2 text-right">Absent</th>
                    <th className="px-4 py-2 text-right">Attendance %</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E2DAC9] text-xs">
                  {unitBreakdown.map((u) => {
                    const isExpanded = expandedUnit === u.unit;
                    return (
                      <React.Fragment key={u.unit}>
                        <tr
                          onClick={() => setExpandedUnit(isExpanded ? null : u.unit)}
                          className="hover:bg-[#F6F3EB]/60 cursor-pointer transition-colors"
                        >
                          <td className="px-4 py-2.5 font-medium text-[#1C2118] flex items-center gap-2">
                            {isExpanded ? (
                              <ChevronDown className="w-3.5 h-3.5 text-[#5E6458]" />
                            ) : (
                              <ChevronRight className="w-3.5 h-3.5 text-[#5E6458]" />
                            )}
                            {u.unit}
                          </td>
                          <td className="px-3 py-2.5 text-right font-mono">{u.total}</td>
                          <td className="px-3 py-2.5 text-right font-mono text-[#364620]">
                            {u.present}
                          </td>
                          <td className="px-3 py-2.5 text-right font-mono text-[#8F6E2A]">
                            {u.late}
                          </td>
                          <td className="px-3 py-2.5 text-right font-mono text-[#8C2327]">
                            {u.absent}
                          </td>
                          <td className="px-4 py-2.5 text-right font-mono font-semibold">
                            {u.pct}%
                          </td>
                        </tr>

                        {isExpanded && (
                          <tr>
                            <td colSpan={6} className="bg-[#F6F3EB]/40 px-4 py-3">
                              {u.members.length === 0 ? (
                                <div className="text-xs text-[#5E6458]">No active members.</div>
                              ) : (
                                <div className="border border-[#E2DAC9] rounded bg-white overflow-hidden">
                                  <table className="w-full text-left border-collapse text-xs">
                                    <thead>
                                      <tr className="border-b border-[#E2DAC9] bg-[#F6F3EB] text-[10px] font-mono uppercase text-[#5E6458]">
                                        <th className="px-3 py-1.5">Member</th>
                                        <th className="px-3 py-1.5">Role</th>
                                        <th className="px-3 py-1.5 text-right">Status</th>
                                      </tr>
                                    </thead>
                                    <tbody className="divide-y divide-[#EFEADE]">
                                      {u.members.map((m) => {
                                        const st = dateAttendance[m.id];
                                        return (
                                          <tr key={m.id}>
                                            <td className="px-3 py-1.5 font-medium">{m.fullName}</td>
                                            <td className="px-3 py-1.5 text-[#5E6458]">
                                              {m.roleTitle}
                                            </td>
                                            <td className="px-3 py-1.5 text-right">
                                              {isDgi ? (
                                                <div className="inline-flex gap-1">
                                                  {(['Present', 'Late', 'Absent'] as AttendanceStatus[]).map(
                                                    (opt) => (
                                                      <button
                                                        key={opt}
                                                        onClick={() =>
                                                          void setAttendance(
                                                            m.id,
                                                            u.unit,
                                                            selectedDate,
                                                            opt
                                                          )
                                                        }
                                                        className={`px-2 py-0.5 rounded text-[11px] font-mono border cursor-pointer ${
                                                          st === opt
                                                            ? opt === 'Present'
                                                              ? 'bg-[#364620] text-white border-[#364620]'
                                                              : opt === 'Late'
                                                                ? 'bg-[#8F6E2A] text-white border-[#8F6E2A]'
                                                                : 'bg-[#8C2327] text-white border-[#8C2327]'
                                                            : 'bg-white text-[#5E6458] border-[#E2DAC9] hover:border-[#1C2118]'
                                                        }`}
                                                      >
                                                        {opt}
                                                      </button>
                                                    )
                                                  )}
                                                </div>
                                              ) : (
                                                <span className="font-mono text-[11px] font-semibold">
                                                  {st || 'Unmarked'}
                                                </span>
                                              )}
                                            </td>
                                          </tr>
                                        );
                                      })}
                                    </tbody>
                                  </table>
                                </div>
                              )}
                            </td>
                          </tr>
                        )}
                      </React.Fragment>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Daily Reports Feed (shown on overview & reports tabs) */}
        {(activeTab === 'overview' || activeTab === 'reports') && (
          <div className="bg-white border border-[#E2DAC9] rounded-md overflow-hidden">
            <div className="px-4 py-2.5 border-b border-[#E2DAC9] flex items-center justify-between">
              <h2 className="text-xs font-semibold uppercase tracking-wider text-[#1C2118]">
                Daily Reports Feed
              </h2>
              <span className="text-[11px] font-mono text-[#5E6458]">{selectedDate}</span>
            </div>
            <div className="divide-y divide-[#E2DAC9]">
              {reportsForDate.map(({ dept, report }) => (
                <div key={dept} className="p-4 space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-[#1C2118]">{dept}</span>
                    {report ? (
                      <span className="font-mono text-[11px] text-[#364620]">
                        Saved {formatPktTime(report.updatedAt)} PKT
                      </span>
                    ) : (
                      <span className="font-mono text-[11px] text-[#5E6458]">Pending</span>
                    )}
                  </div>
                  {report ? (
                    <>
                      <p className="text-xs text-[#1C2118] whitespace-pre-wrap leading-relaxed">
                        {report.summary}
                      </p>
                      {report.blockers && (
                        <div className="mt-1.5 px-2.5 py-1.5 rounded border border-[#B89242]/40 bg-[#FBF6E8] text-xs text-[#1C2118]">
                          <span className="font-semibold text-[#8F6E2A]">Blockers / Support: </span>
                          {report.blockers}
                        </div>
                      )}
                    </>
                  ) : (
                    <p className="text-xs text-[#5E6458]">No report submitted.</p>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Recent Audit Trail on overview */}
        {activeTab === 'overview' && auditLogs.length > 0 && (
          <div className="bg-white border border-[#E2DAC9] rounded-md overflow-hidden">
            <div className="px-4 py-2.5 border-b border-[#E2DAC9] flex items-center justify-between">
              <h2 className="text-xs font-semibold uppercase tracking-wider text-[#1C2118]">
                Recent Audit Trail
              </h2>
              <span className="text-[11px] font-mono text-[#5E6458]">
                Last {Math.min(auditLogs.length, 10)} changes
              </span>
            </div>
            <div className="divide-y divide-[#EFEADE] text-xs">
              {auditLogs.slice(0, 10).map((log) => (
                <div key={log.id} className="px-4 py-2 flex items-center justify-between gap-3">
                  <div className="truncate">
                    <span className="font-mono text-[11px] font-semibold text-[#364620]">
                      {log.action}
                    </span>{' '}
                    <span className="font-mono text-[11px] text-[#5E6458]">{log.tableName}</span>
                  </div>
                  <span className="font-mono text-[11px] text-[#5E6458] shrink-0">
                    {formatPktTime(log.changedAt)} PKT
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Print-Only Official Sheet */}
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

