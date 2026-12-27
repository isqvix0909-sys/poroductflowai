import { ArrowRight } from 'lucide-react';
import { BusinessSolutionsSection } from '../components/BusinessSolutionsSection';
import { BUSINESS_SOLUTIONS, type ServiceId } from '../data/content';
import { Link, useRouter } from '../router/RouterContext';
import { OrganicButton } from '../components/ui/OrganicButton';

interface SolutionsPageProps {
  onSelectServiceForProject: (serviceId: ServiceId) => void;
}

export function SolutionsPage({ onSelectServiceForProject }: SolutionsPageProps) {
  const { navigate } = useRouter();

  return (
    <div className="relative z-10">
      <div className="pt-8">
        <BusinessSolutionsSection
          headingAs="h1"
          showPageLink={false}
          onSelectServiceForContact={(serviceId) => {
            onSelectServiceForProject(serviceId);
            navigate('/contact');
          }}
        />
      </div>

      {/* Complete scannable matrix of all 7 operational areas */}
      <section
        aria-label="Полная операционная матрица"
        className="border-t border-white/[0.1] py-20 lg:py-28"
      >
        <div className="mx-auto max-w-[1240px] px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="font-[var(--font-mono)] text-xs text-[#707070]">
                Полная матрица архитектуры
              </p>
              <h2 className="mt-2 font-[var(--font-display)] text-3xl font-medium tracking-[-0.025em] text-white">
                От задачи к технологическому решению.
              </h2>
            </div>
            <Link
              to="/workflow"
              className="inline-flex items-center gap-2 text-sm font-medium text-white/85 transition-colors hover:text-white"
            >
              <span>Открыть интерактивную схему</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>

          <div className="mt-10 divide-y divide-white/[0.12] border-t border-b border-white/[0.12]">
            {BUSINESS_SOLUTIONS.map((item) => (
              <div
                key={item.id}
                className="grid grid-cols-1 gap-6 py-7 lg:grid-cols-12"
              >
                <div className="lg:col-span-3">
                  <span className="font-[var(--font-mono)] text-xs tabular-nums text-[#707070]">
                    {item.index} · {item.category}
                  </span>
                  <h3 className="mt-1.5 font-[var(--font-display)] text-lg font-medium text-white">
                    {item.title}
                  </h3>
                </div>
                <div className="lg:col-span-3">
                  <p className="text-xs text-[#707070]">Задача</p>
                  <p className="mt-1.5 text-sm leading-relaxed text-[#A0A0A0]">{item.problem}</p>
                </div>
                <div className="lg:col-span-3">
                  <p className="text-xs text-[#707070]">Подход</p>
                  <p className="mt-1.5 text-sm leading-relaxed text-white/90">{item.approach}</p>
                </div>
                <div className="lg:col-span-3">
                  <p className="text-xs text-[#707070]">Операционный эффект</p>
                  <p className="mt-1.5 text-sm leading-relaxed text-[#A0A0A0]">
                    {item.improvement}
                  </p>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-12 flex justify-end">
            <OrganicButton variant="primary" onClick={() => navigate('/contact')}>
              <span>Обсудить ваш процесс</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </OrganicButton>
          </div>
        </div>
      </section>
    </div>
  );
}
