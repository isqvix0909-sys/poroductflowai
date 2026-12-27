import { motion, useMotionValue, useSpring } from 'framer-motion';
import { ArrowRight, Check } from 'lucide-react';
import type { MouseEvent } from 'react';
import type { DemoProjectData } from '../data/content';
import { getSiteContent } from '../data/contentEn';
import { useLanguage } from '../i18n/LanguageContext';
import { Link } from '../router/RouterContext';
import { computeCardTilt, SPRING_TILT } from '../utils/motion';
import { emitNeuralPulse } from './neural/neuralPulseBus';
import { SectionHeading } from './ui/SectionHeading';

function ProjectOrganicPreview({ variant }: { variant: DemoProjectData['visualVariant'] }) {
  if (variant === 'commerce') {
    return (
      <svg
        viewBox="0 0 420 190"
        className="h-44 w-full"
        fill="none"
        aria-hidden="true"
      >
        <path
          d="M-10 140 C 75 110, 145 55, 215 88 C 285 120, 345 45, 430 62"
          stroke="#ffffff"
          strokeOpacity="0.22"
          strokeWidth="0.9"
        />
        <path
          d="M-10 156 C 80 124, 150 70, 220 102 C 290 134, 350 60, 430 76"
          stroke="#ffffff"
          strokeOpacity="0.45"
          strokeWidth="1.15"
        />
        <rect
          x="148"
          y="36"
          width="124"
          height="118"
          rx="18"
          fill="#050505"
          stroke="#ffffff"
          strokeOpacity="0.55"
          strokeWidth="1.1"
        />
        <line x1="168" y1="62" x2="252" y2="62" stroke="#ffffff" strokeOpacity="0.4" />
        <line x1="168" y1="86" x2="234" y2="86" stroke="#ffffff" strokeOpacity="0.25" />
        <line x1="168" y1="104" x2="246" y2="104" stroke="#ffffff" strokeOpacity="0.25" />
        <rect
          x="168"
          y="122"
          width="84"
          height="16"
          rx="8"
          stroke="#ffffff"
          strokeOpacity="0.7"
          strokeWidth="0.95"
        />
        <circle cx="84" cy="112" r="14" fill="#050505" stroke="#ffffff" strokeOpacity="0.5" />
        <circle cx="84" cy="112" r="3" fill="#ffffff" />
        <circle cx="338" cy="76" r="14" fill="#050505" stroke="#ffffff" strokeOpacity="0.5" />
        <circle cx="338" cy="76" r="3" fill="#ffffff" />
      </svg>
    );
  }

  if (variant === 'support-ai') {
    return (
      <svg
        viewBox="0 0 420 190"
        className="h-44 w-full"
        fill="none"
        aria-hidden="true"
      >
        <path
          d="M 48 56 C 120 62, 160 88, 210 95 C 260 102, 305 64, 372 56"
          stroke="#ffffff"
          strokeOpacity="0.45"
          strokeWidth="1.1"
        />
        <path
          d="M 48 136 C 120 128, 160 102, 210 95 C 260 88, 305 128, 372 136"
          stroke="#ffffff"
          strokeOpacity="0.45"
          strokeWidth="1.1"
        />
        <circle cx="210" cy="95" r="44" stroke="#ffffff" strokeOpacity="0.2" strokeWidth="0.9" />
        <circle cx="210" cy="95" r="30" stroke="#ffffff" strokeOpacity="0.45" strokeWidth="1" />
        <circle cx="210" cy="95" r="17" fill="#050505" stroke="#ffffff" strokeOpacity="0.88" strokeWidth="1.2" />
        <circle cx="210" cy="95" r="3.5" fill="#ffffff" />
        {[
          { x: 48, y: 56 },
          { x: 48, y: 136 },
          { x: 372, y: 56 },
          { x: 372, y: 136 },
        ].map((pt, i) => (
          <g key={i}>
            <circle cx={pt.x} cy={pt.y} r="9" fill="#050505" stroke="#ffffff" strokeOpacity="0.55" />
            <circle cx={pt.x} cy={pt.y} r="2.4" fill="#ffffff" />
          </g>
        ))}
      </svg>
    );
  }

  return (
    <svg
      viewBox="0 0 420 190"
      className="h-44 w-full"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M 64 95 C 128 32, 200 158, 268 95 C 310 56, 344 74, 368 95"
        stroke="#ffffff"
        strokeOpacity="0.5"
        strokeWidth="1.15"
      />
      <path
        d="M 64 95 C 128 158, 200 32, 268 95 C 310 134, 344 116, 368 95"
        stroke="#ffffff"
        strokeOpacity="0.24"
        strokeWidth="0.95"
      />
      {[64, 166, 268, 368].map((x, idx) => (
        <g key={x}>
          <circle
            cx={x}
            cy={95}
            r={idx === 2 ? 22 : 15}
            stroke="#ffffff"
            strokeOpacity={idx === 2 ? 0.55 : 0.25}
            strokeWidth="0.95"
          />
          <circle
            cx={x}
            cy={95}
            r="9"
            fill="#050505"
            stroke="#ffffff"
            strokeOpacity={idx === 2 ? 0.92 : 0.6}
            strokeWidth="1.15"
          />
          <circle cx={x} cy={95} r="2.6" fill="#ffffff" />
        </g>
      ))}
    </svg>
  );
}

