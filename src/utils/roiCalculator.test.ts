import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildEstimateSummary,
  calculateProjectRoi,
  formatCurrencyRange,
  formatMonthlySavings,
} from './roiCalculator';

test('calculateProjectRoi scales budget and timeline upward with scale and integrations', () => {
  const mvp = calculateProjectRoi({
    serviceId: 'telegram',
    scale: 'mvp',
    urgency: 'standard',
    teamHoursPerWeek: 25,
    integrationsCount: 1,
  });

  const enterprise = calculateProjectRoi({
    serviceId: 'telegram',
    scale: 'enterprise',
    urgency: 'standard',
    teamHoursPerWeek: 25,
    integrationsCount: 5,
  });

  assert.ok(enterprise.budgetMinRub > mvp.budgetMaxRub);
  assert.ok(enterprise.weeksMax > mvp.weeksMax);
  assert.ok(enterprise.hoursSavedPerMonth >= mvp.hoursSavedPerMonth);
});

test('priority urgency compresses timeline while increasing cost', () => {
  const standard = calculateProjectRoi({
    serviceId: 'ai-solutions',
    scale: 'growth',
    urgency: 'standard',
    teamHoursPerWeek: 40,
    integrationsCount: 3,
  });

  const priority = calculateProjectRoi({
    serviceId: 'ai-solutions',
    scale: 'growth',
    urgency: 'priority',
    teamHoursPerWeek: 40,
    integrationsCount: 3,
  });

  assert.ok(priority.weeksMax <= standard.weeksMax);
  assert.ok(priority.budgetMinRub > standard.budgetMinRub);
});

test('formatters and summary respect RU and EN languages', () => {
  const input = {
    serviceId: 'integrations' as const,
    scale: 'growth' as const,
    urgency: 'fast' as const,
    teamHoursPerWeek: 35,
    integrationsCount: 3,
  };
  const result = calculateProjectRoi(input);

  assert.match(formatCurrencyRange(result, 'ru'), /₽/);
  assert.match(formatCurrencyRange(result, 'en'), /\$/);
  assert.match(formatMonthlySavings(result, 'ru'), /₽\/мес/);
  assert.match(formatMonthlySavings(result, 'en'), /\/mo/);

  const summaryRu = buildEstimateSummary(input, result, 'ru');
  const summaryEn = buildEstimateSummary(input, result, 'en');
  assert.match(summaryRu, /Расчёт из калькулятора/);
  assert.match(summaryEn, /Calculator Estimate/);
});
