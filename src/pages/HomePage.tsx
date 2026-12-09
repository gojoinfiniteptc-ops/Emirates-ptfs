import { useState, useEffect } from 'react';
import { ChevronLeft, ChevronRight, ArrowRight, ExternalLink } from 'lucide-react';
import { ASSETS, DISCORD_URL } from '../data/assets';
import { BookingRecord, DestinationRegion, PageId, ScheduledFlight } from '../data/airlineData';
import { TranslationBundle } from '../data/translations';
import { BookingWidget } from '../components/BookingWidget';
import { SafeImage } from '../components/SafeImage';
import { InteractiveRouteMap } from '../components/InteractiveRouteMap';

interface HomePageProps {
  t: TranslationBundle;
  onNavigate: (page: PageId) => void;
  onBookDestination: (airportCode: string, fromCode?: string) => void;
  bookings: BookingRecord[];
  scheduledFlights?: ScheduledFlight[];
  onCreateBooking: (booking: BookingRecord) => void;
  onCheckInBooking: (reference: string, seat: string) => void;
  prefillFrom?: string | null;
  prefillTo?: string | null;
}

export function HomePage({
  t,
  onNavigate,
  onBookDestination,
  bookings,
  scheduledFlights,
  onCreateBooking,
  onCheckInBooking,
  prefillFrom,
  prefillTo,
}: HomePageProps) {
  const [slideIndex, setSlideIndex] = useState(0);
  const [mapRegion, setMapRegion] = useState<'All' | DestinationRegion>('All');

  const slides = [
    {
      image: ASSETS.nextJourney,
      title: t.hero.slide1Title,
      subtitle: t.hero.slide1Sub,
      actionPage: 'destinations' as PageId,
      cta: t.hero.exploreCta,
    },
    {
      image: ASSETS.middleEastDestinations,
      title: t.hero.slide2Title,
      subtitle: t.hero.slide2Sub,
      actionPage: 'destinations' as PageId,
      cta: t.hero.exploreCta,
    },
    {
      image: ASSETS.notDreaming,
      title: t.hero.slide3Title,
      subtitle: t.hero.slide3Sub,
      actionPage: 'experience' as PageId,
      cta: t.nav.experience,
    },
    {
      image: ASSETS.youArrived,
      title: t.hero.slide4Title,
      subtitle: t.hero.slide4Sub,
      actionPage: 'skywards' as PageId,
      cta: t.homeSections.skywardsBtn,
    },
  ];

  useEffect(() => {
    const timer = window.setInterval(() => {
      setSlideIndex((prev) => (prev + 1) % slides.length);
    }, 6500);
    return () => window.clearInterval(timer);
  }, [slides.length]);

  const currentSlide = slides[slideIndex];

  return (
    <div>
      {/* Full-Bleed Emirates Signature Hero Carousel */}
      <section className="relative h-[520px] sm:h-[600px] lg:h-[650px] w-full overflow-hidden bg-[#120D10]">
        {slides.map((slide, idx) => (
          <div
            key={slide.image}
            className={`absolute inset-0 transition-opacity duration-700 ${
              idx === slideIndex ? 'opacity-100 z-10' : 'opacity-0 z-0 pointer-events-none'
            }`}
          >
            <SafeImage
              src={slide.image}
              alt={slide.title}
              className="w-full h-full object-cover object-center"
            />
            {/* Measured Emirates Dusk-Crimson Gradient Scrim */}
            <div className="absolute inset-0 bg-gradient-to-t from-[#0D0A0C]/90 via-[#1E0C10]/45 to-[#0D0A0C]/35" />
            <div className="absolute inset-0 bg-gradient-to-r from-[#1A080B]/80 via-[#1A080B]/30 to-transparent" />
          </div>
        ))}

        {/* Hero Copy Overlay */}
        <div className="relative z-20 max-w-[1360px] mx-auto h-full px-4 sm:px-6 lg:px-8 flex flex-col justify-center pb-16">
          <div className="max-w-2xl space-y-5">
            <p className="text-sm font-medium tracking-wide text-[#F3D79B]">
              {t.hero.tagline}
            </p>
            <h1 className="font-serif text-4xl sm:text-5xl lg:text-[58px] font-semibold leading-[1.08] tracking-tight text-white">
              {currentSlide.title}
            </h1>
            <p className="text-base sm:text-lg text-neutral-200 leading-relaxed max-w-xl">
              {currentSlide.subtitle}
            </p>

            <div className="pt-2 flex flex-wrap items-center gap-3.5">
              <button
                type="button"
                onClick={() => onNavigate(currentSlide.actionPage)}
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-md emirates-gradient-red hover:brightness-110 text-white text-sm font-semibold shadow-lg transition-all cursor-pointer"
              >
                <span>{currentSlide.cta}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
              <a
                href={DISCORD_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-5 py-3.5 rounded-md bg-white/15 hover:bg-white/25 backdrop-blur-md text-white text-sm font-semibold border border-white/25 transition-colors"
              >
                <span>{t.hero.discordCta}</span>
                <ExternalLink className="w-4 h-4" />
              </a>
            </div>
          </div>

          {/* Slide Navigation Controls */}
          <div className="absolute bottom-20 right-4 sm:right-8 flex items-center gap-2.5">
            <div className="flex items-center gap-1.5 mr-2">
              {slides.map((_, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setSlideIndex(idx)}
                  aria-label={`View slide ${idx + 1}`}
                  className={`h-1.5 rounded-full transition-all cursor-pointer ${
                    idx === slideIndex
                      ? 'w-8 bg-gradient-to-r from-[#D71921] to-[#E6C987]'
                      : 'w-2.5 bg-white/40 hover:bg-white/70'
                  }`}
                />
              ))}
            </div>
            <button
              type="button"
              onClick={() =>
                setSlideIndex((prev) => (prev - 1 + slides.length) % slides.length)
              }
              aria-label="Previous hero slide"
              className="w-10 h-10 rounded-full bg-black/40 hover:bg-black/65 border border-white/20 text-white flex items-center justify-center transition-colors cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => setSlideIndex((prev) => (prev + 1) % slides.length)}
              aria-label="Next hero slide"
              className="w-10 h-10 rounded-full bg-black/40 hover:bg-black/65 border border-white/20 text-white flex items-center justify-center transition-colors cursor-pointer"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </section>

      {/* Signature Emirates Tabbed Booking Widget */}
      <BookingWidget
        t={t}
        bookings={bookings}
        scheduledFlights={scheduledFlights}
        onCreateBooking={onCreateBooking}
        onCheckInBooking={onCheckInBooking}
        prefillFrom={prefillFrom}
        prefillTo={prefillTo}
      />

      {/* Section 1: Asymmetric Editorial Showcase (No Fleet!) */}
      <section className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 pt-20 pb-14">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
          <div className="max-w-2xl space-y-2.5">
            <p className="text-xs font-semibold tracking-wide text-[#D71921] dark:text-[#E6C987]">
              Emirates PTFS · Signature Highlights
            </p>
            <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-neutral-900 dark:text-white">
              {t.homeSections.featuredTitle}
            </h2>
            <p className="text-neutral-600 dark:text-neutral-400 text-base leading-relaxed">
              {t.homeSections.featuredSub}
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('experience')}
            className="inline-flex items-center gap-2 text-sm font-semibold text-[#D71921] dark:text-[#E6C987] hover:underline whitespace-nowrap shrink-0 cursor-pointer"
          >
            <span>{t.nav.experience}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        {/* Asymmetric 12-Col Bento Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Primary Wide Card: Inflight Entertainment */}
          <article className="lg:col-span-7 group relative rounded-xl overflow-hidden border border-neutral-200 dark:border-white/10 min-h-[380px] flex flex-col justify-end bg-[#141013]">
            <SafeImage
              src={ASSETS.bestIfe}
              alt="World's Best Inflight Entertainment in Every Class on Emirates PTFS"
              className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/45 to-transparent" />
            <div className="relative z-10 p-6 sm:p-8 space-y-3">
              <div className="text-xs text-[#F3D79B]">
                Onboard Experience · ICE Entertainment
              </div>
              <h3 className="font-serif text-2xl sm:text-3xl font-semibold text-white">
                World’s Best Inflight Entertainment in Every Class
              </h3>
              <p className="text-sm text-neutral-200 max-w-xl leading-relaxed">
                Curated soundtracks, live flight telemetry briefings, and interactive Discord cabin broadcasts from takeoff to touchdown.
              </p>
              <button
                type="button"
                onClick={() => onNavigate('experience')}
                className="inline-flex items-center gap-2 pt-1 text-sm font-semibold text-[#F3D79B] hover:text-white transition-colors cursor-pointer"
              >
                <span>Explore Cabin Experience</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </article>

          {/* Secondary Card: Careers */}
          <article className="lg:col-span-5 group relative rounded-xl overflow-hidden border border-neutral-200 dark:border-white/10 min-h-[380px] flex flex-col justify-end bg-[#141013]">
            <SafeImage
              src={ASSETS.elevateCareer}
              alt="Elevate Your Career at Emirates PTFS"
              className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/45 to-transparent" />
            <div className="relative z-10 p-6 sm:p-8 space-y-3">
              <div className="text-xs text-[#F3D79B]">
                Careers · One Crew, One Sky
              </div>
              <h3 className="font-serif text-2xl sm:text-3xl font-semibold text-white">
                Elevate Your Career with Emirates PTFS
              </h3>
              <p className="text-sm text-neutral-200 leading-relaxed">
                Join our Cabin Crew, Flight Deck Operations, or Terminal Services team and help craft unforgettable virtual flights.
              </p>
              <button
                type="button"
                onClick={() => onNavigate('careers')}
                className="inline-flex items-center gap-2 pt-1 text-sm font-semibold text-[#F3D79B] hover:text-white transition-colors cursor-pointer"
              >
                <span>View Open Positions</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </article>

          {/* Lower Left Card: Apron Dispatch & Boarding */}
          <article className="lg:col-span-5 group rounded-xl overflow-hidden border border-neutral-200 dark:border-white/10 bg-gradient-to-br from-white via-[#FAF7F2] to-[#F2EAE0] dark:from-[#1A181F] dark:via-[#15141A] dark:to-[#111015] flex flex-col">
            <div className="aspect-[16/10] w-full overflow-hidden">
              <SafeImage
                src={ASSETS.apronFront}
                alt="Emirates PTFS Apron Operations and Departure"
                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
              />
            </div>
            <div className="p-6 space-y-3 flex-1 flex flex-col justify-between">
              <div className="space-y-2">
                <div className="text-xs text-neutral-500 dark:text-neutral-400">
                  Pre-Flight Readiness · Terminal 3 Hub
                </div>
                <h3 className="font-serif text-xl font-semibold text-neutral-900 dark:text-white">
                  Punctual Departures, Guided by Dedicated Crew
                </h3>
                <p className="text-sm text-neutral-600 dark:text-neutral-400 leading-relaxed">
                  Every flight opens with organized gate boarding, live cockpit announcements, and crisp coordination from pushback to arrival.
                </p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('destinations')}
                className="inline-flex items-center gap-2 text-sm font-semibold text-[#D71921] dark:text-[#E6C987] hover:underline pt-2 cursor-pointer"
              >
                <span>Browse Destinations</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </article>

          {/* Lower Right Card: Global Network Vision */}
          <article className="lg:col-span-7 group relative rounded-xl overflow-hidden border border-neutral-200 dark:border-white/10 min-h-[340px] flex flex-col justify-end bg-[#120F14]">
            <SafeImage
              src={ASSETS.tomorrowCloser}
              alt="Tomorrow Brings Us All Closer — Emirates PTFS Global Network"
              className="absolute inset-0 w-full h-full object-cover object-left transition-transform duration-500 group-hover:scale-[1.03]"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-transparent" />
            <div className="relative z-10 p-6 sm:p-8 space-y-2.5">
              <div className="text-xs text-[#F3D79B]">Worldwide Network · 6 Continents</div>
              <h3 className="font-serif text-2xl sm:text-3xl font-semibold text-white">
                {t.homeSections.visionTitle}
              </h3>
              <p className="text-sm text-neutral-200 max-w-xl leading-relaxed">
                {t.homeSections.visionSub}
              </p>
              <button
                type="button"
                onClick={() => onNavigate('destinations')}
                className="inline-flex items-center gap-2 pt-1 text-sm font-semibold text-[#F3D79B] hover:text-white transition-colors cursor-pointer"
              >
                <span>Explore Where We Fly</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </article>
        </div>
      </section>

      {/* Interactive Real-World Emirates Route Map */}
      <section className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <InteractiveRouteMap
          selectedRegion={mapRegion}
          onSelectRegion={setMapRegion}
          onBookDestination={onBookDestination}
        />
      </section>

      {/* Section 2: Skywards Wide Gradient Spotlight */}
      <section className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="rounded-2xl overflow-hidden border border-neutral-200 dark:border-white/10 shadow-xl bg-gradient-to-r from-[#1D150C] via-[#2B1F11] to-[#17120D] text-white">
          <div className="w-full h-44 sm:h-56 overflow-hidden relative">
            <SafeImage
              src={ASSETS.skywardsBanner}
              alt="Earn Skywards Miles Every Day with Emirates PTFS"
              className="w-full h-full object-cover object-center"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#1D150C] via-transparent to-black/20" />
          </div>
          <div className="p-6 sm:p-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="space-y-2 max-w-2xl">
              <p className="text-xs font-semibold tracking-wide text-[#E6C987]">
                {t.homeSections.skywardsKicker}
              </p>
              <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-white">
                {t.homeSections.skywardsTitle}
              </h2>
              <p className="text-sm sm:text-base text-neutral-300 leading-relaxed">
                {t.homeSections.skywardsSub}
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('skywards')}
              className="px-6 py-3.5 rounded-md emirates-gradient-gold text-[#1A1308] font-semibold text-sm hover:brightness-110 transition-all inline-flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer shadow-md"
            >
              <span>{t.homeSections.skywardsBtn}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </section>

      {/* Section 3: Emirates Red Pattern Discord Community Banner */}
      <section className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="relative rounded-2xl overflow-hidden border border-[#D71921]/30 shadow-xl">
          <SafeImage
            src={ASSETS.redBanner}
            alt="Emirates PTFS Official Community Banner"
            className="absolute inset-0 w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#5E060B]/92 via-[#8D0C14]/82 to-[#2B0407]/88" />

          <div className="relative z-10 p-8 sm:p-12 flex flex-col lg:flex-row lg:items-center justify-between gap-8 text-white">
            <div className="space-y-3 max-w-2xl">
              <p className="text-xs font-semibold tracking-wide text-[#F3D79B]">
                Emirates PTFS · Official Community Hub
              </p>
              <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-white">
                {t.homeSections.communityTitle}
              </h2>
              <p className="text-sm sm:text-base text-white/85 leading-relaxed">
                {t.homeSections.communitySub}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <a
                href={DISCORD_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2.5 px-7 py-4 rounded-lg bg-white text-[#9E0C14] hover:bg-[#FAF6EE] font-semibold text-sm shadow-lg transition-colors whitespace-nowrap"
              >
                <span>{t.homeSections.communityBtn}</span>
                <ExternalLink className="w-4 h-4" />
              </a>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
