// Which lines the audio companion says at a step. No page and no sound here, so that Node can test it.

const slug = level => level.toLowerCase().replace('+', 'plus');
const main = level => level.replace('+', '');

/** `now`: {levels: {listening: 'B1+', ...}, focus: the skill to work on, fit, language: a main level}.
    On "By level" every skill has the level of the staircase. */
const topics = {
  placed: (now, skill) => `placed-${skill}-${slug(now.levels[skill])}`,
  check: (now, skill) => `check-${skill}`,
  fit: now => `fit-${now.fit}`,
  who: now => `who-${slug(main(now.levels[now.focus]))}`,
  plus: now => now.levels[now.focus].endsWith('+') && 'plus',
  teach: (now, skill = now.focus) => `teach-${slug(main(now.levels[skill]))}-${skill}`,
  goals: now => now.levels[now.focus] === 'C2' ? 'goals-reached' : 'goals',
  language: now => `language-${slug(now.language)}`,
  lesson: now => `lesson-${slug(main(now.levels[now.focus]))}`,
};

/** The names of the lines of a step. */
export const linesOf = (step, now) =>
  step.lines.map(line => typeof line === 'string' ? line : topics[line.topic](now, line.skill)).filter(Boolean);
