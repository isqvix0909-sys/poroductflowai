import { ArrowRight, Check } from 'lucide-react';
import { useMemo, useState } from 'react';
import type { ServiceId } from '../data/content';
import { getSiteContent } from '../data/contentEn';
import { useLanguage } from '../i18n/LanguageContext';
import {
  buildEstimateSummary,
  calculateProjectRoi,
  formatCurrencyRange,
  formatMonthlySavings,
  type ProjectScale,
  type ProjectUrgency,
} from '../utils/roiCalculator';
import { NeuralReveal } from './neural/NeuralReveal';
import { emitNeuralPulse } from './neural/neuralPulseBus';
import { OrganicButton } from './ui/OrganicButton';
import { SectionHeading } from './ui/SectionHeading';

interface RoiCalculatorSectionProps {
  onApplyEstimate: (serviceId: ServiceId, summaryText: string) => void;
}

const SCALES: { id: ProjectScale; label: { ru: string; en: string }; hint: { ru: string; en: string } }[] = [
  {
    id: 'mvp',
    label: { ru: 'MVP / Пилот', en: 'MVP / Pilot' },
    hint: { ru: 'Быстрый запуск ядра', en: 'Core launch' },
  },
  {
    id: 'growth',
    label: { ru: 'Рост', en: 'Growth' },
    hint: { ru: 'Полная автоматизация', en: 'Full pipeline' },
  },
  {
    id: 'enterprise',
    label: { ru: 'Масштаб', en: 'Enterprise' },
    hint: { ru: 'Мультикомандный контур', en: 'Multi-team architecture' },
  },
];

const URGENCIES: { id: ProjectUrgency; label: { ru: string; en: string } }[] = [
  { id: 'standard', label: { ru: 'Стандарт', en: 'Standard' } },
  { id: 'fast', label: { ru: 'Ускоренный', en: 'Accelerated' } },
  { id: 'priority', label: { ru: 'Приоритет', en: 'Priority Sprint' } },
];

