// The masthead: ten steps, and the level or the student they are about.
import { $, html, fill, press, onButton } from './html.js';
import { CLASSROOM, LEVELS, levelOf, rank } from './content.js';
import { state, keep } from './state.js';
import { verdict } from './advice.js';

const staircase = $('staircase');

const say = (name, band, gist, isRange = false) => {
  $('level-name').textContent = name;
  $('level-name').className = isRange ? 'range' : '';
  $('level-band').textContent = band;
  $('level-gist').textContent = gist;
};

/** `badges`: for a level, the skills in which the student is there. */
const drawSteps = (badges, isChosen) => {
  for (const step of staircase.children) {
    const skills = badges(step.dataset.level);
    fill(step.querySelector('.badges'), skills.map(s => html`<b title="${s.title}">${s.letter}</b>`));
    step.setAttribute('aria-label', step.dataset.level + (skills.length ? ': ' + skills.map(s => s.title).join(', ') : ''));
  }
  press(staircase, step => isChosen(step.dataset.level));
};

export const drawLevel = () => {
  const { main, band, gist } = levelOf(state.lv);
  say(state.lv, band, (state.lv === main ? '' : `The stronger half of ${main}. `) + gist);
  drawSteps(() => [], level => level === state.lv);
};

export const drawStudent = () => {
  const { name, lv } = state.cur;
  const placed = CLASSROOM.map(skill => rank(lv[skill.letter]));
  const low = LEVELS[Math.min(...placed)], high = LEVELS[Math.max(...placed)];
  say(low === high ? low : `${low} to ${high}`, name || 'New student', verdict(lv).title + '.', low !== high);
  drawSteps(level => CLASSROOM.filter(skill => lv[skill.letter] === level),
    level => CLASSROOM.some(skill => lv[skill.letter] === level));
};

export const wire = draw => onButton(staircase, step => {
  state.lv = step.dataset.level;
  keep();
  if (['#level', '#ladder'].includes(location.hash)) draw();
  else location.hash = 'level';       // draws
});
