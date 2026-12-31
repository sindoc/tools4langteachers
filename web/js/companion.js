// The audio companion: walks through the tab on show, step by step, and points at what it talks about.
// The words are in xml/companion.xml, the recordings in audio/ (made by narrate.py). A line without a
// recording, or with new words since, is read by the voice of the browser.
import { $, html, fill, press, onButton } from './html.js';
import { CLASSROOM, MAIN_LEVELS, companion, mainLevel, rank, skillOf } from './content.js';
import { state, keep, onChange } from './state.js';
import { verdict } from './advice.js';
import { weakestSkill } from './page-student.js';
import { linesOf } from './walkthrough.js';

const BREATH = 900;     // milliseconds between two steps
const audio = new Audio();
let clips = {};         // for each recorded line: {text, seconds}

let page, walk;         // the tab, and its walkthrough
let started = false, playing = false;
let step = 0, line = 0, lines = [];
let loaded = '';        // the line in `audio`
let breath, utterance;

const isRecorded = name => clips[name]?.text === companion.lines[name];

const situation = () => {
  if (page === 'student') {
    const { lv } = state.cur, lower = rank(lv.S) < rank(lv.W) ? lv.S : lv.W;
    return {
      levels: Object.fromEntries(CLASSROOM.map(({ name, letter }) => [name, lv[letter]])),
      focus: skillOf(state.pk || weakestSkill(lv)).name,
      fit: verdict(lv).fit,
      language: MAIN_LEVELS[MAIN_LEVELS.indexOf(mainLevel(lower)) + 1] ?? 'C2',     // as the page: the next one
    };
  }
  return {
    levels: Object.fromEntries(CLASSROOM.map(({ name }) => [name, state.lv])),
    focus: 'speaking',
    language: mainLevel(state.lv),
  };
};

const linesAt = n => linesOf(walk.steps[n], situation());

// ── what is on screen ──

const point = () => {
  document.querySelector('.guided')?.classList.remove('guided');
  if (!started) return;
  const part = $(walk.steps[step].at);
  part.classList.add('guided');
  const smooth = !matchMedia('(prefers-reduced-motion: reduce)').matches;
  const covered = $('companion').offsetHeight, tall = part.offsetHeight > (innerHeight - covered) * 0.8;
  part.style.scrollMarginBottom = `${covered + 24}px`;      // the middle of what the companion leaves free
  part.scrollIntoView({ behavior: smooth ? 'smooth' : 'auto', block: tall ? 'start' : 'center' });
};

const draw = () => {
  const seconds = walk.steps.flatMap((_, n) => linesAt(n)).reduce((sum, name) => sum + (clips[name]?.seconds ?? 12), 0) / state.rate;
  const length = seconds < 50 ? 'under a minute' : `${Math.max(1, Math.round(seconds / 60))} min`;
  $('companion').classList.toggle('playing', playing);
  $('companion-play').setAttribute('aria-label', playing ? 'Pause' : `Play: ${walk.title}`);
  $('companion-title').querySelector('b').textContent = walk.title;
  $('companion-title').querySelector('small').textContent = `Audio walkthrough, ${length}`;
  $('companion-title').hidden = started;
  for (const id of ['companion-text', 'companion-steps']) $(id).hidden = !started;
  press($('companion-rate'), button => Number(button.dataset.rate) === state.rate);
  if (!started) return;
  $('companion-where').textContent = `${walk.title}: ${step + 1} of ${walk.steps.length}`;
  fill($('companion-words'), lines.map((name, i) => html`<span class="${i === line && 'now'}">${companion.lines[name]}</span> `));
  $('companion-steps').children[0].disabled = step === 0;
  $('companion-steps').children[1].disabled = step === walk.steps.length - 1;
};

// ── sound ──

const hush = () => {
  clearTimeout(breath);
  audio.pause();
  utterance = null;
  globalThis.speechSynthesis?.cancel();
};

const stop = () => { playing = false; hush(); draw(); };

const next = () => { line++; speak(); };

const readAloud = name => {
  if (!globalThis.speechSynthesis) return stop();
  const mine = utterance = new SpeechSynthesisUtterance(companion.lines[name].replaceAll('+', ' plus'));
  mine.lang = 'en-GB';
  mine.rate = 0.9 * state.rate;
  mine.onend = () => { if (utterance === mine) next(); };
  mine.onerror = () => { if (utterance === mine) stop(); };
  speechSynthesis.speak(mine);
};

/** Say the line at hand, or go on to the next step after the last one. */
const speak = () => {
  hush();
  if (line >= lines.length) {
    if (step === walk.steps.length - 1) { line = 0; loaded = ''; return stop(); }
    draw();
    breath = setTimeout(() => go(step + 1), BREATH / state.rate);
    return;
  }
  draw();
  const name = lines[line];
  if (!isRecorded(name)) return readAloud(name);
  if (loaded !== name) {
    audio.src = `audio/${name}.mp3`;
    loaded = name;
  }
  audio.defaultPlaybackRate = audio.playbackRate = state.rate;
  audio.play().catch(error => {
    if (error.name === 'AbortError' || loaded !== name || !playing) return;   // paused, or another line since
    loaded = '';
    if (error.name === 'NotAllowedError') stop(); else readAloud(name);
  });
};

const go = to => {
  step = to;
  line = 0;
  loaded = '';
  lines = linesAt(step);
  if (playing) speak(); else { hush(); draw(); }
  point();
};

const close = () => {
  started = playing = false;
  step = line = 0;
  loaded = '';
  hush();
  point();
  draw();
};

// ── from outside ──

/** Another tab is on show, or the same one was drawn again. */
export const open = name => {
  if (name === page) return follow();
  page = name;
  walk = companion.walkthroughs[page];
  $('companion').hidden = !walk;
  if (walk) close(); else hush();
};

/** The student or the level changed: say what is true now. */
const follow = () => {
  if (!walk) return;
  if (started) {
    const now = linesAt(step);
    if (now.join() !== lines.join()) {
      lines = now;
      line = 0;
      loaded = '';
      if (playing) return speak();
      hush();
    }
  }
  draw();
};

export const wire = async () => {
  try {
    const answer = await fetch('audio/clips.json');
    if (answer.ok) clips = await answer.json();
  } catch (error) { console.error(error); }

  audio.addEventListener('ended', next);
  onChange(follow);

  $('companion-play').addEventListener('click', () => {
    if (playing) return stop();
    playing = true;
    if (started) return speak();
    started = true;
    go(0);
  });
  onButton($('companion-steps'), button => go(step + Number(button.dataset.by)));
  onButton($('companion-rate'), button => {
    state.rate = Number(button.dataset.rate);
    audio.defaultPlaybackRate = audio.playbackRate = state.rate;
    keep();
  });
  $('companion-close').addEventListener('click', () => { close(); $('companion-play').focus(); });
};
