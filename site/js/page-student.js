// "A student": the record, the four levels, the next goals and the language to teach.
import { $, html, fill, press, onButton } from './html.js';
import { CLASSROOM, LEVELS, MAIN_LEVELS, mainLevel, planner, rank, scalesOf, skillOf } from './content.js';
import { state, keep, example, newStudent } from './state.js';
import { allStudents, watchStudents, saveStudent, deleteStudent } from './students.js';
import { around, descriptorHtml, inOneLanguage } from './descriptors.js';
import { bookFor, verdict } from './advice.js';
import { list, stack } from './language.js';
import { drawStudent } from './staircase.js';

let students = [];          // [{id, name, lv, ok}], by name
let message = '';
let askedToDelete = false;  // Delete was tapped once

const isStudent = s => s.lv && CLASSROOM.every(skill => LEVELS.includes(s.lv[skill.letter]));

/** Ties go to speaking, then to the order listening, reading, writing. */
export const weakestSkill = levels =>
  CLASSROOM.reduce((low, { letter }) => rank(levels[letter]) < rank(levels[low]) ? letter : low, 'S');

/** Keep the student in this browser and, once saved, in the store. */
const save = async () => {
  keep();
  const { id, name, lv, ok } = state.cur;
  if (!id) return;
  try {
    await saveStudent(id, { name, lv: { ...lv }, ok: { ...ok }, updated: Date.now() });
    message = 'Saved';
  } catch {
    message = 'Not saved. Check your connection and change something to try again.';
  }
  $('student-message').textContent = message;
};

const drawRecord = () => {
  const student = state.cur;
  fill($('roster'), html`${students.map(s => html`<button data-id="${s.id}">${s.name}</button>`)}<button data-id="">Example</button>`);
  press($('roster'), button => button.dataset.id ? button.dataset.id === student.id : !!student.ex);
  if (document.activeElement !== $('student-name')) $('student-name').value = student.ex ? '' : student.name;
  $('student-save').hidden = !!student.id;
  $('student-delete').hidden = !student.id;
  $('student-delete').textContent = askedToDelete ? 'Tap again to delete' : 'Delete';
  $('student-message').textContent = message || (student.id ? 'Changes save as you make them.'
    : student.ex ? 'This is a made-up student. Change the levels, type a nickname and save to keep your own.'
    : 'Not saved yet.');
};

const drawPlacement = () => {
  for (const row of $('placement').children) {
    const level = state.cur.lv[row.dataset.skill], main = mainLevel(level);
    const { can, notYet } = planner.summaries[main][row.dataset.skill];
    row.querySelector('.placed').textContent = `${level}, ${bookFor(level)}`;
    for (const button of row.querySelectorAll('.strip button')) button.classList.toggle('reached', rank(button.dataset.level) <= rank(level));
    press(row, button => button.dataset.level === level);
    fill(row.querySelector('.can-and-not-yet'), html`
      <p><b>Can${level !== main && ` (plus the stronger half of ${main})`}</b>${can.text}</p>
      <p><b>Not yet</b>${notYet ? notYet.text : 'Nothing. C2 is the top of the scale.'}</p>`);
  }
  const { title, reasons } = verdict(state.cur.lv);
  fill($('advice'), html`<b>${title}</b>${reasons}`);
};

const drawGoals = () => {
  const { lv, ok } = state.cur;
  const weakest = weakestSkill(lv), skill = skillOf(state.pk || weakest), level = lv[skill.letter];
  for (const button of $('next-goals-skill').children)
    button.textContent = skillOf(button.dataset.value).title + (button.dataset.value === weakest ? ' (start here)' : '');
  press($('next-goals-skill'), button => button.dataset.value === skill.letter);
  $('next-goals-how').textContent = `${skillOf(weakest).title} is the lowest skill, or joint lowest. Tick a goal when you have seen the student do it more than once. When most are ticked, move the level up.`;

  // the next goals on each scale, unless they are more than two steps away
  const next = scalesOf(skill.letter).map(scale => ({ scale, ...around(scale, level) }))
    .filter(({ above }) => above && rank(above) <= rank(level) + 2);
  const goals = next.flatMap(({ atAbove }) => atAbove);
  const goal = d => html`<label class="goal"><input type="checkbox" id="goal-${d.n}" data-n="${d.n}"${ok[d.n] && html` checked`}><span>${descriptorHtml(d)}</span></label>`;
  fill($('next-goals'), goals.length
    ? html`<p class="status"><b>${skill.title}, the next goals above ${level}:</b> ${goals.filter(d => ok[d.n]).length} of ${goals.length} ticked</p>
      <div class="goals">${next.map(({ scale, above, atAbove }) => html`<section><h3>${inOneLanguage(scale)} <span class="number">${above}</span></h3>${atAbove.map(goal)}</section>`)}</div>`
    : html`<p>Nothing higher is described for this skill.</p>`);
};

