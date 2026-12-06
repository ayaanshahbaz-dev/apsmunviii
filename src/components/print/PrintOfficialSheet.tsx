import React from 'react';
import {
  ALL_UNITS,
  REPORTING_DEPARTMENTS,
  type AttendanceRecords,
  type DailyReport,
  type TeamMember,
} from '../../types';
import { formatPktDateTime, formatPktTime } from '../../utils/pktDate';

export type PrintSheetMode = 'attendance' | 'report';

interface PrintOfficialSheetProps {
  mode: PrintSheetMode;
  selectedDate: string;
  members: TeamMember[];
  attendance: AttendanceRecords;
  dailyReports: DailyReport[];
}

const ApscCrestSvg: React.FC = () => (
  <svg
    viewBox="0 0 64 64"
    className="w-12 h-12 text-black"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    aria-label="APS&C Crest"
  >
    <path
      d="M32 4L54 12V30C54 44.5 44.5 54.5 32 60C19.5 54.5 10 44.5 10 30V12L32 4Z"
      stroke="currentColor"
      strokeWidth="2"
    />
    <path
      d="M32 9L49 15.2V30C49 41.5 41.8 49.5 32 54.3C22.2 49.5 15 41.5 15 30V15.2L32 9Z"
      stroke="currentColor"
      strokeWidth="1"
    />
    <path d="M22 31H42M32 18V44" stroke="currentColor" strokeWidth="1.5" />
    <text
      x="32"
      y="28"
      textAnchor="middle"
      fontSize="7.5"
      fontWeight="700"
      fill="currentColor"
      fontFamily="serif"
    >
      APS&amp;C
    </text>
  </svg>
);

