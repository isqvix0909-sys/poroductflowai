import test from 'node:test';
import assert from 'node:assert/strict';
import { getRouteMeta, normalizePathname, resolveRoute } from './routes';

test('resolveRoute maps all specified ProductFlow.ai routes accurately', () => {
  assert.equal(resolveRoute('/').kind, 'home');
  assert.equal(resolveRoute('/services').kind, 'services');
  assert.equal(resolveRoute('/services/telegram/').kind, 'service-detail');
  assert.equal(resolveRoute('/services/whatsapp').kind, 'service-detail');
  assert.equal(resolveRoute('/services/ai-solutions').kind, 'service-detail');
  assert.equal(resolveRoute('/services/automation').kind, 'service-detail');
  assert.equal(resolveRoute('/services/custom-software').kind, 'service-detail');
  assert.equal(resolveRoute('/services/integrations').kind, 'service-detail');
  assert.equal(resolveRoute('/solutions').kind, 'solutions');
  assert.equal(resolveRoute('/workflow').kind, 'workflow');
  assert.equal(resolveRoute('/projects').kind, 'projects');
  assert.equal(resolveRoute('/projects/telegram-commerce-mini-app').kind, 'project-detail');
  assert.equal(resolveRoute('/about').kind, 'about');
  assert.equal(resolveRoute('/contact').kind, 'contact');
  assert.equal(resolveRoute('/privacy').kind, 'privacy');
  assert.equal(resolveRoute('/nonexistent-route').kind, 'not-found');
});

test('normalizePathname strips queries, hashes, and trailing slashes', () => {
  assert.equal(normalizePathname('/services/telegram/?ref=nav#top'), '/services/telegram');
  assert.equal(normalizePathname('/'), '/');
});

test('getRouteMeta generates distinct SEO titles and canonical paths per route', () => {
  const serviceRoute = resolveRoute('/services/ai-solutions');
  const meta = getRouteMeta(serviceRoute);
  assert.match(meta.title, /AI-решения/);
  assert.equal(meta.canonicalPath, '/services/ai-solutions');
});
