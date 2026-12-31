// node --test tests/search.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { makeSearch } from '../web/js/search.js';

const data = name => JSON.parse(readFileSync(new URL(`../site/data/${name}.json`, import.meta.url), 'utf8'));
const plainText = sentence => [sentence].flat().map(p => p.condition ?? p).join('');
const SYNONYMS = data('synonyms');
// e, f: a descriptor in English and French; s, t: the name of its scale
const D = data('descriptors').scales.flatMap(scale => scale.descriptors.filter(d => !d.none)
  .map(d => ({ n: d.n, e: plainText(d.en), f: plainText(d.fr), s: scale.en, t: scale.fr })));
const find = makeSearch(SYNONYMS, d => ({ en: `${d.e} | ${d.s}`, fr: `${d.f} | ${d.t}` }));
const ids = (q, o) => find(D, q, o).hits.map(d => d.n);
const en = { langs: ['en'] }, fr = { langs: ['fr'] };

test('a synonym finds what the descriptors call it', () => {
  for (const [q, word, o] of [['movie', 'film', en], ['movies', 'film', en], ['vacation', 'holiday', en], ['elevator', 'lift', en],
    ['schedule', 'timetable', en], ['soccer', 'sport', en], ['apartment', 'flat', en], ['dépliant', 'brochure', fr], ['faute', 'erreur', fr]]) {
    const r = find(D, q, o);
    assert.ok(r.hits.some(d => (d.e + d.f).toLowerCase().includes(word)), q);
    assert.ok(r.also.includes(word), `${q}: ${r.also}`);
  }
});

test('either spelling of English gives the same', () => {
  for (const [a, b] of [['organise', 'organize'], ['colour', 'color'], ['analyse', 'analyze'], ['programme', 'program'],
    ['behaviour', 'behavior'], ['summarising', 'summarizing'], ['travelling', 'traveling'], ['fulfil', 'fulfill'], ['theatre', 'théâtre'], ['e-mail', 'email']]) {
    assert.ok(ids(a).length, a);
    assert.deepEqual(ids(a), ids(b), `${a} / ${b}`);
  }
});

test('phrases take synonyms; words that never meet are found apart', () => {
  assert.ok(ids('movies and plays', en).length || ids('movie review', en).length);
  const apart = find(D, 'movie review', en);
  assert.ok(apart.hits.some(d => /review of a film/.test(d.e)));
});

test('exact leaves synonyms out', () => {
  assert.deepEqual(ids('movie', { ...en, exact: true }), []);
  assert.deepEqual(find(D, 'film', { ...en, exact: true }).also, []);
});

test('synonyms match whole words, and the language on screen comes first', () => {
  assert.ok(!find(D, 'cab', en).hits.some(d => !/cab|taxi/i.test(d.e + d.s + d.f + d.t)));
  // French is not on screen: only the word itself, and only because English has nothing
  const hidden = find(D, 'dépliant', en);
  assert.ok(hidden.hits.length && hidden.hits.every(d => /dépliant/i.test(d.f)));
  assert.deepEqual(hidden.also, []);
  assert.ok(find(D, 'resume', en).hits.every(d => /application/i.test(d.e)));
});

// "all" inside "signalled" may go, now that signaled = signalled; a word that starts with it may not
test('no word the plain search found is lost', () => {
  // which descriptors have a word that begins like this
  const plain = new Map(), words = new Set();
  for (const d of D) for (const text of [d.e, d.f, d.s, d.t]) for (const word of text.toLowerCase().match(/[\p{L}-]{3,}/gu) ?? []) {
    if (text === d.e || text === d.f) words.add(word);
    for (let end = 3; end <= word.length; end++) {
      const start = word.slice(0, end);
      if (!plain.has(start)) plain.set(start, new Set());
      plain.get(start).add(d.n);
    }
  }
  const lost = [];
  for (const w of words) { const now = new Set(ids(w)); if ([...plain.get(w)].some(n => !now.has(n))) lost.push(w); }
  assert.deepEqual(lost, []);
});

test('odd input is only text', () => {
  for (const q of ['(', '.*', '[a', '\\', '*', '   ', '’', '?']) assert.doesNotThrow(() => find(D, q));
});

test('every line of synonyms.xml finds something', () => {
  const idle = [];
  for (const l in SYNONYMS) for (const g of SYNONYMS[l]) {
    const said = g.typed[0].replace('*', '');
    if (!find(D, said, { langs: [l] }).hits.length) idle.push(`${l}: ${said}`);
  }
  assert.deepEqual(idle, []);
});
