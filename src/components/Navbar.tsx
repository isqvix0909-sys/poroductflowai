import { motion } from 'framer-motion';
import { ArrowRight, Menu, Send, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { TELEGRAM_BASE_URL, TELEGRAM_HANDLE } from '../data/content';
import { getSiteContent } from '../data/contentEn';
import { useLanguage } from '../i18n/LanguageContext';
import { Link, useRouter } from '../router/RouterContext';
import { BrandMark } from './BrandMark';
import { MagneticWrapper } from './MagneticButton';
import { emitNeuralPulse } from './neural/neuralPulseBus';

export function Navbar() {
  const { pathname, navigate } = useRouter();
  const { lang, setLang, isEn } = useLanguage();
  const { navLinks } = getSiteContent(lang);

  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 18);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setMobileMenuOpen(false);
  }, [pathname]);

  const isActivePath = (targetPath: string) => {
    if (targetPath === '/') return pathname === '/';
    return pathname === targetPath || pathname.startsWith(`${targetPath}/`);
  };

  return (
    <header
      className={`sticky top-0 z-50 backdrop-blur-md transition-colors duration-200 ${
        scrolled
          ? 'border-b border-white/[0.14] bg-black/88'
          : 'border-b border-transparent bg-black/50'
      }`}
    >
      <div className="mx-auto flex h-[72px] max-w-[1240px] items-center justify-between gap-6 px-6 lg:px-8">
        <Link
          to="/"
          onClick={(e) => emitNeuralPulse(e.clientX, e.clientY, 0.7)}
          className="inline-flex items-center gap-2.5 whitespace-nowrap shrink-0 font-[var(--font-display)] text-[17px] font-medium tracking-[-0.02em] text-white transition-opacity duration-150 hover:opacity-85 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
        >
          <BrandMark size={22} className="shrink-0 text-white" />
          <span>ProductFlow.ai</span>
        </Link>

        <nav
          aria-label={isEn ? 'Primary navigation' : 'Основная навигация'}
          className="hidden md:flex items-center gap-5 lg:gap-7 text-[13.5px] font-medium text-[#A0A0A0]"
        >
          {navLinks.map((link) => {
            const active = isActivePath(link.path);
            return (
              <Link
                key={link.path}
                to={link.path}
                aria-current={active ? 'page' : undefined}
                className={`relative whitespace-nowrap shrink-0 py-1.5 transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white ${
                  active ? 'text-white' : 'text-[#A0A0A0] hover:text-white'
                }`}
              >
                {link.label}
                {active ? (
                  <motion.span
                    layoutId="nav-active-indicator"
                    transition={{ type: 'spring', stiffness: 360, damping: 32 }}
                    className="absolute right-0 -bottom-0.5 left-0 h-px bg-white"
                  />
                ) : null}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-2.5 shrink-0">
          {/* Compact RU / EN language switcher */}
          <div
            role="group"
            aria-label={isEn ? 'Language switcher' : 'Переключатель языка'}
            className="inline-flex items-center rounded-full border border-white/[0.14] bg-black/70 p-0.5"
          >
            <button
              type="button"
              data-testid="lang-ru-btn"
              aria-pressed={lang === 'ru'}
              onClick={() => setLang('ru')}
              className={`min-h-8 whitespace-nowrap rounded-full px-2.5 font-[var(--font-mono)] text-[11px] font-medium transition-colors ${
                lang === 'ru' ? 'bg-white text-black' : 'text-white/65 hover:text-white'
              }`}
            >
              RU
            </button>
            <button
              type="button"
              data-testid="lang-en-btn"
              aria-pressed={lang === 'en'}
              onClick={() => setLang('en')}
              className={`min-h-8 whitespace-nowrap rounded-full px-2.5 font-[var(--font-mono)] text-[11px] font-medium transition-colors ${
                lang === 'en' ? 'bg-white text-black' : 'text-white/65 hover:text-white'
              }`}
            >
              EN
            </button>
          </div>

          <div className="hidden md:block">
            <MagneticWrapper>
              <button
                type="button"
                onClick={(e) => {
                  emitNeuralPulse(e.clientX, e.clientY, 1.1);
                  navigate('/contact');
                }}
                className="group inline-flex min-h-10 items-center gap-2 whitespace-nowrap shrink-0 rounded-full border border-white/[0.24] bg-white px-4 py-2 text-xs font-medium text-black transition-all duration-150 hover:bg-white/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
              >
                <span>{isEn ? 'Start Project' : 'Начать проект'}</span>
                <ArrowRight
                  className="h-3.5 w-3.5 transition-transform duration-150 group-hover:translate-x-0.5"
                  aria-hidden="true"
                />
              </button>
            </MagneticWrapper>
          </div>

          <button
            type="button"
            aria-label={
              mobileMenuOpen
                ? isEn
                  ? 'Close navigation menu'
                  : 'Закрыть меню навигации'
                : isEn
                  ? 'Open navigation menu'
                  : 'Открыть меню навигации'
            }
            aria-expanded={mobileMenuOpen}
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className="inline-flex h-11 w-11 items-center justify-center rounded-lg border border-white/[0.18] text-white/85 transition-colors hover:border-white/50 hover:text-white md:hidden"
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {mobileMenuOpen ? (
        <nav
          aria-label={isEn ? 'Mobile navigation' : 'Мобильная навигация'}
          className="border-t border-white/[0.12] bg-[#050505] px-6 py-4 md:hidden"
        >
          <div className="flex flex-col gap-1">
            {navLinks.map((link) => {
              const active = isActivePath(link.path);
              return (
                <Link
                  key={link.path}
                  to={link.path}
                  aria-current={active ? 'page' : undefined}
                  className={`flex min-h-11 items-center rounded-lg px-3 text-[15px] font-medium transition-colors ${
                    active
                      ? 'bg-white/[0.08] text-white'
                      : 'text-white/80 hover:bg-white/[0.06] hover:text-white'
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}
            <Link
              to="/workflow"
              className="flex min-h-11 items-center rounded-lg px-3 text-[15px] font-medium text-white/80 transition-colors hover:bg-white/[0.06] hover:text-white"
            >
              {isEn ? 'Workflow Architecture' : 'Архитектура процессов'}
            </Link>
            <button
              type="button"
              onClick={() => navigate('/contact')}
              className="mt-3 inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-full bg-white px-4 py-2.5 text-sm font-medium text-black transition-opacity hover:opacity-90"
            >
              <span>{isEn ? 'Start Project' : 'Начать проект'}</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
            <a
              href={TELEGRAM_BASE_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-2 inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-full border border-white/[0.2] bg-black px-4 py-2.5 text-sm font-medium text-white/90 transition-colors hover:border-white/50"
            >
              <Send className="h-4 w-4" aria-hidden="true" />
              <span>{TELEGRAM_HANDLE}</span>
            </a>
          </div>
        </nav>
      ) : null}
    </header>
  );
}
