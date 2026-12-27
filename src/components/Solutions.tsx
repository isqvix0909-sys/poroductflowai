import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowRight } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import type { ServiceId } from '../data/content';
import { getSiteContent } from '../data/contentEn';
import { useLanguage } from '../i18n/LanguageContext';
import { Link } from '../router/RouterContext';
import { computeActiveNodeIndex } from '../utils/neuralField';
import { AnimatedWorkflow, type WorkflowNodeItem } from './neural/AnimatedWorkflow';
import { SectionHeading } from './ui/SectionHeading';

gsap.registerPlugin(ScrollTrigger);

interface SolutionsProps {
  onSelectOutcomeService: (serviceId: ServiceId) => void;
  showDedicatedPageLink?: boolean;
}

interface SolutionWorkflowItem extends WorkflowNodeItem {
  relatedService: ServiceId;
}

const SECONDARY_CONTOURS = [
  'M 40 230 C 110 210, 130 175, 170 165 C 250 185, 330 132, 425 95 C 515 128, 600 232, 690 205 C 780 175, 855 142, 945 112 C 1035 148, 1095 242, 1165 218 C 1220 200, 1265 170, 1310 150',
  'M 45 95 C 105 118, 135 148, 170 165 C 275 130, 340 72, 425 95 C 540 68, 610 170, 690 205 C 800 232, 855 88, 945 112 C 1045 84, 1105 186, 1165 218 C 1220 232, 1270 250, 1310 270',
  'M 170 165 C 295 245, 520 285, 690 205',
  'M 425 95 C 580 34, 795 36, 945 112',
  'M 690 205 C 840 278, 1035 280, 1165 218',
];

export function Solutions({
  onSelectOutcomeService,
  showDedicatedPageLink = true,
}: SolutionsProps) {
  const { lang, isEn } = useLanguage();
  const { connectedSolutions } = getSiteContent(lang);
  const sectionRef = useRef<HTMLElement>(null);
  const [scrollProgress, setScrollProgress] = useState(0.35);
  const [manualIndex, setManualIndex] = useState<number | null>(null);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setScrollProgress(1);
      return;
    }

    const trigger = ScrollTrigger.create({
      trigger: section,
      start: 'top 78%',
      end: 'bottom 35%',
      scrub: true,
      onUpdate: (self) => {
        setScrollProgress(self.progress);
      },
    });

    return () => trigger.kill();
  }, []);

  const workflowNodes = useMemo<SolutionWorkflowItem[]>(
    () =>
      connectedSolutions.map((node) => ({
        id: node.id,
        index: node.index,
        title: node.title,
        summary: node.summary,
        secondaryNote: node.connectionNote,
        relatedService: node.relatedService,
        x: node.x,
        y: node.y,
      })),
    [connectedSolutions],
  );

  const scrollDrivenIndex = computeActiveNodeIndex(scrollProgress, workflowNodes.length);
  const activeIndex = manualIndex !== null ? manualIndex : scrollDrivenIndex;

  return (
    <section
      id="solutions"
      ref={sectionRef}
      aria-label={isEn ? 'Interactive Architecture' : 'Интерактивная архитектура'}
      className="relative z-10 border-t border-white/[0.1] py-24 lg:py-32"
    >
      <div className="mx-auto max-w-[1240px] px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <SectionHeading
            kicker={isEn ? 'Interactive Workflow' : 'Интерактивный контур'}
            title={isEn ? 'Everything works better connected.' : 'Всё работает лучше в связке.'}
            description={
              isEn
                ? 'Individual channels, tools, and scenarios unite into one continuous operational network.'
                : 'Отдельные каналы, инструменты и сценарии объединяются в единую непрерывную операционную сеть.'
            }
          />

          <div className="flex flex-col items-start gap-2 lg:items-end">
            <p className="max-w-[34ch] text-xs leading-relaxed text-white/75 [text-shadow:0_2px_14px_rgba(0,0,0,0.95)] lg:text-right">
              {isEn
                ? 'Scroll or select any node to trace how processes connect.'
                : 'Прокрутите страницу или выберите любой узел, чтобы проследить связь процессов.'}
            </p>
            {showDedicatedPageLink ? (
              <Link
                to="/workflow"
                className="inline-flex items-center gap-1.5 text-xs font-medium text-white/85 transition-colors hover:text-white"
              >
                <span>{isEn ? 'Open Interactive Map' : 'Открыть интерактивную схему'}</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            ) : null}
          </div>
        </div>

        <AnimatedWorkflow
          workflowId="solutions"
          testId="solutions-workflow"
          variant="solutions"
          nodes={workflowNodes}
          viewBoxWidth={1320}
          viewBoxHeight={310}
          ambientContours={SECONDARY_CONTOURS}
          scrollProgress={scrollProgress}
          controlledActiveIndex={activeIndex}
          onActiveChange={(idx, isUser) => {
            if (isUser) setManualIndex(idx);
          }}
          actionLabel={isEn ? 'Connect This Layer' : 'Подключить этот контур'}
          onAction={(node) => onSelectOutcomeService(node.relatedService)}
          ariaLabel={
            isEn
              ? 'Interactive 5-stage connected neural architecture map'
              : 'Интерактивная карта связанной нейронной архитектуры из пяти этапов'
          }
        />
      </div>
    </section>
  );
}
