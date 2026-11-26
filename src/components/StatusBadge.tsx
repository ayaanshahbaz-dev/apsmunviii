import React from 'react';

const STATUS_STYLES: Record<string, string> = {
  // Attendance
  Present: 'bg-[#EDF2E2] text-[#323D1A] border-[#465426]/25',
  Absent: 'bg-[#FBECEC] text-[#821D20] border-[#821D20]/25',
  Leave: 'bg-[#FBF4E3] text-[#8E6D2A] border-[#B38C3D]/35',

  // Registrations
  Approved: 'bg-[#EDF2E2] text-[#323D1A] border-[#465426]/25',
  Pending: 'bg-[#FBF4E3] text-[#8E6D2A] border-[#B38C3D]/35',
  Rejected: 'bg-[#FBECEC] text-[#821D20] border-[#821D20]/25',

  // Payment
  Paid: 'bg-[#EDF2E2] text-[#323D1A] border-[#465426]/25',
  Unpaid: 'bg-[#F2EFE8] text-[#555C4C] border-[#D3CBB8]',

  // Outreach
  Confirmed: 'bg-[#EDF2E2] text-[#323D1A] border-[#465426]/25',
  Interested: 'bg-[#FBF4E3] text-[#8E6D2A] border-[#B38C3D]/35',
  Contacted: 'bg-[#EEF3F7] text-[#2C4E68] border-[#2C4E68]/20',
  'Not Contacted': 'bg-[#F2EFE8] text-[#555C4C] border-[#D3CBB8]',
  Declined: 'bg-[#FBECEC] text-[#821D20] border-[#821D20]/25',

  // Resources
  Issued: 'bg-[#EEF3F7] text-[#2C4E68] border-[#2C4E68]/20',
  'Partially Returned': 'bg-[#FBF4E3] text-[#8E6D2A] border-[#B38C3D]/35',
  Returned: 'bg-[#EDF2E2] text-[#323D1A] border-[#465426]/25',
  Missing: 'bg-[#FBECEC] text-[#821D20] border-[#821D20]/25',
  Damaged: 'bg-[#FDF0E6] text-[#9A4613] border-[#9A4613]/25',

  // Requests
  'In Progress': 'bg-[#EEF3F7] text-[#2C4E68] border-[#2C4E68]/20',
  Completed: 'bg-[#EDF2E2] text-[#323D1A] border-[#465426]/25',
};

export const StatusBadge: React.FC<{ status: string; className?: string }> = ({
  status,
  className = '',
}) => {
  const style =
    STATUS_STYLES[status] || 'bg-[#F2EFE8] text-[#555C4C] border-[#D3CBB8]';
  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border whitespace-nowrap ${style} ${className}`}
    >
      {status}
    </span>
  );
};

