import React, { useMemo, useState } from 'react';
import { Search, Upload, UserPlus, X } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { ALL_UNITS, SIXTH_DEPARTMENT_NAME, type UnitName } from '../../types';

function normalizeUnit(raw: string): UnitName | null {
  const cleaned = raw.trim().toLowerCase();
  const exact = ALL_UNITS.find((u) => u.toLowerCase() === cleaned);
  if (exact) return exact;
  if (cleaned.includes('exec') || cleaned.includes('secretariat') || cleaned.includes('council')) {
    return 'Executive Council';
  }
  if (cleaned.includes('media') || cleaned.includes('it')) return 'Media & IT';
  if (cleaned.includes('market') || cleaned.includes('social')) return 'Marketing & Socials';
  if (cleaned.includes('hr') || cleaned.includes('outreach')) return 'HR & Outreach';
  if (cleaned.includes('fin') || cleaned.includes('reg')) return 'Finance & Registrations';
  if (cleaned.includes('log') || cleaned.includes('sec')) return 'Logistics & Security';
  if (cleaned.includes('admin') || cleaned.includes('oper') || cleaned.includes('decor') || cleaned.includes('pub')) {
    return SIXTH_DEPARTMENT_NAME;
  }
  return null;
}

export const TeamDirectorySection: React.FC<{ readOnly?: boolean }> = ({ readOnly = false }) => {
  const { teamMembers, addTeamMember, bulkImportMembers, toggleMemberActive } = useApp();
  const [search, setSearch] = useState('');
  const [deptFilter, setDeptFilter] = useState('All');
  const [showAddModal, setShowAddModal] = useState(false);
  const [showCsvModal, setShowCsvModal] = useState(false);

  // Single add state
  const [fullName, setFullName] = useState('');
  const [department, setDepartment] = useState<UnitName>('HR & Outreach');
  const [roleTitle, setRoleTitle] = useState('');
  const [phone, setPhone] = useState('');
  const [saving, setSaving] = useState(false);

  // Bulk CSV state
  const [csvText, setCsvText] = useState('');
  const [csvError, setCsvError] = useState<string | null>(null);
  const [csvSuccess, setCsvSuccess] = useState<string | null>(null);
  const [csvImporting, setCsvImporting] = useState(false);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return teamMembers.filter((m) => {
      const matchesDept = deptFilter === 'All' || m.department === deptFilter;
      const matchesSearch =
        !q ||
        m.fullName.toLowerCase().includes(q) ||
        m.roleTitle.toLowerCase().includes(q) ||
        m.phone.toLowerCase().includes(q);
      return matchesDept && matchesSearch;
    });
  }, [teamMembers, search, deptFilter]);

  const parsedCsv = useMemo(() => {
    const lines = csvText
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter(Boolean);

    const rows: Array<{ fullName: string; roleTitle: string; department: UnitName; phone: string }> =
      [];
    const errors: string[] = [];

    lines.forEach((line, idx) => {
      const cols = line.split(',').map((c) => c.trim().replace(/^"|"$/g, ''));
      // Skip header line
      if (idx === 0 && cols[0]?.toLowerCase() === 'name') return;

      const [name = '', role = '', deptRaw = '', phoneRaw = ''] = cols;
      const unit = normalizeUnit(deptRaw);
      if (!name || !role || !unit) {
        errors.push(`Line ${idx + 1}: Invalid Name, Role, or Department ("${deptRaw}")`);
        return;
      }
      rows.push({
        fullName: name,
        roleTitle: role,
        department: unit,
        phone: phoneRaw,
      });
    });

    return { rows, errors };
  }, [csvText]);

  const handleAddSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName.trim() || !roleTitle.trim()) return;
    setSaving(true);
    await addTeamMember({
      fullName: fullName.trim(),
      roleTitle: roleTitle.trim(),
      department,
      phone: phone.trim(),
    });
    setSaving(false);
    setFullName('');
    setRoleTitle('');
    setPhone('');
    setShowAddModal(false);
  };

  const handleCsvFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') setCsvText(reader.result);
    };
    reader.readAsText(file);
  };

  const handleBulkImport = async () => {
    setCsvError(null);
    setCsvSuccess(null);
    if (parsedCsv.rows.length === 0) {
      setCsvError('No valid rows found to import.');
      return;
    }
    setCsvImporting(true);
    const res = await bulkImportMembers(parsedCsv.rows);
    setCsvImporting(false);
    if (!res.ok) {
      setCsvError(res.error || 'Import failed.');
      return;
    }
    setCsvSuccess(`Imported ${res.count} members.`);
    setCsvText('');
    setTimeout(() => {
      setShowCsvModal(false);
      setCsvSuccess(null);
    }, 1000);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <div className="flex flex-1 flex-wrap gap-2">
          <div className="relative flex-1 min-w-[200px] max-w-sm">
            <Search className="w-3.5 h-3.5 text-[#5E6458] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search name, role, phone..."
              className="w-full pl-8 pr-3 py-1.5 rounded border border-[#E2DAC9] bg-white text-xs"
            />
          </div>
          <select
            value={deptFilter}
            onChange={(e) => setDeptFilter(e.target.value)}
            className="px-3 py-1.5 rounded border border-[#E2DAC9] bg-white text-xs"
          >
            <option value="All">All 6 Units</option>
            {ALL_UNITS.map((dept) => (
              <option key={dept} value={dept}>
                {dept}
              </option>
            ))}
          </select>
        </div>

        {!readOnly && (
          <div className="flex items-center gap-2">
            <button
              onClick={() => setShowCsvModal(true)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded border border-[#E2DAC9] bg-white hover:border-[#B9AE96] text-[#1C2118] text-xs font-medium cursor-pointer"
            >
              <Upload className="w-3.5 h-3.5" />
              Bulk Import CSV
            </button>
            <button
              onClick={() => setShowAddModal(true)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded bg-[#364620] hover:bg-[#222B15] text-white text-xs font-medium cursor-pointer"
            >
              <UserPlus className="w-3.5 h-3.5" />
              Add Member
            </button>
          </div>
        )}
      </div>

      <div className="bg-white rounded-md border border-[#E2DAC9] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-[#E2DAC9] bg-[#F6F3EB] text-[11px] font-mono uppercase text-[#5E6458]">
                <th className="px-4 py-2">Full Name</th>
                <th className="px-4 py-2">Role</th>
                <th className="px-4 py-2">Department</th>
                <th className="px-4 py-2">Phone</th>
                <th className="px-4 py-2 text-right">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EFEADE]">
              {filtered.map((m) => (
                <tr key={m.id} className="hover:bg-[#F6F3EB]/40">
                  <td className="px-4 py-2 font-medium text-[#1C2118]">{m.fullName}</td>
                  <td className="px-4 py-2 text-[#5E6458]">{m.roleTitle}</td>
                  <td className="px-4 py-2">{m.department}</td>
                  <td className="px-4 py-2 font-mono text-[#5E6458]">{m.phone || '—'}</td>
                  <td className="px-4 py-2 text-right">
                    {!readOnly ? (
                      <button
                        onClick={() => void toggleMemberActive(m.id, !m.isActive)}
                        className={`px-2 py-0.5 rounded font-mono text-[11px] border cursor-pointer ${
                          m.isActive
                            ? 'bg-[#EDF1E6] text-[#364620] border-[#364620]/25'
                            : 'bg-[#FBF0F0] text-[#8C2327] border-[#8C2327]/25'
                        }`}
                      >
                        {m.isActive ? 'Active' : 'Inactive'}
                      </button>
                    ) : (
                      <span className="font-mono text-[11px]">
                        {m.isActive ? 'Active' : 'Inactive'}
                      </span>
                    )}
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={5} className="px-4 py-6 text-center text-[#5E6458]">
                    No members match the current filter.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add Member Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="bg-white rounded-md border border-[#E2DAC9] w-full max-w-md p-5 space-y-4">
            <div className="flex items-center justify-between border-b border-[#EFEADE] pb-2.5">
              <h3 className="font-serif text-base font-semibold">Add Roster Member</h3>
              <button
                onClick={() => setShowAddModal(false)}
                className="p-1 text-[#5E6458] hover:text-[#1C2118] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleAddSubmit} className="space-y-3 text-xs">
              <div>
                <label className="block font-medium mb-1">Full Name</label>
                <input
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="w-full px-3 py-2 rounded border border-[#D8CEB6]"
                  required
                />
              </div>
              <div>
                <label className="block font-medium mb-1">Unit / Department</label>
                <select
                  value={department}
                  onChange={(e) => setDepartment(e.target.value as UnitName)}
                  className="w-full px-3 py-2 rounded border border-[#D8CEB6]"
                >
                  {ALL_UNITS.map((u) => (
                    <option key={u} value={u}>
                      {u}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block font-medium mb-1">Role Title</label>
                <input
                  type="text"
                  value={roleTitle}
                  onChange={(e) => setRoleTitle(e.target.value)}
                  placeholder="e.g. Deputy Director, Member"
                  className="w-full px-3 py-2 rounded border border-[#D8CEB6]"
                  required
                />
              </div>
              <div>
                <label className="block font-medium mb-1">Phone</label>
                <input
                  type="text"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+92-300-0000000"
                  className="w-full px-3 py-2 rounded border border-[#D8CEB6] font-mono"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-3 py-1.5 rounded border border-[#E2DAC9] text-[#5E6458] cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-4 py-1.5 rounded bg-[#364620] text-white font-medium cursor-pointer disabled:opacity-50"
                >
                  {saving ? 'Saving...' : 'Save Member'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Bulk CSV Import Modal */}
      {showCsvModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="bg-white rounded-md border border-[#E2DAC9] w-full max-w-xl p-5 space-y-4">
            <div className="flex items-center justify-between border-b border-[#EFEADE] pb-2.5">
              <h3 className="font-serif text-base font-semibold">Bulk Import CSV Roster</h3>
              <button
                onClick={() => setShowCsvModal(false)}
                className="p-1 text-[#5E6458] hover:text-[#1C2118] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-[11px] text-[#5E6458]">
                  Columns: Name, Role, Department, Phone
                </span>
                <label className="px-2.5 py-1 rounded border border-[#E2DAC9] bg-[#F6F3EB] hover:border-[#B9AE96] cursor-pointer font-medium">
                  Upload .csv
                  <input type="file" accept=".csv,text/csv" onChange={handleCsvFile} className="hidden" />
                </label>
              </div>

              <textarea
                rows={7}
                value={csvText}
                onChange={(e) => setCsvText(e.target.value)}
                placeholder={`Name, Role, Department, Phone\nAyaan Shahbaz, DGI, Executive Council, +92-300-1234567\nAli Raza, Photographer, Media & IT, +92-301-7654321`}
                className="w-full px-3 py-2 rounded border border-[#D8CEB6] font-mono text-[11px]"
              />

              <div className="flex items-center justify-between text-[11px] font-mono">
                <span className="text-[#364620]">
                  Valid rows ready: <strong>{parsedCsv.rows.length}</strong>
                </span>
                {parsedCsv.errors.length > 0 && (
                  <span className="text-[#8C2327]">{parsedCsv.errors.length} invalid row(s)</span>
                )}
              </div>

              {parsedCsv.errors.length > 0 && (
                <div className="p-2 rounded bg-[#FBF0F0] border border-[#8C2327]/25 text-[11px] text-[#8C2327] max-h-24 overflow-y-auto">
                  {parsedCsv.errors.map((err) => (
                    <div key={err}>{err}</div>
                  ))}
                </div>
              )}

              {csvError && (
                <div className="p-2 rounded bg-[#FBF0F0] border border-[#8C2327]/25 text-xs text-[#8C2327]">
                  {csvError}
                </div>
              )}
              {csvSuccess && (
                <div className="p-2 rounded bg-[#EDF1E6] border border-[#364620]/25 text-xs text-[#364620]">
                  {csvSuccess}
                </div>
              )}

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowCsvModal(false)}
                  className="px-3 py-1.5 rounded border border-[#E2DAC9] text-[#5E6458] cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  disabled={csvImporting || parsedCsv.rows.length === 0}
                  onClick={() => void handleBulkImport()}
                  className="px-4 py-1.5 rounded bg-[#364620] hover:bg-[#222B15] text-white font-medium cursor-pointer disabled:opacity-50"
                >
                  {csvImporting ? 'Importing...' : `Import ${parsedCsv.rows.length} Members`}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
