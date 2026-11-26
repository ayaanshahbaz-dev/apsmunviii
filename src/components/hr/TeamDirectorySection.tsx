import React, { useMemo, useState } from 'react';
import { Search, UserPlus, X } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import type { DepartmentName, TeamMember } from '../../types';
import { StatusBadge } from '../StatusBadge';

const DEPARTMENTS: DepartmentName[] = [
  'HR & Outreach',
  'Finance & Registrations',
  'Media & IT',
  'Marketing & Socials',
  'Logistics & Admin',
  'Secretariat',
];

export const TeamDirectorySection: React.FC<{ readOnly?: boolean }> = ({ readOnly = false }) => {
  const { teamMembers, attendance, addTeamMember } = useApp();
  const [search, setSearch] = useState('');
  const [deptFilter, setDeptFilter] = useState('All');
  const [selectedMember, setSelectedMember] = useState<TeamMember | null>(null);
  const [showAddModal, setShowAddModal] = useState(false);

  const [fullName, setFullName] = useState('');
  const [department, setDepartment] = useState<DepartmentName>('HR & Outreach');
  const [designation, setDesignation] = useState('');
  const [contact, setContact] = useState('');
  const [joiningDate, setJoiningDate] = useState('2026-11-27');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return teamMembers.filter((m) => {
      const matchesDept = deptFilter === 'All' || m.department === deptFilter;
      const matchesSearch =
        !q ||
        m.fullName.toLowerCase().includes(q) ||
        m.designation.toLowerCase().includes(q);
      return matchesDept && matchesSearch;
    });
  }, [teamMembers, search, deptFilter]);

  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName.trim() || !designation.trim()) return;
    addTeamMember({
      fullName: fullName.trim(),
      department,
      designation: designation.trim(),
      contact: contact.trim() || '+92-300-0000199 (Demo)',
      email: 'member@demo.apsmun.edu',
      joiningDate,
    });
    setFullName('');
    setDesignation('');
    setContact('');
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
              placeholder="Search name..."
              className="w-full pl-9 pr-3 py-2 rounded-lg border border-[#D8CEB6] bg-white text-sm"
            />
          </div>
          <select
            value={deptFilter}
            onChange={(e) => setDeptFilter(e.target.value)}
            className="px-3 py-2 rounded-lg border border-[#D8CEB6] bg-white text-sm"
          >
            <option value="All">All Departments</option>
            {DEPARTMENTS.map((dept) => (
              <option key={dept} value={dept}>
                {dept}
              </option>
            ))}
          </select>
        </div>

        {!readOnly && (
          <button
            onClick={() => setShowAddModal(true)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#465426] hover:bg-[#323D1A] text-white text-xs font-semibold cursor-pointer"
          >
            <UserPlus className="w-4 h-4" />
            Add Member
          </button>
        )}
      </div>

      <div className="bg-white rounded-2xl border border-[#DFD5BE] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-[#FCF9F2] border-b border-[#E7DEC9] text-xs font-semibold text-[#555C4C]">
                <th className="py-3 px-4">Name</th>
                <th className="py-3 px-4">Department</th>
                <th className="py-3 px-4">Designation</th>
                <th className="py-3 px-4">Contact</th>
                <th className="py-3 px-4">Joined</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EFE7D4] text-sm">
              {filtered.map((member) => (
                <tr
                  key={member.id}
                  onClick={() => setSelectedMember(member)}
                  className="hover:bg-[#FCF9F2] cursor-pointer"
                >
                  <td className="py-3 px-4 font-semibold text-[#1E2317]">{member.fullName}</td>
                  <td className="py-3 px-4 text-xs text-[#465426] font-medium">
                    {member.department}
                  </td>
                  <td className="py-3 px-4 text-xs text-[#555C4C]">{member.designation}</td>
                  <td className="py-3 px-4 text-xs text-[#555C4C]">{member.contact}</td>
                  <td className="py-3 px-4 font-mono text-xs text-[#555C4C]">
                    {member.joiningDate}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Member Detail Modal */}
      {selectedMember && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-[#DFD5BE] shadow-xl max-w-md w-full overflow-hidden">
            <div className="px-5 py-4 bg-[#FCF9F2] border-b border-[#E7DEC9] flex items-center justify-between">
              <h3 className="font-serif text-xl font-bold text-[#1E2317]">
                {selectedMember.fullName}
              </h3>
              <button
                onClick={() => setSelectedMember(null)}
                className="p-1 rounded-lg text-[#555C4C] hover:bg-[#EFE7D4] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-5 space-y-4 text-xs">
              <div className="space-y-2 bg-[#FCF9F2] p-3.5 rounded-xl border border-[#E7DEC9]">
                <div className="flex justify-between">
                  <span className="text-[#555C4C]">Department</span>
                  <span className="font-semibold text-[#1E2317]">{selectedMember.department}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#555C4C]">Designation</span>
                  <span className="font-semibold text-[#1E2317]">{selectedMember.designation}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#555C4C]">Contact</span>
                  <span className="font-semibold text-[#1E2317]">{selectedMember.contact}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#555C4C]">Joined</span>
                  <span className="font-mono text-[#1E2317]">{selectedMember.joiningDate}</span>
                </div>
              </div>

              <div className="border border-[#E7DEC9] rounded-xl divide-y divide-[#EFE7D4] max-h-44 overflow-y-auto">
                {Object.keys(attendance)
                  .sort()
                  .reverse()
                  .map((date) => {
                    const st = attendance[date]?.[selectedMember.id];
                    if (!st) return null;
                    return (
                      <div key={date} className="px-3.5 py-2 flex justify-between">
                        <span className="font-mono text-[#1E2317]">{date}</span>
                        <StatusBadge status={st} />
                      </div>
                    );
                  })}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Add Modal */}
      {showAddModal && !readOnly && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-[#DFD5BE] shadow-xl max-w-md w-full overflow-hidden">
            <div className="px-5 py-4 bg-[#FCF9F2] border-b border-[#E7DEC9] flex items-center justify-between">
              <h3 className="font-serif text-xl font-bold text-[#1E2317]">Add Team Member</h3>
              <button
                onClick={() => setShowAddModal(false)}
                className="p-1 rounded-lg text-[#555C4C] hover:bg-[#EFE7D4] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleAddSubmit} className="p-5 space-y-3 text-sm">
              <input
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Full Name"
                className="w-full px-3 py-2 rounded-lg border border-[#D8CEB6] bg-[#FCF9F2]"
              />
              <div className="grid grid-cols-2 gap-3">
                <select
                  value={department}
                  onChange={(e) => setDepartment(e.target.value as DepartmentName)}
                  className="w-full px-3 py-2 rounded-lg border border-[#D8CEB6] bg-[#FCF9F2]"
                >
                  {DEPARTMENTS.map((d) => (
                    <option key={d} value={d}>
                      {d}
                    </option>
                  ))}
                </select>
                <input
                  type="date"
                  required
                  value={joiningDate}
                  onChange={(e) => setJoiningDate(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-[#D8CEB6] bg-[#FCF9F2]"
                />
              </div>
              <input
                required
                value={designation}
                onChange={(e) => setDesignation(e.target.value)}
                placeholder="Designation"
                className="w-full px-3 py-2 rounded-lg border border-[#D8CEB6] bg-[#FCF9F2]"
              />
              <input
                value={contact}
                onChange={(e) => setContact(e.target.value)}
                placeholder="Contact Number (Demo)"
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
