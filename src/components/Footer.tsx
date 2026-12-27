import { TELEGRAM_BASE_URL, TELEGRAM_HANDLE } from '../data/content';
import { getSiteContent } from '../data/contentEn';
import { useLanguage } from '../i18n/LanguageContext';
import { Link } from '../router/RouterContext';
import { BrandMark } from './BrandMark';

interface FooterProps {
  onReplayIntro?: () => void;
}

export function Footer({ onReplayIntro }: FooterProps) {
  const { lang, isEn } = useLanguage();
  const { navLinks } = getSiteContent(lang);

  return (
    <footer className="relative z-10 bg-black/94">
      <div className="w-full overflow-hidden" aria-hidden="true">
        <svg
          viewBox="0 0 1440 24"
          preserveAspectRatio="none"
          className="block h-5 w-full"
          fill="none"
        >
          <path
            d="M0 12 C 180 2, 340 22, 540 12 C 740 2, 920 22, 1120 12 C 1260 5, 1360 18, 1440 12"
            stroke="#ffffff"
            strokeOpacity="0.32"
            strokeWidth="1"
            className="organic-contour-drift"
          />
          <path
            d="M0 15 C 210 22, 410 3, 640 14 C 860 24, 1080 4, 1290 14 C 1360 17, 1405 12, 1440 11"
            stroke="#ffffff"
            strokeOpacity="0.14"
            strokeWidth="0.8"
          />
        </svg>
      </div>

      <div className="mx-auto flex max-w-[1240px] flex-col justify-between gap-6 px-6 py-10 lg:flex-row lg:items-center lg:px-8">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
          <Link
            to="/"
            className="inline-flex items-center gap-2 font-[var(--font-display)] text-[15px] font-medium tracking-[-0.02em] text-white"
          >
            <BrandMark size={18} className="text-white" />
            <span>ProductFlow.ai</span>
          </Link>
          <span aria-hidden="true" className="hidden text-white/25 sm:inline">
            ·
          </span>
          <p className="text-xs text-[#A0A0A0]">
            {isEn ? 'Business Technology Partner' : 'Технологический партнёр для бизнеса'}
          </p>
        </div>

        <nav
          aria-label={isEn ? 'Footer navigation' : 'Навигация в подвале'}
          className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-[#A0A0A0]"
        >
          {navLinks.map((link) => (
            <Link key={link.path} to={link.path} className="transition-colors hover:text-white">
              {link.label}
            </Link>
          ))}
          <Link to="/workflow" className="transition-colors hover:text-white">
            {isEn ? 'Workflow' : 'Архитектура'}
          </Link>
          <Link to="/privacy" className="transition-colors hover:text-white">
            {isEn ? 'Privacy' : 'Конфиденциальность'}
          </Link>
          {onReplayIntro ? (
            <button
              type="button"
              onClick={onReplayIntro}
              className="transition-colors hover:text-white"
            >
              {isEn ? 'Intro' : 'Заставка'}
            </button>
          ) : null}
          <a
            href={TELEGRAM_BASE_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="whitespace-nowrap font-medium text-white transition-opacity hover:opacity-80"
          >
            {TELEGRAM_HANDLE}
          </a>
          <span className="whitespace-nowrap text-[#707070]">© 2026 ProductFlow.ai</span>
        </nav>
      </div>
    </footer>
  );
}
