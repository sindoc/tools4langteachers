// What the reader has chosen. It is kept in the browser, so that the page opens where it was left.
import { CLASSROOM } from './content.js';

const KEY = 'cefr';

/** A made-up student, to start with. */
export const example = () => ({ id: '', name: 'Example', ex: 1, goal: 'B1', lv: { L: 'B1', R: 'B1', S: 'A2+', W: 'A2' }, ok: {} });

export const newStudent = () => ({ id: '', name: '', lv: Object.fromEntries(CLASSROOM.map(s => [s.letter, 'B1'])), ok: {} });

export const state = {
  cur: example(),     // the student on screen: lv = level for each skill, ok = numbers of the ticked goals
  pk: '',             // skill of the goals shown ('' = the weakest)
  lv: 'B1',           // level chosen on the staircase
  sk: 'L',            // skill of the list of descriptors
  lang: 'en',         // descriptors in: en, fr, both
  scale: '',          // id of the scale shown
  qs: 'all',          // skill of the quiz
  rate: 1,            // speed of the audio companion
};

try {
  const kept = JSON.parse(localStorage.getItem(KEY) || '{}');
  for (const name in state) if (name in kept) state[name] = kept[name];
} catch { /* start afresh */ }

const watchers = [];

/** Call `f` after each change. */
export const onChange = f => watchers.push(f);

export const keep = () => {
  try { localStorage.setItem(KEY, JSON.stringify(state)); } catch { /* the page still works */ }
  watchers.forEach(f => f());
};
