import { useState } from 'react';
import { Calculator, Check, ExternalLink } from 'lucide-react';
import {
  AIRPORTS,
  CABIN_OFFERINGS,
  CabinClass,
  SKYWARDS_TIERS,
} from '../data/airlineData';
import { ASSETS, DISCORD_URL } from '../data/assets';
import { TranslationBundle } from '../data/translations';
import { SafeImage } from '../components/SafeImage';

interface SkywardsPageProps {
  t: TranslationBundle;
}

export function SkywardsPage({ t }: SkywardsPageProps) {
  const [selectedTierId, setSelectedTierId] = useState<'Blue' | 'Silver' | 'Gold' | 'Platinum'>(
    'Gold'
  );
  const [destCode, setDestCode] = useState('LHR');
  const [cabin, setCabin] = useState<CabinClass>('Business Class');
  const [isReturn, setIsReturn] = useState(true);

  const selectedTier =
    SKYWARDS_TIERS.find((tier) => tier.id === selectedTierId) ?? SKYWARDS_TIERS[0];
  const destination =
    AIRPORTS.find((a) => a.code === destCode && a.code !== 'DXB') ?? AIRPORTS[1];
  const cabinMult = CABIN_OFFERINGS.find((c) => c.id === cabin)?.multiplier ?? 1;

  const legMiles = Math.round(destination.milesFromHub * cabinMult * selectedTier.bonusMultiplier);
  const totalSkywardsMiles = isReturn ? legMiles * 2 : legMiles;
  const tierMilesEarned = Math.round(destination.milesFromHub * cabinMult * (isReturn ? 2 : 1));

  return (
    <div className="space-y-16">
      {/* Hero Banner */}
      <section className="relative bg-gradient-to-b from-[#1B130A] via-[#261B0D] to-[#140F0A] text-white overflow-hidden">
        <div className="w-full h-56 sm:h-72 relative overflow-hidden">
          <SafeImage
            src={ASSETS.skywardsBanner}
            alt="Earn Skywards Miles Every Day with Emirates PTFS"
            className="w-full h-full object-cover object-center"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#1B130A] via-[#1B130A]/30 to-black/25" />
        </div>
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 pb-12 -mt-6 relative z-10 flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="max-w-2xl space-y-3">
            <p className="text-xs font-semibold tracking-wide text-[#E6C987]">
              Emirates Skywards PTFS · Loyalty & Tier Rewards
            </p>
            <h1 className="font-serif text-4xl sm:text-5xl font-semibold text-white">
              {t.pages.skywardsTitle}
            </h1>
            <p className="text-base text-neutral-300 leading-relaxed">
              {t.pages.skywardsSub}
            </p>
          </div>
          <a
            href={DISCORD_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-6 py-3.5 rounded-md emirates-gradient-gold text-[#1A1308] text-sm font-semibold hover:brightness-110 transition-all whitespace-nowrap shrink-0 shadow-lg"
          >
            <span>Register Skywards on Discord</span>
            <ExternalLink className="w-4 h-4" />
          </a>
        </div>
      </section>

      {/* Four Skywards Membership Tiers */}
      <section className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="space-y-2">
          <p className="text-xs font-semibold text-[#D71921] dark:text-[#E6C987]">
            Membership Tiers
          </p>
          <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-neutral-900 dark:text-white">
            Rise Through Blue, Silver, Gold, and Platinum
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
          {SKYWARDS_TIERS.map((tier) => {
            const isSelected = tier.id === selectedTierId;
            return (
              <div
                key={tier.id}
                className={`rounded-xl overflow-hidden border transition-all flex flex-col justify-between bg-white dark:bg-[#17161B] ${
                  isSelected
                    ? 'border-[#C69C4E] ring-2 ring-[#C69C4E]/30 shadow-lg'
                    : 'border-neutral-200 dark:border-white/10'
                }`}
              >
                <div>
                  <div className={`p-5 bg-gradient-to-br ${tier.gradient} text-white`}>
                    <div className="text-xs text-white/80 font-mono tabular-nums">
                      {tier.threshold}
                    </div>
                    <h3 className="font-serif text-2xl font-semibold mt-1">{tier.id}</h3>
                    <div className="text-xs text-white/90 mt-1 tabular-nums">
                      {tier.bonusMultiplier}x Miles Multiplier
                    </div>
                  </div>
                  <div className="p-5 space-y-4">
                    <p className="text-xs text-neutral-600 dark:text-neutral-300 leading-relaxed">
                      {tier.summary}
                    </p>
                    <ul className="space-y-2">
                      {tier.perks.map((perk) => (
                        <li
                          key={perk}
                          className="flex items-start gap-2 text-xs text-neutral-800 dark:text-neutral-200"
                        >
                          <Check className="w-3.5 h-3.5 text-[#D71921] dark:text-[#E6C987] mt-0.5 shrink-0" />
                          <span>{perk}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
                <div className="px-5 pb-5">
                  <button
                    type="button"
                    onClick={() => setSelectedTierId(tier.id)}
                    className={`w-full py-2.5 rounded-md text-xs font-semibold transition-colors cursor-pointer ${
                      isSelected
                        ? 'emirates-gradient-red text-white'
                        : 'bg-neutral-100 dark:bg-white/5 text-neutral-800 dark:text-neutral-200 hover:bg-neutral-200 dark:hover:bg-white/10'
                    }`}
                  >
                    {isSelected ? 'Selected in Calculator' : `Calculate with ${tier.id}`}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Interactive Skywards PTFS Miles Calculator */}
      <section className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="rounded-2xl overflow-hidden border border-neutral-200 dark:border-white/10 bg-gradient-to-br from-white via-[#FAF7F2] to-[#F3EBE0] dark:from-[#1A181F] dark:via-[#15141A] dark:to-[#111015] grid grid-cols-1 lg:grid-cols-12">
          <div className="lg:col-span-7 p-6 sm:p-10 space-y-6">
            <div className="flex items-center gap-2 text-xs font-semibold text-[#D71921] dark:text-[#E6C987]">
              <Calculator className="w-4 h-4" />
              <span>Interactive Miles Calculator</span>
            </div>
            <h2 className="font-serif text-3xl font-semibold text-neutral-900 dark:text-white">
              Estimate Your Skywards PTFS Miles
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="calc-dest"
                  className="block text-xs font-medium text-neutral-600 dark:text-neutral-400 mb-1.5"
                >
                  Destination (from Dubai Hub DXB)
                </label>
                <select
                  id="calc-dest"
                  value={destCode}
                  onChange={(e) => setDestCode(e.target.value)}
                  className="w-full h-12 px-3.5 rounded-lg border border-neutral-300 dark:border-white/15 bg-white dark:bg-[#100F14] text-sm font-medium text-neutral-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#D71921]"
                >
                  {AIRPORTS.filter((a) => a.code !== 'DXB').map((a) => (
                    <option key={a.code} value={a.code}>
                      {a.city} ({a.code})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="calc-cabin"
                  className="block text-xs font-medium text-neutral-600 dark:text-neutral-400 mb-1.5"
                >
                  Cabin Class
                </label>
                <select
                  id="calc-cabin"
                  value={cabin}
                  onChange={(e) => setCabin(e.target.value as CabinClass)}
                  className="w-full h-12 px-3.5 rounded-lg border border-neutral-300 dark:border-white/15 bg-white dark:bg-[#100F14] text-sm font-medium text-neutral-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#D71921]"
                >
                  {CABIN_OFFERINGS.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.id}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="calc-tier"
                  className="block text-xs font-medium text-neutral-600 dark:text-neutral-400 mb-1.5"
                >
                  Current Skywards Tier
                </label>
                <select
                  id="calc-tier"
                  value={selectedTierId}
                  onChange={(e) =>
                    setSelectedTierId(
                      e.target.value as 'Blue' | 'Silver' | 'Gold' | 'Platinum'
                    )
                  }
                  className="w-full h-12 px-3.5 rounded-lg border border-neutral-300 dark:border-white/15 bg-white dark:bg-[#100F14] text-sm font-medium text-neutral-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#D71921]"
                >
                  {SKYWARDS_TIERS.map((tier) => (
                    <option key={tier.id} value={tier.id}>
                      {tier.id} ({tier.bonusMultiplier}x)
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <span className="block text-xs font-medium text-neutral-600 dark:text-neutral-400 mb-1.5">
                  Journey Type
                </span>
                <div className="grid grid-cols-2 gap-1.5 p-1 rounded-lg bg-neutral-200/70 dark:bg-white/5 h-12">
                  <button
                    type="button"
                    onClick={() => setIsReturn(true)}
                    className={`rounded-md text-xs font-semibold transition-all cursor-pointer ${
                      isReturn
                        ? 'emirates-gradient-red text-white'
                        : 'text-neutral-700 dark:text-neutral-300'
                    }`}
                  >
                    Return
                  </button>
                  <button
                    type="button"
                    onClick={() => setIsReturn(false)}
                    className={`rounded-md text-xs font-semibold transition-all cursor-pointer ${
                      !isReturn
                        ? 'emirates-gradient-red text-white'
                        : 'text-neutral-700 dark:text-neutral-300'
                    }`}
                  >
                    One Way
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Calculation Readout Panel */}
          <div className="lg:col-span-5 p-6 sm:p-10 bg-gradient-to-br from-[#241316] via-[#1C1214] to-[#120E10] text-white flex flex-col justify-between space-y-6">
            <div className="space-y-4">
              <div className="text-xs text-[#F3D79B] font-mono">
                DXB {isReturn ? '⇄' : '→'} {destination.code} · {cabin} · {selectedTier.id}
              </div>

              <div className="pb-5 border-b border-white/10">
                <div className="text-xs text-neutral-400">Estimated Skywards Miles</div>
                <div className="font-mono text-4xl sm:text-5xl font-semibold text-[#F3D79B] mt-1 tabular-nums">
                  {totalSkywardsMiles.toLocaleString()}
                </div>
              </div>

              <div>
                <div className="text-xs text-neutral-400">Tier Miles Toward Next Level</div>
                <div className="font-mono text-2xl font-semibold text-white mt-1 tabular-nums">
                  +{tierMilesEarned.toLocaleString()} Tier Miles
                </div>
              </div>
            </div>

            <a
              href={DISCORD_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full py-3.5 px-5 rounded-md emirates-gradient-gold text-[#1A1308] text-sm font-semibold text-center inline-flex items-center justify-center gap-2 hover:brightness-110 transition-all"
            >
              <span>Log Flight Miles on Discord</span>
              <ExternalLink className="w-4 h-4" />
            </a>
          </div>
        </div>
      </section>

      {/* Partner Hubs Visual Feature */}
      <section className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 pb-6">
        <div className="rounded-2xl overflow-hidden border border-neutral-200 dark:border-white/10 grid grid-cols-1 lg:grid-cols-12 items-stretch bg-white dark:bg-[#17161B]">
          <div className="lg:col-span-6 relative min-h-[280px]">
            <SafeImage
              src={ASSETS.partnerTarmac}
              alt="Earn Skywards Miles Across Partner PTFS Hubs"
              className="w-full h-full object-cover"
            />
          </div>
          <div className="lg:col-span-6 p-7 sm:p-10 flex flex-col justify-center space-y-3">
            <div className="text-xs font-semibold text-[#D71921] dark:text-[#E6C987]">
              Community Fly-Ins & Partner Events
            </div>
            <h3 className="font-serif text-2xl sm:text-3xl font-semibold text-neutral-900 dark:text-white">
              Earn Bonus Miles During Joint PTFS Events
            </h3>
            <p className="text-sm text-neutral-600 dark:text-neutral-300 leading-relaxed">
              Join weekend alliance fly-ins and inter-airline ceremonies hosted on our Discord server to earn double Skywards PTFS Miles and commemorative event ribbons.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
