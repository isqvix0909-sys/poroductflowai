import { ArrowRight } from 'lucide-react';
import { useMemo, useState } from 'react';
import { DEMO_PROJECTS } from '../data/content';
import { Link, useRouter } from '../router/RouterContext';
import { OrganicButton } from '../components/ui/OrganicButton';
import { SectionHeading } from '../components/ui/SectionHeading';

export function ProjectsPage() {
  const { navigate } = useRouter();
  const [selectedCategory, setSelectedCategory] = useState<string>('Все');

  const categories = useMemo(
    () => ['Все', ...Array.from(new Set(DEMO_PROJECTS.map((p) => p.category)))],
    [],
  );

  const visibleProjects =
    selectedCategory === 'Все'
      ? DEMO_PROJECTS
      : DEMO_PROJECTS.filter((p) => p.category === selectedCategory);

  return (
    <div className="relative z-10 py-20 lg:py-28">
      <div className="mx-auto max-w-[1240px] px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <SectionHeading
            as="h1"
            kicker="Портфолио · Демо-архитектуры"
            title="Избранные проекты."
            description="Демонстрационные архитектурные кейсы, честно показывающие инженерный подход ProductFlow.ai к мессенджерам, AI и интеграциям."
          />

          <div
            role="group"
            aria-label="Фильтр демо-проектов по категориям"
            className="flex flex-wrap items-center gap-2"
          >
            {categories.map((cat) => {
              const active = selectedCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  className={`min-h-9 whitespace-nowrap rounded-lg border px-3.5 py-1.5 text-xs font-medium transition-colors ${
                    active
                      ? 'border-white bg-white text-black'
                      : 'border-white/[0.16] bg-black/85 text-[#A0A0A0] hover:border-white/45 hover:text-white'
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>
        </div>

        <div className="mt-14 space-y-6">
          {visibleProjects.map((project) => (
            <article
              key={project.slug}
              className="grid grid-cols-1 gap-8 rounded-[24px] border border-white/[0.16] bg-black/92 p-7 transition-colors hover:border-white/[0.45] sm:p-9 lg:grid-cols-12"
            >
              <div className="lg:col-span-7">
                <p className="font-[var(--font-mono)] text-xs text-[#A0A0A0]">
                  <span className="text-white">{project.badge}</span>
                  <span aria-hidden="true" className="mx-2 text-white/30">
                    ·
                  </span>
                  <span>{project.category}</span>
                </p>
                <h2 className="mt-3 font-[var(--font-display)] text-2xl font-medium tracking-[-0.02em] text-white sm:text-3xl">
                  {project.name}
                </h2>
                <p className="mt-3 max-w-[60ch] text-[15px] leading-relaxed text-[#A0A0A0]">
                  {project.overview}
                </p>
                <p className="mt-5 font-[var(--font-mono)] text-xs text-[#707070]">
                  {project.technologies.join(' · ')}
                </p>
              </div>

              <div className="flex flex-col justify-between gap-6 border-t border-white/[0.1] pt-6 lg:col-span-5 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-8">
                <div>
                  <p className="text-xs text-[#707070]">Архитектурный вызов</p>
                  <p className="mt-2 text-sm leading-relaxed text-white/85">{project.challenge}</p>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-4">
                  <Link
                    to={`/projects/${project.slug}`}
                    className="inline-flex min-h-10 items-center gap-2 text-sm font-medium text-white transition-opacity hover:opacity-80"
                  >
                    <span>Открыть полный кейс</span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                </div>
              </div>
            </article>
          ))}
        </div>

        <div className="mt-14 rounded-2xl border border-white/[0.14] bg-[#050505]/95 p-7 sm:flex sm:items-center sm:justify-between">
          <p className="max-w-[60ch] text-sm text-[#A0A0A0]">
            Каждый проект выше — это честная архитектурная демонстрация наших инженерных паттернов
            без выдуманных клиентских показателей.
          </p>
          <div className="mt-4 shrink-0 sm:mt-0">
            <OrganicButton variant="primary" onClick={() => navigate('/contact')}>
              <span>Создать свою систему</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </OrganicButton>
          </div>
        </div>
      </div>
    </div>
  );
}
