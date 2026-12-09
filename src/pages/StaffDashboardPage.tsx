import { useState, useEffect, useCallback } from 'react';
import {
  Lock,
  ShieldCheck,
  Eye,
  EyeOff,
  LogOut,
  LayoutDashboard,
  PlaneTakeoff,
  Users,
  Ticket,
  Megaphone,
  Plus,
  Trash2,
  Search,
  CheckCircle2,
  AlertCircle,
  X,
} from 'lucide-react';
import {
  AIRPORTS,
  BookingRecord,
  ScheduledFlight,
} from '../data/airlineData';
import { ASSETS } from '../data/assets';
import { formatDuration } from '../data/worldDestinations';
import { SafeImage } from '../components/SafeImage';

type StaffTab = 'overview' | 'dispatch' | 'crew' | 'manifest' | 'notices';
type ExtendedFlightStatus =
  | 'Scheduled'
  | 'Check-In Open'
  | 'Boarding'
  | 'On Time'
  | 'Departed'
  | 'Delayed';
type CrewDepartment = 'Cabin Crew' | 'Flight Operations' | 'Ground Services' | 'Community & Events';
type CrewStatus = 'On Duty' | 'In Flight' | 'Standby' | 'Off Duty';
type NoticePriority = 'Standard' | 'Priority' | 'Urgent';

interface StaffFlightItem {
  flightNo: string;
  from: string;
  to: string;
  departTime: string;
  arriveTime: string;
  duration: string;
  gate: string;
  terminal: string;
  status: ExtendedFlightStatus;
  baseMiles: number;
}

interface CrewMember {
  id: string;
  name: string;
  callsign: string;
  role: string;
  department: CrewDepartment;
  base: string;
  status: CrewStatus;
}

interface StaffNotice {
  id: string;
  title: string;
  body: string;
  priority: NoticePriority;
  author: string;
  createdAt: string;
}

interface StaffDashboardPageProps {
  bookings: BookingRecord[];
  onCheckInBooking: (reference: string, seat: string) => void;
  onSyncPublicFlights: (flights: ScheduledFlight[]) => void;
  staffToken: string | null;
  onStaffTokenChange: (token: string | null) => void;
}

const FLIGHT_STATUSES: ExtendedFlightStatus[] = [
  'Scheduled',
  'Check-In Open',
  'Boarding',
  'On Time',
  'Departed',
  'Delayed',
];

const CREW_DEPARTMENTS: CrewDepartment[] = [
  'Cabin Crew',
  'Flight Operations',
  'Ground Services',
  'Community & Events',
];

const CREW_STATUSES: CrewStatus[] = ['On Duty', 'In Flight', 'Standby', 'Off Duty'];

function toPublicFlights(items: StaffFlightItem[]): ScheduledFlight[] {
  return items
    .filter((f) => f.status !== 'Departed')
    .map((f) => ({
      ...f,
      status:
        f.status === 'Delayed'
          ? 'Scheduled'
          : (f.status as ScheduledFlight['status']),
    }));
}