export function RoiCalculatorSection({ onApplyEstimate }: RoiCalculatorSectionProps) {
  const { lang, isEn } = useLanguage();
  const { briefServiceOptions } = getSiteContent(lang);

  const [serviceId, setServiceId] = useState<ServiceId>('telegram');
  const [scale, setScale] = useState<ProjectScale>('growth');
  const [urgency, setUrgency] = useState<ProjectUrgency>('standard');
  const [teamHoursPerWeek, setTeamHoursPerWeek] = useState<number>(30);
  const [integrationsCount, setIntegrationsCount] = useState<number>(3);

  const input = useMemo(
    () => ({
      serviceId,
      scale,
      urgency,
      teamHoursPerWeek,
      integrationsCount,
    }),
    [serviceId, scale, urgency, teamHoursPerWeek, integrationsCount],
  );

  const estimate = useMemo(() => calculateProjectRoi(input), [input]);
  const formattedBudget = formatCurrencyRange(estimate, lang).replace(/ ₽/g, '\u00A0₽');
  const formattedSavings = formatMonthlySavings(estimate, lang).replace(/ ₽/g, '\u00A0₽');

  const handleApply = (clientX: number, clientY: number) => {
    emitNeuralPulse(clientX, clientY, 1.35);
    const summary = buildEstimateSummary(input, estimate, lang);
    onApplyEstimate(serviceId, summary);
  };

  return (
    <section
      id="calculator"
      aria-label={isEn ? 'Project Scope & ROI Calculator' : 'Калькулятор сроков и ROI'}
      className="relative z-10 border-t border-white/[0.1] py-24 lg:py-32"
    >
      <div className="mx-auto max-w-[1240px] px-6 lg:px-8">
        <SectionHeading
          kicker={isEn ? 'Scope & Economics' : 'Оценка проекта и ROI'}
          title={isEn ? 'Estimate timeline and payback.' : 'Рассчитайте сроки и окупаемость.'}
          description={
            isEn
              ? 'Configure your target system, scale, and weekly manual workload to see a transparent budget range, timeline, and monthly hours reclaimed.'
              : 'Настройте тип решения, масштаб и объём текущей ручной рутины, чтобы сразу увидеть ориентир по срокам, бюджету и ежемесячной экономии.'
          }
        />

        <NeuralReveal delay={0.08} className="mt-12">
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-12 lg:items-stretch">
            {/* Left: Interactive Configurator */}
            <div className="frosted-obsidian-slab flex flex-col justify-between rounded-[22px] p-6 sm:p-8 lg:col-span-7">
              <div className="space-y-7">
                {/* 1. Direction */}
                <div>
                  <p className="font-[var(--font-mono)] text-[11px] text-white/50">
                    {isEn ? '01 · Core Direction' : '01 · Направление'}
                  </p>
                  <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
                    {briefServiceOptions.map((opt) => {
                      const active = serviceId === opt.id;
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          aria-pressed={active}
                          onClick={(e) => {
                            emitNeuralPulse(e.clientX, e.clientY, 0.8);
                            setServiceId(opt.id);
                          }}
                          className={`flex min-h-11 items-center justify-between gap-2 rounded-xl border px-4 py-2.5 text-left text-xs font-medium transition-all duration-150 ${
                            active
                              ? 'border-white/40 bg-white text-black'
                              : 'border-white/[0.1] bg-black/50 text-white/80 hover:border-white/25 hover:text-white'
                          }`}
                        >
                          <span className="truncate">{opt.label}</span>
                          {active ? <Check className="h-3.5 w-3.5 shrink-0" aria-hidden="true" /> : null}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* 2. Scale & Urgency */}
                <div className="grid grid-cols-1 gap-6 border-t border-white/[0.08] pt-6 sm:grid-cols-2">
                  <div>
                    <p className="font-[var(--font-mono)] text-[11px] text-white/50">
                      {isEn ? '02 · System Scale' : '02 · Масштаб системы'}
                    </p>
                    <div className="mt-3 flex flex-col gap-2">
                      {SCALES.map((s) => {
                        const active = scale === s.id;
                        return (
                          <button
                            key={s.id}
                            type="button"
                            aria-pressed={active}
                            onClick={(e) => {
                              emitNeuralPulse(e.clientX, e.clientY, 0.75);
                              setScale(s.id);
                            }}
                            className={`flex min-h-11 items-center justify-between gap-3 rounded-xl border px-3.5 py-2 text-left transition-colors duration-100 ${
                              active
                                ? 'border-white/55 bg-white/[0.14] text-white'
                                : 'border-white/[0.09] bg-black/45 text-[#9A9AA2] hover:border-white/25 hover:text-white'
                            }`}
                          >
                            <span className="text-xs font-medium">{s.label[lang]}</span>
                            <span className="text-[11px] text-white/50">{s.hint[lang]}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div>
                    <p className="font-[var(--font-mono)] text-[11px] text-white/50">
                      {isEn ? '03 · Delivery Pace' : '03 · Темп запуска'}
                    </p>
                    <div className="mt-3 flex flex-col gap-2">
                      {URGENCIES.map((u) => {
                        const active = urgency === u.id;
                        return (
                          <button
                            key={u.id}
                            type="button"
                            aria-pressed={active}
                            onClick={(e) => {
                              emitNeuralPulse(e.clientX, e.clientY, 0.75);
                              setUrgency(u.id);
                            }}
                            className={`flex min-h-11 items-center justify-between gap-3 rounded-xl border px-3.5 py-2 text-left text-xs font-medium transition-colors duration-100 ${
                              active
                                ? 'border-white/55 bg-white/[0.14] text-white'
                                : 'border-white/[0.09] bg-black/45 text-[#9A9AA2] hover:border-white/25 hover:text-white'
                            }`}
                          >
                            <span>{u.label[lang]}</span>
                            {active ? (
                              <span className="font-[var(--font-mono)] text-[10px] text-white/80">
                                {isEn ? 'Active' : 'Выбрано'}
                              </span>
                            ) : null}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>

                {/* 3. Sliders */}
                <div className="grid grid-cols-1 gap-6 border-t border-white/[0.08] pt-6 sm:grid-cols-2">
                  <div>
                    <div className="flex items-baseline justify-between gap-2">
                      <label htmlFor="roi-hours-slider" className="text-xs text-[#A0A0A0]">
                        {isEn ? 'Manual routine per week' : 'Ручная рутина команды в неделю'}
                      </label>
                      <span className="font-[var(--font-mono)] text-sm font-medium text-white tabular-nums">
                        {teamHoursPerWeek} {isEn ? 'hrs' : 'ч'}
                      </span>
                    </div>
                    <input
                      id="roi-hours-slider"
                      type="range"
                      min={5}
                      max={120}
                      step={5}
                      value={teamHoursPerWeek}
                      onChange={(e) => setTeamHoursPerWeek(Number(e.target.value))}
                      className="mt-3 h-1.5 w-full cursor-pointer appearance-none rounded-full bg-white/15 accent-white"
                    />
                    <div className="mt-1.5 flex justify-between font-[var(--font-mono)] text-[10px] text-[#707070] tabular-nums">
                      <span>5 {isEn ? 'hrs' : 'ч'}</span>
                      <span>60 {isEn ? 'hrs' : 'ч'}</span>
                      <span>120 {isEn ? 'hrs' : 'ч'}</span>
                    </div>
                  </div>

                  <div>
                    <div className="flex items-baseline justify-between gap-2">
                      <label htmlFor="roi-integrations-slider" className="text-xs text-[#A0A0A0]">
                        {isEn ? 'Systems to integrate' : 'Подключаемых систем'}
                      </label>
                      <span className="font-[var(--font-mono)] text-sm font-medium text-white tabular-nums">
                        {integrationsCount}
                      </span>
                    </div>
                    <input
                      id="roi-integrations-slider"
                      type="range"
                      min={1}
                      max={6}
                      step={1}
                      value={integrationsCount}
                      onChange={(e) => setIntegrationsCount(Number(e.target.value))}
                      className="mt-3 h-1.5 w-full cursor-pointer appearance-none rounded-full bg-white/15 accent-white"
                    />
                    <div className="mt-1.5 flex justify-between font-[var(--font-mono)] text-[10px] text-[#707070] tabular-nums">
                      <span>1</span>
                      <span>3</span>
                      <span>6</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Right: Live Summary & ROI Readout */}
            <div
              data-testid="roi-result-panel"
              className="frosted-obsidian-slab-active flex flex-col justify-between rounded-[22px] p-6 sm:p-8 lg:col-span-5"
            >
              <div>
                <p className="font-[var(--font-mono)] text-[11px] text-white/55">
                  {isEn ? 'Estimated Architecture Range' : 'Ориентировочный расчёт'}
                </p>

                <div className="mt-4 border-b border-white/[0.1] pb-5">
                  <p className="text-xs text-[#9A9AA2]">
                    {isEn ? 'Estimated Investment' : 'Ориентир по бюджету'}
                  </p>
                  <p
                    data-testid="roi-budget-value"
                    className="mt-1.5 font-[var(--font-display)] text-[clamp(1.38rem,2vw,1.9rem)] leading-tight font-medium tracking-[-0.03em] text-white tabular-nums"
                  >
                    {formattedBudget}
                  </p>
                </div>

                <dl className="mt-5 grid grid-cols-2 gap-4">
                  <div className="border-b border-white/[0.08] pb-4">
                    <dt className="text-xs text-[#8A8A92]">
                      {isEn ? 'Launch Timeline' : 'Срок запуска'}
                    </dt>
                    <dd className="mt-1 font-[var(--font-display)] text-xl font-medium text-white tabular-nums">
                      {estimate.weeksMin}–{estimate.weeksMax} {isEn ? 'wks' : 'нед.'}
                    </dd>
                  </div>

                  <div className="border-b border-white/[0.08] pb-4">
                    <dt className="text-xs text-[#8A8A92]">
                      {isEn ? 'Est. Payback' : 'Окупаемость'}
                    </dt>
                    <dd className="mt-1 font-[var(--font-display)] text-xl font-medium text-white tabular-nums">
                      ~{estimate.paybackMonths} {isEn ? 'mo' : 'мес.'}
                    </dd>
                  </div>

                  <div>
                    <dt className="text-xs text-[#8A8A92]">
                      {isEn ? 'Hours Reclaimed' : 'Экономия времени'}
                    </dt>
                    <dd className="mt-1 font-[var(--font-display)] text-xl font-medium text-white tabular-nums">
                      ~{estimate.hoursSavedPerMonth} {isEn ? 'hrs/mo' : 'ч/мес'}
                    </dd>
                  </div>

                  <div>
                    <dt className="text-xs text-[#8A8A92]">
                      {isEn ? 'Operational Savings' : 'Экономия в месяц'}
                    </dt>
                    <dd className="mt-1 font-[var(--font-display)] text-xl font-medium text-white tabular-nums">
                      {formattedSavings}
                    </dd>
                  </div>
                </dl>

                <ul className="mt-6 space-y-2.5 border-t border-white/[0.08] pt-5 text-xs text-[#9A9AA2]">
                  <li className="flex items-center gap-2.5">
                    <span aria-hidden="true" className="frosted-check-dot">
                      <Check className="h-3 w-3" />
                    </span>
                    <span>
                      {isEn
                        ? `Up to ${estimate.automationCoveragePct}% routine coverage with human-in-the-loop controls`
                        : `До ${estimate.automationCoveragePct}% автоматизации рутины с контролем исключений`}
                    </span>
                  </li>
                  <li className="flex items-center gap-2.5">
                    <span aria-hidden="true" className="frosted-check-dot">
                      <Check className="h-3 w-3" />
                    </span>
                    <span>
                      {isEn
                        ? 'Full repository handover, documentation & team onboarding'
                        : 'Полная передача кода, документации и обучение команды'}
                    </span>
                  </li>
                </ul>
              </div>

              <div className="mt-7 border-t border-white/[0.08] pt-5">
                <OrganicButton
                  variant="primary"
                  testId="apply-roi-estimate-btn"
                  onClick={(e) => handleApply(e.clientX, e.clientY)}
                >
                  <span>
                    {isEn ? 'Apply Estimate to Request' : 'Передать расчёт в заявку'}
                  </span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </OrganicButton>
                <p className="mt-3 text-[11px] leading-relaxed text-[#707070]">
                  {isEn
                    ? 'Exact scope and fixed milestones are confirmed after a 15-minute discovery call.'
                    : 'Точная смета и этапы фиксируются после 15-минутного разбора задачи.'}
                </p>
              </div>
            </div>
          </div>
        </NeuralReveal>
      </div>
    </section>
  );
}
