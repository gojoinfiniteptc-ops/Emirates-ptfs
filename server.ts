import 'dotenv/config';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express, { type Request, type Response, type NextFunction } from 'express';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const IS_PROD = process.env.NODE_ENV === 'production';

// Ephemeral in-memory fallback signing key if STAFF_SESSION_SECRET is not set
const SESSION_SIGNING_SECRET =
  process.env.STAFF_SESSION_SECRET && process.env.STAFF_SESSION_SECRET.trim().length >= 16
    ? process.env.STAFF_SESSION_SECRET.trim()
    : crypto.randomBytes(32).toString('hex');

const SESSION_TTL_MS = 1000 * 60 * 60 * 8; // 8 hours
const activeSessions = new Map<string, { issuedAt: number; expiresAt: number }>();

// One-time first-run claimed scrypt credential (used only when process.env.STAFF_DASHBOARD_PASSCODE is unset)
let claimedPasscodeRecord: { salt: string; hashHex: string } | null = null;

// Basic per-IP login rate limiter
const loginAttempts = new Map<string, { count: number; resetAt: number }>();
const MAX_LOGIN_ATTEMPTS = 8;
const RATE_WINDOW_MS = 1000 * 60 * 5;

function getEnvPasscode(): string {
  return (process.env.STAFF_DASHBOARD_PASSCODE || '').trim();
}

function hashSha256Buffer(value: string): Buffer {
  return crypto.createHash('sha256').update(value, 'utf8').digest();
}

function timingSafeCompareStrings(a: string, b: string): boolean {
  const bufA = hashSha256Buffer(a);
  const bufB = hashSha256Buffer(b);
  return crypto.timingSafeEqual(bufA, bufB);
}

function hashPasscodeScrypt(passcode: string, saltHex: string): string {
  return crypto.scryptSync(passcode, saltHex, 64).toString('hex');
}

function verifyPasscode(candidate: string): boolean {
  const envPasscode = getEnvPasscode();
  if (envPasscode.length > 0) {
    return timingSafeCompareStrings(candidate, envPasscode);
  }
  if (!claimedPasscodeRecord) {
    return false;
  }
  const derivedHex = hashPasscodeScrypt(candidate, claimedPasscodeRecord.salt);
  const derivedBuf = Buffer.from(derivedHex, 'hex');
  const storedBuf = Buffer.from(claimedPasscodeRecord.hashHex, 'hex');
  if (derivedBuf.length !== storedBuf.length) return false;
  return crypto.timingSafeEqual(derivedBuf, storedBuf);
}

function issueSessionToken(): string {
  const sessionId = crypto.randomBytes(24).toString('base64url');
  const issuedAt = Date.now();
  const expiresAt = issuedAt + SESSION_TTL_MS;
  const payload = `${sessionId}.${expiresAt}`;
  const sig = crypto
    .createHmac('sha256', SESSION_SIGNING_SECRET)
    .update(payload)
    .digest('base64url');
  activeSessions.set(sessionId, { issuedAt, expiresAt });
  return `${payload}.${sig}`;
}

function verifySessionToken(token: string | undefined): { valid: boolean; sessionId?: string } {
  if (!token) return { valid: false };
  const parts = token.split('.');
  if (parts.length !== 3) return { valid: false };
  const [sessionId, expiresRaw, sig] = parts;
  const expiresAt = Number(expiresRaw);
  if (!sessionId || !Number.isFinite(expiresAt) || Date.now() > expiresAt) {
    if (sessionId) activeSessions.delete(sessionId);
    return { valid: false };
  }
  const payload = `${sessionId}.${expiresRaw}`;
  const expectedSig = crypto
    .createHmac('sha256', SESSION_SIGNING_SECRET)
    .update(payload)
    .digest('base64url');
  const sigBuf = Buffer.from(sig);
  const expBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
    return { valid: false };
  }
  const stored = activeSessions.get(sessionId);
  if (!stored || Date.now() > stored.expiresAt) {
    activeSessions.delete(sessionId);
    return { valid: false };
  }
  return { valid: true, sessionId };
}

function extractBearerToken(req: Request): string | undefined {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) return undefined;
  return authHeader.slice(7).trim();
}

function requireStaffAuth(req: Request, res: Response, next: NextFunction): void {
  const token = extractBearerToken(req);
  const check = verifySessionToken(token);
  if (!check.valid) {
    res.status(401).json({ error: 'Unauthorized. Please sign in with the staff passcode.' });
    return;
  }
  next();
}

