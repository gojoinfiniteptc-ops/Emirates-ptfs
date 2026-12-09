import { useState, useEffect } from 'react';
import {
  Search,
  PlaneTakeoff,
  Clock,
  CheckCircle2,
  ArrowRight,
  X,
  ExternalLink,
  ArrowLeftRight,
} from 'lucide-react';
import {
  AIRPORTS,
  BookingRecord,
  CABIN_OFFERINGS,
  CabinClass,
  SCHEDULED_FLIGHTS,
  ScheduledFlight,
} from '../data/airlineData';
import { ASSETS, DISCORD_URL } from '../data/assets';
import { TranslationBundle } from '../data/translations';
import { SafeImage } from './SafeImage';

import { formatDuration } from '../data/worldDestinations';

interface BookingWidgetProps {
  t: TranslationBundle;
  bookings: BookingRecord[];
  scheduledFlights?: ScheduledFlight[];
  onCreateBooking: (booking: BookingRecord) => void;
  onCheckInBooking: (reference: string, seat: string) => void;
  prefillFrom?: string | null;
  prefillTo?: string | null;
}

type WidgetTab = 'search' | 'manage' | 'status' | 'checkin';

export function BookingWidget({
  t,
  bookings,
  scheduledFlights,
  onCreateBooking,
  onCheckInBooking,
  prefillFrom,
  prefillTo,
}: BookingWidgetProps) {
  const activeSchedule =
    scheduledFlights && scheduledFlights.length > 0 ? scheduledFlights : SCHEDULED_FLIGHTS;
  const [activeTab, setActiveTab] = useState<WidgetTab>('search');
  const [fromCode, setFromCode] = useState('DXB');
  const [toCode, setToCode] = useState('LHR');
  const [departDate, setDepartDate] = useState('2026-12-12');
  const [cabin, setCabin] = useState<CabinClass>('Business Class');
  const [passengers, setPassengers] = useState(1);
  const [passengerName, setPassengerName] = useState('');
  const [hasSearched, setHasSearched] = useState(false);

  // Manage & Check-in state
  const [lookupRef, setLookupRef] = useState('EKP-2026');
  const [foundBooking, setFoundBooking] = useState<BookingRecord | null>(null);
  const [lookupError, setLookupError] = useState('');
  const [selectedSeatPref, setSelectedSeatPref] = useState('4A (Window Suite)');

  // Flight Status filter
  const [statusQuery, setStatusQuery] = useState('');

  // Active boarding pass modal
  const [activeBoardingPass, setActiveBoardingPass] = useState<BookingRecord | null>(null);

  useEffect(() => {
    if (prefillFrom) {
      setFromCode(prefillFrom);
    }
    if (prefillTo) {
      setToCode(prefillTo);
      setActiveTab('search');
      setHasSearched(true);
    }
  }, [prefillFrom, prefillTo]);

  const matchedFlights = activeSchedule.filter(
    (f) => f.from === fromCode && f.to === toCode
  );

  const generatedFlights: ScheduledFlight[] = (() => {
    if (matchedFlights.length > 0) return matchedFlights;
    const orig = AIRPORTS.find((a) => a.code === fromCode);
    const dest = AIRPORTS.find((a) => a.code === toCode);
    if (!orig || !dest || orig.code === dest.code) return activeSchedule.slice(0, 3);

    const totalMins =
      (orig.code === 'DXB' ? 0 : orig.flightMinutes) +
      (dest.code === 'DXB' ? 0 : dest.flightMinutes);
    const totalMiles =
      (orig.code === 'DXB' ? 0 : orig.milesFromHub) +
      (dest.code === 'DXB' ? 0 : dest.milesFromHub);
    const viaHub = orig.code !== 'DXB' && dest.code !== 'DXB';
    const durationLabel = `${formatDuration(totalMins)}${viaHub ? ' (via DXB)' : ''}`;
    const codeSeed = (orig.code.charCodeAt(0) + dest.code.charCodeAt(1) + dest.code.charCodeAt(2)) % 700;

    return [
      {
        flightNo: `EKP ${String(100 + codeSeed).padStart(3, '0')}`,
        from: orig.code,
        to: dest.code,
        departTime: '08:25 UTC',
        arriveTime: viaHub ? 'Next Day' : '16:10 UTC',
        duration: durationLabel,
        gate: 'A09',
        terminal: orig.code === 'DXB' ? 'Terminal 3' : 'International',
        status: 'Check-In Open',
        baseMiles: Math.max(900, totalMiles),
      },
      {
        flightNo: `EKP ${String(204 + codeSeed).padStart(3, '0')}`,
        from: orig.code,
        to: dest.code,
        departTime: '20:40 UTC',
        arriveTime: viaHub ? 'Next Day' : '04:25 UTC',
        duration: durationLabel,
        gate: 'B14',
        terminal: orig.code === 'DXB' ? 'Terminal 3' : 'International',
        status: 'Scheduled',
        baseMiles: Math.max(900, totalMiles),
      },
    ];
  })();

  const displayFlights = generatedFlights;

  const handleSwapAirports = () => {
    const prevFrom = fromCode;
    setFromCode(toCode);
    setToCode(prevFrom);
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setHasSearched(true);
  };

  const handleReserveFlight = (flight: ScheduledFlight) => {
    const cabinObj = CABIN_OFFERINGS.find((c) => c.id === cabin);
    const multiplier = cabinObj ? cabinObj.multiplier : 1;
    const randomNum = Math.floor(1000 + Math.random() * 8999);
    const ref = `EKP-${randomNum}`;
    const defaultSeat =
      cabin === 'First Class'
        ? '1A (Private Suite)'
        : cabin === 'Business Class'
        ? '7K (Window)'
        : cabin === 'Premium Economy'
        ? '18A (Forward)'
        : '32F (Window)';

    const record: BookingRecord = {
      reference: ref,
      passengerName: passengerName.trim() || 'Emirates PTFS Guest',
      flightNo: flight.flightNo,
      from: flight.from,
      to: flight.to,
      date: departDate,
      cabin,
      passengers,
      seat: defaultSeat,
      gate: flight.gate,
      milesEarned: Math.round(flight.baseMiles * multiplier),
      checkedIn: false,
    };
    onCreateBooking(record);
    setActiveBoardingPass(record);
    setLookupRef(ref);
  };

  const handleRetrieveBooking = (e: React.FormEvent) => {
    e.preventDefault();
    setLookupError('');
    const normalized = lookupRef.trim().toUpperCase();
    const match = bookings.find((b) => b.reference.toUpperCase() === normalized);
    if (match) {
      setFoundBooking(match);
    } else {
      setFoundBooking(null);
      setLookupError('No virtual booking found for that reference. Try EKP-2026 or book a flight.');
    }
  };

  const handleCompleteCheckIn = (e: React.FormEvent) => {
    e.preventDefault();
    setLookupError('');
    const normalized = lookupRef.trim().toUpperCase();
    const match = bookings.find((b) => b.reference.toUpperCase() === normalized);
    if (!match) {
      setLookupError('Enter a valid booking reference (try EKP-2026) to complete check-in.');
      return;
    }
    onCheckInBooking(match.reference, selectedSeatPref);
    const updated: BookingRecord = {
      ...match,
      seat: selectedSeatPref,
      checkedIn: true,
    };
    setFoundBooking(updated);
    setActiveBoardingPass(updated);
  };

  const filteredStatus = activeSchedule.filter((f) => {
    const q = statusQuery.trim().toLowerCase();
    if (!q) return true;
    return (
      f.flightNo.toLowerCase().includes(q) ||
      f.from.toLowerCase().includes(q) ||
      f.to.toLowerCase().includes(q) ||
      f.status.toLowerCase().includes(q)
    );
  });

  const tabs: { id: WidgetTab; label: string; icon: typeof Search }[] = [
    { id: 'search', label: t.booking.tabSearch, icon: Search },
    { id: 'manage', label: t.booking.tabManage, icon: PlaneTakeoff },
    { id: 'status', label: t.booking.tabStatus, icon: Clock },
    { id: 'checkin', label: t.booking.tabCheckIn, icon: CheckCircle2 },
  ];

  return (
    <section
      id="booking-widget"
      className="relative z-20 max-w-[1200px] mx-auto px-4 sm:px-6 -mt-12 sm:-mt-16"
    >
      <div className="rounded-xl bg-white dark:bg-[#17161B] border border-neutral-200/90 dark:border-white/10 shadow-2xl overflow-hidden">
        {/* Top Gradient Accent Hairline */}
        <div className="h-1 w-full bg-gradient-to-r from-[#D71921] via-[#C69C4E] to-[#8C0B12]" />

        {/* Emirates Signature 4-Tab Bar */}
        <div
          role="tablist"
          aria-label="Flight Services"
          className="grid grid-cols-2 md:grid-cols-4 border-b border-neutral-200 dark:border-white/10 bg-gradient-to-b from-neutral-50 to-white dark:from-[#1E1C22] dark:to-[#17161B]"
        >
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => {
                  setActiveTab(tab.id);
                  setLookupError('');
                }}
                className={`relative flex items-center justify-center gap-2.5 px-4 py-4 text-xs sm:text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                  isActive
                    ? 'text-[#D71921] dark:text-[#E6C987] bg-white dark:bg-[#17161B]'
                    : 'text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-white'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span>{tab.label}</span>
                {isActive && (
                  <span className="absolute bottom-0 inset-x-0 h-[3px] bg-gradient-to-r from-[#D71921] to-[#C69C4E]" />
                )}
              </button>
            );
          })}
        </div>

        {/* Tab Panel Body */}
        <div className="p-5 sm:p-7">
          {activeTab === 'search' && (
            <div>
              <form onSubmit={handleSearchSubmit} className="space-y-5">
                <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-end">
                  {/* Origin */}
                  <div className="md:col-span-3">
                    <label
                      htmlFor="from-airport"
                      className="block text-xs font-medium text-neutral-600 dark:text-neutral-400 mb-1.5"
                    >
                      {t.booking.from}
                    </label>
                    <select
                      id="from-airport"
                      value={fromCode}
                      onChange={(e) => setFromCode(e.target.value)}
                      className="w-full h-12 px-3.5 rounded-lg border border-neutral-300 dark:border-white/15 bg-white dark:bg-[#100F14] text-sm font-medium text-neutral-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#D71921]"
                    >
                      {AIRPORTS.map((a) => (
                        <option key={a.code} value={a.code}>
                          {a.city} ({a.code})
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Swap */}
                  <div className="md:col-span-1 flex justify-center">
                    <button
                      type="button"
                      onClick={handleSwapAirports}
                      aria-label="Swap departure and arrival airports"
                      className="w-10 h-10 rounded-full border border-neutral-300 dark:border-white/15 bg-neutral-50 dark:bg-white/5 hover:border-[#D71921] text-neutral-700 dark:text-neutral-200 flex items-center justify-center transition-colors cursor-pointer"
                    >
                      <ArrowLeftRight className="w-4 h-4" />
                    </button>
                  </div>

                  {/* Destination */}
                  <div className="md:col-span-3">
                    <label
                      htmlFor="to-airport"
                      className="block text-xs font-medium text-neutral-600 dark:text-neutral-400 mb-1.5"
                    >
                      {t.booking.to}
                    </label>
                    <select
                      id="to-airport"
                      value={toCode}
                      onChange={(e) => setToCode(e.target.value)}
                      className="w-full h-12 px-3.5 rounded-lg border border-neutral-300 dark:border-white/15 bg-white dark:bg-[#100F14] text-sm font-medium text-neutral-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#D71921]"
                    >
                      {AIRPORTS.map((a) => (
                        <option key={a.code} value={a.code}>
                          {a.city} ({a.code})
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Date */}
                  <div className="md:col-span-2">
                    <label
                      htmlFor="depart-date"
                      className="block text-xs font-medium text-neutral-600 dark:text-neutral-400 mb-1.5"
                    >
                      {t.booking.date}
                    </label>
                    <input
                      id="depart-date"
                      type="date"
                      value={departDate}
                      onChange={(e) => setDepartDate(e.target.value)}
                      className="w-full h-12 px-3 rounded-lg border border-neutral-300 dark:border-white/15 bg-white dark:bg-[#100F14] text-sm font-medium text-neutral-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#D71921] tabular-nums"
                    />
                  </div>

                  {/* Cabin */}
                  <div className="md:col-span-3">
                    <label
                      htmlFor="cabin-select"
                      className="block text-xs font-medium text-neutral-600 dark:text-neutral-400 mb-1.5"
                    >
                      {t.booking.cabin}
                    </label>
                    <select
                      id="cabin-select"
                      value={cabin}
                      onChange={(e) => setCabin(e.target.value as CabinClass)}
                      className="w-full h-12 px-3.5 rounded-lg border border-neutral-300 dark:border-white/15 bg-white dark:bg-[#100F14] text-sm font-medium text-neutral-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#D71921]"
                    >
                      <option value="First Class">First Class</option>
                      <option value="Business Class">Business Class</option>
                      <option value="Premium Economy">Premium Economy</option>
                      <option value="Economy">Economy</option>
                    </select>
                  </div>
                </div>

                {/* Second Row: Optional Passenger Name, Passengers Count & Submit CTA */}
                <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-end">
                  <div className="md:col-span-5">
                    <label
                      htmlFor="passenger-name"
                      className="block text-xs font-medium text-neutral-600 dark:text-neutral-400 mb-1.5"
                    >
                      Passenger Name (for Digital Boarding Pass)
                    </label>
                    <input
                      id="passenger-name"
                      type="text"
                      value={passengerName}
                      onChange={(e) => setPassengerName(e.target.value)}
                      placeholder="e.g. Alex Al-Mansoor"
                      className="w-full h-12 px-3.5 rounded-lg border border-neutral-300 dark:border-white/15 bg-white dark:bg-[#100F14] text-sm text-neutral-900 dark:text-white placeholder:text-neutral-400 focus:outline-none focus:ring-2 focus:ring-[#D71921]"
                    />
                  </div>

                  <div className="md:col-span-3">
                    <label
                      htmlFor="passengers-count"
                      className="block text-xs font-medium text-neutral-600 dark:text-neutral-400 mb-1.5"
                    >
                      {t.booking.passengers}
                    </label>
                    <select
                      id="passengers-count"
                      value={passengers}
                      onChange={(e) => setPassengers(Number(e.target.value))}
                      className="w-full h-12 px-3.5 rounded-lg border border-neutral-300 dark:border-white/15 bg-white dark:bg-[#100F14] text-sm font-medium text-neutral-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#D71921] tabular-nums"
                    >
                      {[1, 2, 3, 4, 5, 6].map((n) => (
                        <option key={n} value={n}>
                          {n} {n === 1 ? 'Passenger' : 'Passengers'}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="md:col-span-4">
                    <button
                      type="submit"
                      className="w-full h-12 px-6 rounded-lg emirates-gradient-red hover:brightness-110 text-white font-semibold text-sm flex items-center justify-center gap-2 shadow-md transition-all cursor-pointer"
                    >
                      <Search className="w-4 h-4" />
                      <span>{t.booking.searchBtn}</span>
                    </button>
                  </div>
                </div>
              </form>

              {/* Flight Search Results */}
              {hasSearched && (
                <div className="mt-7 pt-6 border-t border-neutral-200 dark:border-white/10">
                  <div className="flex flex-wrap items-baseline justify-between gap-2 mb-4">
                    <h3 className="font-serif text-xl font-semibold text-neutral-900 dark:text-white">
                      {t.booking.resultsTitle}
                    </h3>
                    {matchedFlights.length === 0 && (
                      <p className="text-xs text-neutral-500 dark:text-neutral-400">
                        {t.booking.noResults}
                      </p>
                    )}
                  </div>

                  <div className="space-y-3">
                    {displayFlights.map((flight) => {
                      const mult =
                        CABIN_OFFERINGS.find((c) => c.id === cabin)?.multiplier ?? 1;
                      const estMiles = Math.round(flight.baseMiles * mult);
                      return (
                        <div
                          key={flight.flightNo}
                          className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-4 rounded-lg bg-gradient-to-r from-[#FAF8F5] via-white to-[#FAF8F5] dark:from-[#1D1B21] dark:via-[#17161B] dark:to-[#1D1B21] border border-neutral-200 dark:border-white/10"
                        >
                          <div className="flex flex-wrap items-center gap-5">
                            <div>
                              <div className="font-mono text-sm font-semibold text-[#D71921] dark:text-[#E6C987] tabular-nums">
                                {flight.flightNo}
                              </div>
                              <div className="text-xs text-neutral-500 dark:text-neutral-400">
                                {flight.terminal} · Gate {flight.gate}
                              </div>
                            </div>

                            <div className="flex items-center gap-3">
                              <div>
                                <div className="font-mono text-base font-semibold text-neutral-900 dark:text-white tabular-nums">
                                  {flight.from}
                                </div>
                                <div className="text-xs text-neutral-500 dark:text-neutral-400 tabular-nums">
                                  {flight.departTime}
                                </div>
                              </div>
                              <ArrowRight className="w-4 h-4 text-[#C69C4E]" />
                              <div>
                                <div className="font-mono text-base font-semibold text-neutral-900 dark:text-white tabular-nums">
                                  {flight.to}
                                </div>
                                <div className="text-xs text-neutral-500 dark:text-neutral-400 tabular-nums">
                                  {flight.arriveTime}
                                </div>
                              </div>
                            </div>

                            <div className="text-xs text-neutral-600 dark:text-neutral-300 tabular-nums">
                              <span>{flight.duration}</span>
                              <span aria-hidden="true" className="mx-2 text-neutral-400">
                                ·
                              </span>
                              <span>{cabin}</span>
                              <span aria-hidden="true" className="mx-2 text-neutral-400">
                                ·
                              </span>
                              <span className="font-semibold text-[#9E752B] dark:text-[#E6C987]">
                                +{estMiles.toLocaleString()} Skywards Miles
                              </span>
                            </div>
                          </div>

                          <button
                            type="button"
                            onClick={() => handleReserveFlight(flight)}
                            className="px-5 py-2.5 rounded-md emirates-gradient-red hover:brightness-110 text-white text-xs font-semibold transition-all whitespace-nowrap shrink-0 cursor-pointer"
                          >
                            {t.booking.reserveSeat}
                          </button>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          )}

          {activeTab === 'manage' && (
            <div className="space-y-5">
              <form
                onSubmit={handleRetrieveBooking}
                className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-end"
              >
                <div className="flex-1">
                  <label
                    htmlFor="manage-ref"
                    className="block text-xs font-medium text-neutral-600 dark:text-neutral-400 mb-1.5"
                  >
                    Booking Reference
                  </label>
                  <input
                    id="manage-ref"
                    type="text"
                    value={lookupRef}
                    onChange={(e) => setLookupRef(e.target.value)}
                    placeholder={t.booking.refPlaceholder}
                    className="w-full h-12 px-4 rounded-lg border border-neutral-300 dark:border-white/15 bg-white dark:bg-[#100F14] text-sm font-mono uppercase text-neutral-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#D71921]"
                  />
                </div>
                <button
                  type="submit"
                  className="h-12 px-6 rounded-lg emirates-gradient-red hover:brightness-110 text-white text-sm font-semibold transition-all whitespace-nowrap cursor-pointer"
                >
                  {t.booking.retrieveBtn}
                </button>
              </form>

              {lookupError && (
                <p className="text-sm text-[#D71921] dark:text-red-400">{lookupError}</p>
              )}

              {foundBooking && (
                <div className="p-5 rounded-lg border border-neutral-200 dark:border-white/10 bg-gradient-to-r from-[#FAF8F5] to-white dark:from-[#1D1B22] dark:to-[#17161B] flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div className="space-y-1">
                    <div className="text-xs text-neutral-500 dark:text-neutral-400">
                      Reference {foundBooking.reference} · {foundBooking.date} ·{' '}
                      {foundBooking.checkedIn ? 'Checked In' : 'Confirmed'}
                    </div>
                    <div className="font-serif text-lg font-semibold text-neutral-900 dark:text-white">
                      {foundBooking.passengerName} — {foundBooking.flightNo} ({foundBooking.from}{' '}
                      → {foundBooking.to})
                    </div>
                    <div className="text-xs text-neutral-600 dark:text-neutral-300 tabular-nums">
                      {foundBooking.cabin} · Seat {foundBooking.seat} · Gate {foundBooking.gate} ·{' '}
                      +{foundBooking.milesEarned.toLocaleString()} Skywards Miles
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setActiveBoardingPass(foundBooking)}
                    className="px-4 py-2.5 rounded-md border border-[#D71921] text-[#D71921] dark:text-[#E6C987] dark:border-[#E6C987] hover:bg-[#D71921] hover:text-white text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer"
                  >
                    View Boarding Pass
                  </button>
                </div>
              )}
            </div>
          )}

          {activeTab === 'status' && (
            <div className="space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <p className="text-sm text-neutral-600 dark:text-neutral-300">
                  Emirates PTFS scheduled departures from Dubai Hub (DXB) and partner gateways.
                </p>
                <input
                  type="text"
                  value={statusQuery}
                  onChange={(e) => setStatusQuery(e.target.value)}
                  placeholder="Filter by flight or airport code..."
                  aria-label="Filter flight status"
                  className="sm:w-64 h-10 px-3.5 rounded-lg border border-neutral-300 dark:border-white/15 bg-white dark:bg-[#100F14] text-xs text-neutral-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#D71921]"
                />
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-sm">
                  <thead>
                    <tr className="border-b border-neutral-200 dark:border-white/10 text-xs text-neutral-500 dark:text-neutral-400">
                      <th className="py-2.5 pr-4 font-medium">Flight</th>
                      <th className="py-2.5 pr-4 font-medium">Route</th>
                      <th className="py-2.5 pr-4 font-medium">Departure</th>
                      <th className="py-2.5 pr-4 font-medium">Arrival</th>
                      <th className="py-2.5 pr-4 font-medium">Gate</th>
                      <th className="py-2.5 font-medium">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-neutral-100 dark:divide-white/5 tabular-nums">
                    {filteredStatus.map((f) => (
                      <tr key={f.flightNo} className="hover:bg-neutral-50 dark:hover:bg-white/5">
                        <td className="py-3 pr-4 font-mono font-semibold text-[#D71921] dark:text-[#E6C987]">
                          {f.flightNo}
                        </td>
                        <td className="py-3 pr-4 font-medium text-neutral-900 dark:text-white">
                          {f.from} → {f.to}
                        </td>
                        <td className="py-3 pr-4 text-neutral-600 dark:text-neutral-300">
                          {f.departTime}
                        </td>
                        <td className="py-3 pr-4 text-neutral-600 dark:text-neutral-300">
                          {f.arriveTime}
                        </td>
                        <td className="py-3 pr-4 font-mono text-neutral-700 dark:text-neutral-300">
                          {f.gate}
                        </td>
                        <td className="py-3 text-xs font-semibold text-neutral-800 dark:text-neutral-200">
                          {f.status}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {activeTab === 'checkin' && (
            <form onSubmit={handleCompleteCheckIn} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-end">
                <div>
                  <label
                    htmlFor="checkin-ref"
                    className="block text-xs font-medium text-neutral-600 dark:text-neutral-400 mb-1.5"
                  >
                    Booking Reference
                  </label>
                  <input
                    id="checkin-ref"
                    type="text"
                    value={lookupRef}
                    onChange={(e) => setLookupRef(e.target.value)}
                    placeholder={t.booking.refPlaceholder}
                    className="w-full h-12 px-4 rounded-lg border border-neutral-300 dark:border-white/15 bg-white dark:bg-[#100F14] text-sm font-mono uppercase text-neutral-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#D71921]"
                  />
                </div>
                <div>
                  <label
                    htmlFor="seat-pref"
                    className="block text-xs font-medium text-neutral-600 dark:text-neutral-400 mb-1.5"
                  >
                    Preferred Seat Selection
                  </label>
                  <select
                    id="seat-pref"
                    value={selectedSeatPref}
                    onChange={(e) => setSelectedSeatPref(e.target.value)}
                    className="w-full h-12 px-3.5 rounded-lg border border-neutral-300 dark:border-white/15 bg-white dark:bg-[#100F14] text-sm font-medium text-neutral-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#D71921]"
                  >
                    <option value="1A (Private Suite)">1A — Private Suite</option>
                    <option value="4A (Window Suite)">4A — Upper Window</option>
                    <option value="9K (Aisle Access)">9K — Direct Aisle</option>
                    <option value="22A (Panoramic Window)">22A — Panoramic Window</option>
                  </select>
                </div>
                <button
                  type="submit"
                  className="h-12 px-6 rounded-lg emirates-gradient-red hover:brightness-110 text-white text-sm font-semibold transition-all cursor-pointer"
                >
                  {t.booking.checkInBtn}
                </button>
              </div>
              {lookupError && (
                <p className="text-sm text-[#D71921] dark:text-red-400">{lookupError}</p>
              )}
            </form>
          )}
        </div>
      </div>

      {/* Digital Boarding Pass Modal */}
      {activeBoardingPass && (
        <div
          className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="boarding-pass-heading"
        >
          <div className="w-full max-w-xl rounded-xl overflow-hidden bg-white dark:bg-[#17161B] border border-neutral-200 dark:border-white/15 shadow-2xl">
            <div className="emirates-gradient-red p-5 text-white flex items-center justify-between">
              <div className="flex items-center gap-3">
                <SafeImage
                  src={ASSETS.logoSquare}
                  alt="Emirates PTFS"
                  className="w-10 h-10 rounded object-contain bg-[#D71921]"
                />
                <div>
                  <h3 id="boarding-pass-heading" className="font-serif text-lg font-semibold">
                    {t.booking.boardingPassTitle}
                  </h3>
                  <p className="text-xs text-white/85 font-mono tabular-nums">
                    Ref: {activeBoardingPass.reference} · {activeBoardingPass.flightNo}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setActiveBoardingPass(null)}
                aria-label="Close boarding pass"
                className="w-9 h-9 rounded-md hover:bg-white/15 flex items-center justify-center cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-5">
              <div className="flex items-center justify-between pb-5 border-b border-dashed border-neutral-300 dark:border-white/15">
                <div>
                  <div className="text-xs text-neutral-500 dark:text-neutral-400">From</div>
                  <div className="font-mono text-3xl font-semibold text-neutral-900 dark:text-white tabular-nums">
                    {activeBoardingPass.from}
                  </div>
                </div>
                <div className="flex flex-col items-center text-[#C69C4E]">
                  <PlaneTakeoff className="w-6 h-6" />
                  <span className="text-xs font-mono mt-1">{activeBoardingPass.flightNo}</span>
                </div>
                <div className="text-right">
                  <div className="text-xs text-neutral-500 dark:text-neutral-400">To</div>
                  <div className="font-mono text-3xl font-semibold text-neutral-900 dark:text-white tabular-nums">
                    {activeBoardingPass.to}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 text-sm">
                <div>
                  <div className="text-xs text-neutral-500 dark:text-neutral-400">Passenger</div>
                  <div className="font-semibold text-neutral-900 dark:text-white">
                    {activeBoardingPass.passengerName}
                  </div>
                </div>
                <div>
                  <div className="text-xs text-neutral-500 dark:text-neutral-400">Cabin</div>
                  <div className="font-semibold text-neutral-900 dark:text-white">
                    {activeBoardingPass.cabin}
                  </div>
                </div>
                <div>
                  <div className="text-xs text-neutral-500 dark:text-neutral-400">Seat</div>
                  <div className="font-mono font-semibold text-[#D71921] dark:text-[#E6C987]">
                    {activeBoardingPass.seat}
                  </div>
                </div>
                <div>
                  <div className="text-xs text-neutral-500 dark:text-neutral-400">Gate</div>
                  <div className="font-mono font-semibold text-neutral-900 dark:text-white">
                    {activeBoardingPass.gate}
                  </div>
                </div>
                <div>
                  <div className="text-xs text-neutral-500 dark:text-neutral-400">Date</div>
                  <div className="font-mono text-neutral-900 dark:text-white tabular-nums">
                    {activeBoardingPass.date}
                  </div>
                </div>
                <div>
                  <div className="text-xs text-neutral-500 dark:text-neutral-400">Skywards</div>
                  <div className="font-semibold text-[#9E752B] dark:text-[#E6C987] tabular-nums">
                    +{activeBoardingPass.milesEarned.toLocaleString()} Miles
                  </div>
                </div>
              </div>

              <div className="pt-4 border-t border-neutral-200 dark:border-white/10 flex flex-col sm:flex-row items-center justify-between gap-3">
                <p className="text-xs text-neutral-600 dark:text-neutral-400">
                  Join our official Discord server for live gate calls and private PTFS flight links.
                </p>
                <a
                  href={DISCORD_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-md emirates-gradient-red text-white text-xs font-semibold whitespace-nowrap shrink-0"
                >
                  <span>Board on Discord</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
