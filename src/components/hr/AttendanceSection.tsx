import React, { useMemo, useState } from 'react';
import { AlertTriangle, CheckCircle2, Download, History, Save, X } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import type { AttendanceStatus, TeamMember } from '../../types';
import { StatusBadge } from '../StatusBadge';
import { downloadCsv } from '../../utils/exportUtils';

export const AttendanceSection: React.FC<{ readOnly?: boolean }> = ({ readOnly = false }) => {
  const {
    teamMembers,
    attendance,
    latestAttendanceDate,
    consecutiveAbsenceAlerts,
    saveAttendanceForDate,
  } = useApp();

  const [selectedDate, setSelectedDate] = useState<string>(latestAttendanceDate);
  const [edits, setEdits] = useState<Record<string, AttendanceStatus> | null>(null);
  const [savedFeedback, setSavedFeedback] = useState(false);
  const [historyMember, setHistoryMember] = useState<TeamMember | null>(null);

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

  const stats = useMemo(() => {
    const vals = Object.values(currentRecords);
    return {
      total: teamMembers.length,
      present: vals.filter((v) => v === 'Present').length,
      absent: vals.filter((v) => v === 'Absent').length,
      leave: vals.filter((v) => v === 'Leave').length,
    };
  }, [currentRecords, teamMembers.length]);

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
    const next: Record<string, AttendanceStatus> = {};
    for (const m of teamMembers) next[m.id] = 'Present';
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

  const memberHistory = useMemo(() => {
    if (!historyMember) return [];
    return Object.keys(attendance)
      .sort()
      .reverse()
      .map((date) => ({ date, status: attendance[date]?.[historyMember.id] || null }))
      .filter((entry) => entry.status !== null);
  }, [historyMember, attendance]);

  const handleExportCsv = () => {
    const rows = teamMembers.map((m) => {
      const st = readOnly ? attendance[selectedDate]?.[m.id] || 'Not Recorded' : currentRecords[m.id];
      const alert = alertMap.get(m.id);
      return [
        selectedDate,
        m.fullName,
        m.department,
        m.designation,
        st,
        alert ? `${alert.count} Consecutive Absences` : 'Normal',
      ];
    });
    downloadCsv(
      `apsmun-attendance-${selectedDate}.csv`,
      ['Date', 'Full Name', 'Department', 'Designation', 'Status', 'Alert'],
      rows
    );
  };

  return (
    <div className="space-y-4">
      {/* Compact Red Alert Bar */}
      {consecutiveAbsenceAlerts.length > 0 && (
        <div className="rounded-xl bg-[#FBECEC] border border-[#821D20]/30 px-4 py-3 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-xs font-semibold text-[#821D20]">
            <AlertTriangle className="w-4 h-4 shrink-0" />
            <span>3+ Consecutive Absences:</span>
            <div className="flex flex-wrap gap-1.5">
              {consecutiveAbsenceAlerts.map((alert) => (
                <button
                  key={alert.member.id}
                  onClick={() => setHistoryMember(alert.member)}
                  className="px-2.5 py-0.5 rounded-full bg-white border border-[#821D20]/30 hover:bg-[#821D20] hover:text-white transition-colors cursor-pointer"
                >
                  {alert.member.fullName} ({alert.consecutiveAbsences}d)
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Clean 4 Stat Numbers */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="bg-white rounded-xl border border-[#DFD5BE] px-4 py-3">
          <div className="text-xs text-[#555C4C]">Total</div>
          <div className="font-serif text-2xl font-bold text-[#1E2317]">{stats.total}</div>
        </div>
        <div className="bg-white rounded-xl border border-[#DFD5BE] px-4 py-3">
          <div className="text-xs text-[#465426]">Present</div>
          <div className="font-serif text-2xl font-bold text-[#323D1A]">{stats.present}</div>
        </div>
        <div className="bg-white rounded-xl border border-[#DFD5BE] px-4 py-3">
          <div className="text-xs text-[#821D20]">Absent</div>
          <div className="font-serif text-2xl font-bold text-[#821D20]">{stats.absent}</div>
        </div>
        <div className="bg-white rounded-xl border border-[#DFD5BE] px-4 py-3">
          <div className="text-xs text-[#8E6D2A]">Leave</div>
          <div className="font-serif text-2xl font-bold text-[#8E6D2A]">{stats.leave}</div>
        </div>
      </div>

      {/* Table Card */}
      <div className="bg-white rounded-2xl border border-[#DFD5BE] overflow-hidden">
        <div className="px-4 py-3.5 border-b border-[#EFE7D4] flex flex-wrap items-center justify-between gap-3">
          <input
            type="date"
            value={selectedDate}
            onChange={(e) => handleDateChange(e.target.value)}
            className="px-3 py-1.5 rounded-lg border border-[#D8CEB6] bg-[#FCF9F2] text-sm font-medium text-[#1E2317]"
          />

          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={handleExportCsv}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#DFD5BE] bg-white hover:bg-[#F8F4EA] text-xs font-semibold text-[#3C4233] cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              Export CSV
            </button>
            {!readOnly && (
              <>
                <button
                  onClick={handleMarkAllPresent}
                  className="px-3 py-1.5 rounded-lg border border-[#DFD5BE] bg-[#FCF9F2] hover:bg-[#EFE7D4] text-xs font-semibold text-[#3C4233] cursor-pointer"
                >
                  All Present
                </button>
                <button
                  onClick={handleSave}
                  className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-lg bg-[#465426] hover:bg-[#323D1A] text-white text-xs font-semibold cursor-pointer"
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

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-[#FCF9F2] border-b border-[#E7DEC9] text-xs font-semibold text-[#555C4C]">
                <th className="py-3 px-4">Name</th>
                <th className="py-3 px-4">Department</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">History</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EFE7D4] text-sm">
              {teamMembers.map((member) => {
                const alert = alertMap.get(member.id);
                const status = readOnly
                  ? attendance[selectedDate]?.[member.id]
                  : currentRecords[member.id];

                return (
                  <tr
                    key={member.id}
                    className={alert ? 'bg-[#FBECEC]/75' : 'hover:bg-[#FCF9F2]/60'}
                  >
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-2">
                        <span
                          className={`font-semibold ${
                            alert ? 'text-[#821D20]' : 'text-[#1E2317]'
                          }`}
                        >
                          {member.fullName}
                        </span>
                        {alert && (
                          <span className="px-2 py-0.5 rounded-full bg-[#821D20] text-white text-[10px] font-bold">
                            {alert.count}d Absent
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="py-3 px-4 text-xs text-[#555C4C]">{member.department}</td>
                    <td className="py-3 px-4">
                      {readOnly ? (
                        status ? (
                          <StatusBadge status={status} />
                        ) : (
                          <span className="text-xs text-[#7A8070]">—</span>
                        )
                      ) : (
                        <div className="inline-flex rounded-lg border border-[#DFD5BE] bg-[#F8F4EA] p-0.5 gap-0.5">
                          {(['Present', 'Absent', 'Leave'] as AttendanceStatus[]).map((option) => {
                            const active = status === option;
                            const activeStyle =
                              option === 'Present'
                                ? 'bg-[#465426] text-white'
                                : option === 'Absent'
                                  ? 'bg-[#821D20] text-white'
                                  : 'bg-[#B38C3D] text-white';
                            return (
                              <button
                                key={option}
                                type="button"
                                onClick={() => handleStatusChange(member.id, option)}
                                className={`px-2.5 py-1 rounded-md text-xs font-semibold cursor-pointer ${
                                  active ? activeStyle : 'text-[#555C4C] hover:bg-white'
                                }`}
                              >
                                {option}
                              </button>
                            );
                          })}
                        </div>
                      )}
                    </td>
                    <td className="py-3 px-4 text-right">
                      <button
                        onClick={() => setHistoryMember(member)}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-[#DFD5BE] bg-white hover:bg-[#F8F4EA] text-xs font-medium text-[#3C4233] cursor-pointer"
                      >
                        <History className="w-3.5 h-3.5" />
                        History
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* History Modal */}
      {historyMember && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-[#DFD5BE] shadow-xl max-w-md w-full overflow-hidden">
            <div className="px-5 py-4 bg-[#FCF9F2] border-b border-[#E7DEC9] flex items-center justify-between">
              <h3 className="font-serif text-xl font-bold text-[#1E2317]">
                {historyMember.fullName}
              </h3>
              <button
                onClick={() => setHistoryMember(null)}
                className="p-1 rounded-lg text-[#555C4C] hover:bg-[#EFE7D4] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-5 max-h-[65vh] overflow-y-auto">
              <div className="border border-[#E7DEC9] rounded-xl divide-y divide-[#EFE7D4]">
                {memberHistory.map((h) => (
                  <div key={h.date} className="px-4 py-2.5 flex items-center justify-between text-xs">
                    <span className="font-mono text-[#1E2317]">{h.date}</span>
                    <StatusBadge status={h.status!} />
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