function DemoProjectCard({
  project,
  featured,
  isEn,
}: {
  project: DemoProjectData;
  featured: boolean;
  isEn: boolean;
}) {
  const rawRotateX = useMotionValue(0);
  const rawRotateY = useMotionValue(0);
  const rotateX = useSpring(rawRotateX, SPRING_TILT);
  const rotateY = useSpring(rawRotateY, SPRING_TILT);

  const handleMove = (event: MouseEvent<HTMLDivElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    const tilt = computeCardTilt(
      event.clientX - rect.left,
      event.clientY - rect.top,
      rect.width,
      rect.height,
      2.0,
    );
    rawRotateX.set(tilt.rotateX);
    rawRotateY.set(tilt.rotateY);
  };

  return (
    <div style={{ perspective: '1050px' }} className="h-full">
      <motion.div
        onMouseMove={handleMove}
        onMouseLeave={() => {
          rawRotateX.set(0);
          rawRotateY.set(0);
        }}
        style={{ rotateX, rotateY, transformStyle: 'preserve-3d' }}
        className={`group flex h-full flex-col justify-between overflow-hidden rounded-[22px] transition-all duration-300 will-change-transform ${
          featured
            ? 'frosted-obsidian-slab-active hover:border-white/35'
            : 'frosted-obsidian-slab hover:border-white/[0.24]'
        }`}
      >
        <div>
          {/* Upper frosted header & schematic preview */}
          <div className="border-b border-white/[0.08] px-6 pt-6 pb-5">
            <p className="font-[var(--font-mono)] text-[11px] tracking-[0.06em] text-white/50">
              <span className="text-white/85">{isEn ? 'DEMO PROJECT' : project.badge}</span>
              <span aria-hidden="true" className="mx-2 text-white/25">
                ·
              </span>
              <span>{project.category}</span>
            </p>

            <h3 className="mt-2.5 font-[var(--font-display)] text-[22px] font-medium leading-snug tracking-[-0.025em] text-white">
              {project.name}
            </h3>

            <div className="mt-4 overflow-hidden rounded-xl border border-white/[0.07] bg-black/40 px-2 py-1">
              <ProjectOrganicPreview variant={project.visualVariant} />
            </div>
          </div>

          {/* Lower frosted description & circular check feature stack */}
          <div className="px-6 pt-5 pb-4">
            <p className="text-[13.5px] leading-[1.64] text-[#9A9AA2]">{project.brief}</p>

            <ul className="mt-5 space-y-2.5">
              {project.technologies.map((tech) => (
                <li
                  key={tech}
                  className="flex items-center gap-3 text-[13px] text-[#9A9AA2] transition-colors duration-200 group-hover:text-white/85"
                >
                  <span aria-hidden="true" className="frosted-check-dot">
                    <Check className="h-3 w-3" />
                  </span>
                  <span className="font-[var(--font-mono)] text-[11.5px]">{tech}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Iconic recessed dark / luminous white pill CTA */}
        <div className="px-6 pt-4 pb-6">
          <Link
            to={`/projects/${project.slug}`}
            onClick={(e) => emitNeuralPulse(e.clientX, e.clientY, 1.0)}
            className={`inline-flex h-11 w-full items-center justify-center gap-2 rounded-full text-xs font-semibold tracking-[0.02em] transition-all duration-300 ${
              featured
                ? 'frosted-pill-white'
                : 'frosted-pill-dark text-white/85 hover:text-white'
            }`}
          >
            <span>{isEn ? 'Explore Case' : 'Изучить кейс'}</span>
            <ArrowRight
              className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5"
              aria-hidden="true"
            />
          </Link>
        </div>
      </motion.div>
    </div>
  );
}

interface FeaturedProjectsSectionProps {
  showViewAll?: boolean;
}

export function FeaturedProjectsSection({ showViewAll = true }: FeaturedProjectsSectionProps) {
  const { lang, isEn } = useLanguage();
  const { demoProjects } = getSiteContent(lang);

  return (
    <section
      id="projects"
      aria-label={isEn ? 'Featured Projects' : 'Избранные проекты'}
      className="relative z-10 border-t border-white/[0.1] py-24 lg:py-32"
    >
      <div className="mx-auto max-w-[1240px] px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <SectionHeading
            kicker={isEn ? 'Reference Architectures' : 'Архитектурные решения'}
            title={isEn ? 'Featured projects.' : 'Избранные проекты.'}
            description={
              isEn
                ? 'Reference architectures demonstrating how ProductFlow.ai engineers bots, AI routing layers, and operations synchronization.'
                : 'Демонстрационные архитектуры, показывающие, как ProductFlow.ai проектирует ботов, AI-маршрутизацию и синхронизацию операций.'
            }
          />

          {showViewAll ? (
            <Link
              to="/projects"
              className="frosted-pill-dark inline-flex min-h-10 items-center gap-2 self-start whitespace-nowrap rounded-full px-5 text-xs font-medium text-white/85 transition-all hover:text-white lg:self-auto"
            >
              <span>{isEn ? 'All Demo Projects' : 'Все демо-проекты'}</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          ) : null}
        </div>

        <div className="relative mt-10">
          {/* Luminous white display backdrop word frosted behind the 3 smoked glass cards */}
          <div
            aria-hidden="true"
            className="pointer-events-none select-none overflow-hidden text-center"
          >
            <span className="block -mb-8 font-[var(--font-display)] text-[clamp(3.4rem,11vw,8.6rem)] font-semibold leading-[0.88] tracking-[-0.045em] text-white/90 sm:-mb-14">
              {isEn ? 'Projects' : 'Проекты'}
            </span>
          </div>

          <div className="relative z-10 grid grid-cols-1 gap-3.5 lg:grid-cols-3">
            {demoProjects.map((project, index) => (
              <DemoProjectCard
                key={project.slug}
                project={project}
                featured={index === 1}
                isEn={isEn}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
