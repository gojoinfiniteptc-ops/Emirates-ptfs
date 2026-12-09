import { useState } from 'react';
import { Search, ArrowRight, MapPin } from 'lucide-react';
import { AIRPORTS, Airport, DestinationRegion } from '../data/airlineData';
import { ASSETS } from '../data/assets';
import { TranslationBundle } from '../data/translations';
import { SafeImage } from '../components/SafeImage';
import { InteractiveRouteMap } from '../components/InteractiveRouteMap';

interface DestinationsPageProps {
  t: TranslationBundle;
  onBookDestination: (airportCode: string, fromCode?: string) => void;
}

const REGIONS: ('All' | DestinationRegion)[] = [
  'All',
  'Middle East',
  'Europe',
  'Asia',
  'Americas',
  'Africa',
  'Australasia',
];

export function DestinationsPage({ t, onBookDestination }: DestinationsPageProps) {
  const [region, setRegion] = useState<'All' | DestinationRegion>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [visibleCount, setVisibleCount] = useState(18);

  const filteredAirports = AIRPORTS.filter((airport) => {
    const matchesRegion = region === 'All' || airport.region === region;
    const q = searchQuery.trim().toLowerCase();
    const matchesQuery =
      !q ||
      airport.city.toLowerCase().includes(q) ||
      airport.code.toLowerCase().includes(q) ||
      airport.country.toLowerCase().includes(q) ||
      airport.airportName.toLowerCase().includes(q);
    return matchesRegion && matchesQuery;
  });

  const shownAirports = filteredAirports.slice(0, visibleCount);
  const hasMore = filteredAirports.length > visibleCount;

  return (
    <div className="space-y-16">
      {/* Page Hero */}
      <section className="relative h-[380px] sm:h-[440px] w-full overflow-hidden bg-[#140F12]">
        <SafeImage
          src={ASSETS.middleEastDestinations}
          alt="Real-World Emirates Destinations Across 6 Continents"
          className="w-full h-full object-cover object-center"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0D0A0C]/92 via-[#240B10]/45 to-[#0D0A0C]/30" />
        <div className="relative z-10 max-w-[1360px] mx-auto h-full px-4 sm:px-6 lg:px-8 flex flex-col justify-end pb-12">
          <div className="max-w-2xl space-y-3">
            <p className="text-xs font-semibold tracking-wide text-[#F3D79B]">
              Emirates PTFS · {AIRPORTS.length} Real-World Global Destinations
            </p>
            <h1 className="font-serif text-4xl sm:text-5xl font-semibold text-white">
              {t.pages.destinationsTitle}
            </h1>
            <p className="text-base text-neutral-200 leading-relaxed">
              {t.pages.destinationsSub}
            </p>
          </div>
        </div>
      </section>

      {/* Interactive Real-World Emirates Route Map */}
      <section className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8">
        <InteractiveRouteMap
          selectedRegion={region}
          onSelectRegion={(next) => {
            setRegion(next);
            setVisibleCount(18);
          }}
          onBookDestination={onBookDestination}
        />
      </section>

      {/* Filter Bar & Full Real-World Destination Directory */}
      <section className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-neutral-200 dark:border-white/10">
          {/* Segmented Interactive Region Filter */}
          <div className="flex flex-wrap items-center gap-1.5 p-1 rounded-lg bg-neutral-100 dark:bg-white/5">
            {REGIONS.map((item) => {
              const count =
                item === 'All'
                  ? AIRPORTS.length
                  : AIRPORTS.filter((a) => a.region === item).length;
              return (
                <button
                  key={item}
                  type="button"
                  onClick={() => {
                    setRegion(item);
                    setVisibleCount(18);
                  }}
                  className={`px-3.5 py-2 rounded-md text-xs font-semibold transition-all whitespace-nowrap cursor-pointer tabular-nums ${
                    region === item
                      ? 'emirates-gradient-red text-white shadow-sm'
                      : 'text-neutral-600 dark:text-neutral-300 hover:text-neutral-900 dark:hover:text-white'
                  }`}
                >
                  {item} ({count})
                </button>
              );
            })}
          </div>

          {/* Search Input */}
          <div className="relative w-full md:w-72">
            <Search className="w-4 h-4 text-neutral-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setVisibleCount(18);
              }}
              placeholder="Search city, country, or IATA code..."
              aria-label="Search real-world destinations"
              className="w-full h-11 pl-10 pr-4 rounded-lg border border-neutral-300 dark:border-white/15 bg-white dark:bg-[#17161B] text-sm text-neutral-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#D71921]"
            />
          </div>
        </div>

        {/* Destination Cards Grid */}
        {filteredAirports.length === 0 ? (
          <div className="p-12 text-center rounded-xl border border-neutral-200 dark:border-white/10 bg-white dark:bg-[#17161B]">
            <p className="text-neutral-600 dark:text-neutral-400 text-sm">
              No destinations match your current search. Try clearing the filter.
            </p>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {shownAirports.map((airport: Airport) => (
                <article
                  key={airport.code}
                  className="group rounded-xl overflow-hidden border border-neutral-200 dark:border-white/10 bg-gradient-to-b from-white to-[#FAF7F2] dark:from-[#19181E] dark:to-[#131217] flex flex-col justify-between transition-transform duration-200 hover:-translate-y-0.5"
                >
                  <div>
                    <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#141014]">
                      <SafeImage
                        src={airport.featuredImage}
                        alt={`${airport.city}, ${airport.country} — Emirates PTFS Destination`}
                        className={`w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.04] ${
                          airport.featuredImage === ASSETS.tomorrowCloser ? 'object-left' : ''
                        }`}
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-transparent" />
                      <div className="absolute bottom-3 left-4 right-4 flex items-end justify-between text-white">
                        <div>
                          <div className="font-mono text-xs text-[#F3D79B]">{airport.code}</div>
                          <h2 className="font-serif text-xl font-semibold">{airport.city}</h2>
                        </div>
                        <span className="text-xs text-white/85">{airport.region}</span>
                      </div>
                    </div>

                    <div className="p-5 space-y-3">
                      <div className="flex flex-wrap items-center gap-2 text-xs text-neutral-500 dark:text-neutral-400 tabular-nums">
                        <span>{airport.country}</span>
                        <span aria-hidden="true">·</span>
                        <span>{airport.flightTimeFromHub}</span>
                        <span aria-hidden="true">·</span>
                        <span>
                          {airport.distanceKm > 0
                            ? `${airport.distanceKm.toLocaleString()} km`
                            : 'Hub'}
                        </span>
                      </div>
                      <p className="text-sm text-neutral-700 dark:text-neutral-300 leading-relaxed">
                        {airport.description}
                      </p>
                    </div>
                  </div>

                  <div className="px-5 py-4 border-t border-neutral-200/80 dark:border-white/10 flex items-center justify-between">
                    <span className="text-xs font-semibold text-[#9E752B] dark:text-[#E6C987] tabular-nums">
                      {airport.milesFromHub > 0
                        ? `+${airport.milesFromHub.toLocaleString()} Skywards Miles`
                        : 'Primary Global Hub'}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        onBookDestination(airport.code === 'DXB' ? 'LHR' : airport.code, 'DXB')
                      }
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#D71921] dark:text-[#E6C987] hover:underline cursor-pointer"
                    >
                      <span>Book Route</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </article>
              ))}
            </div>

            {hasMore && (
              <div className="pt-4 flex flex-wrap items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={() => setVisibleCount((prev) => prev + 24)}
                  className="px-6 py-3 rounded-lg emirates-gradient-red hover:brightness-110 text-white text-sm font-semibold shadow-md transition-all cursor-pointer tabular-nums"
                >
                  Load More Destinations ({filteredAirports.length - visibleCount} remaining)
                </button>
                <button
                  type="button"
                  onClick={() => setVisibleCount(filteredAirports.length)}
                  className="px-5 py-3 rounded-lg border border-neutral-300 dark:border-white/15 text-sm font-semibold text-neutral-800 dark:text-neutral-200 hover:bg-neutral-100 dark:hover:bg-white/5 transition-colors cursor-pointer tabular-nums"
                >
                  Show All {filteredAirports.length}
                </button>
              </div>
            )}
          </>
        )}
      </section>

      {/* Partner Hubs & Scenic Approaches Showcase */}
      <section className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 pb-6">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-stretch">
          <div className="rounded-xl overflow-hidden border border-neutral-200 dark:border-white/10 bg-gradient-to-br from-white via-[#FAF7F2] to-[#F3EBE0] dark:from-[#1B1921] dark:to-[#121116] flex flex-col">
            <div className="aspect-[16/9] w-full overflow-hidden">
              <SafeImage
                src={ASSETS.partnerTarmac}
                alt="Global International Gateways"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="p-6 sm:p-8 space-y-3">
              <div className="flex items-center gap-2 text-xs text-[#D71921] dark:text-[#E6C987] font-semibold">
                <MapPin className="w-3.5 h-3.5" />
                <span>Worldwide Partner Gateways</span>
              </div>
              <h3 className="font-serif text-2xl font-semibold text-neutral-900 dark:text-white">
                Seamless International Gate Transfers
              </h3>
              <p className="text-sm text-neutral-600 dark:text-neutral-300 leading-relaxed">
                From Dubai Terminal 3 to London Heathrow, Tokyo Haneda, New York JFK, and Sydney, every connection is coordinated for smooth onward travel across six continents.
              </p>
            </div>
          </div>

          <div className="rounded-xl overflow-hidden border border-neutral-200 dark:border-white/10 bg-gradient-to-br from-white via-[#FAF7F2] to-[#F3EBE0] dark:from-[#1B1921] dark:to-[#121116] flex flex-col">
            <div className="aspect-[16/9] w-full overflow-hidden">
              <SafeImage
                src={ASSETS.scenicTaxiway}
                alt="Scenic Approaches Across 6 Continents"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="p-6 sm:p-8 space-y-3">
              <div className="flex items-center gap-2 text-xs text-[#D71921] dark:text-[#E6C987] font-semibold">
                <MapPin className="w-3.5 h-3.5" />
                <span>Six Continents Connected</span>
              </div>
              <h3 className="font-serif text-2xl font-semibold text-neutral-900 dark:text-white">
                Curated Sunrise & Dusk Departures
              </h3>
              <p className="text-sm text-neutral-600 dark:text-neutral-300 leading-relaxed">
                From Alpine approaches into Zurich and coastal landings in Cape Town to twilight skylines over Tokyo and New York, explore the globe in signature Emirates style.
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
