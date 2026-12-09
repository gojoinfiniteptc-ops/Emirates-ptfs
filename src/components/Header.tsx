import { useState, useRef, useEffect } from 'react';
import { Globe, Sun, Moon, Menu, X, ChevronDown, ExternalLink, Lock } from 'lucide-react';
import { ASSETS, DISCORD_URL } from '../data/assets';
import { PageId } from '../data/airlineData';
import { LANGUAGES, LanguageCode, TranslationBundle } from '../data/translations';
import { SafeImage } from './SafeImage';

interface HeaderProps {
  activePage: PageId;
  onNavigate: (page: PageId) => void;
  language: LanguageCode;
  onLanguageChange: (lang: LanguageCode) => void;
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
  t: TranslationBundle;
}

export function Header({
  activePage,
  onNavigate,
  language,
  onLanguageChange,
  theme,
  onToggleTheme,
  t,
}: HeaderProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [langOpen, setLangOpen] = useState(false);
  const langMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleOutsideClick = (event: MouseEvent) => {
      if (langMenuRef.current && !langMenuRef.current.contains(event.target as Node)) {
        setLangOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, []);

  const navItems: { id: PageId; label: string }[] = [
    { id: 'home', label: t.nav.home },
    { id: 'destinations', label: t.nav.destinations },
    { id: 'experience', label: t.nav.experience },
    { id: 'skywards', label: t.nav.skywards },
    { id: 'careers', label: t.nav.careers },
  ];

  const currentLang = LANGUAGES.find((l) => l.code === language) ?? LANGUAGES[0];

  const handleNavClick = (page: PageId) => {
    onNavigate(page);
    setMobileOpen(false);
  };

  return (
    <header className="sticky top-0 z-50 w-full bg-gradient-to-r from-[#232327] via-[#2B2527] to-[#1D1C20] dark:from-[#0E0E11] dark:via-[#1B0E11] dark:to-[#0C0C0F] text-white border-b border-white/10 shadow-md">
      <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-6">
        {/* Zone 1: Signature Emirates Hanging Crimson Flag + Wordmark */}
        <button
          type="button"
          onClick={() => handleNavClick('home')}
          className="relative flex items-center gap-3.5 shrink-0 group focus:outline-none focus-visible:ring-2 focus-visible:ring-[#E6C987] rounded"
          aria-label="Emirates PTFS Home"
        >
          <div className="relative h-16 w-14 sm:w-16 flex items-start">
            <div className="absolute top-0 left-0 w-14 sm:w-16 h-[78px] sm:h-[86px] emirates-gradient-red shadow-lg rounded-b-sm overflow-hidden transition-transform duration-200 group-hover:translate-y-0.5 flex items-center justify-center p-1 border-x border-b border-white/15">
              <SafeImage
                src={ASSETS.logoSquare}
                alt="Emirates PTFS Crest"
                className="w-full h-full object-contain"
              />
            </div>
          </div>
          <span className="font-serif text-lg sm:text-xl font-semibold tracking-tight text-white whitespace-nowrap shrink-0">
            Emirates PTFS
          </span>
        </button>

        {/* Zone 2: Clean Single-Line Navigation Links (No Fleet) */}
        <nav
          className="hidden lg:flex items-center gap-7 text-sm font-medium"
          aria-label="Primary Navigation"
        >
          {navItems.map((item) => {
            const isActive = activePage === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNavClick(item.id)}
                className={`relative py-5 transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus:outline-none focus-visible:text-[#E6C987] ${
                  isActive ? 'text-white' : 'text-neutral-300 hover:text-white'
                }`}
              >
                {item.label}
                <span
                  className={`absolute bottom-0 inset-x-0 h-[3px] bg-gradient-to-r from-[#D71921] via-[#E6C987] to-[#D71921] transition-opacity duration-200 ${
                    isActive ? 'opacity-100' : 'opacity-0'
                  }`}
                />
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Language Switcher, Theme Switcher & Discord Primary CTA */}
        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          {/* Language Picker */}
          <div className="relative" ref={langMenuRef}>
            <button
              type="button"
              onClick={() => setLangOpen((prev) => !prev)}
              aria-expanded={langOpen}
              aria-haspopup="listbox"
              className="flex items-center gap-1.5 px-2.5 py-2 text-xs font-medium text-neutral-200 hover:text-white hover:bg-white/10 rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer min-h-[40px]"
            >
              <Globe className="w-4 h-4 text-[#E6C987]" />
              <span>{currentLang.label}</span>
              <ChevronDown
                className={`w-3.5 h-3.5 transition-transform duration-150 ${
                  langOpen ? 'rotate-180' : ''
                }`}
              />
            </button>

            {langOpen && (
              <div
                role="listbox"
                aria-label="Select Language"
                className="absolute right-0 mt-2 w-48 rounded-lg bg-white dark:bg-[#19181D] text-[#1A1A1A] dark:text-[#F4F2EE] shadow-xl border border-neutral-200 dark:border-white/10 py-1.5 z-50"
              >
                {LANGUAGES.map((lang) => (
                  <button
                    key={lang.code}
                    type="button"
                    role="option"
                    aria-selected={lang.code === language}
                    onClick={() => {
                      onLanguageChange(lang.code);
                      setLangOpen(false);
                    }}
                    className={`w-full px-3.5 py-2 text-left text-sm flex items-center justify-between transition-colors cursor-pointer ${
                      lang.code === language
                        ? 'bg-gradient-to-r from-[#D71921]/10 to-[#C69C4E]/15 text-[#D71921] dark:text-[#E6C987] font-semibold'
                        : 'hover:bg-neutral-100 dark:hover:bg-white/5'
                    }`}
                  >
                    <span>{lang.nativeName}</span>
                    <span className="text-xs font-mono opacity-70">{lang.label}</span>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Dark / Light Mode Toggle */}
          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            title={theme === 'dark' ? t.footer.lightMode : t.footer.darkMode}
            className="flex items-center justify-center w-10 h-10 rounded-md text-neutral-200 hover:text-white hover:bg-white/10 transition-colors cursor-pointer shrink-0"
          >
            {theme === 'dark' ? (
              <Sun className="w-4 h-4 text-[#E6C987]" />
            ) : (
              <Moon className="w-4 h-4 text-[#E6C987]" />
            )}
          </button>

          {/* Staff Portal Access */}
          <button
            type="button"
            onClick={() => handleNavClick('staff')}
            aria-label="Staff Operations Portal"
            title="Staff Operations Portal"
            className={`hidden md:inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-md border transition-colors whitespace-nowrap shrink-0 cursor-pointer min-h-[40px] ${
              activePage === 'staff'
                ? 'bg-[#D71921]/20 border-[#E6C987]/60 text-[#E6C987]'
                : 'border-white/15 text-neutral-200 hover:text-white hover:bg-white/10'
            }`}
          >
            <Lock className="w-3.5 h-3.5 text-[#E6C987]" />
            <span>Staff</span>
          </button>

          {/* Primary Action: Discord Link */}
          <a
            href={DISCORD_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="hidden sm:inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold text-white emirates-gradient-red hover:brightness-110 rounded-md shadow-sm transition-all whitespace-nowrap shrink-0 min-h-[40px]"
          >
            <span>{t.nav.joinDiscord}</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </a>

          {/* Mobile Hamburger */}
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label="Toggle Navigation Menu"
            aria-expanded={mobileOpen}
            className="lg:hidden flex items-center justify-center w-10 h-10 rounded-md text-neutral-200 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Menu Drawer */}
      {mobileOpen && (
        <div className="lg:hidden bg-[#1D1C20] dark:bg-[#111015] border-t border-white/10 px-4 py-4 space-y-2">
          {navItems.map((item) => {
            const isActive = activePage === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNavClick(item.id)}
                className={`w-full text-left px-4 py-3 rounded-md text-sm font-medium transition-colors cursor-pointer ${
                  isActive
                    ? 'emirates-gradient-red text-white'
                    : 'text-neutral-200 hover:bg-white/5'
                }`}
              >
                {item.label}
              </button>
            );
          })}
          <button
            type="button"
            onClick={() => handleNavClick('staff')}
            className={`w-full flex items-center gap-2 text-left px-4 py-3 rounded-md text-sm font-medium transition-colors cursor-pointer ${
              activePage === 'staff'
                ? 'emirates-gradient-red text-white'
                : 'text-neutral-200 hover:bg-white/5 border border-white/10'
            }`}
          >
            <Lock className="w-4 h-4 text-[#E6C987]" />
            <span>Staff Portal</span>
          </button>
          <div className="pt-2 border-t border-white/10">
            <a
              href={DISCORD_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 text-sm font-semibold text-white emirates-gradient-red rounded-md"
            >
              <span>{t.nav.joinDiscord}</span>
              <ExternalLink className="w-4 h-4" />
            </a>
          </div>
        </div>
      )}
    </header>
  );
}
