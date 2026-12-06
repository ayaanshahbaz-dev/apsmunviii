import React, { useMemo, useState } from 'react';
import { AlertTriangle, Calendar, CheckCheck, Download } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { ALL_UNITS, type AttendanceStatus, type UnitName } from '../../types';
import { downloadCsv } from '../../utils/exportUtils';

interface AttendanceSectionProps {
  selectedDate?: string;
  onDateChange?: (date: string) => void;
  readOnly?: boolean;
}

export const AttendanceSection: React.FC<AttendanceSectionProps> = ({
  selectedDate: externalDate,
  onDateChange,
  readOnly = false,
}) => {
  const {
    pktToday,
    teamMembers,
    attendance,
    consecutiveAbsenceAlerts,
    setAttendance,
    markAllPresent,
  } = useApp();

  const [internalDate, setInternalDate] = useState(pktToday);
  const selectedDate = externalDate ?? internalDate;
  const setSelectedDate = onDateChange ?? setInternalDate;

  const [selectedUnit, setSelectedUnit] = useState<string>('All');
  const [busyId, setBusyId] = useState<string | null>(null);
  const [bulkBusyUnit, setBulkBusyUnit] = useState<string | null>(null);

  const activeMembers = useMemo(() => teamMembers.filter((m) => m.isActive), [teamMembers]);
  const dateAttendance = useMemo(() => attendance[selectedDate] || {}, [attendance, selectedDate]);

  const alertMap = useMemo(() => {
    const map = new Map<string, number>();
    for (const a of consecutiveAbsenceAlerts) {
      map.set(a.member.id, a.consecutiveAbsences);
    }
    return map;
  }, [consecutiveAbsenceAlerts]);

  const groupedUnits = useMemo(() => {
    return ALL_UNITS.filter((u) => selectedUnit === 'All' || u === selectedUnit).map((unit) => ({
      unit,
      members: activeMembers.filter((m) => m.department === unit),
    }));
  }, [activeMembers, selectedUnit]);

  const stats = useMemo(() => {
    const visible = groupedUnits.flatMap((g) => g.members);
    let present = 0;
    let late = 0;
    let absent = 0;
    for (const m of visible) {
      const st = dateAttendance[m.id];
      if (st === 'Present') present += 1;
      else if (st === 'Late') late += 1;
      else if (st === 'Absent') absent += 1;
    }
    return { total: visible.length, present, late, absent };
  }, [groupedUnits, dateAttendance]);

  const handleMark = async (memberId: string, unit: UnitName, status: AttendanceStatus) => {
    if (readOnly) return;
    setBusyId(memberId);
    await setAttendance(memberId, unit, selectedDate, status);
    setBusyId(null);
  };

  const handleMarkUnitPresent = async (unit: UnitName, memberIds: string[]) => {
    if (readOnly || memberIds.length === 0) return;
    setBulkBusyUnit(unit);
    await markAllPresent(unit, selectedDate, memberIds);
    setBulkBusyUnit(null);
  };

  const handleExportCsv = () => {
    const visible = groupedUnits.flatMap((g) => g.members);
    const rows = visible.map((m, idx) => [
      String(idx + 1),
      m.fullName,
      m.roleTitle,
      m.department,
      dateAttendance[m.id] || 'Unmarked',
      selectedDate,
    ]);
    downloadCsv(
      `apsmun-attendance-${selectedDate}.csv`,
      ['Sr #', 'Full Name', 'Role', 'Department', 'Status', 'Date'],
      rows
    );
  };

  return (
    <div className="space-y-4">
      {/* Controls */}
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-1.5 bg-white border border-[#E2DAC9] rounded px-2.5 py-1.5">
            <Calendar className="w-3.5 h-3.5 text-[#5E6458]" />
            <input
              type="date"
              value={selectedDate}
              max={pktToday}
              onChange={(e) => setSelectedDate(e.target.value || pktToday)}
              className="text-xs font-mono text-[#1C2118] bg-transparent focus:outline-none"
            />
          </div>

          <select
            value={selectedUnit}
            onChange={(e) => setSelectedUnit(e.target.value)}
            className="px-3 py-1.5 rounded border border-[#E2DAC9] bg-white text-xs text-[#1C2118]"
          >
            <option value="All">All 6 Units</option>
            {ALL_UNITS.map((unit) => (
              <option key={unit} value={unit}>
                {unit}
              </option>
            ))}
          </select>

          <span className="text-[11px] font-mono text-[#5E6458] px-2">
            {selectedDate === pktToday ? 'Today (PKT)' : 'Historical Override Mode'}
          </span>
        </div>

        <button
          onClick={handleExportCsv}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded border border-[#E2DAC9] bg-white hover:border-[#B9AE96] text-xs font-medium text-[#1C2118] cursor-pointer"
        >
          <Download className="w-3.5 h-3.5" />
          Export CSV
        </button>
      </div>

      {/* Summary Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="bg-white border border-[#E2DAC9] rounded-md px-3.5 py-2.5">
          <div className="text-[11px] text-[#5E6458]">Total Active</div>
          <div className="font-mono text-xl font-semibold text-[#1C2118] tabular-nums">
            {stats.total}
          </div>
        </div>
        <div className="bg-white border border-[#E2DAC9] rounded-md px-3.5 py-2.5">
          <div className="text-[11px] text-[#5E6458]">Present</div>
          <div className="font-mono text-xl font-semibold text-[#364620] tabular-nums">
            {stats.present}
          </div>
        </div>
        <div className="bg-white border border-[#E2DAC9] rounded-md px-3.5 py-2.5">
          <div className="text-[11px] text-[#5E6458]">Late</div>
          <div className="font-mono text-xl font-semibold text-[#8F6E2A] tabular-nums">
            {stats.late}
          </div>
        </div>
        <div className="bg-white border border-[#E2DAC9] rounded-md px-3.5 py-2.5">
          <div className="text-[11px] text-[#5E6458]">Absent</div>
          <div className="font-mono text-xl font-semibold text-[#8C2327] tabular-nums">
            {stats.absent}
          </div>
        </div>
      </div>

      {/* Consecutive Absence Banner */}
      {consecutiveAbsenceAlerts.length > 0 && (
        <div className="bg-[#FBF0F0] border border-[#8C2327]/30 rounded-md px-3.5 py-2.5 flex flex-wrap items-center gap-2 text-xs">
          <AlertTriangle className="w-4 h-4 text-[#8C2327] shrink-0" />
          <span className="font-semibold text-[#8C2327]">
            {consecutiveAbsenceAlerts.length} consecutive absence flag(s):
          </span>
          {consecutiveAbsenceAlerts.slice(0, 5).map((a) => (
            <span
              key={a.member.id}
              className="px-2 py-0.5 rounded bg-white border border-[#8C2327]/20 text-[11px]"
            >
              {a.member.fullName} ({a.consecutiveAbsences}d)
            </span>
          ))}
        </div>
      )}

      {/* Unit Tables */}
      <div className="space-y-4">
        {groupedUnits.map(({ unit, members }) => (
          <div key={unit} className="bg-white border border-[#E2DAC9] rounded-md overflow-hidden">
            <div className="px-4 py-2 border-b border-[#E2DAC9] bg-[#F6F3EB]/60 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="text-xs font-semibold text-[#1C2118]">{unit}</span>
                <span className="text-[11px] font-mono text-[#5E6458]">
                  ({members.length})
                </span>
              </div>

              {!readOnly && members.length > 0 && (
                <button
                  onClick={() =>
                    void handleMarkUnitPresent(
                      unit,
                      members.map((m) => m.id)
                    )
                  }
                  disabled={bulkBusyUnit === unit}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-[#364620] hover:bg-[#222B15] text-white text-[11px] font-medium cursor-pointer disabled:opacity-50"
                >
                  <CheckCheck className="w-3 h-3" />
                  {bulkBusyUnit === unit ? 'Marking...' : 'Mark All Present'}
                </button>
              )}
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-[#E2DAC9] text-[11px] font-mono uppercase text-[#5E6458]">
                    <th className="px-4 py-1.5">Name</th>
                    <th className="px-4 py-1.5">Role</th>
                    <th className="px-4 py-1.5 text-right">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EFEADE]">
                  {members.map((m) => {
                    const st = dateAttendance[m.id];
                    const streak = alertMap.get(m.id);
                    return (
                      <tr key={m.id} className="hover:bg-[#F6F3EB]/40">
                        <td className="px-4 py-2 font-medium text-[#1C2118]">
                          <span>{m.fullName}</span>
                          {streak && (
                            <span className="ml-2 px-1.5 py-0.5 rounded bg-[#FBF0F0] text-[#8C2327] font-mono text-[10px]">
                              {streak}d absent
                            </span>
                          )}
                        </td>
                        <td className="px-4 py-2 text-[#5E6458]">{m.roleTitle}</td>
                        <td className="px-4 py-2 text-right">
                          <div className="inline-flex gap-1">
                            {(['Present', 'Absent', 'Late'] as AttendanceStatus[]).map((opt) => {
                              const active = st === opt;
                              const activeClass =
                                opt === 'Present'
                                  ? 'bg-[#364620] text-white border-[#364620]'
                                  : opt === 'Late'
                                    ? 'bg-[#8F6E2A] text-white border-[#8F6E2A]'
                                    : 'bg-[#8C2327] text-white border-[#8C2327]';
                              return (
                                <button
                                  key={opt}
                                  disabled={readOnly || busyId === m.id}
                                  onClick={() => void handleMark(m.id, unit, opt)}
                                  className={`px-2.5 py-1 rounded text-[11px] font-mono border transition-colors ${
                                    active
                                      ? activeClass
                                      : 'bg-white text-[#5E6458] border-[#E2DAC9] hover:border-[#1C2118]'
                                  } ${readOnly ? 'opacity-60 cursor-not-allowed' : 'cursor-pointer'}`}
                                >
                                  {opt}
                                </button>
                              );
                            })}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                  {members.length === 0 && (
                    <tr>
                      <td colSpan={3} className="px-4 py-4 text-center text-[#5E6458]">
                        No active members in {unit}.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
