// The tabs, the language of the descriptors, and the page on show.
import { $, press, onButton } from './html.js';
import { state, keep } from './state.js';
import * as staircase from './staircase.js';
import * as student from './page-student.js';
import * as level from './page-level.js';
import * as ladder from './page-ladder.js';
import * as search from './page-search.js';
import * as quiz from './page-quiz.js';
import * as companion from './companion.js';

// The other pages (Oxford Discover, notes) are complete in index.html.
const scripted = { student, level, ladder, search, quiz };
const tabs = [...$('tabs').children];

const draw = () => {
  const tab = tabs.find(t => t.hash === location.hash) ?? tabs[0], name = tab.hash.slice(1);
  for (const t of tabs) {
    if (t === tab) t.setAttribute('aria-current', 'page'); else t.removeAttribute('aria-current');
    $('page-' + t.hash.slice(1)).hidden = t !== tab;
  }
  document.documentElement.dataset.descriptors = state.lang;
  press($('language'), button => button.dataset.value === state.lang);
  if (name !== 'student') staircase.drawLevel();
  scripted[name]?.draw();
  companion.open(name);
};

export const start = async () => {
  await student.restore();
  onButton($('language'), button => { state.lang = button.dataset.value; keep(); draw(); });
  staircase.wire(draw);
  for (const page of Object.values(scripted)) page.wire();
  await companion.wire();
  addEventListener('hashchange', draw);
  draw();
};
