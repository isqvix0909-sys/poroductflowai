import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildContactTelegramUrl,
  createSlidingWindowRateLimiter,
  formatContactMessage,
  validateContactSubmission,
} from './contactValidation';

test('validateContactSubmission rejects incomplete payloads and unknown services', () => {
  const res = validateContactSubmission({
    name: 'A',
    company: '',
    contact: 'invalid',
    serviceCategory: 'unknown' as never,
    description: 'too short',
  });
  assert.equal(res.valid, false);
  assert.equal(res.isSpamHoneypot, false);
  assert.ok(res.errors.name);
  assert.ok(res.errors.contact);
  assert.ok(res.errors.serviceCategory);
  assert.ok(res.errors.description);
});

test('validateContactSubmission flags honeypot spam submissions', () => {
  const res = validateContactSubmission({
    name: 'Alex Morgan',
    company: 'Northwind',
    contact: '@alex_morgan',
    serviceCategory: 'telegram',
    description: 'Automating our order intake inside Telegram and syncing to CRM.',
    website: 'https://spam.example.com',
  });
  assert.equal(res.isSpamHoneypot, true);
  assert.equal(res.valid, false);
});

test('validateContactSubmission accepts valid payload and builds Telegram handoff URL', () => {
  const res = validateContactSubmission({
    name: 'Elena Vance',
    company: 'Vance Logistics',
    contact: 'elena@vancelogistics.com',
    serviceCategory: 'integrations',
    description: 'We need two-way synchronization between WhatsApp inquiries and our internal CRM.',
  });
  assert.equal(res.valid, true);
  const msg = formatContactMessage(res.sanitized);
  assert.match(msg, /Elena Vance/);
  assert.match(msg, /API и CRM-интеграции/);
  const url = buildContactTelegramUrl(res.sanitized);
  assert.ok(url.startsWith('https://t.me/Productflowai?text='));
});

test('createSlidingWindowRateLimiter enforces request cap within window', () => {
  const check = createSlidingWindowRateLimiter(2, 10_000);
  assert.equal(check('1.2.3.4', 1000).allowed, true);
  assert.equal(check('1.2.3.4', 2000).allowed, true);
  const blocked = check('1.2.3.4', 3000);
  assert.equal(blocked.allowed, false);
  assert.ok(blocked.retryAfterSec >= 8);
  assert.equal(check('1.2.3.4', 12000).allowed, true);
});

test('validateContactSubmission preserves optional callSlot in formatted Telegram brief', () => {
  const res = validateContactSubmission({
    name: 'Дмитрий',
    company: 'NordCraft',
    contact: '@dmitry_nc',
    serviceCategory: 'telegram',
    description: 'Нужен Telegram Mini App с интеграцией amoCRM и оплатой.',
    callSlot: 'Завтра · 14:00 МСК',
  });
  assert.equal(res.valid, true);
  assert.equal(res.sanitized.callSlot, 'Завтра · 14:00 МСК');
  const msg = formatContactMessage(res.sanitized);
  assert.match(msg, /Слот для созвона: Завтра · 14:00 МСК/);
});
