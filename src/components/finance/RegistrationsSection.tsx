import React, { useMemo, useState } from 'react';
import { Banknote, CheckCircle2, Download, Eye, Printer, Search, X, XCircle } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import type { PaymentStatus, RegistrationStatus, StudentRegistration } from '../../types';
import { StatusBadge } from '../StatusBadge';
import { downloadCsv, printCampusReceipt } from '../../utils/exportUtils';

export const RegistrationsSection: React.FC<{ readOnly?: boolean }> = ({ readOnly = false }) => {
  const {
    registrations,
    duplicateAttempts,
    approveRegistration,
    markPaymentReceived,
    rejectRegistration,
    getStudentCardSignedUrl,
  } = useApp();

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'All' | RegistrationStatus>('All');
  const [paymentFilter, setPaymentFilter] = useState<'All' | PaymentStatus>('All');
  const [selectedRegId, setSelectedRegId] = useState<string | null>(null);
  const [reviewNote, setReviewNote] = useState('');
  const [receiptNumber, setReceiptNumber] = useState('');
  const [signedCardUrl, setSignedCardUrl] = useState<string | null>(null);

  const stats = useMemo(
    () => ({
      total: registrations.length,
      pending: registrations.filter((r) => r.status === 'Pending').length,
      approved: registrations.filter((r) => r.status === 'Approved').length,
      paid: registrations.filter((r) => r.paymentStatus === 'Paid').length,
    }),
    [registrations]
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return registrations.filter((r) => {
      const matchesStatus = statusFilter === 'All' || r.status === statusFilter;
      const matchesPayment = paymentFilter === 'All' || r.paymentStatus === paymentFilter;
      const matchesSearch =
        !q ||
        r.fullName.toLowerCase().includes(q) ||
        r.studentId.toLowerCase().includes(q) ||
        (r.registrationNumber && r.registrationNumber.toLowerCase().includes(q)) ||
        (r.receiptNumber && r.receiptNumber.toLowerCase().includes(q));
      return matchesStatus && matchesPayment && matchesSearch;
    });
  }, [registrations, search, statusFilter, paymentFilter]);

  const selectedReg: StudentRegistration | null = useMemo(
    () => registrations.find((r) => r.id === selectedRegId) || null,
    [registrations, selectedRegId]
  );

  const openModal = (reg: StudentRegistration) => {
    setSelectedRegId(reg.id);
    setReviewNote(reg.reviewNote || '');
    setReceiptNumber(reg.receiptNumber || '');
    setSignedCardUrl(null);
    void getStudentCardSignedUrl(reg.cardStoragePath).then((url) => setSignedCardUrl(url));
  };

  const handleExportCsv = () => {
    const rows = filtered.map((r) => [
      r.fullName,
      r.studentId,
      r.institution,
      r.studentClass,
      r.contactNumber,
      r.paymentStatus,
      r.receiptNumber || '',
      r.status,
      r.registrationNumber || '',
      r.registrationDate,
    ]);
    downloadCsv(
      'apsmun-registrations-aps-nmc.csv',
      [
        'Full Name',
        'Student ID',
        'Campus',
        'Class',
        'Contact',
        'Campus Fee',
        'Receipt #',
        'Status',
        'MUN8 Reg #',
        'Date',
      ],
      rows
    );
  };

  return (
    <div className="space-y-4">
      {/* 4 Clean Stat Numbers */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="bg-white rounded-xl border border-[#DFD5BE] px-4 py-3">
          <div className="text-xs text-[#555C4C]">Total</div>
          <div className="font-serif text-2xl font-bold text-[#1E2317] tabular-nums">
            {stats.total}
          </div>
        </div>
        <div className="bg-white rounded-xl border border-[#DFD5BE] px-4 py-3">
          <div className="text-xs text-[#8E6D2A]">Pending</div>
          <div className="font-serif text-2xl font-bold text-[#8E6D2A] tabular-nums">
            {stats.pending}
          </div>
        </div>
        <div className="bg-white rounded-xl border border-[#DFD5BE] px-4 py-3">
          <div className="text-xs text-[#465426]">Approved</div>
          <div className="font-serif text-2xl font-bold text-[#323D1A] tabular-nums">
            {stats.approved}
          </div>
        </div>
        <div className="bg-white rounded-xl border border-[#DFD5BE] px-4 py-3">
          <div className="text-xs text-[#364620]">Fee Paid (Campus)</div>
          <div className="font-serif text-2xl font-bold text-[#364620] tabular-nums">
            {stats.paid}
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-2.5">
        <div className="relative flex-1 min-w-[220px]">
          <Search className="w-4 h-4 text-[#555C4C] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search name, Student ID, or receipt..."
            className="w-full pl-9 pr-3 py-2 rounded-lg border border-[#D8CEB6] bg-white text-sm"
          />
        </div>
        <select
          value={paymentFilter}
          onChange={(e) => setPaymentFilter(e.target.value as 'All' | PaymentStatus)}
          className="px-3 py-2 rounded-lg border border-[#D8CEB6] bg-white text-sm"
        >
          <option value="All">All Payments</option>
          <option value="Unpaid">Unpaid</option>
          <option value="Paid">Paid</option>
        </select>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value as 'All' | RegistrationStatus)}
          className="px-3 py-2 rounded-lg border border-[#D8CEB6] bg-white text-sm"
        >
          <option value="All">All Statuses</option>
          <option value="Pending">Pending</option>
          <option value="Approved">Approved</option>
          <option value="Rejected">Rejected</option>
        </select>
        <button
          onClick={handleExportCsv}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-[#D8CEB6] bg-white hover:bg-[#FCF9F2] text-xs font-semibold text-[#3C4233] cursor-pointer"
        >
          <Download className="w-3.5 h-3.5" />
          Export CSV
        </button>
      </div>

      {/* Table */}
      <div className="bg-white rounded-2xl border border-[#DFD5BE] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-[#FCF9F2] border-b border-[#E7DEC9] text-xs font-semibold text-[#555C4C]">
                <th className="py-3 px-4">Student</th>
                <th className="py-3 px-4">Student ID</th>
                <th className="py-3 px-4">Class</th>
                <th className="py-3 px-4">Campus Fee</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EFE7D4] text-sm">
              {filtered.map((reg) => (
                <tr key={reg.id} className="hover:bg-[#FCF9F2]/60">
                  <td className="py-3 px-4">
                    <div className="font-semibold text-[#1E2317]">{reg.fullName}</div>
                    {reg.registrationNumber && (
                      <div className="text-[11px] font-mono font-semibold text-[#465426]">
                        {reg.registrationNumber}
                      </div>
                    )}
                  </td>
                  <td className="py-3 px-4 font-mono text-xs font-semibold text-[#8C2327]">
                    {reg.studentId}
                  </td>
                  <td className="py-3 px-4 text-xs text-[#555C4C]">{reg.studentClass}</td>
                  <td className="py-3 px-4">
                    <div className="flex items-center gap-1.5">
                      <StatusBadge status={reg.paymentStatus} />
                      {reg.receiptNumber && (
                        <span className="font-mono text-[11px] text-[#5E6458]">
                          {reg.receiptNumber}
                        </span>
                      )}
                    </div>
                  </td>
                  <td className="py-3 px-4">
                    <StatusBadge status={reg.status} />
                  </td>
                  <td className="py-3 px-4 text-right">
                    <button
                      onClick={() => openModal(reg)}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-[#DFD5BE] bg-white hover:bg-[#F8F4EA] text-xs font-semibold text-[#1E2317] cursor-pointer"
                    >
                      <Eye className="w-3.5 h-3.5 text-[#8C2327]" />
                      {readOnly ? 'View' : reg.status === 'Pending' ? 'Collect & Review' : 'View'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Compact Blocked Duplicates List */}
      {duplicateAttempts.length > 0 && (
        <div className="bg-white rounded-xl border border-[#DFD5BE] px-4 py-3">
          <div className="text-xs font-semibold text-[#8C2327] mb-2">
            Blocked Duplicate IDs ({duplicateAttempts.length})
          </div>
          <div className="space-y-1.5">
            {duplicateAttempts.map((dup) => (
              <div
                key={dup.id}
                className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#555C4C]"
              >
                <span>
                  <strong className="font-mono text-[#8C2327]">{dup.studentId}</strong> ·{' '}
                  {dup.studentName}
                </span>
                <span className="font-mono text-[11px]">{dup.attemptedAt}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Verification & Offline Payment Modal */}
      {selectedReg && (
        <div className="fixed inset-0 z-50 bg-black/45 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-[#DFD5BE] shadow-xl max-w-2xl w-full overflow-hidden max-h-[90vh] flex flex-col">
            <div className="px-5 py-4 bg-[#FCF9F2] border-b border-[#E7DEC9] flex items-center justify-between">
              <div className="flex items-center gap-2">
                <h3 className="font-serif text-xl font-bold text-[#1E2317]">
                  {selectedReg.fullName}
                </h3>
                <StatusBadge status={selectedReg.paymentStatus} />
                <StatusBadge status={selectedReg.status} />
              </div>
              <button
                onClick={() => setSelectedRegId(null)}
                className="p-1 rounded-lg text-[#555C4C] hover:bg-[#EFE7D4] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-5 overflow-y-auto grid grid-cols-1 md:grid-cols-2 gap-5">
              <div className="space-y-3 text-xs">
                {selectedReg.registrationNumber && (
                  <div className="px-3 py-2 rounded-lg bg-[#EDF1E6] font-mono font-bold text-[#323D1A] text-center text-sm">
                    {selectedReg.registrationNumber}
                  </div>
                )}

                <div className="p-3.5 rounded-xl bg-[#FCF9F2] border border-[#E7DEC9] space-y-2">
                  <div className="flex justify-between">
                    <span className="text-[#555C4C]">Student ID</span>
                    <span className="font-mono font-bold text-[#8C2327]">
                      {selectedReg.studentId}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#555C4C]">Campus</span>
                    <span className="font-semibold text-[#1E2317]">{selectedReg.institution}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#555C4C]">Class</span>
                    <span className="font-semibold text-[#1E2317]">{selectedReg.studentClass}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#555C4C]">Contact</span>
                    <span className="font-semibold text-[#1E2317]">
                      {selectedReg.contactNumber}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#555C4C]">Receipt #</span>
                    <span className="font-mono font-semibold text-[#1E2317]">
                      {selectedReg.receiptNumber || 'Not collected yet'}
                    </span>
                  </div>
                </div>

                {!readOnly && (
                  <div className="space-y-2.5">
                    <div>
                      <label className="block text-[11px] font-semibold text-[#3C4233] mb-1">
                        Campus Cash Receipt # (optional — auto-generated if blank)
                      </label>
                      <input
                        value={receiptNumber}
                        onChange={(e) => setReceiptNumber(e.target.value)}
                        placeholder="e.g. REC-004"
                        className="w-full px-3 py-2 rounded-lg border border-[#D8CEB6] bg-[#FCF9F2] text-xs font-mono"
                      />
                    </div>
                    <textarea
                      rows={2}
                      value={reviewNote}
                      onChange={(e) => setReviewNote(e.target.value)}
                      placeholder="Optional note..."
                      className="w-full px-3 py-2 rounded-lg border border-[#D8CEB6] bg-[#FCF9F2] text-xs"
                    />
                  </div>
                )}
              </div>

              <div className="rounded-xl border border-[#DFD5BE] bg-[#F8F4EA] p-2 flex items-center justify-center min-h-[160px]">
                {signedCardUrl ? (
                  <img
                    src={signedCardUrl}
                    alt={selectedReg.fullName}
                    className="w-full h-auto rounded-lg object-contain max-h-60"
                  />
                ) : (
                  <span className="text-xs font-mono text-[#5E6458]">Loading student ID...</span>
                )}
              </div>
            </div>

            <div className="px-5 py-3.5 bg-[#FCF9F2] border-t border-[#E7DEC9] flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setSelectedRegId(null)}
                  className="px-3.5 py-2 rounded-lg border border-[#DFD5BE] bg-white text-xs font-semibold text-[#555C4C] cursor-pointer"
                >
                  Close
                </button>
                {selectedReg.paymentStatus === 'Paid' && (
                  <button
                    onClick={() => printCampusReceipt(selectedReg)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-[#B89242]/50 bg-[#FBF6E8] hover:bg-[#F3E8C8] text-[#6F5219] text-xs font-semibold cursor-pointer"
                  >
                    <Printer className="w-3.5 h-3.5" />
                    Print Receipt
                  </button>
                )}
              </div>

              {!readOnly && (
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    onClick={() => void rejectRegistration(selectedReg.id, reviewNote)}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-[#FBF0F0] hover:bg-[#8C2327] text-[#8C2327] hover:text-white text-xs font-semibold transition-colors cursor-pointer"
                  >
                    <XCircle className="w-4 h-4" />
                    Reject
                  </button>
                  {selectedReg.paymentStatus === 'Unpaid' && (
                    <button
                      onClick={() => void markPaymentReceived(selectedReg.id, receiptNumber)}
                      className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-[#364620]/30 bg-[#EDF1E6] hover:bg-[#DCE4CF] text-[#364620] text-xs font-semibold transition-colors cursor-pointer"
                    >
                      <Banknote className="w-4 h-4" />
                      Mark Paid
                    </button>
                  )}
                  <button
                    onClick={() => {
                      void (async () => {
                        if (selectedReg.paymentStatus === 'Unpaid') {
                          await markPaymentReceived(selectedReg.id, receiptNumber);
                        }
                        await approveRegistration(selectedReg.id, reviewNote);
                      })();
                    }}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#364620] hover:bg-[#222B15] text-white text-xs font-semibold cursor-pointer"
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    {selectedReg.paymentStatus === 'Paid'
                      ? 'Approve'
                      : 'Mark Paid & Approve'}
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
