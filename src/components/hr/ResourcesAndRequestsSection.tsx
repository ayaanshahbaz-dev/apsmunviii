import React, { useState } from 'react';
import { Plus, X } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import type { DepartmentName, ItemStatus, RequestStatus, RequestType } from '../../types';
import { StatusBadge } from '../StatusBadge';

const DEPARTMENTS: DepartmentName[] = [
  'HR & Outreach',
  'Finance & Registrations',
  'Media & IT',
  'Marketing & Socials',
  'Logistics & Admin',
  'Secretariat',
];

const ITEM_STATUSES: ItemStatus[] = [
  'Issued',
  'Partially Returned',
  'Returned',
  'Missing',
  'Damaged',
];

const REQUEST_STATUSES: RequestStatus[] = [
  'Pending',
  'Approved',
  'In Progress',
  'Completed',
  'Rejected',
];

export const ResourcesAndRequestsSection: React.FC<{
  mode: 'resources' | 'requests';
  readOnly?: boolean;
}> = ({ mode, readOnly = false }) => {
  const {
    issuedItems,
    requests,
    currentUser,
    addIssuedItem,
    updateIssuedItemStatus,
    addDepartmentalRequest,
    updateRequestStatus,
  } = useApp();

  const [showItemModal, setShowItemModal] = useState(false);
  const [showReqModal, setShowReqModal] = useState(false);
  const [reqTypeFilter, setReqTypeFilter] = useState<'All' | RequestType>('All');

  const [itemName, setItemName] = useState('');
  const [category, setCategory] = useState('Stationery');
  const [quantity, setQuantity] = useState(10);
  const [issuedToDepartment, setIssuedToDepartment] = useState<DepartmentName>('Media & IT');
  const [recipientName, setRecipientName] = useState('');

  const [reqType, setReqType] = useState<RequestType>('Printing & Documents');
  const [reqDept, setReqDept] = useState<DepartmentName>('Media & IT');
  const [reqBy, setReqBy] = useState('');
  const [reqDesc, setReqDesc] = useState('');
  const [reqQty, setReqQty] = useState(1);

  const handleAddItem = (e: React.FormEvent) => {
    e.preventDefault();
    if (!itemName.trim() || !recipientName.trim()) return;
    addIssuedItem({
      itemName: itemName.trim(),
      category,
      quantity: Number(quantity) || 1,
      issuedToDepartment,
      recipientName: recipientName.trim(),
      issuedBy: currentUser?.name || 'Hamza Siddiqui',
      issueDate: new Date().toISOString().slice(0, 10),
      status: 'Issued',
    });
    setItemName('');
    setRecipientName('');
    setShowItemModal(false);
  };

  const handleAddRequest = (e: React.FormEvent) => {
    e.preventDefault();
    if (!reqDesc.trim() || !reqBy.trim()) return;
    addDepartmentalRequest({
      type: reqType,
      requestingDepartment: reqDept,
      requestedBy: reqBy.trim(),
      description: reqDesc.trim(),
      quantity: Number(reqQty) || 1,
      submissionDate: new Date().toISOString().slice(0, 10),
      assignedPerson: currentUser?.name || 'Hamza Siddiqui',
      instructions: '',
      status: 'Pending',
    });
    setReqBy('');
    setReqDesc('');
    setShowReqModal(false);
  };

  if (mode === 'resources') {
    return (
      <div className="space-y-4">
        {!readOnly && (
          <div className="flex justify-end">
            <button
              onClick={() => setShowItemModal(true)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#465426] hover:bg-[#323D1A] text-white text-xs font-semibold cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              Issue Item
            </button>
          </div>
        )}

        <div className="bg-white rounded-2xl border border-[#DFD5BE] overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-[#FCF9F2] border-b border-[#E7DEC9] text-xs font-semibold text-[#555C4C]">
                  <th className="py-3 px-4">Item</th>
                  <th className="py-3 px-4">Qty</th>
                  <th className="py-3 px-4">Issued To</th>
                  <th className="py-3 px-4">Date</th>
                  <th className="py-3 px-4">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EFE7D4] text-sm">
                {issuedItems.map((item) => (
                  <tr key={item.id} className="hover:bg-[#FCF9F2]/60">
                    <td className="py-3 px-4">
                      <div className="font-semibold text-[#1E2317]">{item.itemName}</div>
                      <div className="text-xs text-[#555C4C]">{item.category}</div>
                    </td>
                    <td className="py-3 px-4 font-mono text-xs font-semibold">{item.quantity}</td>
                    <td className="py-3 px-4 text-xs">
                      <div className="font-medium text-[#1E2317]">{item.issuedToDepartment}</div>
                      <div className="text-[#555C4C]">{item.recipientName}</div>
                    </td>
                    <td className="py-3 px-4 font-mono text-xs text-[#555C4C]">{item.issueDate}</td>
                    <td className="py-3 px-4">
                      {readOnly ? (
                        <StatusBadge status={item.status} />
                      ) : (
                        <select
                          value={item.status}
                          onChange={(e) =>
                            updateIssuedItemStatus(item.id, e.target.value as ItemStatus)
                          }
                          className="px-2.5 py-1 rounded-lg border border-[#D8CEB6] bg-[#FCF9F2] text-xs font-semibold cursor-pointer"
                        >
                          {ITEM_STATUSES.map((st) => (
                            <option key={st} value={st}>
                              {st}
                            </option>
                          ))}
                        </select>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {showItemModal && !readOnly && (
          <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4">
            <div className="bg-white rounded-2xl border border-[#DFD5BE] shadow-xl max-w-md w-full overflow-hidden">
              <div className="px-5 py-4 bg-[#FCF9F2] border-b border-[#E7DEC9] flex items-center justify-between">
                <h3 className="font-serif text-xl font-bold text-[#1E2317]">Issue Item</h3>
                <button
                  onClick={() => setShowItemModal(false)}
                  className="p-1 rounded-lg text-[#555C4C] hover:bg-[#EFE7D4] cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              <form onSubmit={handleAddItem} className="p-5 space-y-3 text-sm">
                <input
                  required
                  value={itemName}
                  onChange={(e) => setItemName(e.target.value)}
                  placeholder="Item Name"
                  className="w-full px-3 py-2 rounded-lg border border-[#D8CEB6] bg-[#FCF9F2]"
                />
                <div className="grid grid-cols-2 gap-3">
                  <input
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    placeholder="Category"
                    className="w-full px-3 py-2 rounded-lg border border-[#D8CEB6] bg-[#FCF9F2]"
                  />
                  <input
                    type="number"
                    min={1}
                    required
                    value={quantity}
                    onChange={(e) => setQuantity(Number(e.target.value))}
                    className="w-full px-3 py-2 rounded-lg border border-[#D8CEB6] bg-[#FCF9F2]"
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <select
                    value={issuedToDepartment}
                    onChange={(e) => setIssuedToDepartment(e.target.value as DepartmentName)}
                    className="w-full px-3 py-2 rounded-lg border border-[#D8CEB6] bg-[#FCF9F2]"
                  >
                    {DEPARTMENTS.map((d) => (
                      <option key={d} value={d}>
                        {d}
                      </option>
                    ))}
                  </select>
                  <input
                    required
                    value={recipientName}
                    onChange={(e) => setRecipientName(e.target.value)}
                    placeholder="Recipient Name"
                    className="w-full px-3 py-2 rounded-lg border border-[#D8CEB6] bg-[#FCF9F2]"
                  />
                </div>
                <div className="pt-2 flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setShowItemModal(false)}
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
  }

  const filteredRequests =
    reqTypeFilter === 'All' ? requests : requests.filter((r) => r.type === reqTypeFilter);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex rounded-lg border border-[#DFD5BE] bg-white p-0.5 text-xs">
          {(['All', 'Printing & Documents', 'Departmental Support'] as const).map((t) => (
            <button
              key={t}
              onClick={() => setReqTypeFilter(t)}
              className={`px-3 py-1.5 rounded-md font-semibold cursor-pointer ${
                reqTypeFilter === t ? 'bg-[#465426] text-white' : 'text-[#555C4C]'
              }`}
            >
              {t === 'All' ? 'All' : t === 'Printing & Documents' ? 'Printing' : 'Support'}
            </button>
          ))}
        </div>

        {!readOnly && (
          <button
            onClick={() => setShowReqModal(true)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#465426] hover:bg-[#323D1A] text-white text-xs font-semibold cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            New Request
          </button>
        )}
      </div>

      <div className="bg-white rounded-2xl border border-[#DFD5BE] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-[#FCF9F2] border-b border-[#E7DEC9] text-xs font-semibold text-[#555C4C]">
                <th className="py-3 px-4">Request</th>
                <th className="py-3 px-4">Department</th>
                <th className="py-3 px-4">Qty</th>
                <th className="py-3 px-4">Date</th>
                <th className="py-3 px-4">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EFE7D4] text-sm">
              {filteredRequests.map((req) => (
                <tr key={req.id} className="hover:bg-[#FCF9F2]/60">
                  <td className="py-3 px-4">
                    <div className="font-semibold text-[#1E2317]">{req.description}</div>
                    <div className="text-xs text-[#555C4C]">{req.requestedBy}</div>
                  </td>
                  <td className="py-3 px-4 text-xs text-[#465426] font-medium">
                    {req.requestingDepartment}
                  </td>
                  <td className="py-3 px-4 font-mono text-xs">{req.quantity || '—'}</td>
                  <td className="py-3 px-4 font-mono text-xs text-[#555C4C]">
                    {req.submissionDate}
                  </td>
                  <td className="py-3 px-4">
                    {readOnly ? (
                      <StatusBadge status={req.status} />
                    ) : (
                      <select
                        value={req.status}
                        onChange={(e) =>
                          updateRequestStatus(req.id, e.target.value as RequestStatus)
                        }
                        className="px-2.5 py-1 rounded-lg border border-[#D8CEB6] bg-[#FCF9F2] text-xs font-semibold cursor-pointer"
                      >
                        {REQUEST_STATUSES.map((st) => (
                          <option key={st} value={st}>
                            {st}
                          </option>
                        ))}
                      </select>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {showReqModal && !readOnly && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-[#DFD5BE] shadow-xl max-w-md w-full overflow-hidden">
            <div className="px-5 py-4 bg-[#FCF9F2] border-b border-[#E7DEC9] flex items-center justify-between">
              <h3 className="font-serif text-xl font-bold text-[#1E2317]">New Request</h3>
              <button
                onClick={() => setShowReqModal(false)}
                className="p-1 rounded-lg text-[#555C4C] hover:bg-[#EFE7D4] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleAddRequest} className="p-5 space-y-3 text-sm">
              <div className="grid grid-cols-2 gap-3">
                <select
                  value={reqType}
                  onChange={(e) => setReqType(e.target.value as RequestType)}
                  className="w-full px-3 py-2 rounded-lg border border-[#D8CEB6] bg-[#FCF9F2]"
                >
                  <option value="Printing & Documents">Printing</option>
                  <option value="Departmental Support">Support</option>
                </select>
                <select
                  value={reqDept}
                  onChange={(e) => setReqDept(e.target.value as DepartmentName)}
                  className="w-full px-3 py-2 rounded-lg border border-[#D8CEB6] bg-[#FCF9F2]"
                >
                  {DEPARTMENTS.map((d) => (
                    <option key={d} value={d}>
                      {d}
                    </option>
                  ))}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <input
                  required
                  value={reqBy}
                  onChange={(e) => setReqBy(e.target.value)}
                  placeholder="Requested By"
                  className="w-full px-3 py-2 rounded-lg border border-[#D8CEB6] bg-[#FCF9F2]"
                />
                <input
                  type="number"
                  min={1}
                  value={reqQty}
                  onChange={(e) => setReqQty(Number(e.target.value))}
                  placeholder="Qty"
                  className="w-full px-3 py-2 rounded-lg border border-[#D8CEB6] bg-[#FCF9F2]"
                />
              </div>
              <input
                required
                value={reqDesc}
                onChange={(e) => setReqDesc(e.target.value)}
                placeholder="What is needed?"
                className="w-full px-3 py-2 rounded-lg border border-[#D8CEB6] bg-[#FCF9F2]"
              />
              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowReqModal(false)}
                  className="px-4 py-2 rounded-lg border border-[#DFD5BE] text-xs font-semibold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-[#465426] text-white text-xs font-semibold cursor-pointer"
                >
                  Submit
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
