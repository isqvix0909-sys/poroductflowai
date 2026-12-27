import { Contact } from '../components/Contact';
import { FaqSection } from '../components/FaqSection';
import type { ServiceId } from '../data/content';
import { useLanguage } from '../i18n/LanguageContext';

interface ContactPageProps {
  selectedService: ServiceId;
  onSelectService: (serviceId: ServiceId) => void;
  prefillNote?: string;
  prefillNonce?: number;
}

export function ContactPage({
  selectedService,
  onSelectService,
  prefillNote,
  prefillNonce,
}: ContactPageProps) {
  const { isEn } = useLanguage();

  return (
    <div className="relative z-10 py-10 lg:py-16">
      <div className="mx-auto max-w-[1240px] px-6 pb-4 lg:px-8">
        <p className="inline-flex items-center gap-3 text-xs font-medium tracking-[0.06em] text-[#A0A0A0]">
          <span aria-hidden="true" className="h-px w-6 bg-white/45" />
          <span>{isEn ? 'Start a Project' : 'Начать проект'}</span>
        </p>
        <h1 className="mt-4 max-w-3xl font-[var(--font-display)] text-[clamp(2.2rem,4.5vw,3.75rem)] font-medium leading-[1.06] tracking-[-0.03em] text-white">
          {isEn
            ? 'Describe your workflow — we will architect the exact system.'
            : 'Опишите ваш процесс — мы спроектируем точную систему.'}
        </h1>
      </div>

      <Contact
        selectedService={selectedService}
        onServiceChange={onSelectService}
        prefillNote={prefillNote}
        prefillNonce={prefillNonce}
        compactHeader
      />

      <FaqSection />
    </div>
  );
}
