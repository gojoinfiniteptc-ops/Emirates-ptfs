import { useState } from 'react';
import { ArrowRight, Check, ExternalLink, X } from 'lucide-react';
import { CAREER_ROLES, CareerRole } from '../data/airlineData';
import { ASSETS, DISCORD_URL } from '../data/assets';
import { TranslationBundle } from '../data/translations';
import { SafeImage } from '../components/SafeImage';

interface CareersPageProps {
  t: TranslationBundle;
}

const DEPARTMENTS = [
  'All',
  'Cabin Crew',
  'Flight Operations',
  'Ground Services',
  'Community & Events',
] as const;

export function CareersPage({ t }: CareersPageProps) {
  const [department, setDepartment] = useState<(typeof DEPARTMENTS)[number]>('All');
  const [activeRole, setActiveRole] = useState<CareerRole | null>(null);

  const visibleRoles = CAREER_ROLES.filter(
    (role) => department === 'All' || role.department === department
  );

  return (
    <div className="space-y-16">
      {/* Careers Hero Banner */}
      <section className="relative h-[400px] sm:h-[460px] w-full overflow-hidden bg-[#141013]">
        <SafeImage
          src={ASSETS.elevateCareer}
          alt="Elevate Your Career — One Crew. One Sky. Endless Possibilities."
          className="w-full h-full object-cover object-center"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0D0A0C]/92 via-[#230B10]/45 to-[#0D0A0C]/25" />
        <div className="relative z-10 max-w-[1360px] mx-auto h-full px-4 sm:px-6 lg:px-8 flex flex-col justify-end pb-12">
          <div className="max-w-2xl space-y-3">
            <p className="text-xs font-semibold tracking-wide text-[#F3D79B]">
              Emirates Group PTFS · Careers & Recruitment
            </p>
            <h1 className="font-serif text-4xl sm:text-5xl font-semibold text-white">
              {t.pages.careersTitle}
            </h1>
            <p className="text-base text-neutral-200 leading-relaxed">
              {t.pages.careersSub}
            </p>
          </div>
        </div>
      </section>

      {/* Open Roles Directory */}
      <section className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-neutral-200 dark:border-white/10">
          <div className="space-y-1">
            <h2 className="font-serif text-3xl font-semibold text-neutral-900 dark:text-white">
              Open Community Positions
            </h2>
            <p className="text-sm text-neutral-600 dark:text-neutral-400">
              All training and crew onboarding take place inside our official Emirates PTFS Discord.
            </p>
          </div>

          <div className="flex flex-wrap gap-1.5 p-1 rounded-lg bg-neutral-100 dark:bg-white/5">
            {DEPARTMENTS.map((dept) => (
              <button
                key={dept}
                type="button"
                onClick={() => setDepartment(dept)}
                className={`px-3.5 py-2 rounded-md text-xs font-semibold transition-all whitespace-nowrap cursor-pointer ${
                  department === dept
                    ? 'emirates-gradient-red text-white shadow-sm'
                    : 'text-neutral-600 dark:text-neutral-300 hover:text-neutral-900 dark:hover:text-white'
                }`}
              >
                {dept}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {visibleRoles.map((role) => (
            <article
              key={role.id}
              className="rounded-xl p-6 sm:p-7 border border-neutral-200 dark:border-white/10 bg-gradient-to-br from-white via-[#FAF7F2] to-[#F3EBE0] dark:from-[#1A181F] dark:to-[#131217] flex flex-col justify-between space-y-5"
            >
              <div className="space-y-3">
                <div className="text-xs text-neutral-500 dark:text-neutral-400">
                  <span>{role.department}</span>
                  <span aria-hidden="true" className="mx-2">
                    ·
                  </span>
                  <span>{role.location}</span>
                  <span aria-hidden="true" className="mx-2">
                    ·
                  </span>
                  <span>{role.commitment}</span>
                </div>
                <h3 className="font-serif text-2xl font-semibold text-neutral-900 dark:text-white">
                  {role.title}
                </h3>
                <p className="text-sm text-neutral-600 dark:text-neutral-300 leading-relaxed">
                  {role.summary}
                </p>
              </div>

              <div className="pt-4 border-t border-neutral-200 dark:border-white/10 flex items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={() => setActiveRole(role)}
                  className="text-xs font-semibold text-[#D71921] dark:text-[#E6C987] hover:underline inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <span>View Requirements</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>

                <a
                  href={DISCORD_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-4 py-2.5 rounded-md emirates-gradient-red hover:brightness-110 text-white text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap"
                >
                  <span>Apply on Discord</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Flight Deck & Crew Culture Feature */}
      <section className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 pb-6">
        <div className="rounded-2xl overflow-hidden border border-neutral-200 dark:border-white/10 grid grid-cols-1 lg:grid-cols-12 items-stretch bg-gradient-to-r from-[#1A0D10] via-[#261216] to-[#131115] text-white">
          <div className="lg:col-span-6 relative min-h-[290px]">
            <SafeImage
              src={ASSETS.apronFront}
              alt="Emirates PTFS Crew Readiness on the Apron"
              className="w-full h-full object-cover"
            />
          </div>
          <div className="lg:col-span-6 p-8 sm:p-10 flex flex-col justify-center space-y-4">
            <p className="text-xs font-semibold text-[#F3D79B]">
              Structured Training Academy
            </p>
            <h2 className="font-serif text-3xl font-semibold text-white">
              Mentorship From First Orientation to Senior Captain
            </h2>
            <p className="text-sm text-neutral-300 leading-relaxed">
              Whether you are stepping into Cabin Hospitality for the first time or preparing for your Flight Operations checkride, our dedicated trainers guide every applicant step-by-step on Discord.
            </p>
            <div className="pt-2">
              <a
                href={DISCORD_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-md emirates-gradient-gold text-[#1A1308] text-xs font-semibold hover:brightness-110 transition-all"
              >
                <span>Start Your Application on Discord</span>
                <ExternalLink className="w-4 h-4" />
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* Role Briefing Modal */}
      {activeRole && (
        <div
          className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="role-modal-title"
        >
          <div className="w-full max-w-lg rounded-xl overflow-hidden bg-white dark:bg-[#17161B] border border-neutral-200 dark:border-white/15 shadow-2xl">
            <div className="emirates-gradient-red p-5 text-white flex items-start justify-between gap-4">
              <div>
                <div className="text-xs text-white/80">
                  {activeRole.department} · {activeRole.commitment}
                </div>
                <h3 id="role-modal-title" className="font-serif text-2xl font-semibold mt-1">
                  {activeRole.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setActiveRole(null)}
                aria-label="Close role details"
                className="w-9 h-9 rounded-md hover:bg-white/15 flex items-center justify-center cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-5">
              <p className="text-sm text-neutral-700 dark:text-neutral-300 leading-relaxed">
                {activeRole.summary}
              </p>

              <div className="space-y-2.5">
                <h4 className="text-xs font-semibold text-neutral-900 dark:text-white">
                  Requirements
                </h4>
                <ul className="space-y-2">
                  {activeRole.requirements.map((req) => (
                    <li
                      key={req}
                      className="flex items-start gap-2 text-sm text-neutral-700 dark:text-neutral-300"
                    >
                      <Check className="w-4 h-4 text-[#D71921] dark:text-[#E6C987] mt-0.5 shrink-0" />
                      <span>{req}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="space-y-2.5">
                <h4 className="text-xs font-semibold text-neutral-900 dark:text-white">
                  Crew Benefits
                </h4>
                <ul className="space-y-2">
                  {activeRole.benefits.map((benefit) => (
                    <li
                      key={benefit}
                      className="flex items-start gap-2 text-sm text-neutral-700 dark:text-neutral-300"
                    >
                      <Check className="w-4 h-4 text-[#C69C4E] mt-0.5 shrink-0" />
                      <span>{benefit}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="pt-4 border-t border-neutral-200 dark:border-white/10 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setActiveRole(null)}
                  className="px-4 py-2.5 rounded-md border border-neutral-300 dark:border-white/15 text-xs font-semibold text-neutral-700 dark:text-neutral-300 hover:bg-neutral-100 dark:hover:bg-white/5 cursor-pointer"
                >
                  Close
                </button>
                <a
                  href={DISCORD_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-5 py-2.5 rounded-md emirates-gradient-red text-white text-xs font-semibold inline-flex items-center gap-2"
                >
                  <span>Apply via Discord</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