function checkRateLimit(ip: string): { allowed: boolean; retryAfterSec?: number } {
  const now = Date.now();
  const entry = loginAttempts.get(ip);
  if (!entry || now > entry.resetAt) {
    loginAttempts.set(ip, { count: 1, resetAt: now + RATE_WINDOW_MS });
    return { allowed: true };
  }
  if (entry.count >= MAX_LOGIN_ATTEMPTS) {
    return { allowed: false, retryAfterSec: Math.ceil((entry.resetAt - now) / 1000) };
  }
  entry.count += 1;
  return { allowed: true };
}

// Operational Server-Side State (Flights, Crew Roster, Staff Notices — Zero Fleet Specs)
type FlightStatus = 'Scheduled' | 'Check-In Open' | 'Boarding' | 'On Time' | 'Departed' | 'Delayed';
type CrewDepartment = 'Cabin Crew' | 'Flight Operations' | 'Ground Services' | 'Community & Events';
type CrewStatus = 'On Duty' | 'In Flight' | 'Standby' | 'Off Duty';
type NoticePriority = 'Standard' | 'Priority' | 'Urgent';

interface StaffFlight {
  flightNo: string;
  from: string;
  to: string;
  departTime: string;
  arriveTime: string;
  duration: string;
  gate: string;
  terminal: string;
  status: FlightStatus;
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

const VALID_FLIGHT_STATUSES = new Set<FlightStatus>([
  'Scheduled',
  'Check-In Open',
  'Boarding',
  'On Time',
  'Departed',
  'Delayed',
]);
const VALID_DEPARTMENTS = new Set<CrewDepartment>([
  'Cabin Crew',
  'Flight Operations',
  'Ground Services',
  'Community & Events',
]);
const VALID_CREW_STATUSES = new Set<CrewStatus>(['On Duty', 'In Flight', 'Standby', 'Off Duty']);
const VALID_PRIORITIES = new Set<NoticePriority>(['Standard', 'Priority', 'Urgent']);

let staffFlights: StaffFlight[] = [
  { flightNo: 'EKP 001', from: 'DXB', to: 'LHR', departTime: '07:45 UTC', arriveTime: '15:15 UTC', duration: '7h 30m', gate: 'A11', terminal: 'Terminal 3', status: 'Check-In Open', baseMiles: 3450 },
  { flightNo: 'EKP 201', from: 'DXB', to: 'JFK', departTime: '08:30 UTC', arriveTime: '22:45 UTC', duration: '14h 15m', gate: 'A02', terminal: 'Terminal 3', status: 'Boarding', baseMiles: 6850 },
  { flightNo: 'EKP 073', from: 'DXB', to: 'CDG', departTime: '09:15 UTC', arriveTime: '16:30 UTC', duration: '7h 15m', gate: 'B08', terminal: 'Terminal 3', status: 'On Time', baseMiles: 3300 },
  { flightNo: 'EKP 312', from: 'DXB', to: 'HND', departTime: '11:20 UTC', arriveTime: '21:00 UTC', duration: '9h 40m', gate: 'A06', terminal: 'Terminal 3', status: 'On Time', baseMiles: 4950 },
  { flightNo: 'EKP 414', from: 'DXB', to: 'SYD', departTime: '14:10 UTC', arriveTime: '04:05 UTC', duration: '13h 55m', gate: 'C04', terminal: 'Terminal 3', status: 'Scheduled', baseMiles: 7500 },
  { flightNo: 'EKP 354', from: 'DXB', to: 'SIN', departTime: '15:30 UTC', arriveTime: '22:55 UTC', duration: '7h 25m', gate: 'B14', terminal: 'Terminal 3', status: 'Scheduled', baseMiles: 3650 },
  { flightNo: 'EKP 815', from: 'DXB', to: 'RUH', departTime: '16:40 UTC', arriveTime: '18:35 UTC', duration: '1h 55m', gate: 'C12', terminal: 'Terminal 3', status: 'Check-In Open', baseMiles: 1200 },
  { flightNo: 'EKP 500', from: 'DXB', to: 'BOM', departTime: '18:05 UTC', arriveTime: '21:15 UTC', duration: '3h 10m', gate: 'B03', terminal: 'Terminal 3', status: 'On Time', baseMiles: 1750 },
  { flightNo: 'EKP 763', from: 'DXB', to: 'JNB', departTime: '19:45 UTC', arriveTime: '03:55 UTC', duration: '8h 10m', gate: 'A16', terminal: 'Terminal 3', status: 'Scheduled', baseMiles: 4000 },
  { flightNo: 'EKP 261', from: 'DXB', to: 'GRU', departTime: '21:00 UTC', arriveTime: '12:15 UTC', duration: '15h 15m', gate: 'A04', terminal: 'Terminal 3', status: 'Scheduled', baseMiles: 7600 },
];

let crewRoster: CrewMember[] = [
  { id: 'cr-1', name: 'Capt. Tariq Al-Hashimi', callsign: 'EKP-CAPT-01', role: 'Chief Training Captain', department: 'Flight Operations', base: 'DXB', status: 'On Duty' },
  { id: 'cr-2', name: 'Amira Haddad', callsign: 'EKP-PUR-04', role: 'Senior Cabin Purser', department: 'Cabin Crew', base: 'DXB', status: 'In Flight' },
  { id: 'cr-3', name: 'Liam Gallagher', callsign: 'EKP-FO-12', role: 'Senior First Officer', department: 'Flight Operations', base: 'LHR', status: 'In Flight' },
  { id: 'cr-4', name: 'Priya Nair', callsign: 'EKP-GND-07', role: 'Terminal 3 Gate Lead', department: 'Ground Services', base: 'DXB', status: 'On Duty' },
  { id: 'cr-5', name: 'Kenji Takahashi', callsign: 'EKP-CC-19', role: 'First Class Cabin Host', department: 'Cabin Crew', base: 'HND', status: 'Standby' },
  { id: 'cr-6', name: 'Sofia Morales', callsign: 'EKP-EVT-03', role: 'Global Events Coordinator', department: 'Community & Events', base: 'MAD', status: 'On Duty' },
];

let staffNotices: StaffNotice[] = [
  {
    id: 'nt-1',
    title: 'Terminal 3 Peak Wave Gate Briefing',
    body: 'Concourse A gates A02 through A16 are assigned to long-haul Europe and Americas departures. Please open boarding channels on Discord 20 minutes prior to pushback.',
    priority: 'Priority',
    author: 'Operations Control (DXB)',
    createdAt: '2026-12-08 05:10 UTC',
  },
  {
    id: 'nt-2',
    title: 'Weekend Global Fly-In Roster Confirmation',
    body: 'Cabin Crew and Ground Services leads should confirm availability for Saturday Dubai-to-London and Dubai-to-Tokyo rotations before Friday 18:00 UTC.',
    priority: 'Standard',
    author: 'Crew Scheduling',
    createdAt: '2026-12-07 22:30 UTC',
  },
];

function cleanText(value: unknown, maxLen: number): string {
  if (typeof value !== 'string') return '';
  return value.trim().slice(0, maxLen);
}

async function createServer() {
  const app = express();
  app.use(express.json({ limit: '100kb' }));

  // Public read-only live flight schedule for the website Booking Widget
  app.get('/api/flights', (_req, res) => {
    res.json({ flights: staffFlights });
  });

  // Staff Auth Status (safe metadata only — never exposes passcode or hashes)
  app.get('/api/staff/status', (req, res) => {
    const envConfigured = getEnvPasscode().length > 0;
    const needsSetup = !envConfigured && claimedPasscodeRecord === null;
    const token = extractBearerToken(req);
    const sessionCheck = verifySessionToken(token);
    res.json({
      configured: envConfigured || claimedPasscodeRecord !== null,
      envConfigured,
      needsSetup,
      authenticated: sessionCheck.valid,
    });
  });

  // One-Time First-Run Passcode Setup (only active when STAFF_DASHBOARD_PASSCODE is unset and unclaimed)
  app.post('/api/staff/setup', (req, res) => {
    if (getEnvPasscode().length > 0 || claimedPasscodeRecord !== null) {
      res.status(409).json({
        error: 'Staff passcode is already configured. Please sign in using your passcode.',
      });
      return;
    }
    const passcode = cleanText(req.body?.passcode, 128);
    if (passcode.length < 8) {
      res.status(400).json({ error: 'Passcode must be at least 8 characters long.' });
      return;
    }
    const salt = crypto.randomBytes(16).toString('hex');
    const hashHex = hashPasscodeScrypt(passcode, salt);
    claimedPasscodeRecord = { salt, hashHex };
    const token = issueSessionToken();
    res.status(201).json({ token, message: 'Staff passcode activated for this session.' });
  });

  // Staff Passcode Sign-In
  app.post('/api/staff/login', (req, res) => {
    const clientIp = req.ip || req.socket.remoteAddress || 'unknown';
    const rate = checkRateLimit(clientIp);
    if (!rate.allowed) {
      res.status(429).json({
        error: `Too many sign-in attempts. Please wait ${rate.retryAfterSec}s before trying again.`,
      });
      return;
    }

    if (getEnvPasscode().length === 0 && claimedPasscodeRecord === null) {
      res.status(400).json({
        error: 'Staff passcode has not been set up yet. Complete first-run setup first.',
      });
      return;
    }

    const passcode = cleanText(req.body?.passcode, 128);
    if (!passcode || !verifyPasscode(passcode)) {
      res.status(401).json({ error: 'Invalid staff passcode. Access denied.' });
      return;
    }

    loginAttempts.delete(clientIp);
    const token = issueSessionToken();
    res.json({ token });
  });

  // Staff Sign-Out
  app.post('/api/staff/logout', (req, res) => {
    const token = extractBearerToken(req);
    const check = verifySessionToken(token);
    if (check.sessionId) {
      activeSessions.delete(check.sessionId);
    }
    res.json({ ok: true });
  });

  // Protected Overview
  app.get('/api/staff/overview', requireStaffAuth, (_req, res) => {
    res.json({
      flights: staffFlights,
      crew: crewRoster,
      notices: staffNotices,
    });
  });

  // Protected: Schedule New Flight
  app.post('/api/staff/flights', requireStaffAuth, (req, res) => {
    const flightNo = cleanText(req.body?.flightNo, 16).toUpperCase();
    const from = cleanText(req.body?.from, 4).toUpperCase();
    const to = cleanText(req.body?.to, 4).toUpperCase();
    const departTime = cleanText(req.body?.departTime, 20) || '12:00 UTC';
    const arriveTime = cleanText(req.body?.arriveTime, 20) || '19:30 UTC';
    const duration = cleanText(req.body?.duration, 20) || '7h 30m';
    const gate = cleanText(req.body?.gate, 10).toUpperCase() || 'A05';
    const terminal = cleanText(req.body?.terminal, 30) || 'Terminal 3';
    const statusRaw = cleanText(req.body?.status, 20) as FlightStatus;
    const status: FlightStatus = VALID_FLIGHT_STATUSES.has(statusRaw) ? statusRaw : 'Scheduled';
    const baseMiles = Number.isFinite(Number(req.body?.baseMiles))
      ? Math.max(500, Math.min(20000, Math.round(Number(req.body.baseMiles))))
      : 3200;

    if (!flightNo || !/^[A-Z0-9 -]{3,16}$/.test(flightNo)) {
      res.status(400).json({ error: 'Enter a valid flight number (e.g. EKP 404).' });
      return;
    }
    if (!/^[A-Z]{3}$/.test(from) || !/^[A-Z]{3}$/.test(to) || from === to) {
      res.status(400).json({ error: 'Origin and destination must be distinct 3-letter IATA codes.' });
      return;
    }
    if (staffFlights.some((f) => f.flightNo === flightNo)) {
      res.status(409).json({ error: `Flight ${flightNo} is already on the dispatch board.` });
      return;
    }

    const created: StaffFlight = {
      flightNo,
      from,
      to,
      departTime,
      arriveTime,
      duration,
      gate,
      terminal,
      status,
      baseMiles,
    };
    staffFlights = [created, ...staffFlights];
    res.status(201).json({ flight: created, flights: staffFlights });
  });

  // Protected: Update Flight Status or Gate
  app.patch('/api/staff/flights/:flightNo', requireStaffAuth, (req, res) => {
    const targetNo = decodeURIComponent(req.params.flightNo).trim().toUpperCase();
    const index = staffFlights.findIndex((f) => f.flightNo.toUpperCase() === targetNo);
    if (index === -1) {
      res.status(404).json({ error: 'Flight not found.' });
      return;
    }

    const updated = { ...staffFlights[index] };
    if (req.body?.status !== undefined) {
      const nextStatus = cleanText(req.body.status, 20) as FlightStatus;
      if (!VALID_FLIGHT_STATUSES.has(nextStatus)) {
        res.status(400).json({ error: 'Invalid flight status.' });
        return;
      }
      updated.status = nextStatus;
    }
    if (req.body?.gate !== undefined) {
      const nextGate = cleanText(req.body.gate, 10).toUpperCase();
      if (!nextGate) {
        res.status(400).json({ error: 'Gate cannot be empty.' });
        return;
      }
      updated.gate = nextGate;
    }

    staffFlights[index] = updated;
    res.json({ flight: updated, flights: staffFlights });
  });

  // Protected: Delete Flight
  app.delete('/api/staff/flights/:flightNo', requireStaffAuth, (req, res) => {
    const targetNo = decodeURIComponent(req.params.flightNo).trim().toUpperCase();
    const prevLen = staffFlights.length;
    staffFlights = staffFlights.filter((f) => f.flightNo.toUpperCase() !== targetNo);
    if (staffFlights.length === prevLen) {
      res.status(404).json({ error: 'Flight not found.' });
      return;
    }
    res.json({ flights: staffFlights });
  });

  // Protected: Add Crew Member
  app.post('/api/staff/crew', requireStaffAuth, (req, res) => {
    const name = cleanText(req.body?.name, 60);
    const callsign = cleanText(req.body?.callsign, 24).toUpperCase();
    const role = cleanText(req.body?.role, 50);
    const department = cleanText(req.body?.department, 30) as CrewDepartment;
    const base = cleanText(req.body?.base, 4).toUpperCase() || 'DXB';
    const statusRaw = cleanText(req.body?.status, 20) as CrewStatus;
    const status: CrewStatus = VALID_CREW_STATUSES.has(statusRaw) ? statusRaw : 'On Duty';

    if (!name || !role || !VALID_DEPARTMENTS.has(department)) {
      res.status(400).json({ error: 'Provide a valid crew name, role, and department.' });
      return;
    }

    const member: CrewMember = {
      id: `cr-${crypto.randomBytes(4).toString('hex')}`,
      name,
      callsign: callsign || `EKP-${Math.floor(100 + Math.random() * 899)}`,
      role,
      department,
      base: /^[A-Z]{3}$/.test(base) ? base : 'DXB',
      status,
    };
    crewRoster = [member, ...crewRoster];
    res.status(201).json({ member, crew: crewRoster });
  });

  // Protected: Update Crew Status
  app.patch('/api/staff/crew/:id', requireStaffAuth, (req, res) => {
    const id = cleanText(req.params.id, 40);
    const index = crewRoster.findIndex((c) => c.id === id);
    if (index === -1) {
      res.status(404).json({ error: 'Crew member not found.' });
      return;
    }
    const nextStatus = cleanText(req.body?.status, 20) as CrewStatus;
    if (!VALID_CREW_STATUSES.has(nextStatus)) {
      res.status(400).json({ error: 'Invalid crew duty status.' });
      return;
    }
    crewRoster[index] = { ...crewRoster[index], status: nextStatus };
    res.json({ member: crewRoster[index], crew: crewRoster });
  });

  // Protected: Publish Staff Notice
  app.post('/api/staff/announcements', requireStaffAuth, (req, res) => {
    const title = cleanText(req.body?.title, 100);
    const body = cleanText(req.body?.body, 600);
    const author = cleanText(req.body?.author, 50) || 'Operations Control';
    const priorityRaw = cleanText(req.body?.priority, 20) as NoticePriority;
    const priority: NoticePriority = VALID_PRIORITIES.has(priorityRaw) ? priorityRaw : 'Standard';

    if (!title || !body) {
      res.status(400).json({ error: 'Both a notice title and message are required.' });
      return;
    }

    const now = new Date();
    const stamp = `${now.toISOString().slice(0, 16).replace('T', ' ')} UTC`;
    const notice: StaffNotice = {
      id: `nt-${crypto.randomBytes(4).toString('hex')}`,
      title,
      body,
      priority,
      author,
      createdAt: stamp,
    };
    staffNotices = [notice, ...staffNotices];
    res.status(201).json({ notice, notices: staffNotices });
  });

  // Protected: Delete Staff Notice
  app.delete('/api/staff/announcements/:id', requireStaffAuth, (req, res) => {
    const id = cleanText(req.params.id, 40);
    const prevLen = staffNotices.length;
    staffNotices = staffNotices.filter((n) => n.id !== id);
    if (staffNotices.length === prevLen) {
      res.status(404).json({ error: 'Notice not found.' });
      return;
    }
    res.json({ notices: staffNotices });
  });

  // Mount Vite Dev Middleware or Static Production Build
  if (!IS_PROD) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      const indexFile = path.join(distDir, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send('Build not found');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Emirates PTFS server running on http://0.0.0.0:${PORT}`);
  });
}

createServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
