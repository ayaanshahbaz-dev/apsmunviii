export type UserRole = 'dgi' | 'president' | 'vp' | 'hr' | 'finance' | 'director';

/**
 * Single source of truth for the 6th Directorate department name.
 * Rename here (and in Supabase CHECK constraints) to update across the UI.
 */
export const SIXTH_DEPARTMENT_NAME = 'Admin & Operations' as const;

export type DepartmentName =
  | 'Media & IT'
  | 'Marketing & Socials'
  | 'HR & Outreach'
  | 'Finance & Registrations'
  | 'Logistics & Security'
  | typeof SIXTH_DEPARTMENT_NAME;

export type UnitName = 'Executive Council' | DepartmentName;

export const ALL_UNITS: UnitName[] = [
  'Executive Council',
  'Media & IT',
  'Marketing & Socials',
  'HR & Outreach',
  'Finance & Registrations',
  'Logistics & Security',
  SIXTH_DEPARTMENT_NAME,
];

export const REPORTING_DEPARTMENTS: DepartmentName[] = [
  'Media & IT',
  'Marketing & Socials',
  'HR & Outreach',
  'Finance & Registrations',
  'Logistics & Security',
  SIXTH_DEPARTMENT_NAME,
];

export type DepartmentSlug =
  | 'media'
  | 'marketing'
  | 'hr'
  | 'finance'
  | 'logistics'
  | 'admin';

export const DEPT_SLUG_TO_NAME: Record<DepartmentSlug, DepartmentName> = {
  media: 'Media & IT',
  marketing: 'Marketing & Socials',
  hr: 'HR & Outreach',
  finance: 'Finance & Registrations',
  logistics: 'Logistics & Security',
  admin: SIXTH_DEPARTMENT_NAME,
};

export const DEPT_NAME_TO_SLUG: Record<DepartmentName, DepartmentSlug> = {
  'Media & IT': 'media',
  'Marketing & Socials': 'marketing',
  'HR & Outreach': 'hr',
  'Finance & Registrations': 'finance',
  'Logistics & Security': 'logistics',
  [SIXTH_DEPARTMENT_NAME]: 'admin',
};

export interface DepartmentMeta {
  slug: DepartmentSlug;
  name: DepartmentName;
  username: string;
  scope: string;
}

export const DEPARTMENT_DIRECTORY: DepartmentMeta[] = [
  {
    slug: 'media',
    name: 'Media & IT',
    username: 'dir.media',
    scope: 'Photography, videography, reels, graphic design, live AV/screens & portal support.',
  },
  {
    slug: 'marketing',
    name: 'Marketing & Socials',
    username: 'dir.marketing',
    scope: 'Instagram/social campaigns, delegate promotions & campus outreach.',
  },
  {
    slug: 'hr',
    name: 'HR & Outreach',
    username: 'dir.hr',
    scope: 'Council attendance, discipline, ambassador outreach & resource allocation.',
  },
  {
    slug: 'finance',
    name: 'Finance & Registrations',
    username: 'dir.finance',
    scope: 'Delegate verification, fee receipts, registration IDs & budget.',
  },
  {
    slug: 'logistics',
    name: 'Logistics & Security',
    username: 'dir.logistics',
    scope: 'Committee room setups, placards, printing, hall security & VIP protocol.',
  },
  {
    slug: 'admin',
    name: SIXTH_DEPARTMENT_NAME,
    username: 'dir.admin',
    scope: 'Internal coordination, venue management, stationery & general operations.',
  },
];

export interface AuthUser {
  id: string;
  username: string;
  displayName: string;
  role: UserRole;
  department: UnitName | null;
}

export interface TeamMember {
  id: string;
  fullName: string;
  roleTitle: string;
  department: UnitName;
  phone: string;
  isActive: boolean;
  createdAt: string;
}

export type AttendanceStatus = 'Present' | 'Absent' | 'Late';

export interface AttendanceRecord {
  id: string;
  memberId: string;
  department: UnitName;
  attendanceDate: string; // YYYY-MM-DD
  status: AttendanceStatus;
  markedBy: string | null;
  updatedAt: string;
}

// Map of date (YYYY-MM-DD) -> { [memberId]: AttendanceStatus }
export type AttendanceRecords = Record<string, Record<string, AttendanceStatus>>;

export interface DailyReport {
  id: string;
  department: DepartmentName;
  reportDate: string; // YYYY-MM-DD
  summary: string;
  blockers: string | null;
  submittedBy: string | null;
  updatedAt: string;
}

export type OutreachStatus =
  | 'Not Contacted'
  | 'Contacted'
  | 'Interested'
  | 'Confirmed'
  | 'Declined';

export interface OutreachRecord {
  id: string;
  institutionName: string;
  contactPerson: string;
  contactInfo: string;
  dateContacted: string; // YYYY-MM-DD or ''
  status: OutreachStatus;
  notes: string;
}

export type ItemStatus =
  | 'Issued'
  | 'Partially Returned'
  | 'Returned'
  | 'Missing'
  | 'Damaged';

export interface IssuedItem {
  id: string;
  itemName: string;
  category: string;
  quantity: number;
  issuedToDepartment: UnitName;
  recipientName: string;
  issuedBy: string;
  issueDate: string; // YYYY-MM-DD
  status: ItemStatus;
}

export type RequestStatus =
  | 'Pending'
  | 'Approved'
  | 'In Progress'
  | 'Completed'
  | 'Rejected';

export type RequestType = 'Printing & Documents' | 'Departmental Support';

export interface DepartmentalRequest {
  id: string;
  type: RequestType;
  requestingDepartment: UnitName;
  requestedBy: string;
  description: string;
  quantity?: number | null;
  submissionDate: string; // YYYY-MM-DD
  assignedPerson: string;
  instructions: string;
  status: RequestStatus;
}

export type RegistrationStatus = 'Pending' | 'Approved' | 'Rejected';
export type PaymentStatus = 'Unpaid' | 'Paid';

export interface StudentRegistration {
  id: string;
  fullName: string;
  studentId: string;
  institution: string;
  studentClass: string;
  contactNumber: string;
  registrationDate: string; // YYYY-MM-DD
  status: RegistrationStatus;
  paymentStatus: PaymentStatus;
  receiptNumber?: string | null;
  paidAt?: string | null;
  registrationNumber?: string | null; // e.g. MUN8-2026-001
  cardStoragePath: string;
  cardImageUrl?: string; // signed URL when resolved
  cardFileName: string;
  reviewedBy?: string | null;
  reviewedAt?: string | null;
  reviewNote?: string | null;
}

export interface DuplicateAttempt {
  id: string;
  studentName: string;
  studentId: string;
  institution: string;
  attemptedAt: string;
}

export interface AuditLogItem {
  id: string;
  tableName: string;
  recordId: string;
  action: 'INSERT' | 'UPDATE' | 'DELETE';
  oldData: Record<string, unknown> | null;
  newData: Record<string, unknown> | null;
  changedBy: string | null;
  changedAt: string;
}

export interface ConsecutiveAbsenceInfo {
  member: TeamMember;
  consecutiveAbsences: number;
  absentDates: string[];
}
