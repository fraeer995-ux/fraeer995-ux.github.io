import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import {
  normalizePortfolio,
  pickLocalized,
  resolveLocalDemoPath,
  safeExternalUrl,
  safeImageUrl,
} from '../portfolio/src/lib/portfolio.ts';
import { readPreferences, savePreference } from '../portfolio/src/lib/preferences.ts';
import { copy } from '../portfolio/src/data/i18n.ts';

test('safeExternalUrl rejects unsafe schemes and credentials', () => {
  for (const bad of [
    'javascript:alert(1)',
    'data:text/html,hi',
    '//evil.com',
    'file:///etc/passwd',
    'https://user:pass@example.com',
    '',
  ]) {
    assert.equal(safeExternalUrl(bad), null);
  }
  assert.equal(safeExternalUrl('https://fraeer995-ux.github.io/demos/zapis/'), 'https://fraeer995-ux.github.io/demos/zapis/');
});

test('safeImageUrl enforces assets/ or https://', () => {
  assert.equal(safeImageUrl('assets/images/zapis.webp'), '/assets/images/zapis.webp');
  assert.equal(safeImageUrl('https://example.com/a.webp'), 'https://example.com/a.webp');
  for (const bad of ['../secret.png', 'assets/../secret.png', 'http://example.com/a.png', 'data:image/png;base64,a']) {
    assert.equal(safeImageUrl(bad), null);
  }
});

test('resolveLocalDemoPath maps GitHub Pages demo links to relative paths', () => {
  assert.equal(
    resolveLocalDemoPath('https://fraeer995-ux.github.io/demos/marketlens/'),
    '/demos/marketlens/',
  );
  assert.equal(
    resolveLocalDemoPath('https://example.com/demo'),
    'https://example.com/demo',
  );
});

test('real content/portfolio.json validates and includes all 6 live demos', async () => {
  const jsonPath = path.resolve(process.cwd(), 'content/portfolio.json');
  const raw = JSON.parse(await fs.readFile(jsonPath, 'utf8'));
  const normalized = normalizePortfolio(raw);

  assert.equal(normalized.issues.length, 0);
  assert.equal(normalized.projects.length, 6);
  assert.equal(normalized.profile.displayName, 'fraeer995-ux');

  for (const project of normalized.projects) {
    assert.ok(project.links.localDemo, `${project.id} missing local demo`);
    assert.ok(project.image, `${project.id} missing image`);
    assert.ok(pickLocalized(project.title, 'en'), `${project.id} missing EN title`);
  }
});

test('i18n RU and EN dictionaries share identical keys and non-empty values', () => {
  assert.deepEqual(Object.keys(copy.ru).sort(), Object.keys(copy.en).sort());
  for (const lang of ['ru', 'en']) {
    for (const [key, val] of Object.entries(copy[lang])) {
      if (typeof val === 'string') {
        assert.ok(val.trim().length > 0, `Empty string for ${lang}.${key}`);
      } else if (Array.isArray(val)) {
        assert.ok(val.length > 0, `Empty array for ${lang}.${key}`);
      }
    }
  }
});

test('preferences storage safely falls back and validates values', () => {
  const broken = {
    getItem() {
      throw new Error('denied');
    },
    setItem() {
      throw new Error('denied');
    },
  };
  assert.deepEqual(readPreferences(broken), { language: 'ru', theme: 'dark' });
  assert.doesNotThrow(() => savePreference(broken, 'language', 'en'));

  const mem = new Map();
  const storage = {
    getItem: (k) => mem.get(k) ?? null,
    setItem: (k, v) => mem.set(k, v),
  };
  savePreference(storage, 'language', 'en');
  savePreference(storage, 'theme', 'light');
  savePreference(storage, 'language', 'fr');
  assert.deepEqual(readPreferences(storage), { language: 'en', theme: 'light' });
});
