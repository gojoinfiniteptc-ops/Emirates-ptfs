import { useState } from 'react';
import { Check, ArrowRight, Sparkles } from 'lucide-react';
import { CABIN_OFFERINGS, CabinClass, PageId } from '../data/airlineData';
import { ASSETS } from '../data/assets';
import { TranslationBundle } from '../data/translations';
import { SafeImage } from '../components/SafeImage';

interface ExperiencePageProps {
  t: TranslationBundle;
  onNavigate: (page: PageId) => void;
}

export function ExperiencePage({ t, onNavigate }: ExperiencePageProps) {
  const [selectedCabin, setSelectedCabin] = useState<CabinClass>('First Class');

  const activeCabin =
    CABIN_OFFERINGS.find((c) => c.id === selectedCabin) ?? CABIN_OFFERINGS[0];

  return (
    <div className="space-y-16">
      {/* Experience Hero */}
      <section className="relative h-[400px] sm:h-[460px] w-full overflow-hidden bg-[#0E0A0C]">
        <SafeImage
          src={ASSETS.notDreaming}
          alt="No, You're Not Dreaming — Emirates PTFS Experience"
          className="w-full h-full object-cover object-center"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0D0A0C]/92 via-[#230B10]/45 to-[#0D0A0C]/25" />
        <div className="relative z-10 max-w-[1360px] mx-auto h-full px-4 sm:px-6 lg:px-8 flex flex-col justify-end pb-12">
          <div className="max-w-2xl space-y-3">
            <p className="text-xs font-semibold tracking-wide text-[#F3D79B]">
              Emirates PTFS · Cabin Hospitality & Dining
            </p>
            <h1 className="font-serif text-4xl sm:text-5xl font-semibold text-white">
              {t.pages.experienceTitle}
            </h1>
            <p className="text-base text-neutral-200 leading-relaxed">
              {t.pages.experienceSub}
            </p>
          </div>
        </div>
      </section>

      {/* Interactive Cabin Class Hospitality Selector (Zero Fleet Info) */}
      <section className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="space-y-2 mb-8">
          <p className="text-xs font-semibold text-[#D71921] dark:text-[#E6C987]">
            Four Distinct Cabins · One Signature Standard
          </p>
          <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-neutral-900 dark:text-white">
            Compare Our Onboard Hospitality
          </h2>
        </div>

        {/* Cabin Tabs */}
        <div className="flex flex-wrap gap-2 p-1.5 rounded-xl bg-neutral-100 dark:bg-white/5 mb-8">
          {CABIN_OFFERINGS.map((cabin) => (
            <button
              key={cabin.id}
              type="button"
              onClick={() => setSelectedCabin(cabin.id)}
              className={`flex-1 min-w-[140px] px-4 py-3 rounded-lg text-sm font-semibold transition-all whitespace-nowrap cursor-pointer ${
                selectedCabin === cabin.id
                  ? 'emirates-gradient-red text-white shadow-md'
                  : 'text-neutral-700 dark:text-neutral-300 hover:bg-white/70 dark:hover:bg-white/5'
              }`}
            >
              {cabin.id}
            </button>
          ))}
        </div>

        {/* Active Cabin Editorial Card */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch rounded-2xl overflow-hidden border border-neutral-200 dark:border-white/10 bg-gradient-to-br from-white via-[#FAF7F2] to-[#F3EBE0] dark:from-[#1A181F] dark:via-[#15141A] dark:to-[#100F14]">
          <div className="lg:col-span-6 p-7 sm:p-10 flex flex-col justify-between space-y-6">
            <div className="space-y-4">
              <div className="text-xs font-semibold text-[#9E752B] dark:text-[#E6C987] tabular-nums">
                {activeCabin.id} · {activeCabin.multiplier}x Skywards Miles Multiplier
              </div>
              <h3 className="font-serif text-3xl font-semibold text-neutral-900 dark:text-white">
                {activeCabin.title}
              </h3>
              <p className="text-sm font-medium text-[#D71921] dark:text-[#F3D79B]">
                {activeCabin.subtitle}
              </p>
              <p className="text-sm sm:text-base text-neutral-700 dark:text-neutral-300 leading-relaxed">
                {activeCabin.description}
              </p>

              <ul className="space-y-2.5 pt-2">
                {activeCabin.highlights.map((item) => (
                  <li
                    key={item}
                    className="flex items-start gap-2.5 text-sm text-neutral-800 dark:text-neutral-200"
                  >
                    <Check className="w-4 h-4 text-[#D71921] dark:text-[#E6C987] mt-0.5 shrink-0" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="pt-5 border-t border-neutral-200 dark:border-white/10 grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div>
                <div className="font-semibold text-neutral-900 dark:text-white mb-1">
                  Inflight Dining
                </div>
                <p className="text-neutral-600 dark:text-neutral-400 leading-relaxed">
                  {activeCabin.diningNote}
                </p>
              </div>
              <div>
                <div className="font-semibold text-neutral-900 dark:text-white mb-1">
                  Lounge & Boarding
                </div>
                <p className="text-neutral-600 dark:text-neutral-400 leading-relaxed">
                  {activeCabin.loungeNote}
                </p>
              </div>
            </div>
          </div>

          <div className="lg:col-span-6 relative min-h-[320px]">
            <SafeImage
              src={
                selectedCabin === 'First Class' || selectedCabin === 'Business Class'
                  ? ASSETS.youArrived
                  : ASSETS.scenicTaxiway
              }
              alt={`${activeCabin.title} on Emirates PTFS`}
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent" />
            <div className="absolute bottom-6 left-6 right-6 flex items-center justify-between">
              <span className="font-serif text-lg text-white">
                You’ve Arrived the Moment You Board
              </span>
              <button
                type="button"
                onClick={() => onNavigate('home')}
                className="px-4 py-2.5 rounded-md emirates-gradient-red text-white text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
              >
                <span>Reserve {activeCabin.id}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* World's Best Inflight Entertainment (ICE) Feature */}
      <section className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 pb-6">
        <div className="rounded-2xl overflow-hidden border border-neutral-200 dark:border-white/10 bg-gradient-to-r from-[#1A0D10] via-[#2A1116] to-[#171214] text-white grid grid-cols-1 lg:grid-cols-12 items-stretch">
          <div className="lg:col-span-7 relative min-h-[300px]">
            <SafeImage
              src={ASSETS.bestIfe}
              alt="ICE Inflight Entertainment on Emirates PTFS"
              className="w-full h-full object-cover"
            />
          </div>
          <div className="lg:col-span-5 p-8 sm:p-10 flex flex-col justify-center space-y-4">
            <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#F3D79B]">
              <Sparkles className="w-4 h-4" />
              <span>ICE · Information, Communication & Entertainment</span>
            </div>
            <h2 className="font-serif text-3xl font-semibold text-white">
              World’s Best Inflight Entertainment in Every Class
            </h2>
            <p className="text-sm text-neutral-300 leading-relaxed">
              Tune into synchronized flight playlists, live route announcements, trivia rounds hosted by Cabin Crew, and atmospheric boarding soundscapes throughout your Emirates PTFS journey.
            </p>
            <div className="pt-2">
              <button
                type="button"
                onClick={() => onNavigate('skywards')}
                className="inline-flex items-center gap-2 px-5 py-3 rounded-md emirates-gradient-gold text-[#1A1308] text-xs font-semibold hover:brightness-110 transition-all cursor-pointer"
              >
                <span>Earn Miles While You Fly</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
