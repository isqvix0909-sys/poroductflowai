import assert from 'node:assert/strict';
import test from 'node:test';
import {
  applyLeadCallbackTransition,
  buildSampleLeadRecord,
  createLeadRecordFromSubmission,
  escapeTelegramHtml,
  extractTelegramUsername,
  formatLeadNotificationHtml,
  handleBotCommand,
  isAuthorizedChat,
  parseBotCommand,
  parseMessageThreadId,
  parseRecipientChatIds,
} from './telegramBotEngine';

test('escapeTelegramHtml neutralizes HTML tags and special characters', () => {
  assert.equal(
    escapeTelegramHtml('<script>alert("x")</script> & <b>bold</b>'),
    '&lt;script&gt;alert(&quot;x&quot;)&lt;/script&gt; &amp; &lt;b&gt;bold&lt;/b&gt;',
  );
});

test('extractTelegramUsername extracts valid handles and blocks untrusted URLs', () => {
  assert.equal(extractTelegramUsername('@Productflowai'), 'Productflowai');
  assert.equal(extractTelegramUsername('https://t.me/alex_dev99/'), 'alex_dev99');
  assert.equal(extractTelegramUsername('alex@example.com'), null);
  assert.equal(extractTelegramUsername('+7 999 123 45 67'), null);
  assert.equal(extractTelegramUsername('javascript:alert(1)'), null);
  assert.equal(extractTelegramUsername('https://evil.example/user'), null);
});

test('parseRecipientChatIds and parseMessageThreadId parse valid numeric IDs safely', () => {
  assert.deepEqual(
    parseRecipientChatIds('123456789, -1001987654321; 123456789 invalid abc'),
    ['123456789', '-1001987654321'],
  );
  assert.equal(parseMessageThreadId('42'), 42);
  assert.equal(parseMessageThreadId('abc'), undefined);
  assert.equal(parseMessageThreadId('-5'), undefined);
  assert.equal(isAuthorizedChat('-1001987654321', ['123456789', '-1001987654321']), true);
  assert.equal(isAuthorizedChat('999999999', ['123456789']), false);
});

test('formatLeadNotificationHtml escapes inputs and includes clickable TG button only for TG contacts', () => {
  const tgLead = createLeadRecordFromSubmission(
    'PF-99AA',
    {
      name: 'Иван <CEO>',
      company: 'Acme & Co',
      contact: '@ivan_founder',
      serviceCategory: 'telegram',
      callSlot: 'Завтра · 16:30 МСК',
      description: 'Нужен Mini App с <tag> и оплатой.',
    },
    '2026-12-25T09:00:00.000Z',
  );

  const formatted = formatLeadNotificationHtml(tgLead);
  assert.equal(formatted.parseMode, 'HTML');
  assert.match(formatted.text, /PF-99AA/);
  assert.match(formatted.text, /Иван &lt;CEO&gt;/);
  assert.match(formatted.text, /Acme &amp; Co/);
  assert.match(formatted.text, /Завтра · 16:30 МСК/);
  assert.match(formatted.text, /&lt;tag&gt;/);
  assert.equal(formatted.replyMarkup.inline_keyboard.length, 2);
  assert.equal(formatted.replyMarkup.inline_keyboard[1][0].url, 'https://t.me/ivan_founder');

  const emailLead = createLeadRecordFromSubmission(
    'PF-99BB',
    {
      name: 'Мария',
      company: '',
      contact: 'maria@company.io',
      serviceCategory: 'ai-solutions',
      description: 'Автоматизация поддержки в WhatsApp.',
    },
    '2026-12-25T09:00:00.000Z',
  );
  const formattedEmail = formatLeadNotificationHtml(emailLead);
  assert.equal(formattedEmail.replyMarkup.inline_keyboard.length, 1);
});

test('bot commands support one-time /start auto-claim, /unlink, and enforce authorization on /status and /test', () => {
  const stats = {
    startedAt: '2026-12-25T08:00:00.000Z',
    totalDelivered: 3,
    recentLeads: [buildSampleLeadRecord('2026-12-25T08:30:00.000Z')],
    recipientCount: 1,
    mode: 'polling' as const,
  };

  const startParsed = parseBotCommand('/start@ProductFlowNotifyBot');
  assert.ok(startParsed);
  assert.equal(startParsed.command, 'start');

  const claimedStart = handleBotCommand(startParsed, {
    chatId: '123456789',
    allowedChatIds: ['123456789'],
    stats,
    justAutoClaimed: true,
    hasEnvRecipients: false,
  });
  assert.match(claimedStart.text, /Чат подключён/);

  const unauthStart = handleBotCommand(startParsed, {
    chatId: '555555555',
    allowedChatIds: ['123456789'],
    stats,
  });
  assert.match(unauthStart.text, /уже подключён/);
  assert.match(unauthStart.text, /555555555/);

  const unauthStatus = handleBotCommand(parseBotCommand('/status')!, {
    chatId: '555555555',
    allowedChatIds: ['123456789'],
    stats,
  });
  assert.doesNotMatch(unauthStatus.text, /Доставлено заявок/);

  const authStatus = handleBotCommand(parseBotCommand('/status')!, {
    chatId: '123456789',
    allowedChatIds: ['123456789'],
    stats,
  });
  assert.match(authStatus.text, /Доставлено заявок: <b>3<\/b>/);

  const authTest = handleBotCommand(parseBotCommand('/test')!, {
    chatId: '123456789',
    allowedChatIds: ['123456789'],
    stats,
  });
  assert.equal(authTest.sendSampleLead, true);

  const unlinkAllowed = handleBotCommand(parseBotCommand('/unlink')!, {
    chatId: '123456789',
    allowedChatIds: ['123456789'],
    stats,
    hasEnvRecipients: false,
  });
  assert.equal(unlinkAllowed.unlinkAutoClaim, true);

  const unlinkBlockedByEnv = handleBotCommand(parseBotCommand('/unlink')!, {
    chatId: '123456789',
    allowedChatIds: ['123456789'],
    stats,
    hasEnvRecipients: true,
  });
  assert.equal(unlinkBlockedByEnv.unlinkAutoClaim, undefined);
});

test('applyLeadCallbackTransition authorizes chat and updates lead status cleanly', () => {
  const lead = buildSampleLeadRecord('2026-12-25T08:30:00.000Z');

  const denied = applyLeadCallbackTransition({
    data: 'lead:claim:PF-TEST01',
    chatId: '999999999',
    allowedChatIds: ['123456789'],
    actorName: '@stranger',
    lead,
  });
  assert.equal(denied.ok, false);

  const claimed = applyLeadCallbackTransition({
    data: 'lead:claim:PF-TEST01',
    chatId: '123456789',
    allowedChatIds: ['123456789'],
    actorName: '@alex',
    lead,
  });
  assert.equal(claimed.ok, true);
  assert.equal(claimed.updatedLead?.status, 'claimed');
  assert.equal(claimed.updatedLead?.assignee, '@alex');

  const done = applyLeadCallbackTransition({
    data: 'lead:done:PF-TEST01',
    chatId: '123456789',
    allowedChatIds: ['123456789'],
    actorName: '@alex',
    lead: claimed.updatedLead,
  });
  assert.equal(done.ok, true);
  assert.equal(done.updatedLead?.status, 'done');

  const updatedHtml = formatLeadNotificationHtml(done.updatedLead!);
  assert.match(updatedHtml.text, /Обработана \(@alex\)/);
});
