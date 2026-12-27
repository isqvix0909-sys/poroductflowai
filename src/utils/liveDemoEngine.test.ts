import test from 'node:test';
import assert from 'node:assert/strict';
import { SANDBOX_PRESETS, simulateLeadPipeline } from './liveDemoEngine';

test('simulateLeadPipeline classifies urgent WhatsApp support ticket accurately', () => {
  const preset = SANDBOX_PRESETS[1];
  const res = simulateLeadPipeline(preset.message.ru, 'whatsapp', 'ru');

  assert.equal(res.intent, 'support');
  assert.equal(res.priority, 'high');
  assert.ok(res.detectedSystems.includes('WhatsApp'));
  assert.ok(res.detectedSystems.includes('Битрикс24'));
  assert.equal(res.steps.length, 4);
  assert.match(res.leadId, /^PF-\d{4}$/);
  assert.match(res.autoReply, /WhatsApp/);
});

test('simulateLeadPipeline extracts budget and systems for Telegram Mini App sales lead', () => {
  const preset = SANDBOX_PRESETS[0];
  const res = simulateLeadPipeline(preset.message.ru, 'telegram', 'ru');

  assert.equal(res.recommendedService, 'telegram');
  assert.ok(res.detectedSystems.includes('Telegram'));
  assert.ok(res.detectedSystems.includes('amoCRM'));
  assert.match(res.extractedBudget, /450/);
});

test('simulateLeadPipeline supports English inputs and integration intent', () => {
  const preset = SANDBOX_PRESETS[2];
  const res = simulateLeadPipeline(preset.message.en, 'web', 'en');

  assert.equal(res.intent, 'integration');
  assert.equal(res.recommendedService, 'integrations');
  assert.ok(res.detectedSystems.includes('PostgreSQL'));
  assert.match(res.autoReply, /CRM/);
  assert.equal(res.steps[0].title, 'Inbound Capture');
});