const drawLanguage = () => {
  const { S, W } = state.cur.lv, lower = rank(S) < rank(W) ? S : W, main = mainLevel(lower);
  const next = MAIN_LEVELS[MAIN_LEVELS.indexOf(main) + 1];
  const now = planner.language[main], then = planner.language[next];
  $('next-language-how').textContent = `Based on the lower of speaking and writing (${lower}). English only. The tag shows the Oxford Discover unit that teaches it.`;
  fill($('next-language'), html`
    ${now && list(`Check first: ${main} grammar`, now.grammar)}
    ${then ? html`${list(`Teach now: ${next} grammar`, then.grammar)}
      ${stack(list(`Teach now: ${next} functions`, then.functions), list('Linking words', then.linking), list('Vocabulary', then.vocabulary))}`
    : html`<p>The Core Inventory stops at C1.</p>`}`);
};

export const draw = () => { drawStudent(); drawRecord(); drawPlacement(); drawGoals(); drawLanguage(); };

const show = student => { state.cur = student; state.pk = ''; askedToDelete = false; keep(); draw(); };

/** Open with the stored form of the student that was on screen: an old copy must not overwrite newer changes. */
export const restore = async () => {
  const { cur } = state;
  if (!cur.id) return;
  try {
    const stored = (await allStudents())[cur.id];
    state.cur = stored ? { id: cur.id, name: stored.name, lv: stored.lv, ok: stored.ok } : { ...cur, id: '' };
  } catch (error) { console.error(error); }
};

export const wire = () => {
  const isOpen = () => !$('page-student').hidden;

  watchStudents(all => {
    students = Object.entries(all).map(([id, s]) => ({ id, name: '', ok: {}, ...s })).filter(isStudent)
      .sort((a, b) => String(a.name).localeCompare(b.name));
    if (isOpen()) drawRecord();
  }, () => {
    message = 'Saved students could not be loaded. Reload to try again.';
    if (isOpen()) drawRecord();
  });

  onButton($('roster'), button => {
    const chosen = students.find(s => s.id === button.dataset.id);
    message = '';
    show(chosen ? { id: chosen.id, name: chosen.name, lv: { ...chosen.lv }, ok: { ...chosen.ok } } : example());
  });

  $('student-name').addEventListener('input', event => {
    delete state.cur.ex;
    state.cur.name = event.target.value;
    keep();
    drawStudent();
  });
  $('student-name').addEventListener('change', () => { if (state.cur.name.trim()) save(); });

  $('student-new').addEventListener('click', () => {
    message = 'Set the four levels, then save.';
    show(newStudent());
    $('student-name').focus();
  });

  $('student-save').addEventListener('click', () => {
    const name = state.cur.name.trim();
    if (state.cur.ex || !name) {
      message = 'Type a nickname first.';
      drawRecord();
      $('student-name').focus();
      return;
    }
    Object.assign(state.cur, { name, id: 's' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6) });
    message = 'Saving…';
    save();
    draw();
  });

  $('student-delete').addEventListener('click', async () => {
    if (!askedToDelete) {
      askedToDelete = true;
      drawRecord();
      setTimeout(() => { askedToDelete = false; $('student-delete').textContent = 'Delete'; }, 4000);
      return;
    }
    askedToDelete = false;
    try {
      await deleteStudent(state.cur.id);
      message = 'Deleted';
      show(example());
    } catch {
      message = 'Could not delete. Try again.';
      drawRecord();
    }
  });

  onButton($('placement'), button => {
    state.cur.lv[button.closest('[data-skill]').dataset.skill] = button.dataset.level;
    message = '';
    save();
    draw();
  });

  onButton($('next-goals-skill'), button => { state.pk = button.dataset.value; keep(); drawGoals(); });

  $('next-goals').addEventListener('change', event => {
    const { n } = event.target.dataset;
    if (event.target.checked) state.cur.ok[n] = 1; else delete state.cur.ok[n];
    message = '';
    save();
    drawRecord();
    drawGoals();
    $('goal-' + n)?.focus();
  });
};