export const PrintOfficialSheet: React.FC<PrintOfficialSheetProps> = ({
  mode,
  selectedDate,
  members,
  attendance,
  dailyReports,
}) => {
  const activeMembers = members.filter((m) => m.isActive);
  const dateAttendance = attendance[selectedDate] || {};
  const printTimestamp = formatPktDateTime(new Date().toISOString());

  const title =
    mode === 'attendance'
      ? 'APS MUN VIII — Official Daily Attendance Register'
      : 'APS MUN VIII — Official Daily Departmental Progress Report';

  const unitSummaries = ALL_UNITS.map((unit) => {
    const unitMembers = activeMembers.filter((m) => m.department === unit);
    let present = 0;
    let absent = 0;
    let late = 0;
    for (const m of unitMembers) {
      const st = dateAttendance[m.id];
      if (st === 'Present') present += 1;
      else if (st === 'Absent') absent += 1;
      else if (st === 'Late') late += 1;
    }
    const total = unitMembers.length;
    const pct = total > 0 ? Math.round(((present + late) / total) * 100) : 0;
    return { unit, total, present, absent, late, pct };
  });

  const totals = unitSummaries.reduce(
    (acc, u) => ({
      total: acc.total + u.total,
      present: acc.present + u.present,
      absent: acc.absent + u.absent,
      late: acc.late + u.late,
    }),
    { total: 0, present: 0, absent: 0, late: 0 }
  );
  const overallPct =
    totals.total > 0 ? Math.round(((totals.present + totals.late) / totals.total) * 100) : 0;

  return (
    <div className="hidden print:block bg-white text-black text-[11px] leading-snug">
      {/* Official Header */}
      <div className="flex items-center justify-between border-b-2 border-black pb-3 mb-4">
        <img
          src="/apsmun-logo.png"
          alt="APS MUN VIII"
          className="w-12 h-12 object-contain"
        />
        <div className="text-center px-4">
          <div className="text-[10px] font-mono uppercase tracking-widest">
            Army Public School &amp; College · NMC
          </div>
          <h1 className="text-base font-bold uppercase tracking-tight mt-0.5">{title}</h1>
          <div className="text-[10px] font-mono mt-1">
            Date: <strong>{selectedDate}</strong> &nbsp;|&nbsp; Printed: {printTimestamp}
          </div>
        </div>
        <ApscCrestSvg />
      </div>

      {mode === 'attendance' ? (
        <>
          {/* Department Summary Table */}
          <div className="mb-4">
            <div className="text-[10px] font-bold uppercase tracking-wider mb-1">
              1. Unit-Wise Attendance Summary
            </div>
            <table className="w-full border-collapse border border-black text-[11px]">
              <thead>
                <tr className="bg-neutral-100">
                  <th className="border border-black px-2 py-1 text-left">Unit / Department</th>
                  <th className="border border-black px-2 py-1 text-right font-mono">Total</th>
                  <th className="border border-black px-2 py-1 text-right font-mono">Present</th>
                  <th className="border border-black px-2 py-1 text-right font-mono">Late</th>
                  <th className="border border-black px-2 py-1 text-right font-mono">Absent</th>
                  <th className="border border-black px-2 py-1 text-right font-mono">Attendance %</th>
                </tr>
              </thead>
              <tbody>
                {unitSummaries.map((row) => (
                  <tr key={row.unit} style={{ breakInside: 'avoid' }}>
                    <td className="border border-black px-2 py-1 font-medium">{row.unit}</td>
                    <td className="border border-black px-2 py-1 text-right font-mono">{row.total}</td>
                    <td className="border border-black px-2 py-1 text-right font-mono">{row.present}</td>
                    <td className="border border-black px-2 py-1 text-right font-mono">{row.late}</td>
                    <td className="border border-black px-2 py-1 text-right font-mono">{row.absent}</td>
                    <td className="border border-black px-2 py-1 text-right font-mono">{row.pct}%</td>
                  </tr>
                ))}
                <tr className="font-bold bg-neutral-100" style={{ breakInside: 'avoid' }}>
                  <td className="border border-black px-2 py-1">OVERALL TOTAL</td>
                  <td className="border border-black px-2 py-1 text-right font-mono">{totals.total}</td>
                  <td className="border border-black px-2 py-1 text-right font-mono">{totals.present}</td>
                  <td className="border border-black px-2 py-1 text-right font-mono">{totals.late}</td>
                  <td className="border border-black px-2 py-1 text-right font-mono">{totals.absent}</td>
                  <td className="border border-black px-2 py-1 text-right font-mono">{overallPct}%</td>
                </tr>
              </tbody>
            </table>
          </div>

          {/* Complete Member Register */}
          <div className="mb-6">
            <div className="text-[10px] font-bold uppercase tracking-wider mb-1">
              2. Complete Member Attendance Register
            </div>
            <table className="w-full border-collapse border border-black text-[11px]">
              <thead>
                <tr className="bg-neutral-100">
                  <th className="border border-black px-2 py-1 text-left w-10 font-mono">Sr. #</th>
                  <th className="border border-black px-2 py-1 text-left">Full Name</th>
                  <th className="border border-black px-2 py-1 text-left">Role</th>
                  <th className="border border-black px-2 py-1 text-left">Department</th>
                  <th className="border border-black px-2 py-1 text-center w-20">Status</th>
                  <th className="border border-black px-2 py-1 text-left w-28">Remarks</th>
                </tr>
              </thead>
              <tbody>
                {activeMembers.map((member, index) => {
                  const status = dateAttendance[member.id] || 'Unmarked';
                  return (
                    <tr key={member.id} style={{ breakInside: 'avoid' }}>
                      <td className="border border-black px-2 py-1 font-mono">{index + 1}</td>
                      <td className="border border-black px-2 py-1 font-medium">{member.fullName}</td>
                      <td className="border border-black px-2 py-1">{member.roleTitle}</td>
                      <td className="border border-black px-2 py-1">{member.department}</td>
                      <td className="border border-black px-2 py-1 text-center font-mono font-semibold">
                        {status}
                      </td>
                      <td className="border border-black px-2 py-1"></td>
                    </tr>
                  );
                })}
                {activeMembers.length === 0 && (
                  <tr>
                    <td colSpan={6} className="border border-black px-2 py-3 text-center">
                      No active members found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </>
      ) : (
        <div className="mb-6">
          <div className="text-[10px] font-bold uppercase tracking-wider mb-1">
            Departmental Daily Progress Reports ({selectedDate})
          </div>
          <table className="w-full border-collapse border border-black text-[11px]">
            <thead>
              <tr className="bg-neutral-100">
                <th className="border border-black px-2 py-1.5 text-left w-40">Department</th>
                <th className="border border-black px-2 py-1.5 text-center w-24">Status</th>
                <th className="border border-black px-2 py-1.5 text-center w-20 font-mono">Time</th>
                <th className="border border-black px-2 py-1.5 text-left">
                  Progress Summary &amp; Blockers
                </th>
              </tr>
            </thead>
            <tbody>
              {REPORTING_DEPARTMENTS.map((dept) => {
                const report = dailyReports.find(
                  (r) => r.department === dept && r.reportDate === selectedDate
                );
                return (
                  <tr key={dept} style={{ breakInside: 'avoid' }}>
                    <td className="border border-black px-2 py-2 font-semibold align-top">
                      {dept}
                    </td>
                    <td className="border border-black px-2 py-2 text-center font-mono align-top">
                      {report ? 'Submitted' : 'Pending'}
                    </td>
                    <td className="border border-black px-2 py-2 text-center font-mono align-top">
                      {report ? formatPktTime(report.updatedAt) : '—'}
                    </td>
                    <td className="border border-black px-2 py-2 align-top">
                      {report ? (
                        <div>
                          <p className="whitespace-pre-wrap">{report.summary}</p>
                          {report.blockers && (
                            <p className="mt-1.5 pt-1 border-t border-neutral-300">
                              <strong>Blockers / Support Needed:</strong> {report.blockers}
                            </p>
                          )}
                        </div>
                      ) : (
                        <span className="italic text-neutral-600">No report submitted for this date.</span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* Formal Signature Footer */}
      <div
        className="grid grid-cols-3 gap-6 pt-10 mt-8 border-t border-black"
        style={{ breakInside: 'avoid' }}
      >
        <div className="text-center">
          <div className="border-b border-black h-8 mb-1" />
          <div className="font-bold text-[10px]">Director General Internal</div>
          <div className="text-[9px] text-neutral-700">Ayaan Shahbaz</div>
        </div>
        <div className="text-center">
          <div className="border-b border-black h-8 mb-1" />
          <div className="font-bold text-[10px]">Director HR &amp; Outreach</div>
          <div className="text-[9px] text-neutral-700">APS MUN VIII</div>
        </div>
        <div className="text-center">
          <div className="border-b border-black h-8 mb-1" />
          <div className="font-bold text-[10px]">President / Vice Principal</div>
          <div className="text-[9px] text-neutral-700">APS&amp;C NMC</div>
        </div>
      </div>
    </div>
  );
};

