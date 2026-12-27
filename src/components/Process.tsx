import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowRight } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { getSiteContent } from '../data/contentEn';
import { useLanguage } from '../i18n/LanguageContext';
import { computeActiveNodeIndex } from '../utils/neuralField';
import { AnimatedWorkflow, type WorkflowNodeItem } from './neural/AnimatedWorkflow';
import { OrganicButton } from './ui/OrganicButton';
import { SectionHeading } from './ui/SectionHeading';

gsap.registerPlugin(ScrollTrigger);

interface ProcessProps {
  onStartBuilding: () => void;
}

const PROCESS_NODE_X = [48, 410, 772] as const;

const PROCESS_AMBIENT_CONTOURS = [
  'M 48 44 C 155 18, 265 68, 410 44 C 555 20, 665 68, 772 44',
  'M 48 44 C 165 62, 275 20, 410 44 C 545 68, 655 20, 772 44',
];

export function Process({ onStartBuilding }: ProcessProps) {
  const { lang, isEn } = useLanguage();
  const { processStages } = getSiteContent(lang);
  const sectionRef = useRef<HTMLElement>(null);
  const [scrollProgress, setScrollProgress] = useState(0.18);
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
      start: 'top 76%',
      end: 'bottom 42%',
      scrub: true,
      onUpdate: (self) => {
        setScrollProgress(self.progress);
      },
    });

    return () => trigger.kill();
  }, []);

  const stageNodes = useMemo<WorkflowNodeItem[]>(
    () =>
      processStages.map((stage, idx) => ({
        id: `stage-${stage.number}`,
        index: stage.number,
        title: stage.title,
        shortDescription: stage.shortDescription,
        summary: stage.detail,
        outcomeLabel: stage.deliverable,
        x: PROCESS_NODE_X[idx] ?? 410,
        y: 44,
      })),
    [processStages],
  );

  const scrollDrivenIndex = computeActiveNodeIndex(scrollProgress, stageNodes.length);
  const activeIndex = manualIndex !== null ? manualIndex : scrollDrivenIndex;

  return (
    <section
      id="process"
      ref={sectionRef}
      aria-label={isEn ? 'How We Work' : 'Как мы работаем'}
      className="relative z-10 border-t border-white/[0.1] py-24 lg:py-32"
    >
      <div className="mx-auto max-w-[1240px] px-6 lg:px-8">
        <div className="grid grid-cols-1 items-start gap-12 lg:grid-cols-12 lg:gap-10">
          <div className="lg:col-span-4">
            <SectionHeading
              kicker={isEn ? 'How We Work' : 'Как мы работаем'}
              title={isEn ? 'From idea to live system.' : 'От идеи до работающей системы.'}
              description={
                isEn
                  ? 'A structured engineering journey where every phase transitions seamlessly into the next.'
                  : 'Структурированный инженерный путь, где каждый этап органично переходит в следующий.'
              }
            />
            <div className="mt-8">
              <OrganicButton variant="ghost" onClick={onStartBuilding} pulseStrength={0.9}>
                <span>{isEn ? 'Start Project' : 'Начать проект'}</span>
                <ArrowRight
                  className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-1"
                  aria-hidden="true"
                />
              </OrganicButton>
            </div>
          </div>

          <div className="lg:col-span-8">
            <AnimatedWorkflow
              workflowId="process"
              testId="process-workflow"
              variant="process"
              nodes={stageNodes}
              viewBoxWidth={820}
              viewBoxHeight={88}
              ambientContours={PROCESS_AMBIENT_CONTOURS}
              scrollProgress={scrollProgress}
              controlledActiveIndex={activeIndex}
              onActiveChange={(idx, isUser) => {
                if (isUser) setManualIndex(idx);
              }}
              ariaLabel={
                isEn
                  ? 'Interactive 3-stage development process diagram'
                  : 'Интерактивная схема трёх этапов разработки'
              }
            />
          </div>
        </div>
      </div>
    </section>
  );
}
