// "By level": what a learner can and cannot yet do, every descriptor, and the language to teach.
import { $, html, fill, press, onButton } from './html.js';
import { mainLevel, planner, scales, scalesOf, skillOf } from './content.js';
import { state, keep } from './state.js';
import { around, descriptorHtml, inOneLanguage, plainText } from './descriptors.js';
import { list, stack } from './language.js';

const numbers = source => source.map(n => '#' + n).join(' ');

const drawCards = () => {
  const main = mainLevel(state.lv);
  for (const card of $('skill-cards').children) {
    const { letter, overall } = skillOf(card.dataset.skill), { can, notYet } = planner.summaries[main][letter];
    // the summaries are for main levels; a plus level adds what the overall scale says about it
    const added = scales.find(scale => scale.id === overall).descriptors.filter(d => d.level === state.lv);
    fill(card.querySelector('.can'), html`<h3>Can</h3><p>${can.text}</p><span class="source">${numbers(can.source)}</span>
      ${state.lv !== main && html`<h3>Added at ${state.lv}</h3><p>${added.length
        ? added.map((d, i) => html`${i > 0 && ' '}${inOneLanguage({ en: plainText(d.en), fr: plainText(d.fr) })}`)
        : 'No overall descriptor for this step. See the full list below.'}</p>`}`);
    fill(card.querySelector('.not-yet'), html`<h3>Not yet</h3><p>${notYet ? notYet.text : 'Nothing. C2 is the top of the scale.'}</p>
      ${notYet && html`<span class="source aside">${numbers(notYet.source)}</span>`}`);
  }
};

const drawDescriptors = () => {
  const skill = skillOf(state.sk), bullets = ds => html`<ul>${ds.map(d => html`<li>${descriptorHtml(d)}</li>`)}</ul>`;
  $('descriptor-list-title').textContent = `Everything the CEFR lists at ${state.lv}: ${skill.title.toLowerCase()}`;
  press($('descriptor-list-skill'), button => button.dataset.value === skill.letter);
  $('descriptor-list').className = skill.name;
  fill($('descriptor-list'), scalesOf(skill.letter).map(scale => {
    const { now, below, atBelow, above, atAbove } = around(scale, state.lv);
    const can = now.length ? html`<h4>Can, at ${state.lv}</h4>${bullets(now)}`
      : below ? html`<h4>Nothing new at ${state.lv}. Still ${below}:</h4>${bullets(atBelow)}`
      : html`<h4>Not described at ${state.lv}</h4><p class="aside">Do not expect this activity yet.</p>`;
    const next = above ? html`<h4>Not yet: comes at ${above}</h4>${bullets(atAbove)}` : html`<h4>Nothing higher is described</h4>`;
    return html`<div class="scale-row"><h3>${inOneLanguage(scale)}</h3><div>${can}</div><div class="next">${next}</div></div>`;
  }));
};

const drawLanguage = () => {
  const main = mainLevel(state.lv), language = planner.language[main];
  $('language-list-title').textContent = `Language to teach at ${main}`;
  $('language-list-how').textContent = language
    ? 'From the British Council – EAQUALS Core Inventory. English only. Tags show the matching Oxford Discover unit.'
    : `The Core Inventory covers A1 to C1, so it has no list for ${main}.`;
  fill($('language-list'), language && html`${list('Grammar', language.grammar)}${list('Functions', language.functions)}
    ${stack(list('Linking words', language.linking), list('Vocabulary', language.vocabulary), list('Topics', language.topics))}`);
};

export const draw = () => { drawCards(); drawDescriptors(); drawLanguage(); };

/** The list of descriptors on screen, as plain text. */
const checklist = () => {
  const { lang, lv, sk } = state;
  const lines = ds => ds.map(d => '  - ' + (lang === 'both' ? [d.en, d.fr] : [d[lang]]).map(plainText).join(' / ')).join('\n');
  const parts = scalesOf(sk).map(scale => {
    const { now, below, atBelow, above, atAbove } = around(scale, lv);
    return [
      lang === 'fr' ? scale.fr : scale.en,
      now.length ? ` Can, at ${lv}:\n${lines(now)}` : below ? ` Nothing new at ${lv}. Still ${below}:\n${lines(atBelow)}` : ` Not described at ${lv}`,
      ...above ? [` Not yet (${above}):\n${lines(atAbove)}`] : [],
    ].join('\n');
  });
  return [`CEFR ${lv}: ${skillOf(sk).title}`, ...parts, 'Source: CEFR Companion volume, © Council of Europe, 2020'].join('\n\n');
};

export const wire = () => {
  onButton($('descriptor-list-skill'), button => { state.sk = button.dataset.value; keep(); drawDescriptors(); });
  $('copy').addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(checklist());
      $('copy').textContent = 'Copied';
    } catch {
      $('copy').textContent = 'Copy was blocked';
    }
    setTimeout(() => { $('copy').textContent = 'Copy this checklist'; }, 2000);
  });
};
