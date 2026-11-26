export type UserRole = 'dgi' | 'hr' | 'finance';

export interface AuthUser {
  role: UserRole;
  name: string;
  title: string;
  username: string;
}

export type DepartmentName =
  | 'HR & Outreach'
  | 'Finance & Registrations'
  | 'Media & IT'
  | 'Marketing & Socials'
  | 'Logistics & Admin'
  | 'Secretariat';

export interface TeamMember {
  id: string;
  fullName: string;
  department: DepartmentName;
  designation: string;
  contact: string;
  joiningDate: string; // YYYY-MM-DD
  email: string;
}

export type AttendanceStatus = 'Present' | 'Absent' | 'Leave';

// Map of date (YYYY-MM-DD) -> { [memberId]: AttendanceStatus }
export type AttendanceRecords = Record<string, Record<string, AttendanceStatus>>;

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
  issuedToDepartment: DepartmentName;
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
  requestingDepartment: DepartmentName;
  requestedBy: string;
  description: string;
  quantity?: number;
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
  receiptNumber?: string;
  paidAt?: string;
  registrationNumber?: string; // e.g. MUN8-2026-001
  cardImageUrl: string;
  cardFileName: string;
  reviewedBy?: string;
  reviewedAt?: string;
  reviewNote?: string;
}

export interface DuplicateAttempt {
  id: string;
  studentName: string;
  studentId: string;
  institution: string;
  attemptedAt: string;
}

export type ActivityCategory = 'attendance' | 'registration' | 'outreach' | 'resource' | 'request' | 'alert';

export interface ActivityLogItem {
  id: string;
  timestamp: string;
  actor: string;
  department: string;
  action: string;
  category: ActivityCategory;
}

export interface ConsecutiveAbsenceInfo {
  member: TeamMember;
  consecutiveAbsences: number;
  absentDates: string[];
}

