import { ArrowLeft, ArrowRight } from 'lucide-react';
import { useState } from 'react';
import { DEMO_PROJECTS, type DemoProjectData, type ServiceId } from '../data/content';
import { Link, useRouter } from '../router/RouterContext';
import { OrganicButton } from '../components/ui/OrganicButton';

interface ProjectCaseStudyPageProps {
  project: DemoProjectData;
  onSelectServiceForProject: (serviceId: ServiceId) => void;
}

export function ProjectCaseStudyPage({
  project,
  onSelectServiceForProject,
}: ProjectCaseStudyPageProps) {
  const { navigate } = useRouter();
  const [activeStepIdx, setActiveStepIdx] = useState(0);
  const currentStep = project.demoFlowSteps[activeStepIdx] ?? project.demoFlowSteps[0];
  const otherProjects = DEMO_PROJECTS.filter((p) => p.slug !== project.slug);

  return (
    <div className="relative z-10 py-16 lg:py-24">
      <div className="mx-auto max-w-[1240px] px-6 lg:px-8">
        <Link
          to="/projects"
          className="inline-flex items-center gap-2 text-xs font-medium text-[#A0A0A0] transition-colors hover:text-white"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Назад к демо-проектам</span>
        </Link>

        {/* Case Study Header */}
        <header className="mt-8 border-b border-white/[0.14] pb-10">
          <p className="font-[var(--font-mono)] text-xs text-[#A0A0A0]">
            <span className="text-white">{project.badge}</span>
            <span aria-hidden="true" className="mx-2 text-white/30">
              ·
            </span>
            <span>{project.category}</span>
          </p>
          <h1 className="mt-3 max-w-4xl font-[var(--font-display)] text-[clamp(2.2rem,4.4vw,3.75rem)] font-medium leading-[1.06] tracking-[-0.03em] text-white">
            {project.name}
          </h1>
          <p className="mt-5 max-w-[64ch] text-[16px] leading-[1.7] text-[#A0A0A0]">
            {project.brief}
          </p>
        </header>

        {/* 01. Overview & 02. Business Challenge & 03. Proposed Solution */}
        <div className="mt-12 grid grid-cols-1 gap-8 lg:grid-cols-3">
          <section className="rounded-[22px] border border-white/[0.16] bg-black/92 p-7">
            <p className="font-[var(--font-mono)] text-xs text-[#707070]">01 · Обзор</p>
            <h2 className="mt-2 font-[var(--font-display)] text-xl font-medium text-white">
              Масштаб системы
            </h2>
            <p className="mt-4 text-sm leading-[1.72] text-[#A0A0A0]">{project.overview}</p>
          </section>

          <section className="rounded-[22px] border border-white/[0.16] bg-black/92 p-7">
            <p className="font-[var(--font-mono)] text-xs text-[#707070]">02 · Бизнес-задача</p>
            <h2 className="mt-2 font-[var(--font-display)] text-xl font-medium text-white">
              Узкое место в работе
            </h2>
            <p className="mt-4 text-sm leading-[1.72] text-[#A0A0A0]">{project.challenge}</p>
          </section>

          <section className="rounded-[22px] border border-white/[0.16] bg-black/92 p-7">
            <p className="font-[var(--font-mono)] text-xs text-[#707070]">03 · Решение</p>
            <h2 className="mt-2 font-[var(--font-display)] text-xl font-medium text-white">
              Инженерный подход
            </h2>
            <p className="mt-4 text-sm leading-[1.72] text-white/90">{project.solution}</p>
          </section>
        </div>

        {/* 04. Development Process & 05. Technology Stack */}
        <div className="mt-10 grid grid-cols-1 gap-8 lg:grid-cols-12">
          <section className="rounded-[22px] border border-white/[0.16] bg-[#050505]/95 p-7 lg:col-span-8">
            <p className="font-[var(--font-mono)] text-xs text-[#707070]">04 · Процесс разработки</p>
            <h2 className="mt-2 font-[var(--font-display)] text-2xl font-medium text-white">
              Этапы реализации
            </h2>
            <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-3">
              {project.developmentProcess.map((stage) => (
                <div key={stage.phase} className="border-t border-white/[0.16] pt-4">
                  <p className="font-[var(--font-mono)] text-xs text-white/80">{stage.phase}</p>
                  <p className="mt-2 text-sm leading-relaxed text-[#A0A0A0]">{stage.summary}</p>
                </div>
              ))}
            </div>
          </section>

          <section className="rounded-[22px] border border-white/[0.16] bg-black/92 p-7 lg:col-span-4">
            <p className="font-[var(--font-mono)] text-xs text-[#707070]">05 · Технологии</p>
            <h2 className="mt-2 font-[var(--font-display)] text-2xl font-medium text-white">
              Ключевой стек
            </h2>
            <ul className="mt-6 divide-y divide-white/[0.1] border-t border-white/[0.1]">
              {project.technologies.map((tech) => (
                <li
                  key={tech}
                  className="py-3 font-[var(--font-mono)] text-xs text-white/90"
                >
                  {tech}
                </li>
              ))}
            </ul>
          </section>
        </div>

        {/* 06. Interactive Product Demonstration */}
        <section className="mt-10 rounded-[24px] border border-white/[0.18] bg-black/92 p-7 sm:p-9">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="font-[var(--font-mono)] text-xs text-[#707070]">
                06 · Демонстрация работы
              </p>
              <h2 className="mt-2 font-[var(--font-display)] text-2xl font-medium text-white">
                Интерактивный разбор сценария
              </h2>
            </div>

            <div className="flex flex-wrap gap-2">
              {project.demoFlowSteps.map((step, idx) => (
                <button
                  key={step.label}
                  type="button"
                  onClick={() => setActiveStepIdx(idx)}
                  className={`min-h-9 whitespace-nowrap rounded-lg border px-3.5 py-1.5 text-xs font-medium transition-colors ${
                    activeStepIdx === idx
                      ? 'border-white bg-white text-black'
                      : 'border-white/[0.16] bg-[#050505] text-[#A0A0A0] hover:border-white/45 hover:text-white'
                  }`}
                >
                  0{idx + 1} · {step.label}
                </button>
              ))}
            </div>
          </div>

          {currentStep ? (
            <div className="mt-8 grid grid-cols-1 gap-5 border-t border-white/[0.12] pt-7 md:grid-cols-3">
              <div className="rounded-xl border border-white/[0.12] bg-[#050505] p-5">
                <p className="font-[var(--font-mono)] text-[11px] text-[#707070]">Входное событие</p>
                <p className="mt-2 text-sm leading-relaxed text-white/90">{currentStep.input}</p>
              </div>
              <div className="rounded-xl border border-white/[0.24] bg-white/[0.04] p-5">
                <p className="font-[var(--font-mono)] text-[11px] text-white/75">Действие системы</p>
                <p className="mt-2 text-sm leading-relaxed text-white">{currentStep.systemAction}</p>
              </div>
              <div className="rounded-xl border border-white/[0.12] bg-[#050505] p-5">
                <p className="font-[var(--font-mono)] text-[11px] text-[#707070]">Результат</p>
                <p className="mt-2 text-sm leading-relaxed text-white/90">{currentStep.output}</p>
              </div>
            </div>
          ) : null}
        </section>

        {/* 07. Results Disclosure (Honest — Never Fabricates Client Stats) */}
        <section className="mt-10 rounded-[22px] border border-white/[0.14] bg-[#050505]/95 p-7 sm:flex sm:items-center sm:justify-between sm:gap-8">
          <div>
            <p className="font-[var(--font-mono)] text-xs text-[#707070]">
              07 · Примечание о результатах
            </p>
            <p className="mt-2 max-w-[66ch] text-sm leading-relaxed text-[#A0A0A0]">
              {project.resultsNote}
            </p>
          </div>
          <div className="mt-5 shrink-0 sm:mt-0">
            <OrganicButton
              variant="primary"
              onClick={() => {
                onSelectServiceForProject(project.relatedService);
                navigate('/contact');
              }}
            >
              <span>Адаптировать под ваш бизнес</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </OrganicButton>
          </div>
        </section>

        {/* More Demo Projects */}
        <div className="mt-16 border-t border-white/[0.12] pt-10">
          <p className="text-xs font-medium text-[#707070]">Другие демо-архитектуры</p>
          <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
            {otherProjects.map((item) => (
              <Link
                key={item.slug}
                to={`/projects/${item.slug}`}
                className="group rounded-2xl border border-white/[0.14] bg-black/90 p-6 transition-colors hover:border-white/45"
              >
                <p className="font-[var(--font-mono)] text-[11px] text-[#707070]">
                  {item.badge} · {item.category}
                </p>
                <p className="mt-2 font-[var(--font-display)] text-lg font-medium text-white">
                  {item.name}
                </p>
                <span className="mt-3 inline-flex items-center gap-1.5 text-xs text-[#A0A0A0] group-hover:text-white">
                  <span>Изучить кейс</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </span>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
