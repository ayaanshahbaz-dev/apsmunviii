import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { isSupabaseConfigured, supabase } from '../lib/supabase';
import { getPktToday } from '../utils/pktDate';
import type {
  AttendanceRecord,
  AttendanceRecords,
  AttendanceStatus,
  AuditLogItem,
  AuthUser,
  ConsecutiveAbsenceInfo,
  DailyReport,
  DepartmentName,
  DepartmentalRequest,
  DuplicateAttempt,
  IssuedItem,
  ItemStatus,
  OutreachRecord,
  OutreachStatus,
  RequestStatus,
  StudentRegistration,
  TeamMember,
  UnitName,
  UserRole,
} from '../types';

export interface PublicRegistrationInput {
  fullName: string;
  studentId: string;
  institution: string;
  studentClass: string;
  contactNumber: string;
  cardFile?: File | null;
  cardDataUrl?: string;
  cardFileName: string;
}

export interface PublicStatusResult {
  fullName: string;
  studentId: string;
  institution: string;
  studentClass: string;
  registrationDate: string;
  status: 'Pending' | 'Approved' | 'Rejected';
  paymentStatus: 'Unpaid' | 'Paid';
  receiptNumber: string | null;
  registrationNumber: string | null;
  reviewNote: string | null;
}

interface ActionResult {
  ok: boolean;
  error?: string;
}

interface AppContextValue {
  currentUser: AuthUser | null;
  authLoading: boolean;
  dataLoading: boolean;
  dataError: string | null;
  pktToday: string;
  teamMembers: TeamMember[];
  attendanceRecords: AttendanceRecord[];
  attendance: AttendanceRecords;
  dailyReports: DailyReport[];
  outreach: OutreachRecord[];
  issuedItems: IssuedItem[];
  requests: DepartmentalRequest[];
  registrations: StudentRegistration[];
  duplicateAttempts: DuplicateAttempt[];
  auditLogs: AuditLogItem[];
  consecutiveAbsenceAlerts: ConsecutiveAbsenceInfo[];
  login: (username: string, password: string) => Promise<{ ok: boolean; user?: AuthUser; error?: string }>;
  logout: () => Promise<void>;
  refreshData: () => Promise<void>;
  setAttendance: (
    memberId: string,
    department: UnitName,
    date: string,
    status: AttendanceStatus
  ) => Promise<ActionResult>;
  markAllPresent: (department: UnitName, date: string, memberIds: string[]) => Promise<ActionResult>;
  saveDailyReport: (
    department: DepartmentName,
    date: string,
    summary: string,
    blockers: string | null
  ) => Promise<{ ok: boolean; report?: DailyReport; error?: string }>;
  addTeamMember: (member: {
    fullName: string;
    roleTitle: string;
    department: UnitName;
    phone: string;
  }) => Promise<ActionResult>;
  bulkImportMembers: (
    members: Array<{ fullName: string; roleTitle: string; department: UnitName; phone: string }>
  ) => Promise<{ ok: boolean; count?: number; error?: string }>;
  toggleMemberActive: (memberId: string, isActive: boolean) => Promise<ActionResult>;
  addOutreachRecord: (record: Omit<OutreachRecord, 'id'>) => Promise<ActionResult>;
  updateOutreachRecord: (
    id: string,
    updates: Partial<Pick<OutreachRecord, 'status' | 'dateContacted' | 'notes'>>
  ) => Promise<ActionResult>;
  addIssuedItem: (item: Omit<IssuedItem, 'id' | 'issuedBy'>) => Promise<ActionResult>;
  updateIssuedItemStatus: (id: string, status: ItemStatus) => Promise<ActionResult>;
  addDepartmentalRequest: (
    req: Omit<DepartmentalRequest, 'id' | 'submissionDate' | 'status'>
  ) => Promise<ActionResult>;
  updateRequestStatus: (
    id: string,
    status: RequestStatus,
    assignedPerson?: string
  ) => Promise<ActionResult>;
  submitPublicRegistration: (
    input: PublicRegistrationInput
  ) => Promise<{ ok: boolean; error?: string; registration?: PublicStatusResult }>;
  lookupRegistrationStatus: (query: string) => Promise<{ ok: boolean; result?: PublicStatusResult | null; error?: string }>;
  getStudentCardSignedUrl: (storagePath: string) => Promise<string | null>;
  approveRegistration: (id: string, reviewNote?: string) => Promise<ActionResult>;
  markPaymentReceived: (id: string, receiptNumber: string) => Promise<ActionResult>;
  rejectRegistration: (id: string, reviewNote: string) => Promise<ActionResult>;
}

