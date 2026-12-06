import React, { useMemo, useState } from 'react';
import { Plus, Search, X } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import type { OutreachStatus } from '../../types';
import { StatusBadge } from '../StatusBadge';

const OUTREACH_STATUSES: OutreachStatus[] = [
  'Not Contacted',
  'Contacted',
  'Interested',
  'Confirmed',
  'Declined',
];

export const OutreachTrackerSection: React.FC<{ readOnly?: boolean }> = ({ readOnly = false }) => {
  const { outreach, addOutreachRecord, updateOutreachRecord } = useApp();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [showAddModal, setShowAddModal] = useState(false);

  const [institutionName, setInstitutionName] = useState('');
  const [contactPerson, setContactPerson] = useState('');
  const [contactInfo, setContactInfo] = useState('');
  const [status, setStatus] = useState<OutreachStatus>('Contacted');
  const [notes, setNotes] = useState('');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return outreach.filter((rec) => {
      const matchesStatus = statusFilter === 'All' || rec.status === statusFilter;
      const matchesSearch =
        !q ||
        rec.institutionName.toLowerCase().includes(q) ||
        rec.contactPerson.toLowerCase().includes(q);
      return matchesStatus && matchesSearch;
    });
  }, [outreach, search, statusFilter]);

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!institutionName.trim() || !contactPerson.trim()) return;
    addOutreachRecord({
      institutionName: institutionName.trim(),
      contactPerson: contactPerson.trim(),
      contactInfo: contactInfo.trim() || 'contact@demo-school.edu',
      dateContacted: status === 'Not Contacted' ? '' : new Date().toISOString().slice(0, 10),
      status,
      notes: notes.trim(),
    });
    setInstitutionName('');
    setContactPerson('');
    setContactInfo('');
    setNotes('');
    setShowAddModal(false);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-1 flex-wrap gap-2.5">
          <div className="relative flex-1 min-w-[200px] max-w-sm">
            <Search className="w-4 h-4 text-[#555C4C] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search schools..."
              className="w-full pl-9 pr-3 py-2 rounded-lg border border-[#D8CEB6] bg-white text-sm"
            />
          </div>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3 py-2 rounded-lg border border-[#D8CEB6] bg-white text-sm"
          >
            <option value="All">All Statuses</option>
            {OUTREACH_STATUSES.map((st) => (
              <option key={st} value={st}>
                {st}
              </option>
            ))}
          </select>
        </div>

        {!readOnly && (
          <button
            onClick={() => setShowAddModal(true)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#465426] hover:bg-[#323D1A] text-white text-xs font-semibold cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            Add School
          </button>
        )}
      </div>

      <div className="bg-white rounded-2xl border border-[#DFD5BE] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-[#FCF9F2] border-b border-[#E7DEC9] text-xs font-semibold text-[#555C4C]">
                <th className="py-3 px-4">Institution</th>
                <th className="py-3 px-4">Contact</th>
                <th className="py-3 px-4">Date</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4">Notes</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EFE7D4] text-sm">
              {filtered.map((rec) => (
                <tr key={rec.id} className="hover:bg-[#FCF9F2]/60">
                  <td className="py-3 px-4 font-semibold text-[#1E2317]">{rec.institutionName}</td>
                  <td className="py-3 px-4">
                    <div className="text-xs font-medium text-[#1E2317]">{rec.contactPerson}</div>
                    <div className="text-xs text-[#555C4C]">{rec.contactInfo}</div>
                  </td>
                  <td className="py-3 px-4 font-mono text-xs text-[#555C4C]">
                    {rec.dateContacted || '—'}
                  </td>
                  <td className="py-3 px-4">
                    {readOnly ? (
                      <StatusBadge status={rec.status} />
                    ) : (
                      <select
                        value={rec.status}
                        onChange={(e) =>
                          void updateOutreachRecord(rec.id, {
                            status: e.target.value as OutreachStatus,
                          })
                        }
                        className="px-2.5 py-1 rounded-lg border border-[#D8CEB6] bg-[#FCF9F2] text-xs font-semibold cursor-pointer"
                      >
                        {OUTREACH_STATUSES.map((st) => (
                          <option key={st} value={st}>
                            {st}
                          </option>
                        ))}
                      </select>
                    )}
                  </td>
                  <td className="py-3 px-4 text-xs text-[#555C4C] max-w-xs">{rec.notes}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {showAddModal && !readOnly && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-[#DFD5BE] shadow-xl max-w-md w-full overflow-hidden">
            <div className="px-5 py-4 bg-[#FCF9F2] border-b border-[#E7DEC9] flex items-center justify-between">
              <h3 className="font-serif text-xl font-bold text-[#1E2317]">Add School</h3>
              <button
                onClick={() => setShowAddModal(false)}
                className="p-1 rounded-lg text-[#555C4C] hover:bg-[#EFE7D4] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleAdd} className="p-5 space-y-3 text-sm">
              <input
                required
                value={institutionName}
                onChange={(e) => setInstitutionName(e.target.value)}
                placeholder="Institution Name"
                className="w-full px-3 py-2 rounded-lg border border-[#D8CEB6] bg-[#FCF9F2]"
              />
              <input
                required
                value={contactPerson}
                onChange={(e) => setContactPerson(e.target.value)}
                placeholder="Contact Person"
                className="w-full px-3 py-2 rounded-lg border border-[#D8CEB6] bg-[#FCF9F2]"
              />
              <input
                value={contactInfo}
                onChange={(e) => setContactInfo(e.target.value)}
                placeholder="Contact Info (Demo)"
                className="w-full px-3 py-2 rounded-lg border border-[#D8CEB6] bg-[#FCF9F2]"
              />
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as OutreachStatus)}
                className="w-full px-3 py-2 rounded-lg border border-[#D8CEB6] bg-[#FCF9F2]"
              >
                {OUTREACH_STATUSES.map((st) => (
                  <option key={st} value={st}>
                    {st}
                  </option>
                ))}
              </select>
              <textarea
                rows={2}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Notes"
                className="w-full px-3 py-2 rounded-lg border border-[#D8CEB6] bg-[#FCF9F2]"
              />
              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 rounded-lg border border-[#DFD5BE] text-xs font-semibold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-[#465426] text-white text-xs font-semibold cursor-pointer"
                >
                  Save
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
