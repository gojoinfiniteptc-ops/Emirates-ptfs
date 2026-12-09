import { ArrowLeft, ExternalLink, ShieldCheck } from 'lucide-react';
import { PageId, TERMS_SECTIONS } from '../data/airlineData';
import { ASSETS, COPYRIGHT_TEXT, DISCORD_URL } from '../data/assets';
import { TranslationBundle } from '../data/translations';
import { SafeImage } from '../components/SafeImage';

interface TermsPageProps {
  t: TranslationBundle;
  onNavigate: (page: PageId) => void;
}

export function TermsPage({ t, onNavigate }: TermsPageProps) {
  const scrollToSection = (id: string) => {
    const el = document.getElementById(`terms-${id}`);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <div className="space-y-12">
      {/* Official Emirates PTFS Red Masthead Banner */}
      <section className="relative overflow-hidden bg-[#5A060B] text-white">
        <SafeImage
          src={ASSETS.redBanner}
          alt="Emirates PTFS Terms and Conditions Banner"
          className="absolute inset-0 w-full h-full object-cover opacity-80"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#450408]/95 via-[#7B0A11]/85 to-[#2B0407]/92" />

        <div className="relative z-10 max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-16 space-y-6">
          <button
            type="button"
            onClick={() => onNavigate('home')}
            className="inline-flex items-center gap-2 text-xs font-semibold text-[#F3D79B] hover:text-white transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>{t.pages.backHome}</span>
          </button>

          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="space-y-3 max-w-3xl">
              <div className="flex items-center gap-2 text-xs font-semibold text-[#F3D79B]">
                <ShieldCheck className="w-4 h-4" />
                <span>Emirates Group PTFS · Legal & Community Governance · Updated 2026</span>
              </div>
              <h1 className="font-serif text-4xl sm:text-5xl font-semibold text-white">
                {t.pages.termsTitle}
              </h1>
              <p className="text-base text-white/85 leading-relaxed">
                {t.pages.termsSub}
              </p>
            </div>

            <div className="w-20 h-20 rounded-md overflow-hidden emirates-gradient-red p-1.5 border border-white/20 shadow-lg shrink-0">
              <SafeImage
                src={ASSETS.logoSquare}
                alt="Emirates PTFS Crest"
                className="w-full h-full object-contain"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Full Legal Document Layout with Sticky Table of Contents */}
      <section className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 pb-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          {/* Sidebar Table of Contents */}
          <aside className="lg:col-span-4 lg:sticky lg:top-24 rounded-xl border border-neutral-200 dark:border-white/10 bg-gradient-to-b from-white to-[#FAF7F2] dark:from-[#1A181F] dark:to-[#131217] p-6 space-y-5">
            <div className="space-y-1">
              <h2 className="font-serif text-xl font-semibold text-neutral-900 dark:text-white">
                Contents
              </h2>
              <p className="text-xs text-neutral-500 dark:text-neutral-400">
                Jump directly to any clause in our Terms & Conditions.
              </p>
            </div>

            <nav aria-label="Terms sections" className="space-y-1">
              {TERMS_SECTIONS.map((sec) => (
                <button
                  key={sec.id}
                  type="button"
                  onClick={() => scrollToSection(sec.id)}
                  className="w-full text-left px-3 py-2.5 rounded-md text-xs font-medium text-neutral-700 dark:text-neutral-300 hover:bg-neutral-100 dark:hover:bg-white/5 hover:text-[#D71921] dark:hover:text-[#E6C987] transition-colors flex items-baseline gap-2.5 cursor-pointer"
                >
                  <span className="font-mono text-[#D71921] dark:text-[#E6C987] shrink-0">
                    {sec.number}.
                  </span>
                  <span>{sec.title}</span>
                </button>
              ))}
            </nav>

            <div className="pt-4 border-t border-neutral-200 dark:border-white/10 space-y-3">
              <p className="text-xs text-neutral-600 dark:text-neutral-400 leading-relaxed">
                Have questions about our rules or moderation policy? Reach our administration desk on Discord.
              </p>
              <a
                href={DISCORD_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-md emirates-gradient-red text-white text-xs font-semibold hover:brightness-110 transition-all"
              >
                <span>Contact via Official Discord</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          </aside>

          {/* Main Clauses Column */}
          <div className="lg:col-span-8 space-y-8">
            {/* Explicit Copyright & Non-Affiliation Highlight Card */}
            <div className="rounded-xl p-6 sm:p-7 border border-[#D71921]/30 bg-gradient-to-r from-[#D71921]/8 via-[#C69C4E]/8 to-transparent dark:from-[#D71921]/15 dark:via-[#C69C4E]/10 dark:to-transparent space-y-2">
              <div className="text-xs font-semibold text-[#D71921] dark:text-[#E6C987]">
                Official Copyright & Non-Affiliation Notice
              </div>
              <p className="font-serif text-lg sm:text-xl font-semibold text-neutral-900 dark:text-white leading-snug">
                {COPYRIGHT_TEXT}
              </p>
            </div>

            {TERMS_SECTIONS.map((sec) => (
              <article
                key={sec.id}
                id={`terms-${sec.id}`}
                className="scroll-mt-24 rounded-xl p-6 sm:p-8 border border-neutral-200 dark:border-white/10 bg-white dark:bg-[#17161B] space-y-4"
              >
                <h2 className="font-serif text-2xl font-semibold text-neutral-900 dark:text-white">
                  <span className="font-mono text-lg text-[#D71921] dark:text-[#E6C987] mr-2.5">
                    {sec.number}.
                  </span>
                  {sec.title}
                </h2>
                <div className="space-y-3.5 text-sm sm:text-[15px] text-neutral-700 dark:text-neutral-300 leading-relaxed">
                  {sec.paragraphs.map((para, idx) => (
                    <p key={idx}>{para}</p>
                  ))}
                </div>
              </article>
            ))}

            <div className="pt-4 flex flex-wrap items-center justify-between gap-4">
              <button
                type="button"
                onClick={() => onNavigate('home')}
                className="inline-flex items-center gap-2 px-5 py-3 rounded-md border border-neutral-300 dark:border-white/15 text-sm font-semibold text-neutral-800 dark:text-neutral-200 hover:bg-neutral-100 dark:hover:bg-white/5 transition-colors cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>{t.pages.backHome}</span>
              </button>

              <a
                href={DISCORD_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-md emirates-gradient-red text-white text-sm font-semibold hover:brightness-110 transition-all"
              >
                <span>Join Emirates PTFS Discord</span>
                <ExternalLink className="w-4 h-4" />
              </a>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
