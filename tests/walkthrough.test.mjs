// node --test tests/walkthrough.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { linesOf } from '../web/js/walkthrough.js';

const site = name => new URL(`../site/${name}`, import.meta.url);
const read = name => JSON.parse(readFileSync(site(name), 'utf8'));
const { lines, walkthroughs } = read('data/companion.json');
const planner = read('data/planner.json');
const page = readFileSync(site('index.html'), 'utf8');

const SKILLS = planner.skills.filter(s => s.classroom).map(s => s.name);
const LEVELS = planner.levels.map(l => l.code), MAIN = [...new Set(planner.levels.map(l => l.main))];
const all = level => Object.fromEntries(SKILLS.map(s => [s, level]));

test('there is a line for every level, skill and fit', () => {
  for (const { steps } of Object.values(walkthroughs)) for (const step of steps)
    for (const level of LEVELS) for (const focus of SKILLS) for (const fit of Object.keys(planner.advice.verdicts)) for (const language of MAIN) {
      const said = linesOf(step, { levels: all(level), focus, fit, language });
      assert.ok(said.length, step.at);
      for (const name of said) assert.ok(lines[name], name);
    }
});

test('the words follow the student', () => {
  const now = { levels: { ...all('B1'), speaking: 'A2+' }, focus: 'speaking', fit: 'partly-below', language: 'B1' };
  const said = walkthroughs.student.steps.flatMap(step => linesOf(step, now));
  for (const name of ['placed-listening-b1', 'placed-speaking-a2plus', 'fit-partly-below', 'teach-a2-speaking', 'goals', 'language-b1', 'lesson-a2'])
    assert.ok(said.includes(name), name);
  assert.equal(lines['placed-speaking-a2plus'], 'Speaking is set at A2+.');
});

test('only a plus level is called one, and only C2 has no higher goal', () => {
  const at = level => Object.values(walkthroughs).flatMap(w => w.steps).flatMap(step => linesOf(step, { levels: all(level), focus: 'reading', fit: 'at', language: 'B1' }));
  assert.ok(at('B1+').includes('plus') && !at('B1').includes('plus'));
  assert.ok(at('C2').includes('goals-reached') && !at('C1').includes('goals-reached'));
});

test('every tab has a walkthrough, and every step points at a part of its page', () => {
  assert.deepEqual(Object.keys(walkthroughs), [...page.matchAll(/<section id="page-(\w+)"/g)].map(m => m[1]));
  for (const { steps } of Object.values(walkthroughs)) for (const { at } of steps)
    assert.equal(page.split(` id="${at}"`).length, 2, at);
});

test('every recording that is listed is there', () => {
  for (const [name, { seconds }] of Object.entries(read('audio/clips.json'))) {
    assert.ok(existsSync(site(`audio/${name}.mp3`)), name);
    assert.ok(seconds > 0.5 && seconds < 30, `${name}: ${seconds} s`);
  }
});
