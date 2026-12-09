import { ExternalLink, FileText, Sun, Moon, Globe, ArrowUpRight } from 'lucide-react';
import { ASSETS, COPYRIGHT_TEXT, DISCORD_URL } from '../data/assets';
import { PageId } from '../data/airlineData';
import { LANGUAGES, LanguageCode, TranslationBundle } from '../data/translations';
import { SafeImage } from './SafeImage';

interface FooterProps {
  activePage: PageId;
  onNavigate: (page: PageId) => void;
  language: LanguageCode;
  onLanguageChange: (lang: LanguageCode) => void;
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
  t: TranslationBundle;
}

export function Footer({
  activePage,
  onNavigate,
  language,
  onLanguageChange,
  theme,
  onToggleTheme,
  t,
}: FooterProps) {
  const navLinks: { id: PageId; label: string }[] = [
    { id: 'home', label: t.nav.home },
    { id: 'destinations', label: t.nav.destinations },
    { id: 'experience', label: t.nav.experience },
    { id: 'skywards', label: t.nav.skywards },
    { id: 'careers', label: t.nav.careers },
  ];

  return (
    <footer className="mt-20 text-neutral-200 bg-gradient-to-b from-[#232024] via-[#181418] to-[#0E0B0E] dark:from-[#121015] dark:via-[#0D0A0E] dark:to-[#070608] border-t border-white/10">
      {/* Top Emirates Crimson-to-Gold Gradient Trim */}
      <div className="h-1 w-full bg-gradient-to-r from-[#D71921] via-[#C69C4E] to-[#7F0910]" />

      <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 pt-14 pb-10">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-12 border-b border-white/10">
          {/* Brand Column */}
          <div className="md:col-span-4 space-y-4">
            <div className="flex items-center gap-3.5">
              <div className="w-12 h-12 rounded-sm overflow-hidden emirates-gradient-red p-1 shadow-md shrink-0">
                <SafeImage
                  src={ASSETS.logoSquare}
                  alt="Emirates PTFS Logo"
                  className="w-full h-full object-contain"
                />
              </div>
              <div>
                <div className="font-serif text-xl font-semibold text-white">Emirates PTFS</div>
                <div className="text-xs text-[#E6C987]">Fly Better</div>
              </div>
            </div>
            <p className="text-sm text-neutral-400 leading-relaxed max-w-sm">
              {t.footer.tagline}
            </p>
            <a
              href={DISCORD_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-md emirates-gradient-red hover:brightness-110 text-white text-xs font-semibold transition-all"
            >
              <span>{t.footer.discordLabel}</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>

          {/* Navigation Mirror */}
          <div className="md:col-span-3 space-y-3">
            <h3 className="font-serif text-base font-semibold text-white">
              {t.footer.exploreHeading}
            </h3>
            <ul className="space-y-2.5 text-sm">
              {navLinks.map((link) => (
                <li key={link.id}>
                  <button
                    type="button"
                    onClick={() => onNavigate(link.id)}
                    className={`transition-colors cursor-pointer ${
                      activePage === link.id
                        ? 'text-[#E6C987] font-semibold'
                        : 'text-neutral-400 hover:text-white'
                    }`}
                  >
                    {link.label}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Community & Legal Links */}
          <div className="md:col-span-2 space-y-3">
            <h3 className="font-serif text-base font-semibold text-white">
              {t.footer.communityHeading}
            </h3>
            <ul className="space-y-2.5 text-sm text-neutral-400">
              <li>
                <a
                  href={DISCORD_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-white inline-flex items-center gap-1 transition-colors"
                >
                  <span>Discord Hub</span>
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </a>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('careers')}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  Crew Applications
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('skywards')}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  Skywards PTFS
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('staff')}
                  className={`transition-colors cursor-pointer ${
                    activePage === 'staff'
                      ? 'text-[#E6C987] font-semibold'
                      : 'hover:text-white'
                  }`}
                >
                  Staff Portal
                </button>
              </li>
            </ul>
          </div>

          {/* Appearance & Language Controls */}
          <div className="md:col-span-3 space-y-4">
            <h3 className="font-serif text-base font-semibold text-white">
              {t.footer.preferencesHeading}
            </h3>

            {/* Theme Quick Switch */}
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onToggleTheme}
                className="flex-1 flex items-center justify-center gap-2 px-3.5 py-2.5 rounded-md bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-medium text-neutral-200 transition-colors cursor-pointer"
              >
                {theme === 'dark' ? (
                  <>
                    <Sun className="w-4 h-4 text-[#E6C987]" />
                    <span>{t.footer.lightMode}</span>
                  </>
                ) : (
                  <>
                    <Moon className="w-4 h-4 text-[#E6C987]" />
                    <span>{t.footer.darkMode}</span>
                  </>
                )}
              </button>
            </div>

            {/* Language Selector */}
            <div>
              <label
                htmlFor="footer-language"
                className="flex items-center gap-1.5 text-xs text-neutral-400 mb-1.5"
              >
                <Globe className="w-3.5 h-3.5 text-[#E6C987]" />
                <span>Language</span>
              </label>
              <select
                id="footer-language"
                value={language}
                onChange={(e) => onLanguageChange(e.target.value as LanguageCode)}
                className="w-full h-10 px-3 rounded-md bg-[#121015] border border-white/15 text-xs font-medium text-white focus:outline-none focus:ring-2 focus:ring-[#D71921]"
              >
                {LANGUAGES.map((lang) => (
                  <option key={lang.code} value={lang.code}>
                    {lang.nativeName} ({lang.label})
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Dedicated Copyright Section with Tappable Terms & Conditions Page Button */}
        <section
          id="copyright-section"
          aria-label="Copyright and Legal"
          className="pt-8 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6"
        >
          <div className="space-y-1.5 max-w-3xl">
            <p className="text-sm font-medium text-white leading-relaxed">
              {COPYRIGHT_TEXT}
            </p>
            <p className="text-xs text-neutral-400">
              Virtual aviation community operating on Pilot Training Flight Simulator (PTFS).
            </p>
          </div>

          <button
            type="button"
            onClick={() => onNavigate('terms')}
            className={`inline-flex items-center gap-2.5 px-5 py-3 rounded-lg text-sm font-semibold transition-all whitespace-nowrap shrink-0 cursor-pointer shadow-md ${
              activePage === 'terms'
                ? 'emirates-gradient-gold text-[#1A140B]'
                : 'bg-gradient-to-r from-[#D71921] via-[#B5121B] to-[#C69C4E] text-white hover:brightness-110'
            }`}
          >
            <FileText className="w-4 h-4" />
            <span>{t.footer.termsButton}</span>
            <ArrowUpRight className="w-4 h-4" />
          </button>
        </section>
      </div>
    </footer>
  );
}
