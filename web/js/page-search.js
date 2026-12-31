// "Search": descriptors by word, from the lowest level to the highest. How it matches is in search.js.
import { $, html, fill, onButton } from './html.js';
import { rank, realDescriptors, skillOf, synonyms } from './content.js';
import { state } from './state.js';
import { descriptorHtml, inOneLanguage, plainText } from './descriptors.js';
import { makeSearch } from './search.js';

const MOST = 80;
const search = makeSearch(synonyms, d => ({
  en: `${plainText(d.en)} | ${d.scale.en}`,
  fr: `${plainText(d.fr)} | ${d.scale.fr}`,
}));
let exact = false;      // without synonyms

const note = (typed, also) =>
  exact ? html`Exact words only. <button class="button" data-exact="">Include similar words</button>`
    : also.length > 0 && html`Also searching for: ${also.map((word, i) => html`${i > 0 && ', '}<b>${word}</b>`)}. <button class="button" data-exact="yes">Only “${typed}”</button>`;

export const draw = () => {
  const typed = $('find').value.trim();
  if (typed.length < 2) {
    fill($('hits'), html`<p class="aside">Type at least two letters. Results run from the lowest level to the highest.</p>`);
    return;
  }
  const langs = state.lang === 'both' ? ['en', 'fr'] : [state.lang];
  const { hits, also, loose } = search(realDescriptors, typed, { langs, exact });
  hits.sort((a, b) => rank(a.level) - rank(b.level));
  const about = note(typed, also);
  fill($('hits'), html`
    <p class="status" role="status">${hits.length} descriptor${hits.length !== 1 && 's'}${hits.length > MOST && `, first ${MOST} shown`}${loose && ', with these words in any order'}${hits.length === 0 && '. Try a shorter or more general word.'}</p>
    ${about && html`<p class="status">${about}</p>`}
    ${hits.slice(0, MOST).map(d => html`<div class="rung"><b>${d.level}</b><div>
      <p>${descriptorHtml(d)}</p>
      <p class="aside">${skillOf(d.scale.skill).title} · ${inOneLanguage(d.scale)}</p>
    </div></div>`)}`);
};

export const wire = () => {
  $('find').addEventListener('input', () => { exact = false; draw(); });
  onButton($('hits'), button => {
    exact = button.dataset.exact === 'yes';
    draw();
    ($('hits').querySelector('button') ?? $('find')).focus();
  });
};
