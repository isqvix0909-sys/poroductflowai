import type { ServiceId } from '../data/content';

export type ProjectScale = 'mvp' | 'growth' | 'enterprise';
export type ProjectUrgency = 'standard' | 'fast' | 'priority';
export type CalcLang = 'ru' | 'en';

export interface RoiCalculatorInput {
  serviceId: ServiceId;
  scale: ProjectScale;
  urgency: ProjectUrgency;
  teamHoursPerWeek: number;
  integrationsCount: number;
}

export interface RoiEstimateResult {
  weeksMin: number;
  weeksMax: number;
  budgetMinRub: number;
  budgetMaxRub: number;
  budgetMinUsd: number;
  budgetMaxUsd: number;
  hoursSavedPerMonth: number;
  monthlySavingsRub: number;
  monthlySavingsUsd: number;
  paybackMonths: number;
  automationCoveragePct: number;
}

const BASE_SERVICE_SPEC: Record<
  ServiceId,
  { baseRub: number; baseUsd: number; baseWeeks: number; automationShare: number }
> = {
  telegram: { baseRub: 180_000, baseUsd: 2_200, baseWeeks: 3, automationShare: 0.62 },
  whatsapp: { baseRub: 210_000, baseUsd: 2_500, baseWeeks: 3, automationShare: 0.65 },
  'ai-solutions': { baseRub: 290_000, baseUsd: 3_500, baseWeeks: 4, automationShare: 0.74 },
  automation: { baseRub: 240_000, baseUsd: 2_900, baseWeeks: 4, automationShare: 0.7 },
  'custom-software': { baseRub: 460_000, baseUsd: 5_600, baseWeeks: 6, automationShare: 0.68 },
  integrations: { baseRub: 195_000, baseUsd: 2_400, baseWeeks: 3, automationShare: 0.72 },
};

const SCALE_MULTIPLIER: Record<ProjectScale, { cost: number; weeks: number; coverageBoost: number }> = {
  mvp: { cost: 1.0, weeks: 1.0, coverageBoost: 0 },
  growth: { cost: 1.65, weeks: 1.45, coverageBoost: 0.06 },
  enterprise: { cost: 2.6, weeks: 2.0, coverageBoost: 0.1 },
};

const URGENCY_MULTIPLIER: Record<ProjectUrgency, { cost: number; weeksFactor: number }> = {
  standard: { cost: 1.0, weeksFactor: 1.0 },
  fast: { cost: 1.22, weeksFactor: 0.8 },
  priority: { cost: 1.45, weeksFactor: 0.65 },
};

const AVG_HOURLY_RATE_RUB = 1_850;
const AVG_HOURLY_RATE_USD = 32;

function roundToStep(value: number, step: number): number {
  return Math.max(step, Math.round(value / step) * step);
}

export function calculateProjectRoi(input: RoiCalculatorInput): RoiEstimateResult {
  const spec = BASE_SERVICE_SPEC[input.serviceId] ?? BASE_SERVICE_SPEC.telegram;
  const scale = SCALE_MULTIPLIER[input.scale] ?? SCALE_MULTIPLIER.mvp;
  const urgency = URGENCY_MULTIPLIER[input.urgency] ?? URGENCY_MULTIPLIER.standard;

  const clampedHours = Math.max(5, Math.min(160, Math.round(input.teamHoursPerWeek)));
  const clampedIntegrations = Math.max(1, Math.min(8, Math.round(input.integrationsCount)));
  const integrationExtraCostFactor = 1 + (clampedIntegrations - 1) * 0.11;
  const integrationExtraWeeks = Math.floor((clampedIntegrations - 1) / 2) * 0.5;

  const rawRub = spec.baseRub * scale.cost * urgency.cost * integrationExtraCostFactor;
  const rawUsd = spec.baseUsd * scale.cost * urgency.cost * integrationExtraCostFactor;

  const budgetMinRub = roundToStep(rawRub * 0.9, 10_000);
  const budgetMaxRub = roundToStep(rawRub * 1.18, 10_000);
  const budgetMinUsd = roundToStep(rawUsd * 0.9, 100);
  const budgetMaxUsd = roundToStep(rawUsd * 1.18, 100);

  const rawWeeks = (spec.baseWeeks * scale.weeks + integrationExtraWeeks) * urgency.weeksFactor;
  const weeksMin = Math.max(2, Math.floor(rawWeeks));
  const weeksMax = Math.max(weeksMin + 1, Math.ceil(rawWeeks * 1.32));

  const coverageRatio = Math.min(0.86, spec.automationShare + scale.coverageBoost);
  const automationCoveragePct = Math.round(coverageRatio * 100);
  const hoursSavedPerMonth = Math.round(clampedHours * 4.33 * coverageRatio);

  const monthlySavingsRub = roundToStep(hoursSavedPerMonth * AVG_HOURLY_RATE_RUB, 5_000);
  const monthlySavingsUsd = roundToStep(hoursSavedPerMonth * AVG_HOURLY_RATE_USD, 50);

  const midpointRub = (budgetMinRub + budgetMaxRub) / 2;
  const paybackMonths = Number(
    Math.max(0.8, Math.min(18, midpointRub / Math.max(1, monthlySavingsRub))).toFixed(1),
  );

  return {
    weeksMin,
    weeksMax,
    budgetMinRub,
    budgetMaxRub,
    budgetMinUsd,
    budgetMaxUsd,
    hoursSavedPerMonth,
    monthlySavingsRub,
    monthlySavingsUsd,
    paybackMonths,
    automationCoveragePct,
  };
}

