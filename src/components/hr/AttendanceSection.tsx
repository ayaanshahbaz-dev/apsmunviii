import React, { useMemo, useState } from 'react';
import { AlertTriangle, CheckCircle2, Download, Save } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import type { AttendanceStatus, DepartmentName } from '../../types';
import { StatusBadge } from '../StatusBadge';
import { downloadCsv } from '../../utils/exportUtils';

const DEPARTMENT_ORDER: DepartmentName[] = [
  'HR & Outreach',
  'Finance & Registrations',
  'Media & IT',
  'Marketing & Socials',
  'Logistics & Admin',
  'Secretariat',
];

export const AttendanceSection: React.FC<{ readOnly?: boolean }> = ({ readOnly = false }) => {
  const {
    teamMembers,
    attendance,
    latestAttendanceDate,
    consecutiveAbsenceAlerts,
    saveAttendanceForDate,
  } = useApp();

  const [selectedDate, setSelectedDate] = useState<string>(latestAttendanceDate);
  const [selectedDepartment, setSelectedDepartment] = useState<string>('All');
  const [edits, setEdits] = useState<Record<string, AttendanceStatus> | null>(null);
  const [savedFeedback, setSavedFeedback] = useState(false);

  // Recent recorded dates (up to 5 most recent, ascending left-to-right)
  const historyDates = useMemo(() => {
    const allDates = Object.keys(attendance).sort();
    return allDates.slice(-5);
  }, [attendance]);

  const currentRecords = useMemo(() => {
    if (edits) return edits;
    const existing = attendance[selectedDate] || {};
    const map: Record<string, AttendanceStatus> = {};
    for (const m of teamMembers) {
      map[m.id] = existing[m.id] || 'Present';
    }
    return map;
  }, [edits, attendance, selectedDate, teamMembers]);

  const alertMap = useMemo(() => {
    const map = new Map<string, { count: number; dates: string[] }>();
    for (const a of consecutiveAbsenceAlerts) {
      map.set(a.member.id, { count: a.consecutiveAbsences, dates: a.absentDates });
    }
    return map;
  }, [consecutiveAbsenceAlerts]);

  // Group members by department
  const groupedDepartments = useMemo(() => {
    const order = DEPARTMENT_ORDER.filter(
      (dept) => selectedDepartment === 'All' || dept === selectedDepartment
    );
    return order
      .map((dept) => ({
        department: dept,
        members: teamMembers.filter((m) => m.department === dept),
      }))
      .filter((group) => group.members.length > 0);
  }, [teamMembers, selectedDepartment]);

  const stats = useMemo(() => {
    const visibleMembers = groupedDepartments.flatMap((g) => g.members);
    const vals = visibleMembers.map((m) =>
      readOnly ? attendance[selectedDate]?.[m.id] : currentRecords[m.id]
    );
    return {
      total: visibleMembers.length,
      present: vals.filter((v) => v === 'Present').length,
      absent: vals.filter((v) => v === 'Absent').length,
      leave: vals.filter((v) => v === 'Leave').length,
    };
  }, [groupedDepartments, readOnly, attendance, selectedDate, currentRecords]);

  const handleDateChange = (date: string) => {
    setSelectedDate(date);
    setEdits(null);
    setSavedFeedback(false);
  };

  const handleStatusChange = (memberId: string, status: AttendanceStatus) => {
    if (readOnly) return;
    setEdits({ ...currentRecords, [memberId]: status });
    setSavedFeedback(false);
  };

  const handleMarkAllPresent = () => {
    if (readOnly) return;
    const next = { ...currentRecords };
    for (const group of groupedDepartments) {
      for (const m of group.members) {
        next[m.id] = 'Present';
      }
    }
    setEdits(next);
    setSavedFeedback(false);
  };

  const handleSave = () => {
    if (readOnly) return;
    saveAttendanceForDate(selectedDate, currentRecords);
    setEdits(null);
    setSavedFeedback(true);
    setTimeout(() => setSavedFeedback(false), 2500);
  };

  const handleExportCsv = () => {
    const rows = groupedDepartments.flatMap((g) =>
      g.members.map((m) => {
        const st = readOnly
          ? attendance[selectedDate]?.[m.id] || 'Not Recorded'
          : currentRecords[m.id];
        const alert = alertMap.get(m.id);
        return [
          selectedDate,
          m.department,
          m.fullName,
          m.designation,
          st,
          ...historyDates.map((d) => attendance[d]?.[m.id] || '-'),
          alert ? `${alert.count} Consecutive Absences` : 'Normal',
        ];
      })
    );
    downloadCsv(
      `apsmun-attendance-${selectedDate}.csv`,
      ['Date', 'Department', 'Full Name', 'Designation', 'Selected Status', ...historyDates, 'Alert'],
      rows
    );
  };

  const renderHistoryPill = (status: AttendanceStatus | undefined, date: string) => {
    if (!status) {
      return (
        <span
          title={`${date}: Not recorded`}
          className="inline-flex items-center justify-center w-6 h-6 rounded-md bg-[#F3EFE6] text-[11px] font-mono text-[#9A9484]"
        >
          –
        </span>
      );
    }
    const style =
      status === 'Present'
        ? 'bg-[#EDF1E6] text-[#364620] border-[#364620]/25'
        : status === 'Absent'
          ? 'bg-[#FBF0F0] text-[#8C2327] border-[#8C2327]/30'
          : 'bg-[#FBF6E8] text-[#8F6E2A] border-[#B89242]/35';
    const letter = status === 'Present' ? 'P' : status === 'Absent' ? 'A' : 'L';
    return (
      <span
        title={`${date}: ${status}`}
        className={`inline-flex items-center justify-center w-6 h-6 rounded-md border text-[11px] font-mono font-semibold ${style}`}
      >
        {letter}
      </span>
    );
  };

  return (
    <div className="space-y-4">
      {/* Consecutive Absence Alert Bar */}
      {consecutiveAbsenceAlerts.length > 0 && (
        <div className="rounded-xl bg-[#FBF0F0] border border-[#8C2327]/30 px-4 py-3 flex flex-wrap items-center gap-2 text-xs font-semibold text-[#8C2327]">
          <AlertTriangle className="w-4 h-4 shrink-0" />
          <span>3+ Consecutive Absences:</span>
          {consecutiveAbsenceAlerts.map((alert) => (
            <button
              key={alert.member.id}
              onClick={() => setSelectedDepartment(alert.member.department)}
              className="px-2.5 py-0.5 rounded-full bg-white border border-[#8C2327]/30 hover:bg-[#8C2327] hover:text-white transition-colors cursor-pointer"
            >
              {alert.member.fullName} ({alert.member.department} · {alert.consecutiveAbsences}d)
            </button>
          ))}
        </div>
      )}

      {/* 4 Clean Stat Numbers */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="bg-white rounded-xl border border-[#E2DAC9] px-4 py-3">
          <div className="text-xs text-[#5E6458]">Total</div>
          <div className="font-serif text-2xl font-bold text-[#1C2118] tabular-nums">
            {stats.total}
          </div>
        </div>
        <div className="bg-white rounded-xl border border-[#E2DAC9] px-4 py-3">
          <div className="text-xs text-[#364620]">Present</div>
          <div className="font-serif text-2xl font-bold text-[#364620] tabular-nums">
            {stats.present}
          </div>
        </div>
        <div className="bg-white rounded-xl border border-[#E2DAC9] px-4 py-3">
          <div className="text-xs text-[#8C2327]">Absent</div>
          <div className="font-serif text-2xl font-bold text-[#8C2327] tabular-nums">
            {stats.absent}
          </div>
        </div>
        <div className="bg-white rounded-xl border border-[#E2DAC9] px-4 py-3">
          <div className="text-xs text-[#8F6E2A]">Leave</div>
          <div className="font-serif text-2xl font-bold text-[#8F6E2A] tabular-nums">
            {stats.leave}
          </div>
        </div>
      </div>

      {/* Controls Bar: Department Filter + Date + Save/Export */}
      <div className="bg-white rounded-2xl border border-[#E2DAC9] p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2.5">
          <select
            value={selectedDepartment}
            onChange={(e) => setSelectedDepartment(e.target.value)}
            className="px-3 py-1.5 rounded-lg border border-[#D8CEB6] bg-[#FAF8F3] text-sm font-semibold text-[#1C2118]"
          >
            <option value="All">All Departments</option>
            {DEPARTMENT_ORDER.map((dept) => (
              <option key={dept} value={dept}>
                {dept}
              </option>
            ))}
          </select>

          <input
            type="date"
            value={selectedDate}
            onChange={(e) => handleDateChange(e.target.value)}
            className="px-3 py-1.5 rounded-lg border border-[#D8CEB6] bg-[#FAF8F3] text-sm font-medium text-[#1C2118]"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={handleExportCsv}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#E2DAC9] bg-white hover:bg-[#FAF8F3] text-xs font-semibold text-[#3C4233] cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            Export CSV
          </button>
          {!readOnly && (
            <>
              <button
                onClick={handleMarkAllPresent}
                className="px-3 py-1.5 rounded-lg border border-[#E2DAC9] bg-[#FAF8F3] hover:bg-[#ECE6D8] text-xs font-semibold text-[#3C4233] cursor-pointer"
              >
                All Present
              </button>
              <button
                onClick={handleSave}
                className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-lg bg-[#364620] hover:bg-[#222B15] text-white text-xs font-semibold cursor-pointer"
              >
                {savedFeedback ? (
                  <>
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    Saved
                  </>
                ) : (
                  <>
                    <Save className="w-3.5 h-3.5" />
                    Save
                  </>
                )}
              </button>
            </>
          )}
        </div>
      </div>

      {/* Department-Grouped Attendance + Inline History */}
      <div className="space-y-4">
        {groupedDepartments.map(({ department, members }) => {
          const deptPresent = members.filter((m) =>
            (readOnly ? attendance[selectedDate]?.[m.id] : currentRecords[m.id]) === 'Present'
          ).length;

          return (
            <div
              key={department}
              className="bg-white rounded-2xl border border-[#E2DAC9] overflow-hidden"
            >
              {/* Department Header */}
              <div className="px-4 py-3 bg-[#FAF8F3] border-b border-[#E6DFCF] flex items-center justify-between gap-2">
                <h3 className="font-serif text-base font-semibold text-[#1C2118]">{department}</h3>
                <span className="font-mono text-xs text-[#5E6458] tabular-nums">
                  {deptPresent}/{members.length} present
                </span>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-[#EFE9DC] text-[11px] font-semibold text-[#6F7568]">
                      <th className="py-2.5 px-4">Member</th>
                      <th className="py-2.5 px-4">
                        Mark ({selectedDate})
                      </th>
                      <th className="py-2.5 px-4 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          {historyDates.map((d) => (
                            <button
                              key={d}
                              type="button"
                              onClick={() => handleDateChange(d)}
                              title={`Switch to ${d}`}
                              className={`w-6 text-center font-mono text-[10px] cursor-pointer rounded py-0.5 ${
                                d === selectedDate
                                  ? 'bg-[#222B15] text-white font-bold'
                                  : 'hover:bg-[#ECE6D8] text-[#5E6458]'
                              }`}
                            >
                              {d.slice(8)}
                            </button>
                          ))}
                        </div>
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#F0EAE0] text-sm">
                    {members.map((member) => {
                      const alert = alertMap.get(member.id);
                      const status = readOnly
                        ? attendance[selectedDate]?.[member.id]
                        : currentRecords[member.id];

                      return (
                        <tr
                          key={member.id}
                          className={alert ? 'bg-[#FBF0F0]/75' : 'hover:bg-[#FAF8F3]/60'}
                        >
                          <td className="py-3 px-4">
                            <div className="flex flex-wrap items-center gap-2">
                              <span
                                className={`font-semibold ${
                                  alert ? 'text-[#8C2327]' : 'text-[#1C2118]'
                                }`}
                              >
                                {member.fullName}
                              </span>
                              {alert && (
                                <span className="px-2 py-0.5 rounded-full bg-[#8C2327] text-white text-[10px] font-bold">
                                  {alert.count}d Absent
                                </span>
                              )}
                            </div>
                            <div className="text-xs text-[#6F7568]">{member.designation}</div>
                          </td>

                          <td className="py-3 px-4">
                            {readOnly ? (
                              status ? (
                                <StatusBadge status={status} />
                              ) : (
                                <span className="text-xs text-[#8C8470]">—</span>
                              )
                            ) : (
                              <div className="inline-flex rounded-lg border border-[#E2DAC9] bg-[#F6F3EB] p-0.5 gap-0.5">
                                {(['Present', 'Absent', 'Leave'] as AttendanceStatus[]).map(
                                  (option) => {
                                    const active = status === option;
                                    const activeStyle =
                                      option === 'Present'
                                        ? 'bg-[#364620] text-white'
                                        : option === 'Absent'
                                          ? 'bg-[#8C2327] text-white'
                                          : 'bg-[#B89242] text-white';
                                    return (
                                      <button
                                        key={option}
                                        type="button"
                                        onClick={() => handleStatusChange(member.id, option)}
                                        className={`px-2.5 py-1 rounded-md text-xs font-semibold cursor-pointer ${
                                          active ? activeStyle : 'text-[#5E6458] hover:bg-white'
                                        }`}
                                      >
                                        {option}
                                      </button>
                                    );
                                  }
                                )}
                              </div>
                            )}
                          </td>

                          <td className="py-3 px-4 text-right">
                            <div className="inline-flex items-center gap-1.5">
                              {historyDates.map((d) => (
                                <React.Fragment key={d}>
                                  {renderHistoryPill(
                                    d === selectedDate && !readOnly
                                      ? status
                                      : attendance[d]?.[member.id],
                                    d
                                  )}
                                </React.Fragment>
                              ))}
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          );
        })}
      </div>

      {/* Compact History Legend */}
      <div className="flex flex-wrap items-center justify-end gap-4 text-[11px] text-[#6F7568] px-1">
        <span>Recent history (click any day number to edit):</span>
        <span className="inline-flex items-center gap-1">
          <span className="inline-flex items-center justify-center w-4 h-4 rounded bg-[#EDF1E6] text-[#364620] font-mono font-bold text-[10px]">
            P
          </span>
          Present
        </span>
        <span className="inline-flex items-center gap-1">
          <span className="inline-flex items-center justify-center w-4 h-4 rounded bg-[#FBF0F0] text-[#8C2327] font-mono font-bold text-[10px]">
            A
          </span>
          Absent
        </span>
        <span className="inline-flex items-center gap-1">
          <span className="inline-flex items-center justify-center w-4 h-4 rounded bg-[#FBF6E8] text-[#8F6E2A] font-mono font-bold text-[10px]">
            L
          </span>
          Leave
        </span>
      </div>
    </div>
  );
};
