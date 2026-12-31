// Which Oxford Discover book suits a student. The words are in xml/course/oxford-discover.xml.
import { CLASSROOM, mainLevel, planner, rank } from './content.js';

const { verdicts, reasons } = planner.advice;

const listed = names => names.length < 2 ? names.join('') : names.slice(0, -1).join(', ') + ' and ' + names.at(-1);

/** OD5 works at B1; A2 is one level below, B2 is ahead. */
const place = level =>
  rank(level) < rank('A2') ? 'far-below' : rank(level) < rank('B1') ? 'below' : rank(level) < rank('B2') ? 'at' : 'above';

export const verdict = levels => {
  const skills = { 'far-below': [], below: [], at: [], above: [] };
  for (const { letter, title } of CLASSROOM) skills[place(levels[letter])].push(title.toLowerCase());
  const some = where => skills[where].length > 0;
  const overall = some('far-below') ? 'far-below'
    : some('below') ? (some('at') || some('above') ? 'partly-below' : 'below')
    : some('at') ? 'at' : 'above';
  return {
    fit: overall,
    title: verdicts[overall],
    reasons: reasons.filter(r => some(r.when)).map(r => r.before + listed(skills[r.when]) + r.after).join(' '),
  };
};

/** The books for a level: "OD4–5", "before OD1". */
export const bookFor = level => {
  const at = planner.books.filter(book => book.level === mainLevel(level)).map(book => book.code);
  if (at.length) return at.length > 1 ? `${at[0]}–${at.at(-1).slice(2)}` : at[0];
  return rank(level) < rank(planner.books[0].level) ? `before ${planner.books[0].code}` : `beyond ${planner.books.at(-1).code}`;
};