export function formatCurrencyRange(result: RoiEstimateResult, lang: CalcLang): string {
  if (lang === 'en') {
    const fmt = (n: number) => `$${n.toLocaleString('en-US')}`;
    return `${fmt(result.budgetMinUsd)} – ${fmt(result.budgetMaxUsd)}`;
  }
  const fmt = (n: number) => `${n.toLocaleString('ru-RU')} ₽`;
  return `${fmt(result.budgetMinRub)} – ${fmt(result.budgetMaxRub)}`;
}

export function formatMonthlySavings(result: RoiEstimateResult, lang: CalcLang): string {
  if (lang === 'en') {
    return `$${result.monthlySavingsUsd.toLocaleString('en-US')}/mo`;
  }
  return `${result.monthlySavingsRub.toLocaleString('ru-RU')} ₽/мес`;
}

const SERVICE_NAMES: Record<CalcLang, Record<ServiceId, string>> = {
  ru: {
    telegram: 'Telegram-боты и Mini Apps',
    whatsapp: 'Автоматизация WhatsApp',
    'ai-solutions': 'AI-решения',
    automation: 'Автоматизация бизнеса',
    'custom-software': 'Заказная разработка ПО',
    integrations: 'API и CRM-интеграции',
  },
  en: {
    telegram: 'Telegram Bots & Mini Apps',
    whatsapp: 'WhatsApp Automation',
    'ai-solutions': 'AI Solutions',
    automation: 'Business Automation',
    'custom-software': 'Custom Software',
    integrations: 'API & CRM Integrations',
  },
};

const SCALE_NAMES: Record<CalcLang, Record<ProjectScale, string>> = {
  ru: { mvp: 'MVP / пилот', growth: 'Рост / полная система', enterprise: 'Enterprise / масштаб' },
  en: { mvp: 'MVP / Pilot', growth: 'Growth / Full System', enterprise: 'Enterprise / Multi-team' },
};

const URGENCY_NAMES: Record<CalcLang, Record<ProjectUrgency, string>> = {
  ru: { standard: 'Стандартный темп', fast: 'Ускоренный запуск', priority: 'Приоритетный спринт' },
  en: { standard: 'Standard pace', fast: 'Accelerated launch', priority: 'Priority sprint' },
};

export function buildEstimateSummary(
  input: RoiCalculatorInput,
  result: RoiEstimateResult,
  lang: CalcLang,
): string {
  const serviceName = SERVICE_NAMES[lang][input.serviceId];
  const scaleName = SCALE_NAMES[lang][input.scale];
  const urgencyName = URGENCY_NAMES[lang][input.urgency];
  const budget = formatCurrencyRange(result, lang);
  const savings = formatMonthlySavings(result, lang);

  if (lang === 'en') {
    return [
      `Calculator Estimate: ${serviceName} (${scaleName}, ${urgencyName})`,
      `Connected systems: ${input.integrationsCount} · Manual routine: ${input.teamHoursPerWeek} hrs/wk`,
      `Estimated timeline: ${result.weeksMin}–${result.weeksMax} weeks · Budget: ${budget}`,
      `Projected ROI: ~${result.hoursSavedPerMonth} hrs/mo saved (${savings}), payback ~${result.paybackMonths} mo.`,
    ].join('\n');
  }

  return [
    `Расчёт из калькулятора: ${serviceName} (${scaleName}, ${urgencyName})`,
    `Интеграций: ${input.integrationsCount} · Ручная рутина: ${input.teamHoursPerWeek} ч/нед`,
    `Ориентир по срокам: ${result.weeksMin}–${result.weeksMax} нед. · Бюджет: ${budget}`,
    `Ожидаемый эффект: ~${result.hoursSavedPerMonth} ч/мес экономии (${savings}), окупаемость ~${result.paybackMonths} мес.`,
  ].join('\n');
}
