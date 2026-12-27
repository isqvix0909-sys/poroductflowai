import assert from 'node:assert/strict';
import test from 'node:test';
import {
  buildTelegramShareUrl,
  createSavedBrief,
  ensureServiceSelected,
  formatBriefMessage,
  isValidContact,
  loadSavedBriefFromStorage,
  saveBriefToStorage,
  toggleServiceSelection,
  validateBrief,
} from './brief';

test('isValidContact validates Telegram handles, links, emails, and phones', () => {
  assert.equal(isValidContact('@founder_alex'), true);
  assert.equal(isValidContact('t.me/Productflowai'), true);
  assert.equal(isValidContact('team@company.io'), true);
  assert.equal(isValidContact('+1 415 555 0199'), true);

  assert.equal(isValidContact(''), false);
  assert.equal(isValidContact('@ab'), false);
  assert.equal(isValidContact('invalid-contact'), false);
});

test('validateBrief reports missing or invalid required fields', () => {
  const errors = validateBrief({
    name: 'A',
    company: '',
    contact: 'nope',
    services: [],
    projectGoal: 'Too short',
  });

  assert.equal(Object.keys(errors).length, 4);
  assert.ok(errors.name);
  assert.ok(errors.contact);
  assert.ok(errors.services);
  assert.ok(errors.projectGoal);
});

test('validateBrief accepts complete valid submission', () => {
  const errors = validateBrief({
    name: 'Alex Morgan',
    company: 'Northstar Retail',
    contact: '@alex_northstar',
    services: ['telegram', 'ai-solutions'],
    projectGoal: 'Automate Telegram order intake and connect responses with our CRM.',
  });

  assert.equal(Object.keys(errors).length, 0);
});

test('service selection helpers add and toggle without duplicates', () => {
  assert.deepEqual(toggleServiceSelection(['telegram', 'whatsapp'], 'telegram'), ['whatsapp']);
  assert.deepEqual(toggleServiceSelection(['whatsapp'], 'ai-solutions'), [
    'whatsapp',
    'ai-solutions',
  ]);
  assert.deepEqual(ensureServiceSelected(['telegram'], 'telegram'), ['telegram']);
  assert.deepEqual(ensureServiceSelected(['telegram'], 'integrations'), [
    'telegram',
    'integrations',
  ]);
});

test('formatBriefMessage and buildTelegramShareUrl target @Productflowai with encoded payload', () => {
  const message = formatBriefMessage({
    name: 'Elena',
    company: 'Studio Flow',
    contact: '@elena_flow',
    services: ['telegram', 'integrations'],
    projectGoal: 'Build a Telegram Mini App storefront integrated with our inventory database.',
  });

  assert.match(message, /Заявка на проект — ProductFlow\.ai/);
  assert.match(message, /Telegram-боты и Mini Apps, API и CRM-интеграции/);

  const url = buildTelegramShareUrl(message);
  assert.ok(url.startsWith('https://t.me/Productflowai?text='));
  assert.ok(decodeURIComponent(url.split('?text=')[1]).includes('Elena'));
});

test('saved brief persists and restores from storage', () => {
  const store = new Map<string, string>();
  const mockStorage = {
    getItem: (key: string) => store.get(key) ?? null,
    setItem: (key: string, value: string) => {
      store.set(key, value);
    },
  };

  const saved = createSavedBrief(
    {
      name: 'Marcus',
      company: 'Apex Logistics',
      contact: 'marcus@apex.co',
      services: ['whatsapp', 'ai-solutions'],
      projectGoal: 'Automate inbound WhatsApp quote requests and sync them into HubSpot.',
    },
    new Date('2026-12-22T12:00:00.000Z'),
  );

  saveBriefToStorage(mockStorage, saved);
  assert.deepEqual(loadSavedBriefFromStorage(mockStorage), saved);
});
