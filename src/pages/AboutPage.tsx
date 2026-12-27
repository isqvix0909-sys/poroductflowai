import { ArrowRight } from 'lucide-react';
import { About } from '../components/About';
import { Process } from '../components/Process';
import { WhyProductFlowSection } from '../components/WhyProductFlowSection';
import { useRouter } from '../router/RouterContext';
import { OrganicButton } from '../components/ui/OrganicButton';

export function AboutPage() {
  const { navigate } = useRouter();

  return (
    <div className="relative z-10">
      <section className="py-16 lg:py-24">
        <div className="mx-auto max-w-[1240px] px-6 lg:px-8">
          <p className="inline-flex items-center gap-3 text-xs font-medium tracking-[0.06em] text-[#A0A0A0]">
            <span aria-hidden="true" className="h-px w-6 bg-white/45" />
            <span>О ProductFlow.ai</span>
          </p>
          <h1 className="mt-5 max-w-4xl font-[var(--font-display)] text-[clamp(2.4rem,4.8vw,4.1rem)] font-medium leading-[1.05] tracking-[-0.03em] text-white">
            Технологический партнёр, выстроенный вокруг работы вашей компании.
          </h1>
          <p className="mt-6 max-w-[60ch] text-[16px] leading-[1.72] text-[#A0A0A0]">
            ProductFlow.ai родился из простого убеждения: бизнес не должен ломать ежедневные процессы
            ради жёстких коробочных шаблонов. Мы изучаем реальную операционную работу, устраняем
            ручные узкие места и создаём заказное ПО, автоматизацию мессенджеров, AI-ассистентов и
            API-интеграции, работающие как единая система.
          </p>
          <div className="mt-9 flex flex-wrap items-center gap-4">
            <OrganicButton variant="primary" onClick={() => navigate('/contact')}>
              <span>Обсудить проект</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </OrganicButton>
            <OrganicButton variant="outline" onClick={() => navigate('/services')}>
              <span>Все услуги</span>
            </OrganicButton>
          </div>
        </div>
      </section>

      <About />
      <WhyProductFlowSection />
      <Process onStartBuilding={() => navigate('/contact')} />
    </div>
  );
}
