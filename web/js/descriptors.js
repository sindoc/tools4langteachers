// Descriptors as HTML (the same as xslt/cefr.xsl writes) and as text, and what comes next on a scale.
import { html } from './html.js';
import { LEVELS, rank } from './content.js';

const pieces = sentence => [sentence].flat();
const marked = sentence => pieces(sentence).map(p => p.condition ? html`<mark>${p.condition}</mark>` : p);

export const plainText = sentence => pieces(sentence).map(p => p.condition ?? p).join('');

export const descriptorHtml = d => html`<span class="descriptor"><span lang="en">${marked(d.en)}</span><span lang="fr">${marked(d.fr)}</span>${d.high && html` <span class="number">High B2</span>`} <span class="number">#${d.n}</span></span>`;

/** Something with an English and a French form, of which one is shown. */
export const inOneLanguage = ({ en, fr }) =>
  html`<span class="one-language"><span lang="en">${en}</span><span lang="fr">${fr}</span></span>`;

/** What a scale says at a level; or else at the nearest level below; and at the next one above. */
export const around = (scale, level) => {
  const at = code => scale.descriptors.filter(d => !d.none && d.level === code);
  const has = code => at(code).length > 0;
  const below = LEVELS.slice(0, rank(level)).reverse().find(has);
  const above = LEVELS.slice(rank(level) + 1).find(has);
  return { now: at(level), below, atBelow: at(below), above, atAbove: at(above) };
};
