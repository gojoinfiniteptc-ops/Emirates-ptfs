import { useState, useEffect } from 'react';
import {
  BookingRecord,
  INITIAL_BOOKINGS,
  PageId,
  SCHEDULED_FLIGHTS,
  ScheduledFlight,
} from './data/airlineData';
import {
  LANGUAGES,
  LanguageCode,
  TRANSLATIONS,
} from './data/translations';
import { Header } from './components/Header';
import { Footer } from './components/Footer';
import { HomePage } from './pages/HomePage';
import { DestinationsPage } from './pages/DestinationsPage';
import { ExperiencePage } from './pages/ExperiencePage';
import { SkywardsPage } from './pages/SkywardsPage';
import { CareersPage } from './pages/CareersPage';
import { TermsPage } from './pages/TermsPage';
import { StaffDashboardPage } from './pages/StaffDashboardPage';

export default function App() {
  const [activePage, setActivePage] = useState<PageId>('home');
  const [language, setLanguage] = useState<LanguageCode>(() => {
    try {
      const saved = localStorage.getItem('emirates-ptfs-lang') as LanguageCode | null;
      if (saved && saved in TRANSLATIONS) return saved;
    } catch {
      // Ignore storage access errors in restricted contexts
    }
    return 'en';
  });

  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    try {
      const saved = localStorage.getItem('emirates-ptfs-theme');
      if (saved === 'light' || saved === 'dark') return saved;
    } catch {
      // Ignore storage access errors
    }
    return 'light';
  });

  const [bookings, setBookings] = useState<BookingRecord[]>(INITIAL_BOOKINGS);
  const [liveFlights, setLiveFlights] = useState<ScheduledFlight[]>(SCHEDULED_FLIGHTS);
  // Staff session token kept strictly in React memory (never persisted to localStorage/sessionStorage)
  const [staffToken, setStaffToken] = useState<string | null>(null);
  const [prefillFrom, setPrefillFrom] = useState<string | null>(null);
  const [prefillTo, setPrefillTo] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    fetch('/api/flights')
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { flights?: ScheduledFlight[] } | null) => {
        if (!cancelled && data && Array.isArray(data.flights) && data.flights.length > 0) {
          setLiveFlights(data.flights);
        }
      })
      .catch(() => {
        // Fallback silently to bundled SCHEDULED_FLIGHTS
      });
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      localStorage.setItem('emirates-ptfs-theme', theme);
    } catch {
      // Ignore storage errors
    }
  }, [theme]);

  useEffect(() => {
    const langMeta = LANGUAGES.find((l) => l.code === language) ?? LANGUAGES[0];
    document.documentElement.lang = langMeta.code;
    document.documentElement.dir = langMeta.dir;
    try {
      localStorage.setItem('emirates-ptfs-lang', language);
    } catch {
      // Ignore storage errors
    }
  }, [language]);

  const handleNavigate = (page: PageId) => {
    setActivePage(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleBookDestination = (airportCode: string, fromCode?: string) => {
    setPrefillFrom(fromCode ?? 'DXB');
    setPrefillTo(airportCode);
    setActivePage('home');
    window.setTimeout(() => {
      const el = document.getElementById('booking-widget');
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }, 80);
  };

  const handleCreateBooking = (record: BookingRecord) => {
    setBookings((prev) => [record, ...prev]);
  };

  const handleCheckInBooking = (reference: string, seat: string) => {
    setBookings((prev) =>
      prev.map((b) =>
        b.reference.toUpperCase() === reference.toUpperCase()
          ? { ...b, seat, checkedIn: true }
          : b
      )
    );
  };

  const t = TRANSLATIONS[language];

  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-b from-[#FAF8F4] via-[#F6F2EA] to-[#EFE9DF] dark:from-[#0D0C10] dark:via-[#110E13] dark:to-[#09080B] text-[#1A1A1A] dark:text-[#F4F2EE] transition-colors duration-200">
      <Header
        activePage={activePage}
        onNavigate={handleNavigate}
        language={language}
        onLanguageChange={setLanguage}
        theme={theme}
        onToggleTheme={() => setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'))}
        t={t}
      />

      <main className="flex-1">
        {activePage === 'home' && (
          <HomePage
            t={t}
            onNavigate={handleNavigate}
            onBookDestination={handleBookDestination}
            bookings={bookings}
            scheduledFlights={liveFlights}
            onCreateBooking={handleCreateBooking}
            onCheckInBooking={handleCheckInBooking}
            prefillFrom={prefillFrom}
            prefillTo={prefillTo}
          />
        )}
        {activePage === 'destinations' && (
          <DestinationsPage t={t} onBookDestination={handleBookDestination} />
        )}
        {activePage === 'experience' && (
          <ExperiencePage t={t} onNavigate={handleNavigate} />
        )}
        {activePage === 'skywards' && <SkywardsPage t={t} />}
        {activePage === 'careers' && <CareersPage t={t} />}
        {activePage === 'terms' && <TermsPage t={t} onNavigate={handleNavigate} />}
        {activePage === 'staff' && (
          <StaffDashboardPage
            bookings={bookings}
            onCheckInBooking={handleCheckInBooking}
            onSyncPublicFlights={setLiveFlights}
            staffToken={staffToken}
            onStaffTokenChange={setStaffToken}
          />
        )}
      </main>

      <Footer
        activePage={activePage}
        onNavigate={handleNavigate}
        language={language}
        onLanguageChange={setLanguage}
        theme={theme}
        onToggleTheme={() => setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'))}
        t={t}
      />
    </div>
  );
}