export function StaffDashboardPage({
  bookings,
  onCheckInBooking,
  onSyncPublicFlights,
  staffToken,
  onStaffTokenChange,
}: StaffDashboardPageProps) {
  const [authLoading, setAuthLoading] = useState(true);
  const [needsSetup, setNeedsSetup] = useState(false);
  const [envConfigured, setEnvConfigured] = useState(false);

  // Passcode input state (in-memory only, cleared immediately on submit)
  const [passcodeInput, setPasscodeInput] = useState('');
  const [confirmPasscodeInput, setConfirmPasscodeInput] = useState('');
  const [showPasscode, setShowPasscode] = useState(false);
  const [authError, setAuthError] = useState('');
  const [submittingAuth, setSubmittingAuth] = useState(false);

  // Dashboard workspace state
  const [activeTab, setActiveTab] = useState<StaffTab>('overview');
  const [dataLoading, setDataLoading] = useState(false);
  const [actionError, setActionError] = useState('');
  const [flights, setFlights] = useState<StaffFlightItem[]>([]);
  const [crew, setCrew] = useState<CrewMember[]>([]);
  const [notices, setNotices] = useState<StaffNotice[]>([]);

  // Filters
  const [flightSearch, setFlightSearch] = useState('');
  const [flightStatusFilter, setFlightStatusFilter] = useState<'All' | ExtendedFlightStatus>('All');
  const [crewSearch, setCrewSearch] = useState('');
  const [crewDeptFilter, setCrewDeptFilter] = useState<'All' | CrewDepartment>('All');
  const [manifestSearch, setManifestSearch] = useState('');

  // Create Flight Modal
  const [showFlightModal, setShowFlightModal] = useState(false);
  const [newFlightNo, setNewFlightNo] = useState('EKP 450');
  const [newFrom, setNewFrom] = useState('DXB');
  const [newTo, setNewTo] = useState('CDG');
  const [newDepart, setNewDepart] = useState('13:30 UTC');
  const [newArrive, setNewArrive] = useState('20:45 UTC');
  const [newGate, setNewGate] = useState('A08');

  // Create Crew Modal
  const [showCrewModal, setShowCrewModal] = useState(false);
  const [newCrewName, setNewCrewName] = useState('');
  const [newCrewCallsign, setNewCrewCallsign] = useState('');
  const [newCrewRole, setNewCrewRole] = useState('');
  const [newCrewDept, setNewCrewDept] = useState<CrewDepartment>('Cabin Crew');
  const [newCrewBase, setNewCrewBase] = useState('DXB');

  // Create Notice Form
  const [newNoticeTitle, setNewNoticeTitle] = useState('');
  const [newNoticeBody, setNewNoticeBody] = useState('');
  const [newNoticePriority, setNewNoticePriority] = useState<NoticePriority>('Standard');
  const [newNoticeAuthor, setNewNoticeAuthor] = useState('Operations Control (DXB)');

  const authHeaders = useCallback(
    (token: string) => ({
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    }),
    []
  );

  const loadOverview = useCallback(
    async (token: string) => {
      setDataLoading(true);
      setActionError('');
      try {
        const res = await fetch('/api/staff/overview', {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (res.status === 401) {
          onStaffTokenChange(null);
          return;
        }
        if (!res.ok) throw new Error('Unable to load operations data.');
        const data = await res.json();
        setFlights(data.flights || []);
        setCrew(data.crew || []);
        setNotices(data.notices || []);
        if (Array.isArray(data.flights)) {
          onSyncPublicFlights(toPublicFlights(data.flights));
        }
      } catch {
        setActionError('Unable to reach the staff operations server.');
      } finally {
        setDataLoading(false);
      }
    },
    [onStaffTokenChange, onSyncPublicFlights]
  );

  useEffect(() => {
    let active = true;
    async function checkStatus() {
      setAuthLoading(true);
      try {
        const res = await fetch('/api/staff/status', {
          headers: staffToken ? { Authorization: `Bearer ${staffToken}` } : undefined,
        });
        if (!res.ok) throw new Error('Status check failed');
        const data = await res.json();
        if (!active) return;
        setNeedsSetup(Boolean(data.needsSetup));
        setEnvConfigured(Boolean(data.envConfigured));
        if (staffToken && !data.authenticated) {
          onStaffTokenChange(null);
        } else if (staffToken && data.authenticated) {
          loadOverview(staffToken);
        }
      } catch {
        if (active) {
          setAuthError('Unable to connect to the staff authentication service.');
        }
      } finally {
        if (active) setAuthLoading(false);
      }
    }
    checkStatus();
    return () => {
      active = false;
    };
  }, [staffToken, loadOverview, onStaffTokenChange]);

  const handleSetupSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    if (passcodeInput.trim().length < 8) {
      setAuthError('Passcode must be at least 8 characters long.');
      return;
    }
    if (passcodeInput.trim() !== confirmPasscodeInput.trim()) {
      setAuthError('Passcodes do not match.');
      return;
    }

    setSubmittingAuth(true);
    try {
      const res = await fetch('/api/staff/setup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ passcode: passcodeInput.trim() }),
      });
      const data = await res.json();
      if (!res.ok) {
        setAuthError(data.error || 'Could not activate staff passcode.');
        return;
      }
      setPasscodeInput('');
      setConfirmPasscodeInput('');
      setNeedsSetup(false);
      onStaffTokenChange(data.token);
    } catch {
      setAuthError('Network error while activating passcode.');
    } finally {
      setSubmittingAuth(false);
    }
  };

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    if (!passcodeInput.trim()) {
      setAuthError('Please enter your staff passcode.');
      return;
    }
    setSubmittingAuth(true);
    try {
      const res = await fetch('/api/staff/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ passcode: passcodeInput.trim() }),
      });
      const data = await res.json();
      if (!res.ok) {
        setAuthError(data.error || 'Invalid staff passcode.');
        return;
      }
      setPasscodeInput('');
      onStaffTokenChange(data.token);
    } catch {
      setAuthError('Network error while verifying passcode.');
    } finally {
      setSubmittingAuth(false);
    }
  };

  const handleSignOut = async () => {
    if (staffToken) {
      try {
        await fetch('/api/staff/logout', {
          method: 'POST',
          headers: { Authorization: `Bearer ${staffToken}` },
        });
      } catch {
        // Proceed with local memory logout
      }
    }
    onStaffTokenChange(null);
    setFlights([]);
    setCrew([]);
    setNotices([]);
  };

  const handleCreateFlight = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!staffToken) return;
    setActionError('');

    const orig = AIRPORTS.find((a) => a.code === newFrom);
    const dest = AIRPORTS.find((a) => a.code === newTo);
    const totalMins =
      (orig && orig.code !== 'DXB' ? orig.flightMinutes : 0) +
      (dest && dest.code !== 'DXB' ? dest.flightMinutes : 0);
    const totalMiles =
      (orig && orig.code !== 'DXB' ? orig.milesFromHub : 0) +
      (dest && dest.code !== 'DXB' ? dest.milesFromHub : 0);

    try {
      const res = await fetch('/api/staff/flights', {
        method: 'POST',
        headers: authHeaders(staffToken),
        body: JSON.stringify({
          flightNo: newFlightNo,
          from: newFrom,
          to: newTo,
          departTime: newDepart,
          arriveTime: newArrive,
          duration: formatDuration(totalMins || 420),
          gate: newGate,
          terminal: newFrom === 'DXB' ? 'Terminal 3' : 'International',
          status: 'Scheduled',
          baseMiles: Math.max(900, totalMiles || 3200),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setActionError(data.error || 'Failed to schedule flight.');
        return;
      }
      setFlights(data.flights);
      onSyncPublicFlights(toPublicFlights(data.flights));
      setShowFlightModal(false);
      setNewFlightNo(`EKP ${Math.floor(300 + Math.random() * 650)}`);
    } catch {
      setActionError('Network error while scheduling flight.');
    }
  };

  const handleUpdateFlight = async (
    flightNo: string,
    patch: { status?: ExtendedFlightStatus; gate?: string }
  ) => {
    if (!staffToken) return;
    setActionError('');
    try {
      const res = await fetch(`/api/staff/flights/${encodeURIComponent(flightNo)}`, {
        method: 'PATCH',
        headers: authHeaders(staffToken),
        body: JSON.stringify(patch),
      });
      const data = await res.json();
      if (!res.ok) {
        setActionError(data.error || 'Failed to update flight.');
        return;
      }
      setFlights(data.flights);
      onSyncPublicFlights(toPublicFlights(data.flights));
    } catch {
      setActionError('Unable to update flight right now.');
    }
  };

  const handleDeleteFlight = async (flightNo: string) => {
    if (!staffToken) return;
    setActionError('');
    try {
      const res = await fetch(`/api/staff/flights/${encodeURIComponent(flightNo)}`, {
        method: 'DELETE',
        headers: authHeaders(staffToken),
      });
      const data = await res.json();
      if (!res.ok) {
        setActionError(data.error || 'Failed to remove flight.');
        return;
      }
      setFlights(data.flights);
      onSyncPublicFlights(toPublicFlights(data.flights));
    } catch {
      setActionError('Unable to remove flight right now.');
    }
  };

  const handleAddCrew = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!staffToken) return;
    setActionError('');
    try {
      const res = await fetch('/api/staff/crew', {
        method: 'POST',
        headers: authHeaders(staffToken),
        body: JSON.stringify({
          name: newCrewName,
          callsign: newCrewCallsign,
          role: newCrewRole,
          department: newCrewDept,
          base: newCrewBase,
          status: 'On Duty',
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setActionError(data.error || 'Failed to add crew member.');
        return;
      }
      setCrew(data.crew);
      setNewCrewName('');
      setNewCrewCallsign('');
      setNewCrewRole('');
      setShowCrewModal(false);
    } catch {
      setActionError('Unable to save crew member.');
    }
  };

  const handleUpdateCrewStatus = async (id: string, status: CrewStatus) => {
    if (!staffToken) return;
    setActionError('');
    try {
      const res = await fetch(`/api/staff/crew/${encodeURIComponent(id)}`, {
        method: 'PATCH',
        headers: authHeaders(staffToken),
        body: JSON.stringify({ status }),
      });
      const data = await res.json();
      if (!res.ok) {
        setActionError(data.error || 'Failed to update duty status.');
        return;
      }
      setCrew(data.crew);
    } catch {
      setActionError('Unable to update crew status.');
    }
  };

  const handlePublishNotice = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!staffToken) return;
    setActionError('');
    try {
      const res = await fetch('/api/staff/announcements', {
        method: 'POST',
        headers: authHeaders(staffToken),
        body: JSON.stringify({
          title: newNoticeTitle,
          body: newNoticeBody,
          priority: newNoticePriority,
          author: newNoticeAuthor,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setActionError(data.error || 'Failed to publish notice.');
        return;
      }
      setNotices(data.notices);
      setNewNoticeTitle('');
      setNewNoticeBody('');
    } catch {
      setActionError('Unable to publish dispatch notice.');
    }
  };

  const handleDeleteNotice = async (id: string) => {
    if (!staffToken) return;
    setActionError('');
    try {
      const res = await fetch(`/api/staff/announcements/${encodeURIComponent(id)}`, {
        method: 'DELETE',
        headers: authHeaders(staffToken),
      });
      const data = await res.json();
      if (!res.ok) {
        setActionError(data.error || 'Failed to delete notice.');
        return;
      }
      setNotices(data.notices);
    } catch {
      setActionError('Unable to delete notice.');
    }
  };

  // PASSCODE GATE SCREEN
  if (authLoading) {
    return (
      <section className="max-w-lg mx-auto px-4 py-24">
        <div className="rounded-xl border border-neutral-200 dark:border-white/10 bg-white dark:bg-[#17161B] p-8 space-y-4 animate-pulse">
          <div className="h-6 w-44 rounded bg-neutral-200 dark:bg-white/10" />
          <div className="h-4 w-72 rounded bg-neutral-200 dark:bg-white/10" />
          <div className="h-12 w-full rounded-lg bg-neutral-200 dark:bg-white/10" />
        </div>
      </section>
    );
  }

  if (!staffToken) {
    return (
      <section className="relative py-16 sm:py-24 px-4">
        <div className="max-w-md mx-auto rounded-2xl overflow-hidden border border-neutral-200 dark:border-white/10 bg-white dark:bg-[#17161B] shadow-2xl">
          <div className="emirates-gradient-red p-7 text-white space-y-4">
            <div className="flex items-center gap-3.5">
              <div className="w-12 h-12 rounded-sm overflow-hidden bg-[#D71921] border border-white/25 p-1 shrink-0">
                <SafeImage
                  src={ASSETS.logoSquare}
                  alt="Emirates PTFS Crest"
                  className="w-full h-full object-contain"
                />
              </div>
              <div>
                <div className="text-xs text-[#F3D79B] font-medium">
                  Emirates Group PTFS · Internal Access
                </div>
                <h1 className="font-serif text-2xl font-semibold text-white">
                  {needsSetup ? 'Activate Staff Passcode' : 'Staff Operations Portal'}
                </h1>
              </div>
            </div>
            <p className="text-xs text-white/85 leading-relaxed">
              {needsSetup
                ? 'Set your staff dashboard passcode once to lock and activate the portal for this preview session. For production, also add STAFF_DASHBOARD_PASSCODE in Settings → Secrets.'
                : 'Enter the authorized Emirates PTFS staff passcode to access flight dispatch, crew duty rosters, and passenger manifests.'}
            </p>
          </div>

          <form
            onSubmit={needsSetup ? handleSetupSubmit : handleLoginSubmit}
            className="p-7 space-y-5"
          >
            <div>
              <label
                htmlFor="staff-passcode"
                className="block text-xs font-semibold text-neutral-700 dark:text-neutral-300 mb-1.5"
              >
                {needsSetup ? 'Choose Staff Passcode' : 'Staff Passcode'}
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-neutral-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  id="staff-passcode"
                  type={showPasscode ? 'text' : 'password'}
                  value={passcodeInput}
                  onChange={(e) => setPasscodeInput(e.target.value)}
                  autoComplete="current-password"
                  placeholder={needsSetup ? 'Enter your chosen staff passcode' : 'Enter staff passcode'}
                  className="w-full h-12 pl-10 pr-11 rounded-lg border border-neutral-300 dark:border-white/15 bg-white dark:bg-[#100F14] text-sm font-mono text-neutral-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#D71921]"
                />
                <button
                  type="button"
                  onClick={() => setShowPasscode((prev) => !prev)}
                  aria-label={showPasscode ? 'Hide passcode' : 'Show passcode'}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-neutral-500 hover:text-neutral-800 dark:hover:text-white cursor-pointer p-1"
                >
                  {showPasscode ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {needsSetup && (
              <div>
                <label
                  htmlFor="staff-passcode-confirm"
                  className="block text-xs font-semibold text-neutral-700 dark:text-neutral-300 mb-1.5"
                >
                  Confirm Staff Passcode
                </label>
                <div className="relative">
                  <ShieldCheck className="w-4 h-4 text-neutral-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    id="staff-passcode-confirm"
                    type={showPasscode ? 'text' : 'password'}
                    value={confirmPasscodeInput}
                    onChange={(e) => setConfirmPasscodeInput(e.target.value)}
                    autoComplete="new-password"
                    placeholder="Re-enter staff passcode"
                    className="w-full h-12 pl-10 pr-4 rounded-lg border border-neutral-300 dark:border-white/15 bg-white dark:bg-[#100F14] text-sm font-mono text-neutral-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#D71921]"
                  />
                </div>
              </div>
            )}

            {authError && (
              <div
                role="alert"
                className="flex items-start gap-2 p-3 rounded-lg bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900/60 text-xs text-red-700 dark:text-red-300"
              >
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{authError}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={submittingAuth}
              className="w-full h-12 rounded-lg emirates-gradient-red hover:brightness-110 disabled:opacity-60 text-white text-sm font-semibold shadow-md transition-all cursor-pointer"
            >
              {submittingAuth
                ? 'Verifying...'
                : needsSetup
                ? 'Set Passcode & Open Dashboard'
                : 'Unlock Staff Dashboard'}
            </button>

            <p className="text-[11px] text-neutral-500 dark:text-neutral-400 text-center leading-relaxed">
              {envConfigured
                ? 'Passcode verified against server environment configuration.'
                : 'Server-verified session · Passcodes are never stored in browser storage.'}
            </p>
          </form>
        </div>
      </section>
    );
  }

  // AUTHENTICATED STAFF OPERATIONS WORKSPACE
  const filteredFlights = flights.filter((f) => {
    const matchesStatus = flightStatusFilter === 'All' || f.status === flightStatusFilter;
    const q = flightSearch.trim().toLowerCase();
    const matchesQuery =
      !q ||
      f.flightNo.toLowerCase().includes(q) ||
      f.from.toLowerCase().includes(q) ||
      f.to.toLowerCase().includes(q) ||
      f.gate.toLowerCase().includes(q);
    return matchesStatus && matchesQuery;
  });

  const filteredCrew = crew.filter((c) => {
    const matchesDept = crewDeptFilter === 'All' || c.department === crewDeptFilter;
    const q = crewSearch.trim().toLowerCase();
    const matchesQuery =
      !q ||
      c.name.toLowerCase().includes(q) ||
      c.callsign.toLowerCase().includes(q) ||
      c.role.toLowerCase().includes(q) ||
      c.base.toLowerCase().includes(q);
    return matchesDept && matchesQuery;
  });

  const filteredBookings = bookings.filter((b) => {
    const q = manifestSearch.trim().toLowerCase();
    if (!q) return true;
    return (
      b.reference.toLowerCase().includes(q) ||
      b.passengerName.toLowerCase().includes(q) ||
      b.flightNo.toLowerCase().includes(q) ||
      b.to.toLowerCase().includes(q)
    );
  });

  const activeCrewCount = crew.filter(
    (c) => c.status === 'On Duty' || c.status === 'In Flight'
  ).length;
  const checkedInCount = bookings.filter((b) => b.checkedIn).length;
  const boardingCount = flights.filter(
    (f) => f.status === 'Boarding' || f.status === 'Check-In Open'
  ).length;

  const sidebarItems: { id: StaffTab; label: string; icon: typeof LayoutDashboard }[] = [
    { id: 'overview', label: 'Operations Overview', icon: LayoutDashboard },
    { id: 'dispatch', label: 'Flight Dispatch', icon: PlaneTakeoff },
    { id: 'crew', label: 'Crew Duty Roster', icon: Users },
    { id: 'manifest', label: 'Passenger Manifest', icon: Ticket },
    { id: 'notices', label: 'Staff Notices', icon: Megaphone },
  ];

  const activeSectionLabel =
    sidebarItems.find((item) => item.id === activeTab)?.label ?? 'Operations Overview';

  return (
    <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="rounded-2xl overflow-hidden border border-neutral-200 dark:border-white/10 bg-white dark:bg-[#15141A] shadow-xl grid grid-cols-1 lg:grid-cols-12 min-h-[720px]">
        {/* Left Sidebar Navigation (240-280px equivalent) */}
        <aside className="lg:col-span-3 xl:col-span-2 border-b lg:border-b-0 lg:border-r border-neutral-200 dark:border-white/10 bg-gradient-to-b from-[#FAF8F4] to-[#F3EDE3] dark:from-[#1A1820] dark:to-[#131217] p-5 flex flex-col justify-between gap-6">
          <div className="space-y-6">
            <div className="flex items-center gap-3 pb-4 border-b border-neutral-200 dark:border-white/10">
              <div className="w-10 h-10 rounded-sm overflow-hidden emirates-gradient-red p-1 shrink-0">
                <SafeImage
                  src={ASSETS.logoSquare}
                  alt="Emirates PTFS"
                  className="w-full h-full object-contain"
                />
              </div>
              <div className="min-w-0">
                <div className="font-serif text-base font-semibold text-neutral-900 dark:text-white truncate">
                  Staff Control
                </div>
                <div className="text-[11px] text-[#9E752B] dark:text-[#E6C987] truncate">
                  Dubai Hub · DXB
                </div>
              </div>
            </div>

            <nav aria-label="Staff Dashboard Sections" className="space-y-1">
              {sidebarItems.map((item) => {
                const Icon = item.icon;
                const isActive = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setActiveTab(item.id)}
                    className={`w-full flex items-center gap-2.5 px-3.5 py-2.5 rounded-lg text-xs font-semibold transition-all whitespace-nowrap cursor-pointer ${
                      isActive
                        ? 'emirates-gradient-red text-white shadow-sm'
                        : 'text-neutral-700 dark:text-neutral-300 hover:bg-neutral-200/60 dark:hover:bg-white/5'
                    }`}
                  >
                    <Icon className="w-4 h-4 shrink-0" />
                    <span className="truncate">{item.label}</span>
                  </button>
                );
              })}
            </nav>
          </div>

          <div className="pt-4 border-t border-neutral-200 dark:border-white/10">
            <button
              type="button"
              onClick={handleSignOut}
              className="w-full flex items-center justify-center gap-2 px-3.5 py-2.5 rounded-lg border border-neutral-300 dark:border-white/15 text-xs font-semibold text-neutral-700 dark:text-neutral-300 hover:border-[#D71921] hover:text-[#D71921] dark:hover:text-[#E6C987] transition-colors cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
              <span>Sign Out</span>
            </button>
          </div>
        </aside>

        {/* Main Workspace Canvas */}
        <div className="lg:col-span-9 xl:col-span-10 flex flex-col">
          {/* Top Breadcrumb Bar */}
          <div className="px-6 py-4 border-b border-neutral-200 dark:border-white/10 flex flex-wrap items-center justify-between gap-4 bg-white dark:bg-[#17161C]">
            <div>
              <div className="text-xs text-neutral-500 dark:text-neutral-400">
                Emirates PTFS / Staff Portal /{' '}
                <span className="text-neutral-900 dark:text-white font-medium">
                  {activeSectionLabel}
                </span>
              </div>
              <h1 className="font-serif text-2xl font-semibold text-neutral-900 dark:text-white mt-0.5">
                {activeSectionLabel}
              </h1>
            </div>

            <div className="flex items-center gap-2.5 shrink-0">
              {activeTab === 'dispatch' && (
                <button
                  type="button"
                  onClick={() => setShowFlightModal(true)}
                  className="px-4 py-2.5 rounded-lg emirates-gradient-red hover:brightness-110 text-white text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  <span>Schedule Flight</span>
                </button>
              )}
              {activeTab === 'crew' && (
                <button
                  type="button"
                  onClick={() => setShowCrewModal(true)}
                  className="px-4 py-2.5 rounded-lg emirates-gradient-red hover:brightness-110 text-white text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  <span>Add Crew Member</span>
                </button>
              )}
            </div>
          </div>

          {/* Inline Error Alert */}
          {actionError && (
            <div className="mx-6 mt-5 p-3.5 rounded-lg bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900/60 text-xs text-red-700 dark:text-red-300 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{actionError}</span>
              </div>
              <button
                type="button"
                onClick={() => setActionError('')}
                aria-label="Dismiss error"
                className="cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          )}

          {/* Main Tab Content */}
          <div className="p-6 space-y-6 flex-1">
            {dataLoading ? (
              <div className="space-y-4 animate-pulse">
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  {[1, 2, 3, 4].map((n) => (
                    <div
                      key={n}
                      className="h-24 rounded-xl bg-neutral-100 dark:bg-white/5"
                    />
                  ))}
                </div>
                <div className="h-64 rounded-xl bg-neutral-100 dark:bg-white/5" />
              </div>
            ) : (
              <>
                {/* TAB 1: OVERVIEW */}
                {activeTab === 'overview' && (
                  <div className="space-y-8">
                    {/* Structured 4-Column KPI Grid */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
                      <div className="p-5 rounded-xl border border-neutral-200 dark:border-white/10 bg-[#FAF8F4] dark:bg-[#1B1921]">
                        <div className="text-xs text-neutral-500 dark:text-neutral-400">
                          Active Flights on Board
                        </div>
                        <div className="font-mono text-3xl font-semibold text-neutral-900 dark:text-white mt-2 tabular-nums">
                          {flights.length}
                        </div>
                        <div className="text-xs text-[#D71921] dark:text-[#E6C987] mt-1 tabular-nums">
                          {boardingCount} open for boarding / check-in
                        </div>
                      </div>

                      <div className="p-5 rounded-xl border border-neutral-200 dark:border-white/10 bg-[#FAF8F4] dark:bg-[#1B1921]">
                        <div className="text-xs text-neutral-500 dark:text-neutral-400">
                          Crew On Duty / In Flight
                        </div>
                        <div className="font-mono text-3xl font-semibold text-neutral-900 dark:text-white mt-2 tabular-nums">
                          {activeCrewCount} / {crew.length}
                        </div>
                        <div className="text-xs text-neutral-500 dark:text-neutral-400 mt-1">
                          Across 4 operational departments
                        </div>
                      </div>

                      <div className="p-5 rounded-xl border border-neutral-200 dark:border-white/10 bg-[#FAF8F4] dark:bg-[#1B1921]">
                        <div className="text-xs text-neutral-500 dark:text-neutral-400">
                          Passenger Reservations
                        </div>
                        <div className="font-mono text-3xl font-semibold text-neutral-900 dark:text-white mt-2 tabular-nums">
                          {bookings.length}
                        </div>
                        <div className="text-xs text-emerald-700 dark:text-emerald-400 mt-1 tabular-nums">
                          {checkedInCount} checked in
                        </div>
                      </div>

                      <div className="p-5 rounded-xl border border-neutral-200 dark:border-white/10 bg-[#FAF8F4] dark:bg-[#1B1921]">
                        <div className="text-xs text-neutral-500 dark:text-neutral-400">
                          Dispatch Bulletins
                        </div>
                        <div className="font-mono text-3xl font-semibold text-neutral-900 dark:text-white mt-2 tabular-nums">
                          {notices.length}
                        </div>
                        <div className="text-xs text-neutral-500 dark:text-neutral-400 mt-1">
                          Active internal notices
                        </div>
                      </div>
                    </div>

                    {/* Split Overview: Next Departures + Latest Notices */}
                    <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
                      <div className="xl:col-span-7 rounded-xl border border-neutral-200 dark:border-white/10 overflow-hidden">
                        <div className="px-5 py-3.5 border-b border-neutral-200 dark:border-white/10 flex items-center justify-between bg-[#FAF8F4] dark:bg-[#1A1820]">
                          <h2 className="text-sm font-semibold text-neutral-900 dark:text-white">
                            Next Departures (Live Sync)
                          </h2>
                          <button
                            type="button"
                            onClick={() => setActiveTab('dispatch')}
                            className="text-xs font-semibold text-[#D71921] dark:text-[#E6C987] hover:underline cursor-pointer"
                          >
                            Manage All
                          </button>
                        </div>
                        <div className="overflow-x-auto">
                          <table className="w-full text-left text-xs">
                            <thead>
                              <tr className="border-b border-neutral-200 dark:border-white/10 text-neutral-500 dark:text-neutral-400">
                                <th className="py-2.5 px-4 font-medium">Flight</th>
                                <th className="py-2.5 px-4 font-medium">Route</th>
                                <th className="py-2.5 px-4 font-medium">Departure</th>
                                <th className="py-2.5 px-4 font-medium">Gate</th>
                                <th className="py-2.5 px-4 font-medium">Status</th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-neutral-100 dark:divide-white/5 tabular-nums">
                              {flights.slice(0, 5).map((f) => (
                                <tr key={f.flightNo}>
                                  <td className="py-3 px-4 font-mono font-semibold text-[#D71921] dark:text-[#E6C987]">
                                    {f.flightNo}
                                  </td>
                                  <td className="py-3 px-4 font-medium text-neutral-900 dark:text-white">
                                    {f.from} → {f.to}
                                  </td>
                                  <td className="py-3 px-4 text-neutral-600 dark:text-neutral-300">
                                    {f.departTime}
                                  </td>
                                  <td className="py-3 px-4 font-mono text-neutral-700 dark:text-neutral-200">
                                    {f.gate}
                                  </td>
                                  <td className="py-3 px-4 font-semibold text-neutral-800 dark:text-neutral-200">
                                    {f.status}
                                  </td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      </div>

                      <div className="xl:col-span-5 rounded-xl border border-neutral-200 dark:border-white/10 overflow-hidden">
                        <div className="px-5 py-3.5 border-b border-neutral-200 dark:border-white/10 flex items-center justify-between bg-[#FAF8F4] dark:bg-[#1A1820]">
                          <h2 className="text-sm font-semibold text-neutral-900 dark:text-white">
                            Recent Staff Bulletins
                          </h2>
                          <button
                            type="button"
                            onClick={() => setActiveTab('notices')}
                            className="text-xs font-semibold text-[#D71921] dark:text-[#E6C987] hover:underline cursor-pointer"
                          >
                            Post Notice
                          </button>
                        </div>
                        <div className="divide-y divide-neutral-200 dark:divide-white/10">
                          {notices.length === 0 ? (
                            <p className="p-5 text-xs text-neutral-500 dark:text-neutral-400">
                              No staff bulletins posted yet.
                            </p>
                          ) : (
                            notices.slice(0, 3).map((n) => (
                              <div key={n.id} className="p-4 space-y-1.5">
                                <div className="text-[11px] text-neutral-500 dark:text-neutral-400 tabular-nums">
                                  <span
                                    className={
                                      n.priority === 'Urgent'
                                        ? 'font-semibold text-red-600 dark:text-red-400'
                                        : n.priority === 'Priority'
                                        ? 'font-semibold text-amber-700 dark:text-amber-400'
                                        : 'font-semibold text-neutral-600 dark:text-neutral-300'
                                    }
                                  >
                                    {n.priority}
                                  </span>
                                  <span aria-hidden="true" className="mx-1.5">
                                    ·
                                  </span>
                                  <span>{n.author}</span>
                                  <span aria-hidden="true" className="mx-1.5">
                                    ·
                                  </span>
                                  <span>{n.createdAt}</span>
                                </div>
                                <h3 className="text-sm font-semibold text-neutral-900 dark:text-white">
                                  {n.title}
                                </h3>
                                <p className="text-xs text-neutral-600 dark:text-neutral-300 leading-relaxed">
                                  {n.body}
                                </p>
                              </div>
                            ))
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* TAB 2: FLIGHT DISPATCH */}
                {activeTab === 'dispatch' && (
                  <div className="space-y-4">
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
                      <div className="flex flex-wrap gap-1.5 p-1 rounded-lg bg-neutral-100 dark:bg-white/5">
                        {(['All', ...FLIGHT_STATUSES] as const).map((st) => (
                          <button
                            key={st}
                            type="button"
                            onClick={() => setFlightStatusFilter(st)}
                            className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                              flightStatusFilter === st
                                ? 'emirates-gradient-red text-white'
                                : 'text-neutral-600 dark:text-neutral-300'
                            }`}
                          >
                            {st}
                          </button>
                        ))}
                      </div>

                      <div className="relative w-full md:w-64">
                        <Search className="w-4 h-4 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2" />
                        <input
                          type="text"
                          value={flightSearch}
                          onChange={(e) => setFlightSearch(e.target.value)}
                          placeholder="Search flight, route, gate..."
                          aria-label="Search dispatch flights"
                          className="w-full h-10 pl-9 pr-3 rounded-lg border border-neutral-300 dark:border-white/15 bg-white dark:bg-[#100F14] text-xs text-neutral-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#D71921]"
                        />
                      </div>
                    </div>

                    <div className="rounded-xl border border-neutral-200 dark:border-white/10 overflow-x-auto">
                      <table className="w-full text-left text-xs">
                        <thead className="bg-[#FAF8F4] dark:bg-[#1A1820] border-b border-neutral-200 dark:border-white/10 text-neutral-500 dark:text-neutral-400">
                          <tr>
                            <th className="py-3 px-4 font-medium">Flight</th>
                            <th className="py-3 px-4 font-medium">Route</th>
                            <th className="py-3 px-4 font-medium">Schedule</th>
                            <th className="py-3 px-4 font-medium">Gate</th>
                            <th className="py-3 px-4 font-medium">Live Status</th>
                            <th className="py-3 px-4 font-medium text-right">Actions</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-neutral-100 dark:divide-white/5 tabular-nums">
                          {filteredFlights.length === 0 ? (
                            <tr>
                              <td
                                colSpan={6}
                                className="py-10 text-center text-neutral-500 dark:text-neutral-400"
                              >
                                No flights match your filter. Click “Schedule Flight” to add one.
                              </td>
                            </tr>
                          ) : (
                            filteredFlights.map((flight) => (
                              <tr
                                key={flight.flightNo}
                                className="hover:bg-neutral-50 dark:hover:bg-white/5"
                              >
                                <td className="py-3 px-4 font-mono font-semibold text-[#D71921] dark:text-[#E6C987]">
                                  {flight.flightNo}
                                </td>
                                <td className="py-3 px-4 font-medium text-neutral-900 dark:text-white">
                                  {flight.from} → {flight.to}
                                  <div className="text-[11px] text-neutral-500 dark:text-neutral-400">
                                    {flight.duration} · {flight.terminal}
                                  </div>
                                </td>
                                <td className="py-3 px-4 text-neutral-700 dark:text-neutral-300">
                                  {flight.departTime} – {flight.arriveTime}
                                </td>
                                <td className="py-3 px-4">
                                  <input
                                    type="text"
                                    defaultValue={flight.gate}
                                    aria-label={`Gate for ${flight.flightNo}`}
                                    onBlur={(e) => {
                                      const val = e.target.value.trim().toUpperCase();
                                      if (val && val !== flight.gate) {
                                        handleUpdateFlight(flight.flightNo, { gate: val });
                                      }
                                    }}
                                    className="w-16 h-8 px-2 rounded border border-neutral-300 dark:border-white/15 bg-white dark:bg-[#100F14] font-mono text-xs uppercase text-neutral-900 dark:text-white"
                                  />
                                </td>
                                <td className="py-3 px-4">
                                  <select
                                    value={flight.status}
                                    aria-label={`Status for ${flight.flightNo}`}
                                    onChange={(e) =>
                                      handleUpdateFlight(flight.flightNo, {
                                        status: e.target.value as ExtendedFlightStatus,
                                      })
                                    }
                                    className="h-8 px-2.5 rounded border border-neutral-300 dark:border-white/15 bg-white dark:bg-[#100F14] text-xs font-medium text-neutral-900 dark:text-white"
                                  >
                                    {FLIGHT_STATUSES.map((st) => (
                                      <option key={st} value={st}>
                                        {st}
                                      </option>
                                    ))}
                                  </select>
                                </td>
                                <td className="py-3 px-4 text-right">
                                  <button
                                    type="button"
                                    onClick={() => handleDeleteFlight(flight.flightNo)}
                                    aria-label={`Remove ${flight.flightNo}`}
                                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded text-neutral-500 hover:text-red-600 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/30 transition-colors cursor-pointer"
                                  >
                                    <Trash2 className="w-3.5 h-3.5" />
                                    <span>Remove</span>
                                  </button>
                                </td>
                              </tr>
                            ))
                          )}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}

                {/* TAB 3: CREW DUTY ROSTER */}
                {activeTab === 'crew' && (
                  <div className="space-y-4">
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
                      <div className="flex flex-wrap gap-1.5 p-1 rounded-lg bg-neutral-100 dark:bg-white/5">
                        {(['All', ...CREW_DEPARTMENTS] as const).map((dept) => (
                          <button
                            key={dept}
                            type="button"
                            onClick={() => setCrewDeptFilter(dept)}
                            className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                              crewDeptFilter === dept
                                ? 'emirates-gradient-red text-white'
                                : 'text-neutral-600 dark:text-neutral-300'
                            }`}
                          >
                            {dept}
                          </button>
                        ))}
                      </div>

                      <div className="relative w-full md:w-64">
                        <Search className="w-4 h-4 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2" />
                        <input
                          type="text"
                          value={crewSearch}
                          onChange={(e) => setCrewSearch(e.target.value)}
                          placeholder="Search name, callsign, base..."
                          aria-label="Search crew roster"
                          className="w-full h-10 pl-9 pr-3 rounded-lg border border-neutral-300 dark:border-white/15 bg-white dark:bg-[#100F14] text-xs text-neutral-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#D71921]"
                        />
                      </div>
                    </div>

                    <div className="rounded-xl border border-neutral-200 dark:border-white/10 overflow-x-auto">
                      <table className="w-full text-left text-xs">
                        <thead className="bg-[#FAF8F4] dark:bg-[#1A1820] border-b border-neutral-200 dark:border-white/10 text-neutral-500 dark:text-neutral-400">
                          <tr>
                            <th className="py-3 px-4 font-medium">Staff Member</th>
                            <th className="py-3 px-4 font-medium">Callsign</th>
                            <th className="py-3 px-4 font-medium">Department</th>
                            <th className="py-3 px-4 font-medium">Home Base</th>
                            <th className="py-3 px-4 font-medium">Duty Status</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-neutral-100 dark:divide-white/5">
                          {filteredCrew.map((member) => (
                            <tr
                              key={member.id}
                              className="hover:bg-neutral-50 dark:hover:bg-white/5"
                            >
                              <td className="py-3 px-4">
                                <div className="font-semibold text-neutral-900 dark:text-white">
                                  {member.name}
                                </div>
                                <div className="text-[11px] text-neutral-500 dark:text-neutral-400">
                                  {member.role}
                                </div>
                              </td>
                              <td className="py-3 px-4 font-mono text-[#D71921] dark:text-[#E6C987]">
                                {member.callsign}
                              </td>
                              <td className="py-3 px-4 text-neutral-700 dark:text-neutral-300">
                                {member.department}
                              </td>
                              <td className="py-3 px-4 font-mono text-neutral-800 dark:text-neutral-200">
                                {member.base}
                              </td>
                              <td className="py-3 px-4">
                                <select
                                  value={member.status}
                                  aria-label={`Duty status for ${member.name}`}
                                  onChange={(e) =>
                                    handleUpdateCrewStatus(
                                      member.id,
                                      e.target.value as CrewStatus
                                    )
                                  }
                                  className="h-8 px-2.5 rounded border border-neutral-300 dark:border-white/15 bg-white dark:bg-[#100F14] text-xs font-medium text-neutral-900 dark:text-white"
                                >
                                  {CREW_STATUSES.map((st) => (
                                    <option key={st} value={st}>
                                      {st}
                                    </option>
                                  ))}
                                </select>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}

                {/* TAB 4: PASSENGER MANIFEST */}
                {activeTab === 'manifest' && (
                  <div className="space-y-4">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <p className="text-xs text-neutral-600 dark:text-neutral-400">
                        Live passenger bookings created through the Emirates PTFS booking portal.
                      </p>
                      <div className="relative w-full sm:w-64">
                        <Search className="w-4 h-4 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2" />
                        <input
                          type="text"
                          value={manifestSearch}
                          onChange={(e) => setManifestSearch(e.target.value)}
                          placeholder="Search ref, name, flight..."
                          aria-label="Search passenger manifest"
                          className="w-full h-10 pl-9 pr-3 rounded-lg border border-neutral-300 dark:border-white/15 bg-white dark:bg-[#100F14] text-xs text-neutral-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#D71921]"
                        />
                      </div>
                    </div>

                    <div className="rounded-xl border border-neutral-200 dark:border-white/10 overflow-x-auto">
                      <table className="w-full text-left text-xs">
                        <thead className="bg-[#FAF8F4] dark:bg-[#1A1820] border-b border-neutral-200 dark:border-white/10 text-neutral-500 dark:text-neutral-400">
                          <tr>
                            <th className="py-3 px-4 font-medium">Reference</th>
                            <th className="py-3 px-4 font-medium">Passenger</th>
                            <th className="py-3 px-4 font-medium">Flight & Route</th>
                            <th className="py-3 px-4 font-medium">Cabin & Seat</th>
                            <th className="py-3 px-4 font-medium">Check-In</th>
                            <th className="py-3 px-4 font-medium text-right">Action</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-neutral-100 dark:divide-white/5 tabular-nums">
                          {filteredBookings.map((b) => (
                            <tr
                              key={b.reference}
                              className="hover:bg-neutral-50 dark:hover:bg-white/5"
                            >
                              <td className="py-3 px-4 font-mono font-semibold text-[#D71921] dark:text-[#E6C987]">
                                {b.reference}
                              </td>
                              <td className="py-3 px-4 font-medium text-neutral-900 dark:text-white">
                                {b.passengerName}
                              </td>
                              <td className="py-3 px-4 text-neutral-700 dark:text-neutral-300">
                                {b.flightNo} · {b.from} → {b.to} ({b.date})
                              </td>
                              <td className="py-3 px-4 text-neutral-700 dark:text-neutral-300">
                                {b.cabin} · {b.seat}
                              </td>
                              <td className="py-3 px-4 font-semibold">
                                {b.checkedIn ? (
                                  <span className="inline-flex items-center gap-1 text-emerald-700 dark:text-emerald-400">
                                    <CheckCircle2 className="w-3.5 h-3.5" />
                                    <span>Checked In</span>
                                  </span>
                                ) : (
                                  <span className="text-amber-700 dark:text-amber-400">
                                    Pending
                                  </span>
                                )}
                              </td>
                              <td className="py-3 px-4 text-right">
                                {!b.checkedIn && (
                                  <button
                                    type="button"
                                    onClick={() => onCheckInBooking(b.reference, b.seat)}
                                    className="px-3 py-1.5 rounded-md emirates-gradient-red text-white text-xs font-semibold cursor-pointer"
                                  >
                                    Check In Guest
                                  </button>
                                )}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}

                {/* TAB 5: STAFF NOTICES */}
                {activeTab === 'notices' && (
                  <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
                    <form
                      onSubmit={handlePublishNotice}
                      className="xl:col-span-5 rounded-xl border border-neutral-200 dark:border-white/10 bg-[#FAF8F4] dark:bg-[#1A1820] p-5 space-y-4 h-fit"
                    >
                      <h2 className="font-serif text-lg font-semibold text-neutral-900 dark:text-white">
                        Publish Internal Dispatch Notice
                      </h2>
                      <div>
                        <label
                          htmlFor="notice-title"
                          className="block text-xs font-medium text-neutral-600 dark:text-neutral-400 mb-1"
                        >
                          Bulletin Title
                        </label>
                        <input
                          id="notice-title"
                          type="text"
                          required
                          value={newNoticeTitle}
                          onChange={(e) => setNewNoticeTitle(e.target.value)}
                          placeholder="e.g. Gate Change Notice for EKP 201"
                          className="w-full h-10 px-3 rounded-lg border border-neutral-300 dark:border-white/15 bg-white dark:bg-[#100F14] text-xs text-neutral-900 dark:text-white"
                        />
                      </div>
                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <label
                            htmlFor="notice-priority"
                            className="block text-xs font-medium text-neutral-600 dark:text-neutral-400 mb-1"
                          >
                            Priority
                          </label>
                          <select
                            id="notice-priority"
                            value={newNoticePriority}
                            onChange={(e) =>
                              setNewNoticePriority(e.target.value as NoticePriority)
                            }
                            className="w-full h-10 px-3 rounded-lg border border-neutral-300 dark:border-white/15 bg-white dark:bg-[#100F14] text-xs text-neutral-900 dark:text-white"
                          >
                            <option value="Standard">Standard</option>
                            <option value="Priority">Priority</option>
                            <option value="Urgent">Urgent</option>
                          </select>
                        </div>
                        <div>
                          <label
                            htmlFor="notice-author"
                            className="block text-xs font-medium text-neutral-600 dark:text-neutral-400 mb-1"
                          >
                            Department / Author
                          </label>
                          <input
                            id="notice-author"
                            type="text"
                            value={newNoticeAuthor}
                            onChange={(e) => setNewNoticeAuthor(e.target.value)}
                            className="w-full h-10 px-3 rounded-lg border border-neutral-300 dark:border-white/15 bg-white dark:bg-[#100F14] text-xs text-neutral-900 dark:text-white"
                          />
                        </div>
                      </div>
                      <div>
                        <label
                          htmlFor="notice-body"
                          className="block text-xs font-medium text-neutral-600 dark:text-neutral-400 mb-1"
                        >
                          Message
                        </label>
                        <textarea
                          id="notice-body"
                          required
                          rows={4}
                          value={newNoticeBody}
                          onChange={(e) => setNewNoticeBody(e.target.value)}
                          placeholder="Write operational guidance for cabin crew and gate leads..."
                          className="w-full p-3 rounded-lg border border-neutral-300 dark:border-white/15 bg-white dark:bg-[#100F14] text-xs text-neutral-900 dark:text-white"
                        />
                      </div>
                      <button
                        type="submit"
                        className="w-full py-2.5 rounded-lg emirates-gradient-red text-white text-xs font-semibold hover:brightness-110 transition-all cursor-pointer"
                      >
                        Publish Notice
                      </button>
                    </form>

                    <div className="xl:col-span-7 space-y-3">
                      {notices.length === 0 ? (
                        <div className="p-10 text-center rounded-xl border border-neutral-200 dark:border-white/10 text-xs text-neutral-500 dark:text-neutral-400">
                          No active staff notices. Use the form to post an operational bulletin.
                        </div>
                      ) : (
                        notices.map((notice) => (
                          <article
                            key={notice.id}
                            className="p-5 rounded-xl border border-neutral-200 dark:border-white/10 bg-white dark:bg-[#18171E] space-y-2"
                          >
                            <div className="flex items-start justify-between gap-3">
                              <div className="text-[11px] text-neutral-500 dark:text-neutral-400 tabular-nums">
                                <span
                                  className={
                                    notice.priority === 'Urgent'
                                      ? 'font-semibold text-red-600 dark:text-red-400'
                                      : notice.priority === 'Priority'
                                      ? 'font-semibold text-amber-700 dark:text-amber-400'
                                      : 'font-semibold text-neutral-700 dark:text-neutral-300'
                                  }
                                >
                                  {notice.priority}
                                </span>
                                <span aria-hidden="true" className="mx-1.5">
                                  ·
                                </span>
                                <span>{notice.author}</span>
                                <span aria-hidden="true" className="mx-1.5">
                                  ·
                                </span>
                                <span>{notice.createdAt}</span>
                              </div>
                              <button
                                type="button"
                                onClick={() => handleDeleteNotice(notice.id)}
                                aria-label={`Delete notice ${notice.title}`}
                                className="text-neutral-400 hover:text-red-600 dark:hover:text-red-400 cursor-pointer"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                            <h3 className="font-serif text-lg font-semibold text-neutral-900 dark:text-white">
                              {notice.title}
                            </h3>
                            <p className="text-xs sm:text-sm text-neutral-600 dark:text-neutral-300 leading-relaxed">
                              {notice.body}
                            </p>
                          </article>
                        ))
                      )}
                    </div>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>

      {/* Modal: Schedule New Flight */}
      {showFlightModal && (
        <div
          className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="schedule-flight-title"
        >
          <div className="w-full max-w-md rounded-xl overflow-hidden bg-white dark:bg-[#17161B] border border-neutral-200 dark:border-white/15 shadow-2xl">
            <div className="emirates-gradient-red p-5 text-white flex items-center justify-between">
              <h3 id="schedule-flight-title" className="font-serif text-xl font-semibold">
                Schedule New Flight
              </h3>
              <button
                type="button"
                onClick={() => setShowFlightModal(false)}
                aria-label="Close modal"
                className="cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleCreateFlight} className="p-6 space-y-4 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-medium text-neutral-600 dark:text-neutral-400 mb-1">
                    Flight Number
                  </label>
                  <input
                    type="text"
                    required
                    value={newFlightNo}
                    onChange={(e) => setNewFlightNo(e.target.value)}
                    className="w-full h-10 px-3 rounded-lg border border-neutral-300 dark:border-white/15 bg-white dark:bg-[#100F14] font-mono uppercase text-neutral-900 dark:text-white"
                  />
                </div>
                <div>
                  <label className="block font-medium text-neutral-600 dark:text-neutral-400 mb-1">
                    Gate
                  </label>
                  <input
                    type="text"
                    required
                    value={newGate}
                    onChange={(e) => setNewGate(e.target.value)}
                    className="w-full h-10 px-3 rounded-lg border border-neutral-300 dark:border-white/15 bg-white dark:bg-[#100F14] font-mono uppercase text-neutral-900 dark:text-white"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-medium text-neutral-600 dark:text-neutral-400 mb-1">
                    Origin
                  </label>
                  <select
                    value={newFrom}
                    onChange={(e) => setNewFrom(e.target.value)}
                    className="w-full h-10 px-2.5 rounded-lg border border-neutral-300 dark:border-white/15 bg-white dark:bg-[#100F14] text-neutral-900 dark:text-white"
                  >
                    {AIRPORTS.map((a) => (
                      <option key={a.code} value={a.code}>
                        {a.city} ({a.code})
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block font-medium text-neutral-600 dark:text-neutral-400 mb-1">
                    Destination
                  </label>
                  <select
                    value={newTo}
                    onChange={(e) => setNewTo(e.target.value)}
                    className="w-full h-10 px-2.5 rounded-lg border border-neutral-300 dark:border-white/15 bg-white dark:bg-[#100F14] text-neutral-900 dark:text-white"
                  >
                    {AIRPORTS.map((a) => (
                      <option key={a.code} value={a.code}>
                        {a.city} ({a.code})
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-medium text-neutral-600 dark:text-neutral-400 mb-1">
                    Departure (UTC)
                  </label>
                  <input
                    type="text"
                    required
                    value={newDepart}
                    onChange={(e) => setNewDepart(e.target.value)}
                    className="w-full h-10 px-3 rounded-lg border border-neutral-300 dark:border-white/15 bg-white dark:bg-[#100F14] font-mono text-neutral-900 dark:text-white"
                  />
                </div>
                <div>
                  <label className="block font-medium text-neutral-600 dark:text-neutral-400 mb-1">
                    Arrival (UTC)
                  </label>
                  <input
                    type="text"
                    required
                    value={newArrive}
                    onChange={(e) => setNewArrive(e.target.value)}
                    className="w-full h-10 px-3 rounded-lg border border-neutral-300 dark:border-white/15 bg-white dark:bg-[#100F14] font-mono text-neutral-900 dark:text-white"
                  />
                </div>
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowFlightModal(false)}
                  className="px-4 py-2.5 rounded-lg border border-neutral-300 dark:border-white/15 text-neutral-700 dark:text-neutral-300 font-semibold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-lg emirates-gradient-red text-white font-semibold cursor-pointer"
                >
                  Dispatch Flight
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal: Add Crew Member */}
      {showCrewModal && (
        <div
          className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="add-crew-title"
        >
          <div className="w-full max-w-md rounded-xl overflow-hidden bg-white dark:bg-[#17161B] border border-neutral-200 dark:border-white/15 shadow-2xl">
            <div className="emirates-gradient-red p-5 text-white flex items-center justify-between">
              <h3 id="add-crew-title" className="font-serif text-xl font-semibold">
                Add Crew Member
              </h3>
              <button
                type="button"
                onClick={() => setShowCrewModal(false)}
                aria-label="Close modal"
                className="cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleAddCrew} className="p-6 space-y-4 text-xs">
              <div>
                <label className="block font-medium text-neutral-600 dark:text-neutral-400 mb-1">
                  Full Name / Username
                </label>
                <input
                  type="text"
                  required
                  value={newCrewName}
                  onChange={(e) => setNewCrewName(e.target.value)}
                  placeholder="e.g. Nadia Al-Farsi"
                  className="w-full h-10 px-3 rounded-lg border border-neutral-300 dark:border-white/15 bg-white dark:bg-[#100F14] text-neutral-900 dark:text-white"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-medium text-neutral-600 dark:text-neutral-400 mb-1">
                    Role Title
                  </label>
                  <input
                    type="text"
                    required
                    value={newCrewRole}
                    onChange={(e) => setNewCrewRole(e.target.value)}
                    placeholder="e.g. Cabin Purser"
                    className="w-full h-10 px-3 rounded-lg border border-neutral-300 dark:border-white/15 bg-white dark:bg-[#100F14] text-neutral-900 dark:text-white"
                  />
                </div>
                <div>
                  <label className="block font-medium text-neutral-600 dark:text-neutral-400 mb-1">
                    Callsign
                  </label>
                  <input
                    type="text"
                    value={newCrewCallsign}
                    onChange={(e) => setNewCrewCallsign(e.target.value)}
                    placeholder="EKP-CC-24"
                    className="w-full h-10 px-3 rounded-lg border border-neutral-300 dark:border-white/15 bg-white dark:bg-[#100F14] font-mono uppercase text-neutral-900 dark:text-white"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-medium text-neutral-600 dark:text-neutral-400 mb-1">
                    Department
                  </label>
                  <select
                    value={newCrewDept}
                    onChange={(e) => setNewCrewDept(e.target.value as CrewDepartment)}
                    className="w-full h-10 px-2.5 rounded-lg border border-neutral-300 dark:border-white/15 bg-white dark:bg-[#100F14] text-neutral-900 dark:text-white"
                  >
                    {CREW_DEPARTMENTS.map((d) => (
                      <option key={d} value={d}>
                        {d}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block font-medium text-neutral-600 dark:text-neutral-400 mb-1">
                    Home Base
                  </label>
                  <select
                    value={newCrewBase}
                    onChange={(e) => setNewCrewBase(e.target.value)}
                    className="w-full h-10 px-2.5 rounded-lg border border-neutral-300 dark:border-white/15 bg-white dark:bg-[#100F14] text-neutral-900 dark:text-white"
                  >
                    {AIRPORTS.map((a) => (
                      <option key={a.code} value={a.code}>
                        {a.city} ({a.code})
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowCrewModal(false)}
                  className="px-4 py-2.5 rounded-lg border border-neutral-300 dark:border-white/15 text-neutral-700 dark:text-neutral-300 font-semibold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-lg emirates-gradient-red text-white font-semibold cursor-pointer"
                >
                  Save to Roster
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
