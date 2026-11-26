import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import type {
  ActivityCategory,
  ActivityLogItem,
  AttendanceRecords,
  AttendanceStatus,
  AuthUser,
  ConsecutiveAbsenceInfo,
  DepartmentalRequest,
  DuplicateAttempt,
  IssuedItem,
  ItemStatus,
  OutreachRecord,
  OutreachStatus,
  RequestStatus,
  StudentRegistration,
  TeamMember,
  UserRole,
} from '../types';
import {
  INITIAL_ACTIVITY_LOG,
  INITIAL_ATTENDANCE,
  INITIAL_DUPLICATE_ATTEMPTS,
  INITIAL_ISSUED_ITEMS,
  INITIAL_OUTREACH,
  INITIAL_REGISTRATIONS,
  INITIAL_REQUESTS,
  INITIAL_TEAM_MEMBERS,
  TODAY_DEMO_DATE,
} from '../data/demoData';

const STORAGE_KEY = 'apsmun_viii_demo_state_v3';
const AUTH_STORAGE_KEY = 'apsmun_viii_demo_auth_v1';

export const DEMO_CREDENTIALS: Record<
  UserRole,
  { username: string; password: string; name: string; title: string; department: string }
> = {
  dgi: {
    username: 'dgi.admin',
    password: 'apsmun-dgi',
    name: 'Ayaan Shahbaz',
    title: 'Director General Internal (DGI)',
    department: 'Directorate General Internal',
  },
  hr: {
    username: 'hr.outreach',
    password: 'apsmun-hr',
    name: 'Hamza Siddiqui',
    title: 'Director HR & Outreach',
    department: 'HR & Outreach',
  },
  finance: {
    username: 'finance.reg',
    password: 'apsmun-fin',
    name: 'Zainab Mahmood',
    title: 'Director Finance & Registrations',
    department: 'Finance & Registrations',
  },
};

interface PersistedState {
  teamMembers: TeamMember[];
  attendance: AttendanceRecords;
  outreach: OutreachRecord[];
  issuedItems: IssuedItem[];
  requests: DepartmentalRequest[];
  registrations: StudentRegistration[];
  duplicateAttempts: DuplicateAttempt[];
  activityLog: ActivityLogItem[];
}

function getDefaultState(): PersistedState {
  return {
    teamMembers: INITIAL_TEAM_MEMBERS,
    attendance: INITIAL_ATTENDANCE,
    outreach: INITIAL_OUTREACH,
    issuedItems: INITIAL_ISSUED_ITEMS,
    requests: INITIAL_REQUESTS,
    registrations: INITIAL_REGISTRATIONS,
    duplicateAttempts: INITIAL_DUPLICATE_ATTEMPTS,
    activityLog: INITIAL_ACTIVITY_LOG,
  };
}

function loadState(): PersistedState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return getDefaultState();
    const parsed = JSON.parse(raw) as Partial<PersistedState>;
    return {
      teamMembers: parsed.teamMembers ?? INITIAL_TEAM_MEMBERS,
      attendance: parsed.attendance ?? INITIAL_ATTENDANCE,
      outreach: parsed.outreach ?? INITIAL_OUTREACH,
      issuedItems: parsed.issuedItems ?? INITIAL_ISSUED_ITEMS,
      requests: parsed.requests ?? INITIAL_REQUESTS,
      registrations: parsed.registrations ?? INITIAL_REGISTRATIONS,
      duplicateAttempts: parsed.duplicateAttempts ?? INITIAL_DUPLICATE_ATTEMPTS,
      activityLog: parsed.activityLog ?? INITIAL_ACTIVITY_LOG,
    };
  } catch {
    return getDefaultState();
  }
}