const AppContext = createContext<AppContextValue | null>(null);

function mapProfile(row: {
  id: string;
  username: string;
  display_name: string;
  role: string;
  department: string | null;
}): AuthUser {
  return {
    id: row.id,
    username: row.username,
    displayName: row.display_name,
    role: row.role as UserRole,
    department: (row.department as UnitName | null) ?? null,
  };
}

function dataUrlToBlob(dataUrl: string): Blob {
  const [header, body] = dataUrl.split(',');
  const mimeMatch = header.match(/data:([^;]+)/);
  const mime = mimeMatch ? mimeMatch[1] : 'image/svg+xml';
  if (header.includes(';base64')) {
    const binary = atob(body);
    const len = binary.length;
    const bytes = new Uint8Array(len);
    for (let i = 0; i < len; i += 1) bytes[i] = binary.charCodeAt(i);
    return new Blob([bytes], { type: mime });
  }
  return new Blob([decodeURIComponent(body)], { type: mime });
}

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currentUser, setCurrentUser] = useState<AuthUser | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [dataLoading, setDataLoading] = useState(false);
  const [dataError, setDataError] = useState<string | null>(null);

  const [teamMembers, setTeamMembers] = useState<TeamMember[]>([]);
  const [attendanceRecords, setAttendanceRecords] = useState<AttendanceRecord[]>([]);
  const [dailyReports, setDailyReports] = useState<DailyReport[]>([]);
  const [outreach, setOutreach] = useState<OutreachRecord[]>([]);
  const [issuedItems, setIssuedItems] = useState<IssuedItem[]>([]);
  const [requests, setRequests] = useState<DepartmentalRequest[]>([]);
  const [registrations, setRegistrations] = useState<StudentRegistration[]>([]);
  const [duplicateAttempts, setDuplicateAttempts] = useState<DuplicateAttempt[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLogItem[]>([]);

  const pktToday = getPktToday();

  const fetchProfileForUser = useCallback(async (userId: string): Promise<AuthUser | null> => {
    const { data, error } = await supabase
      .from('profiles')
      .select('id, username, display_name, role, department')
      .eq('id', userId)
      .single();

    if (error || !data) return null;
    return mapProfile(data);
  }, []);

  const refreshData = useCallback(async () => {
    if (!currentUser || !isSupabaseConfigured) return;
    setDataLoading(true);
    setDataError(null);

    try {
      const role = currentUser.role;

      const [membersRes, attendanceRes, reportsRes] = await Promise.all([
        supabase
          .from('members')
          .select('id, full_name, role_title, department, phone, is_active, created_at')
          .order('department', { ascending: true })
          .order('full_name', { ascending: true }),
        supabase
          .from('attendance_records')
          .select('id, member_id, department, attendance_date, status, marked_by, updated_at')
          .order('attendance_date', { ascending: false }),
        supabase
          .from('daily_reports')
          .select('id, department, report_date, summary, blockers, submitted_by, updated_at')
          .order('report_date', { ascending: false }),
      ]);

      if (membersRes.error) throw membersRes.error;
      if (attendanceRes.error) throw attendanceRes.error;
      if (reportsRes.error) throw reportsRes.error;

      setTeamMembers(
        (membersRes.data ?? []).map((m) => ({
          id: m.id,
          fullName: m.full_name,
          roleTitle: m.role_title,
          department: m.department as UnitName,
          phone: m.phone || '',
          isActive: m.is_active,
          createdAt: m.created_at,
        }))
      );

      setAttendanceRecords(
        (attendanceRes.data ?? []).map((a) => ({
          id: a.id,
          memberId: a.member_id,
          department: a.department as UnitName,
          attendanceDate: a.attendance_date,
          status: a.status as AttendanceStatus,
          markedBy: a.marked_by,
          updatedAt: a.updated_at,
        }))
      );

      setDailyReports(
        (reportsRes.data ?? []).map((r) => ({
          id: r.id,
          department: r.department as DepartmentName,
          reportDate: r.report_date,
          summary: r.summary,
          blockers: r.blockers,
          submittedBy: r.submitted_by,
          updatedAt: r.updated_at,
        }))
      );

      // Registrations & Duplicates (Finance, DGI, President, VP)
      if (['finance', 'dgi', 'president', 'vp'].includes(role)) {
        const [regRes, dupRes] = await Promise.all([
          supabase
            .from('registrations')
            .select('*')
            .order('created_at', { ascending: false }),
          supabase
            .from('duplicate_attempts')
            .select('*')
            .order('attempted_at', { ascending: false })
            .limit(25),
        ]);

        if (!regRes.error && regRes.data) {
          setRegistrations(
            regRes.data.map((r) => ({
              id: r.id,
              fullName: r.full_name,
              studentId: r.student_id,
              institution: r.institution,
              studentClass: r.student_class,
              contactNumber: r.contact_number,
              registrationDate: r.registration_date,
              status: r.status,
              paymentStatus: r.payment_status,
              receiptNumber: r.receipt_number,
              paidAt: r.paid_at,
              registrationNumber: r.registration_number,
              cardStoragePath: r.card_storage_path,
              cardFileName: r.card_file_name,
              reviewedBy: r.reviewed_by,
              reviewedAt: r.reviewed_at,
              reviewNote: r.review_note,
            }))
          );
        }

        if (!dupRes.error && dupRes.data) {
          setDuplicateAttempts(
            dupRes.data.map((d) => ({
              id: d.id,
              studentName: d.student_name,
              studentId: d.student_id,
              institution: d.institution,
              attemptedAt: d.attempted_at,
            }))
          );
        }
      }

      // HR Outreach, Resources, Requests & Audit Logs
      if (['hr', 'dgi', 'president', 'vp'].includes(role)) {
        const [outreachRes, itemsRes, reqRes, auditRes] = await Promise.all([
          supabase.from('outreach_records').select('*').order('created_at', { ascending: false }),
          supabase.from('issued_items').select('*').order('issue_date', { ascending: false }),
          supabase
            .from('departmental_requests')
            .select('*')
            .order('submission_date', { ascending: false }),
          supabase
            .from('audit_logs')
            .select('*')
            .order('changed_at', { ascending: false })
            .limit(40),
        ]);

        if (!outreachRes.error && outreachRes.data) {
          setOutreach(
            outreachRes.data.map((o) => ({
              id: o.id,
              institutionName: o.institution_name,
              contactPerson: o.contact_person,
              contactInfo: o.contact_info,
              dateContacted: o.date_contacted || '',
              status: o.status as OutreachStatus,
              notes: o.notes,
            }))
          );
        }

        if (!itemsRes.error && itemsRes.data) {
          setIssuedItems(
            itemsRes.data.map((i) => ({
              id: i.id,
              itemName: i.item_name,
              category: i.category,
              quantity: i.quantity,
              issuedToDepartment: i.issued_to_department as UnitName,
              recipientName: i.recipient_name,
              issuedBy: i.issued_by,
              issueDate: i.issue_date,
              status: i.status as ItemStatus,
            }))
          );
        }

        if (!reqRes.error && reqRes.data) {
          setRequests(
            reqRes.data.map((q) => ({
              id: q.id,
              type: q.type,
              requestingDepartment: q.requesting_department as UnitName,
              requestedBy: q.requested_by,
              description: q.description,
              quantity: q.quantity,
              submissionDate: q.submission_date,
              assignedPerson: q.assigned_person,
              instructions: q.instructions,
              status: q.status as RequestStatus,
            }))
          );
        }

        if (!auditRes.error && auditRes.data) {
          setAuditLogs(
            auditRes.data.map((l) => ({
              id: l.id,
              tableName: l.table_name,
              recordId: l.record_id,
              action: l.action,
              oldData: l.old_data,
              newData: l.new_data,
              changedBy: l.changed_by,
              changedAt: l.changed_at,
            }))
          );
        }
      }
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to load data from Supabase.';
      setDataError(message);
    } finally {
      setDataLoading(false);
    }
  }, [currentUser]);

  // Initialize Supabase session
  useEffect(() => {
    let mounted = true;

    const init = async () => {
      if (!isSupabaseConfigured) {
        if (mounted) setAuthLoading(false);
        return;
      }

      const {
        data: { session },
      } = await supabase.auth.getSession();

      if (session?.user && mounted) {
        const profile = await fetchProfileForUser(session.user.id);
        if (mounted) setCurrentUser(profile);
      }
      if (mounted) setAuthLoading(false);
    };

    void init();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!mounted) return;
      if (session?.user) {
        void fetchProfileForUser(session.user.id).then((profile) => {
          if (mounted) setCurrentUser(profile);
        });
      } else {
        setCurrentUser(null);
        setTeamMembers([]);
        setAttendanceRecords([]);
        setDailyReports([]);
        setRegistrations([]);
        setDuplicateAttempts([]);
        setOutreach([]);
        setIssuedItems([]);
        setRequests([]);
        setAuditLogs([]);
      }
    });

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, [fetchProfileForUser]);

  useEffect(() => {
    if (currentUser) {
      void refreshData();
    }
  }, [currentUser, refreshData]);

  const login = useCallback(
    async (username: string, password: string) => {
      if (!isSupabaseConfigured) {
        return {
          ok: false,
          error: 'Supabase environment variables (VITE_SUPABASE_URL, VITE_SUPABASE_ANON_KEY) are not configured.',
        };
      }

      const raw = username.trim().toLowerCase();
      if (!raw || !password) {
        return { ok: false, error: 'Username and password are required.' };
      }

      const email = raw.includes('@') ? raw : `${raw}@apsmun.local`;
      const { data, error } = await supabase.auth.signInWithPassword({ email, password });

      if (error || !data.user) {
        return { ok: false, error: error?.message || 'Invalid credentials.' };
      }

      const profile = await fetchProfileForUser(data.user.id);
      if (!profile) {
        await supabase.auth.signOut();
        return { ok: false, error: 'User profile not found in profiles table.' };
      }

      setCurrentUser(profile);
      return { ok: true, user: profile };
    },
    [fetchProfileForUser]
  );

  const logout = useCallback(async () => {
    await supabase.auth.signOut();
    setCurrentUser(null);
  }, []);

  const attendance: AttendanceRecords = useMemo(() => {
    const map: AttendanceRecords = {};
    for (const rec of attendanceRecords) {
      if (!map[rec.attendanceDate]) map[rec.attendanceDate] = {};
      map[rec.attendanceDate][rec.memberId] = rec.status;
    }
    return map;
  }, [attendanceRecords]);

  const consecutiveAbsenceAlerts: ConsecutiveAbsenceInfo[] = useMemo(() => {
    const dates = Object.keys(attendance).sort();
    if (dates.length < 2) return [];
    const alerts: ConsecutiveAbsenceInfo[] = [];

    for (const member of teamMembers) {
      if (!member.isActive) continue;
      let streak = 0;
      const absentDates: string[] = [];
      for (let i = dates.length - 1; i >= 0; i -= 1) {
        const d = dates[i];
        const status = attendance[d]?.[member.id];
        if (status === 'Absent') {
          streak += 1;
          absentDates.unshift(d);
        } else if (status === 'Present' || status === 'Late') {
          break;
        }
      }
      if (streak >= 2) {
        alerts.push({ member, consecutiveAbsences: streak, absentDates });
      }
    }
    return alerts;
  }, [teamMembers, attendance]);

  const setAttendance = useCallback(
    async (memberId: string, department: UnitName, date: string, status: AttendanceStatus) => {
      if (!currentUser) return { ok: false, error: 'Not authenticated.' };
      const { data, error } = await supabase
        .from('attendance_records')
        .upsert(
          {
            member_id: memberId,
            department,
            attendance_date: date,
            status,
            marked_by: currentUser.id,
          },
          { onConflict: 'member_id,attendance_date' }
        )
        .select('id, member_id, department, attendance_date, status, marked_by, updated_at')
        .single();

      if (error || !data) return { ok: false, error: error?.message || 'Unable to save attendance.' };

      const mapped: AttendanceRecord = {
        id: data.id,
        memberId: data.member_id,
        department: data.department as UnitName,
        attendanceDate: data.attendance_date,
        status: data.status as AttendanceStatus,
        markedBy: data.marked_by,
        updatedAt: data.updated_at,
      };

      setAttendanceRecords((prev) => {
        const idx = prev.findIndex(
          (r) => r.memberId === mapped.memberId && r.attendanceDate === mapped.attendanceDate
        );
        if (idx >= 0) {
          const copy = [...prev];
          copy[idx] = mapped;
          return copy;
        }
        return [mapped, ...prev];
      });
      return { ok: true };
    },
    [currentUser]
  );

  const markAllPresent = useCallback(
    async (department: UnitName, date: string, memberIds: string[]) => {
      if (!currentUser) return { ok: false, error: 'Not authenticated.' };
      if (memberIds.length === 0) return { ok: true };

      const payload = memberIds.map((memberId) => ({
        member_id: memberId,
        department,
        attendance_date: date,
        status: 'Present' as AttendanceStatus,
        marked_by: currentUser.id,
      }));

      const { data, error } = await supabase
        .from('attendance_records')
        .upsert(payload, { onConflict: 'member_id,attendance_date' })
        .select('id, member_id, department, attendance_date, status, marked_by, updated_at');

      if (error) return { ok: false, error: error.message };

      const mapped: AttendanceRecord[] = (data ?? []).map((d) => ({
        id: d.id,
        memberId: d.member_id,
        department: d.department as UnitName,
        attendanceDate: d.attendance_date,
        status: d.status as AttendanceStatus,
        markedBy: d.marked_by,
        updatedAt: d.updated_at,
      }));

      setAttendanceRecords((prev) => {
        const filtered = prev.filter(
          (r) => !(r.attendanceDate === date && memberIds.includes(r.memberId))
        );
        return [...mapped, ...filtered];
      });

      return { ok: true };
    },
    [currentUser]
  );

  const saveDailyReport = useCallback(
    async (department: DepartmentName, date: string, summary: string, blockers: string | null) => {
      if (!currentUser) return { ok: false, error: 'Not authenticated.' };

      const { data, error } = await supabase
        .from('daily_reports')
        .upsert(
          {
            department,
            report_date: date,
            summary: summary.trim(),
            blockers: blockers && blockers.trim() ? blockers.trim() : null,
            submitted_by: currentUser.id,
          },
          { onConflict: 'department,report_date' }
        )
        .select('id, department, report_date, summary, blockers, submitted_by, updated_at')
        .single();

      if (error || !data) return { ok: false, error: error?.message || 'Unable to save report.' };

      const mapped: DailyReport = {
        id: data.id,
        department: data.department as DepartmentName,
        reportDate: data.report_date,
        summary: data.summary,
        blockers: data.blockers,
        submittedBy: data.submitted_by,
        updatedAt: data.updated_at,
      };

      setDailyReports((prev) => {
        const idx = prev.findIndex(
          (r) => r.department === mapped.department && r.reportDate === mapped.reportDate
        );
        if (idx >= 0) {
          const copy = [...prev];
          copy[idx] = mapped;
          return copy;
        }
        return [mapped, ...prev];
      });

      return { ok: true, report: mapped };
    },
    [currentUser]
  );

  const addTeamMember = useCallback(
    async (member: { fullName: string; roleTitle: string; department: UnitName; phone: string }) => {
      const { data, error } = await supabase
        .from('members')
        .insert({
          full_name: member.fullName.trim(),
          role_title: member.roleTitle.trim(),
          department: member.department,
          phone: member.phone.trim(),
          is_active: true,
        })
        .select('id, full_name, role_title, department, phone, is_active, created_at')
        .single();

      if (error || !data) return { ok: false, error: error?.message || 'Failed to add member.' };

      setTeamMembers((prev) => [
        ...prev,
        {
          id: data.id,
          fullName: data.full_name,
          roleTitle: data.role_title,
          department: data.department as UnitName,
          phone: data.phone,
          isActive: data.is_active,
          createdAt: data.created_at,
        },
      ]);
      return { ok: true };
    },
    []
  );

  const bulkImportMembers = useCallback(
    async (
      members: Array<{ fullName: string; roleTitle: string; department: UnitName; phone: string }>
    ) => {
      if (members.length === 0) return { ok: false, error: 'No valid rows to import.' };
      const payload = members.map((m) => ({
        full_name: m.fullName.trim(),
        role_title: m.roleTitle.trim(),
        department: m.department,
        phone: m.phone.trim(),
        is_active: true,
      }));

      const { data, error } = await supabase
        .from('members')
        .insert(payload)
        .select('id, full_name, role_title, department, phone, is_active, created_at');

      if (error) return { ok: false, error: error.message };

      const added: TeamMember[] = (data ?? []).map((m) => ({
        id: m.id,
        fullName: m.full_name,
        roleTitle: m.role_title,
        department: m.department as UnitName,
        phone: m.phone,
        isActive: m.is_active,
        createdAt: m.created_at,
      }));

      setTeamMembers((prev) => [...prev, ...added]);
      return { ok: true, count: added.length };
    },
    []
  );

  const toggleMemberActive = useCallback(async (memberId: string, isActive: boolean) => {
    const { error } = await supabase
      .from('members')
      .update({ is_active: isActive })
      .eq('id', memberId);

    if (error) return { ok: false, error: error.message };
    setTeamMembers((prev) => prev.map((m) => (m.id === memberId ? { ...m, isActive } : m)));
    return { ok: true };
  }, []);

  const addOutreachRecord = useCallback(async (record: Omit<OutreachRecord, 'id'>) => {
    const { data, error } = await supabase
      .from('outreach_records')
      .insert({
        institution_name: record.institutionName,
        contact_person: record.contactPerson,
        contact_info: record.contactInfo,
        date_contacted: record.dateContacted || null,
        status: record.status,
        notes: record.notes,
      })
      .select('*')
      .single();

    if (error || !data) return { ok: false, error: error?.message || 'Failed to add outreach.' };
    setOutreach((prev) => [
      {
        id: data.id,
        institutionName: data.institution_name,
        contactPerson: data.contact_person,
        contactInfo: data.contact_info,
        dateContacted: data.date_contacted || '',
        status: data.status,
        notes: data.notes,
      },
      ...prev,
    ]);
    return { ok: true };
  }, []);

  const updateOutreachRecord = useCallback(
    async (id: string, updates: Partial<Pick<OutreachRecord, 'status' | 'dateContacted' | 'notes'>>) => {
      const payload: Record<string, unknown> = {};
      if (updates.status !== undefined) payload.status = updates.status;
      if (updates.dateContacted !== undefined) payload.date_contacted = updates.dateContacted || null;
      if (updates.notes !== undefined) payload.notes = updates.notes;

      const { error } = await supabase.from('outreach_records').update(payload).eq('id', id);
      if (error) return { ok: false, error: error.message };
      setOutreach((prev) => prev.map((o) => (o.id === id ? { ...o, ...updates } : o)));
      return { ok: true };
    },
    []
  );

  const addIssuedItem = useCallback(
    async (item: Omit<IssuedItem, 'id' | 'issuedBy'>) => {
      if (!currentUser) return { ok: false, error: 'Not authenticated.' };
      const { data, error } = await supabase
        .from('issued_items')
        .insert({
          item_name: item.itemName,
          category: item.category,
          quantity: item.quantity,
          issued_to_department: item.issuedToDepartment,
          recipient_name: item.recipientName,
          issued_by: currentUser.displayName,
          issue_date: item.issueDate,
          status: item.status,
        })
        .select('*')
        .single();

      if (error || !data) return { ok: false, error: error?.message || 'Failed to log item.' };
      setIssuedItems((prev) => [
        {
          id: data.id,
          itemName: data.item_name,
          category: data.category,
          quantity: data.quantity,
          issuedToDepartment: data.issued_to_department as UnitName,
          recipientName: data.recipient_name,
          issuedBy: data.issued_by,
          issueDate: data.issue_date,
          status: data.status,
        },
        ...prev,
      ]);
      return { ok: true };
    },
    [currentUser]
  );

  const updateIssuedItemStatus = useCallback(async (id: string, status: ItemStatus) => {
    const { error } = await supabase.from('issued_items').update({ status }).eq('id', id);
    if (error) return { ok: false, error: error.message };
    setIssuedItems((prev) => prev.map((i) => (i.id === id ? { ...i, status } : i)));
    return { ok: true };
  }, []);

  const addDepartmentalRequest = useCallback(
    async (req: Omit<DepartmentalRequest, 'id' | 'submissionDate' | 'status'>) => {
      const { data, error } = await supabase
        .from('departmental_requests')
        .insert({
          type: req.type,
          requesting_department: req.requestingDepartment,
          requested_by: req.requestedBy,
          description: req.description,
          quantity: req.quantity ?? null,
          submission_date: pktToday,
          assigned_person: req.assignedPerson,
          instructions: req.instructions,
          status: 'Pending',
        })
        .select('*')
        .single();

      if (error || !data) return { ok: false, error: error?.message || 'Failed to add request.' };
      setRequests((prev) => [
        {
          id: data.id,
          type: data.type,
          requestingDepartment: data.requesting_department as UnitName,
          requestedBy: data.requested_by,
          description: data.description,
          quantity: data.quantity,
          submissionDate: data.submission_date,
          assignedPerson: data.assigned_person,
          instructions: data.instructions,
          status: data.status,
        },
        ...prev,
      ]);
      return { ok: true };
    },
    [pktToday]
  );

  const updateRequestStatus = useCallback(
    async (id: string, status: RequestStatus, assignedPerson?: string) => {
      const payload: Record<string, unknown> = { status };
      if (assignedPerson !== undefined) payload.assigned_person = assignedPerson;

      const { error } = await supabase.from('departmental_requests').update(payload).eq('id', id);
      if (error) return { ok: false, error: error.message };
      setRequests((prev) =>
        prev.map((r) =>
          r.id === id ? { ...r, status, assignedPerson: assignedPerson ?? r.assignedPerson } : r
        )
      );
      return { ok: true };
    },
    []
  );

  const submitPublicRegistration = useCallback(
    async (input: PublicRegistrationInput) => {
      if (!isSupabaseConfigured) {
        return { ok: false, error: 'Supabase is not configured.' };
      }

      const trimmedId = input.studentId.trim();
      const safeName = input.cardFileName.replace(/[^a-zA-Z0-9._-]/g, '_');
      const storagePath = `cards/${Date.now()}-${trimmedId.replace(/[^a-zA-Z0-9_-]/g, '_')}-${safeName}`;

      let uploadBody: Blob | File | null = input.cardFile ?? null;
      if (!uploadBody && input.cardDataUrl) {
        uploadBody = dataUrlToBlob(input.cardDataUrl);
      }
      if (!uploadBody) {
        return { ok: false, error: 'Student ID card image is required.' };
      }

      const { error: uploadErr } = await supabase.storage
        .from('student-ids')
        .upload(storagePath, uploadBody, { upsert: false });

      if (uploadErr) {
        return { ok: false, error: `ID card upload failed: ${uploadErr.message}` };
      }

      const { error: insertErr } = await supabase.from('registrations').insert({
        full_name: input.fullName.trim(),
        student_id: trimmedId,
        institution: input.institution.trim() || 'APS NMC',
        student_class: input.studentClass.trim(),
        contact_number: input.contactNumber.trim(),
        registration_date: getPktToday(),
        status: 'Pending',
        payment_status: 'Unpaid',
        card_storage_path: storagePath,
        card_file_name: input.cardFileName,
      });

      if (insertErr) {
        // Clean up uploaded file if DB insert fails (e.g. duplicate student_id)
        await supabase.storage.from('student-ids').remove([storagePath]);

        if (insertErr.code === '23505') {
          await supabase.from('duplicate_attempts').insert({
            student_name: input.fullName.trim(),
            student_id: trimmedId,
            institution: input.institution.trim() || 'APS NMC',
          });
          return {
            ok: false,
            error: `A registration with Student ID "${trimmedId}" already exists. Use "Check Status" to view your record.`,
          };
        }

        return { ok: false, error: insertErr.message };
      }

      return {
        ok: true,
        registration: {
          fullName: input.fullName.trim(),
          studentId: trimmedId,
          institution: input.institution.trim() || 'APS NMC',
          studentClass: input.studentClass.trim(),
          registrationDate: getPktToday(),
          status: 'Pending' as const,
          paymentStatus: 'Unpaid' as const,
          receiptNumber: null,
          registrationNumber: null,
          reviewNote: null,
        },
      };
    },
    []
  );

  const lookupRegistrationStatus = useCallback(async (query: string) => {
    const trimmed = query.trim();
    if (!trimmed) return { ok: true, result: null };

    const { data, error } = await supabase.rpc('check_registration_status', {
      lookup_query: trimmed,
    });

    if (error) return { ok: false, error: error.message };
    const row = Array.isArray(data) ? data[0] : data;
    if (!row) return { ok: true, result: null };

    return {
      ok: true,
      result: {
        fullName: row.full_name,
        studentId: row.student_id,
        institution: row.institution,
        studentClass: row.student_class,
        registrationDate: row.registration_date,
        status: row.status,
        paymentStatus: row.payment_status,
        receiptNumber: row.receipt_number,
        registrationNumber: row.registration_number,
        reviewNote: row.review_note,
      } as PublicStatusResult,
    };
  }, []);

  const getStudentCardSignedUrl = useCallback(async (storagePath: string) => {
    if (!storagePath) return null;
    if (storagePath.startsWith('data:')) return storagePath;
    const { data, error } = await supabase.storage
      .from('student-ids')
      .createSignedUrl(storagePath, 3600);
    if (error || !data) return null;
    return data.signedUrl;
  }, []);

  const approveRegistration = useCallback(
    async (id: string, reviewNote?: string) => {
      if (!currentUser) return { ok: false, error: 'Not authenticated.' };

      const existing = registrations.find((r) => r.id === id);
      if (!existing) return { ok: false, error: 'Registration not found.' };

      let regNum = existing.registrationNumber;
      if (!regNum) {
        const nextNum =
          registrations.filter((r) => Boolean(r.registrationNumber)).length + 1;
        regNum = `MUN8-2026-${String(nextNum).padStart(3, '0')}`;
      }

      const nowIso = new Date().toISOString();
      const { error } = await supabase
        .from('registrations')
        .update({
          status: 'Approved',
          registration_number: regNum,
          reviewed_by: currentUser.displayName,
          reviewed_at: nowIso,
          review_note: reviewNote?.trim() || 'Student card verified.',
        })
        .eq('id', id);

      if (error) return { ok: false, error: error.message };

      setRegistrations((prev) =>
        prev.map((r) =>
          r.id === id
            ? {
                ...r,
                status: 'Approved',
                registrationNumber: regNum,
                reviewedBy: currentUser.displayName,
                reviewedAt: nowIso,
                reviewNote: reviewNote?.trim() || 'Student card verified.',
              }
            : r
        )
      );
      return { ok: true };
    },
    [currentUser, registrations]
  );

  const markPaymentReceived = useCallback(async (id: string, receiptNumber: string) => {
    const cleanReceipt = receiptNumber.trim() || `NMC-RCP-${Math.floor(1000 + Math.random() * 9000)}`;
    const nowIso = new Date().toISOString();
    const { error } = await supabase
      .from('registrations')
      .update({
        payment_status: 'Paid',
        receipt_number: cleanReceipt,
        paid_at: nowIso,
      })
      .eq('id', id);

    if (error) return { ok: false, error: error.message };

    setRegistrations((prev) =>
      prev.map((r) =>
        r.id === id
          ? { ...r, paymentStatus: 'Paid', receiptNumber: cleanReceipt, paidAt: nowIso }
          : r
      )
    );
    return { ok: true };
  }, []);

  const rejectRegistration = useCallback(
    async (id: string, reviewNote: string) => {
      if (!currentUser) return { ok: false, error: 'Not authenticated.' };
      const nowIso = new Date().toISOString();
      const note = reviewNote.trim() || 'Invalid or unreadable student card.';

      const { error } = await supabase
        .from('registrations')
        .update({
          status: 'Rejected',
          reviewed_by: currentUser.displayName,
          reviewed_at: nowIso,
          review_note: note,
        })
        .eq('id', id);

      if (error) return { ok: false, error: error.message };

      setRegistrations((prev) =>
        prev.map((r) =>
          r.id === id
            ? {
                ...r,
                status: 'Rejected',
                reviewedBy: currentUser.displayName,
                reviewedAt: nowIso,
                reviewNote: note,
              }
            : r
        )
      );
      return { ok: true };
    },
    [currentUser]
  );

  return (
    <AppContext.Provider
      value={{
        currentUser,
        authLoading,
        dataLoading,
        dataError,
        pktToday,
        teamMembers,
        attendanceRecords,
        attendance,
        dailyReports,
        outreach,
        issuedItems,
        requests,
        registrations,
        duplicateAttempts,
        auditLogs,
        consecutiveAbsenceAlerts,
        login,
        logout,
        refreshData,
        setAttendance,
        markAllPresent,
        saveDailyReport,
        addTeamMember,
        bulkImportMembers,
        toggleMemberActive,
        addOutreachRecord,
        updateOutreachRecord,
        addIssuedItem,
        updateIssuedItemStatus,
        addDepartmentalRequest,
        updateRequestStatus,
        submitPublicRegistration,
        lookupRegistrationStatus,
        getStudentCardSignedUrl,
        approveRegistration,
        markPaymentReceived,
        rejectRegistration,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