function loadAuth(): AuthUser | null {
  try {
    const raw = localStorage.getItem(AUTH_STORAGE_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as AuthUser;
  } catch {
    return null;
  }
}

function formatNowTimestamp(): string {
  const now = new Date();
  const yyyy = now.getFullYear();
  const mm = String(now.getMonth() + 1).padStart(2, '0');
  const dd = String(now.getDate()).padStart(2, '0');
  const hh = String(now.getHours()).padStart(2, '0');
  const min = String(now.getMinutes()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd} ${hh}:${min}`;
}

export function computeConsecutiveAbsences(
  teamMembers: TeamMember[],
  attendance: AttendanceRecords
): ConsecutiveAbsenceInfo[] {
  const sortedDates = Object.keys(attendance).sort(); // ascending YYYY-MM-DD
  const alerts: ConsecutiveAbsenceInfo[] = [];

  for (const member of teamMembers) {
    // Walk backwards from most recent recorded attendance date for this member.
    // Approved Leave does NOT count as an absence and breaks an unapproved absence streak.
    let streak = 0;
    const absentDates: string[] = [];

    for (let i = sortedDates.length - 1; i >= 0; i--) {
      const date = sortedDates[i];
      const status = attendance[date]?.[member.id];
      if (!status) continue; // not recorded on that day
      if (status === 'Absent') {
        streak += 1;
        absentDates.unshift(date);
      } else {
        // Present or Leave breaks consecutive unapproved absence streak
        break;
      }
    }

    if (streak >= 3) {
      alerts.push({
        member,
        consecutiveAbsences: streak,
        absentDates,
      });
    }
  }

  return alerts;
}

interface AppContextValue extends PersistedState {
  currentUser: AuthUser | null;
  latestAttendanceDate: string;
  consecutiveAbsenceAlerts: ConsecutiveAbsenceInfo[];
  login: (role: UserRole, username: string, password: string) => { ok: boolean; error?: string };
  logout: () => void;
  resetDemoData: () => void;
  saveAttendanceForDate: (date: string, records: Record<string, AttendanceStatus>) => void;
  addTeamMember: (member: Omit<TeamMember, 'id'>) => void;
  addOutreachRecord: (record: Omit<OutreachRecord, 'id'>) => void;
  updateOutreachStatus: (id: string, status: OutreachStatus, notes?: string, dateContacted?: string) => void;
  addIssuedItem: (item: Omit<IssuedItem, 'id'>) => void;
  updateIssuedItemStatus: (id: string, status: ItemStatus) => void;
  addDepartmentalRequest: (req: Omit<DepartmentalRequest, 'id'>) => void;
  updateRequestStatus: (id: string, status: RequestStatus, assignedPerson?: string) => void;
  submitPublicRegistration: (payload: {
    fullName: string;
    studentId: string;
    institution: string;
    studentClass: string;
    contactNumber: string;
    cardImageUrl: string;
    cardFileName: string;
  }) => { ok: boolean; error?: string; registration?: StudentRegistration };
  approveRegistration: (id: string, note?: string, receiptNumber?: string) => string | null;
  markPaymentReceived: (id: string, receiptNumber?: string) => void;
  rejectRegistration: (id: string, note?: string) => void;
}

const AppContext = createContext<AppContextValue | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<PersistedState>(loadState);
  const [currentUser, setCurrentUser] = useState<AuthUser | null>(loadAuth);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore quota errors if a very large photo was uploaded
    }
  }, [state]);

  useEffect(() => {
    try {
      if (currentUser) {
        localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(currentUser));
      } else {
        localStorage.removeItem(AUTH_STORAGE_KEY);
      }
    } catch {
      // ignore
    }
  }, [currentUser]);

  const latestAttendanceDate = useMemo(() => {
    const dates = Object.keys(state.attendance).sort();
    return dates.length > 0 ? dates[dates.length - 1] : TODAY_DEMO_DATE;
  }, [state.attendance]);

  const consecutiveAbsenceAlerts = useMemo(
    () => computeConsecutiveAbsences(state.teamMembers, state.attendance),
    [state.teamMembers, state.attendance]
  );

  const createLog = (
    actor: string,
    department: string,
    action: string,
    category: ActivityCategory
  ): ActivityLogItem => ({
    id: `act-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    timestamp: formatNowTimestamp(),
    actor,
    department,
    action,
    category,
  });

  const login = (role: UserRole, username: string, password: string) => {
    const cred = DEMO_CREDENTIALS[role];
    if (
      username.trim().toLowerCase() === cred.username.toLowerCase() &&
      password.trim() === cred.password
    ) {
      const user: AuthUser = {
        role,
        name: cred.name,
        title: cred.title,
        username: cred.username,
      };
      setCurrentUser(user);
      return { ok: true };
    }
    return {
      ok: false,
      error: `Invalid credentials for ${cred.title}. Use the demo credentials shown below.`,
    };
  };

  const logout = () => {
    setCurrentUser(null);
  };

  const resetDemoData = () => {
    const fresh = getDefaultState();
    setState(fresh);
    localStorage.removeItem(STORAGE_KEY);
  };

  const saveAttendanceForDate = (date: string, records: Record<string, AttendanceStatus>) => {
    setState((prev) => {
      const nextAttendance: AttendanceRecords = {
        ...prev.attendance,
        [date]: { ...records },
      };

      const values = Object.values(records);
      const presentCount = values.filter((v) => v === 'Present').length;
      const absentCount = values.filter((v) => v === 'Absent').length;
      const leaveCount = values.filter((v) => v === 'Leave').length;

      const actor = currentUser?.name || 'HR Personnel';
      const logs: ActivityLogItem[] = [
        createLog(
          actor,
          'HR & Outreach',
          `Saved attendance for ${date} (${presentCount} Present, ${absentCount} Absent, ${leaveCount} Leave)`,
          'attendance'
        ),
      ];

      // Check if any newly triggered consecutive absence alerts appeared
      const prevAlerts = new Set(
        computeConsecutiveAbsences(prev.teamMembers, prev.attendance).map((a) => a.member.id)
      );
      const nextAlerts = computeConsecutiveAbsences(prev.teamMembers, nextAttendance);
      for (const alert of nextAlerts) {
        if (!prevAlerts.has(alert.member.id)) {
          logs.unshift(
            createLog(
              'System Monitor',
              'HR & Outreach',
              `Consecutive Absence Alert triggered for ${alert.member.fullName} (${alert.consecutiveAbsences} consecutive unapproved absences)`,
              'alert'
            )
          );
        }
      }

      return {
        ...prev,
        attendance: nextAttendance,
        activityLog: [...logs, ...prev.activityLog].slice(0, 60),
      };
    });
  };

  const addTeamMember = (member: Omit<TeamMember, 'id'>) => {
    const newMember: TeamMember = {
      ...member,
      id: `tm-${Date.now().toString(36)}`,
    };
    setState((prev) => ({
      ...prev,
      teamMembers: [...prev.teamMembers, newMember],
      activityLog: [
        createLog(
          currentUser?.name || 'HR Personnel',
          'HR & Outreach',
          `Added team member ${newMember.fullName} (${newMember.department})`,
          'outreach'
        ),
        ...prev.activityLog,
      ].slice(0, 60),
    }));
  };

  const addOutreachRecord = (record: Omit<OutreachRecord, 'id'>) => {
    const newRec: OutreachRecord = {
      ...record,
      id: `out-${Date.now().toString(36)}`,
    };
    setState((prev) => ({
      ...prev,
      outreach: [newRec, ...prev.outreach],
      activityLog: [
        createLog(
          currentUser?.name || 'HR Personnel',
          'HR & Outreach',
          `Added outreach institution: ${newRec.institutionName} (${newRec.status})`,
          'outreach'
        ),
        ...prev.activityLog,
      ].slice(0, 60),
    }));
  };

  const updateOutreachStatus = (
    id: string,
    status: OutreachStatus,
    notes?: string,
    dateContacted?: string
  ) => {
    setState((prev) => {
      const target = prev.outreach.find((o) => o.id === id);
      const updated = prev.outreach.map((o) =>
        o.id === id
          ? {
              ...o,
              status,
              notes: notes !== undefined ? notes : o.notes,
              dateContacted:
                dateContacted !== undefined
                  ? dateContacted
                  : status !== 'Not Contacted' && !o.dateContacted
                    ? TODAY_DEMO_DATE
                    : o.dateContacted,
            }
          : o
      );

      return {
        ...prev,
        outreach: updated,
        activityLog: target
          ? [
              createLog(
                currentUser?.name || 'HR Personnel',
                'HR & Outreach',
                `Updated outreach status for ${target.institutionName} to ${status}`,
                'outreach'
              ),
              ...prev.activityLog,
            ].slice(0, 60)
          : prev.activityLog,
      };
    });
  };

  const addIssuedItem = (item: Omit<IssuedItem, 'id'>) => {
    const newItem: IssuedItem = {
      ...item,
      id: `res-${Date.now().toString(36)}`,
    };
    setState((prev) => ({
      ...prev,
      issuedItems: [newItem, ...prev.issuedItems],
      activityLog: [
        createLog(
          currentUser?.name || 'HR Personnel',
          'HR & Outreach',
          `Issued ${newItem.quantity}× ${newItem.itemName} to ${newItem.issuedToDepartment} (${newItem.recipientName})`,
          'resource'
        ),
        ...prev.activityLog,
      ].slice(0, 60),
    }));
  };

  const updateIssuedItemStatus = (id: string, status: ItemStatus) => {
    setState((prev) => {
      const target = prev.issuedItems.find((i) => i.id === id);
      const updated = prev.issuedItems.map((i) => (i.id === id ? { ...i, status } : i));
      return {
        ...prev,
        issuedItems: updated,
        activityLog: target
          ? [
              createLog(
                currentUser?.name || 'HR Personnel',
                'HR & Outreach',
                `Updated resource "${target.itemName}" status to ${status}`,
                'resource'
              ),
              ...prev.activityLog,
            ].slice(0, 60)
          : prev.activityLog,
      };
    });
  };

  const addDepartmentalRequest = (req: Omit<DepartmentalRequest, 'id'>) => {
    const newReq: DepartmentalRequest = {
      ...req,
      id: `req-${Date.now().toString(36)}`,
    };
    setState((prev) => ({
      ...prev,
      requests: [newReq, ...prev.requests],
      activityLog: [
        createLog(
          req.requestedBy || currentUser?.name || 'Department Member',
          req.requestingDepartment,
          `Submitted ${req.type.toLowerCase()} request: ${req.description}`,
          'request'
        ),
        ...prev.activityLog,
      ].slice(0, 60),
    }));
  };

  const updateRequestStatus = (id: string, status: RequestStatus, assignedPerson?: string) => {
    setState((prev) => {
      const target = prev.requests.find((r) => r.id === id);
      const updated = prev.requests.map((r) =>
        r.id === id
          ? {
              ...r,
              status,
              assignedPerson: assignedPerson !== undefined ? assignedPerson : r.assignedPerson,
            }
          : r
      );
      return {
        ...prev,
        requests: updated,
        activityLog: target
          ? [
              createLog(
                currentUser?.name || 'HR Personnel',
                'HR & Outreach',
                `Marked request "${target.description.slice(0, 48)}" as ${status}`,
                'request'
              ),
              ...prev.activityLog,
            ].slice(0, 60)
          : prev.activityLog,
      };
    });
  };

  const submitPublicRegistration: AppContextValue['submitPublicRegistration'] = (payload) => {
    const normalizedId = payload.studentId.trim().toLowerCase();
    const institutionName = 'APS NMC';

    const duplicate = state.registrations.find(
      (r) => r.studentId.trim().toLowerCase() === normalizedId
    );

    if (duplicate) {
      const attempt: DuplicateAttempt = {
        id: `dup-${Date.now().toString(36)}`,
        studentName: payload.fullName.trim(),
        studentId: payload.studentId.trim(),
        institution: institutionName,
        attemptedAt: formatNowTimestamp(),
      };
      setState((prev) => ({
        ...prev,
        duplicateAttempts: [attempt, ...prev.duplicateAttempts],
        activityLog: [
          createLog(
            'Public Portal',
            'Finance & Registrations',
            `Blocked duplicate registration for Student ID ${payload.studentId.trim()} (APS NMC)`,
            'alert'
          ),
          ...prev.activityLog,
        ].slice(0, 60),
      }));

      return {
        ok: false,
        error: `Duplicate Registration Blocked: Student ID "${payload.studentId.trim()}" is already registered at APS NMC (Status: ${duplicate.status}).`,
      };
    }

    const newReg: StudentRegistration = {
      id: `reg-${Date.now().toString(36)}`,
      fullName: payload.fullName.trim(),
      studentId: payload.studentId.trim(),
      institution: institutionName,
      studentClass: payload.studentClass.trim(),
      contactNumber: payload.contactNumber.trim(),
      registrationDate: new Date().toISOString().slice(0, 10),
      status: 'Pending',
      paymentStatus: 'Unpaid',
      cardImageUrl: payload.cardImageUrl,
      cardFileName: payload.cardFileName,
    };

    setState((prev) => ({
      ...prev,
      registrations: [newReg, ...prev.registrations],
      activityLog: [
        createLog(
          'Public Portal',
          'Finance & Registrations',
          `New student registration submitted by ${newReg.fullName} (${newReg.studentId})`,
          'registration'
        ),
        ...prev.activityLog,
      ].slice(0, 60),
    }));

    return { ok: true, registration: newReg };
  };

  const markPaymentReceived = (id: string, receiptNumber?: string) => {
    setState((prev) => {
      const target = prev.registrations.find((r) => r.id === id);
      if (!target) return prev;
      const existingRecs = prev.registrations
        .map((r) => {
          const match = r.receiptNumber?.match(/REC-(\d+)/);
          return match ? parseInt(match[1], 10) : 0;
        })
        .filter((n) => n > 0);
      const nextRecSeq = (existingRecs.length > 0 ? Math.max(...existingRecs) : 0) + 1;
      const finalReceipt =
        receiptNumber?.trim() ||
        target.receiptNumber ||
        `REC-${String(nextRecSeq).padStart(3, '0')}`;

      const updated = prev.registrations.map((r) =>
        r.id === id
          ? {
              ...r,
              paymentStatus: 'Paid' as const,
              receiptNumber: finalReceipt,
              paidAt: formatNowTimestamp(),
            }
          : r
      );

      return {
        ...prev,
        registrations: updated,
        activityLog: [
          createLog(
            currentUser?.name || 'Finance Personnel',
            'Finance & Registrations',
            `Recorded campus fee payment (${finalReceipt}) for ${target.fullName}`,
            'registration'
          ),
          ...prev.activityLog,
        ].slice(0, 60),
      };
    });
  };

  const approveRegistration = (
    id: string,
    note?: string,
    receiptNumber?: string
  ): string | null => {
    let generatedNumber: string | null = null;
    setState((prev) => {
      const target = prev.registrations.find((r) => r.id === id);
      if (!target) return prev;

      const existingNums = prev.registrations
        .map((r) => {
          const match = r.registrationNumber?.match(/MUN8-2026-(\d+)/);
          return match ? parseInt(match[1], 10) : 0;
        })
        .filter((n) => n > 0);
      const nextSeq = (existingNums.length > 0 ? Math.max(...existingNums) : 0) + 1;
      generatedNumber = target.registrationNumber || `MUN8-2026-${String(nextSeq).padStart(3, '0')}`;

      const existingRecs = prev.registrations
        .map((r) => {
          const match = r.receiptNumber?.match(/REC-(\d+)/);
          return match ? parseInt(match[1], 10) : 0;
        })
        .filter((n) => n > 0);
      const nextRecSeq = (existingRecs.length > 0 ? Math.max(...existingRecs) : 0) + 1;
      const finalReceipt =
        receiptNumber?.trim() ||
        target.receiptNumber ||
        `REC-${String(nextRecSeq).padStart(3, '0')}`;

      const nowTs = formatNowTimestamp();

      const updated = prev.registrations.map((r) =>
        r.id === id
          ? {
              ...r,
              status: 'Approved' as const,
              paymentStatus: 'Paid' as const,
              receiptNumber: finalReceipt,
              paidAt: r.paidAt || nowTs,
              registrationNumber: generatedNumber!,
              reviewedBy: currentUser?.name || 'Finance Personnel',
              reviewedAt: nowTs,
              reviewNote: note?.trim() || 'Campus fee received & ID card verified.',
            }
          : r
      );

      return {
        ...prev,
        registrations: updated,
        activityLog: [
          createLog(
            currentUser?.name || 'Finance Personnel',
            'Finance & Registrations',
            `Collected fee (${finalReceipt}) & approved ${target.fullName} — Assigned ${generatedNumber}`,
            'registration'
          ),
          ...prev.activityLog,
        ].slice(0, 60),
      };
    });
    return generatedNumber;
  };

  const rejectRegistration = (id: string, note?: string) => {
    setState((prev) => {
      const target = prev.registrations.find((r) => r.id === id);
      if (!target) return prev;

      const updated = prev.registrations.map((r) =>
        r.id === id
          ? {
              ...r,
              status: 'Rejected' as const,
              reviewedBy: currentUser?.name || 'Finance Personnel',
              reviewedAt: formatNowTimestamp(),
              reviewNote: note?.trim() || 'Application rejected during manual verification.',
            }
          : r
      );

      return {
        ...prev,
        registrations: updated,
        activityLog: [
          createLog(
            currentUser?.name || 'Finance Personnel',
            'Finance & Registrations',
            `Rejected registration for ${target.fullName} (${target.studentId})`,
            'registration'
          ),
          ...prev.activityLog,
        ].slice(0, 60),
      };
    });
  };

  return (
    <AppContext.Provider
      value={{
        ...state,
        currentUser,
        latestAttendanceDate,
        consecutiveAbsenceAlerts,
        login,
        logout,
        resetDemoData,
        saveAttendanceForDate,
        addTeamMember,
        addOutreachRecord,
        updateOutreachStatus,
        addIssuedItem,
        updateIssuedItemStatus,
        addDepartmentalRequest,
        updateRequestStatus,
        submitPublicRegistration,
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
