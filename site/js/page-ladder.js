// "One scale, all levels": the highest level at the top.
import { $, html, fill } from './html.js';
import { LEVELS, scales } from './content.js';
import { state, keep } from './state.js';
import { descriptorHtml, inOneLanguage } from './descriptors.js';

export const draw = () => {
  const scale = scales.find(s => s.id === state.scale) ?? scales[0];
  for (const option of $('scale').options) {
    const { en, fr } = scales.find(s => s.id === option.value);
    option.textContent = state.lang === 'fr' ? fr : en;
  }
  $('scale').value = scale.id;
  const said = d => d.none ? html`<p class="aside">${inOneLanguage(d)}</p>` : html`<p>${descriptorHtml(d)}</p>`;
  fill($('ladder'), LEVELS.toReversed().map(level => {
    const here = scale.descriptors.filter(d => d.level === level);
    return html`<div class="rung${level === state.lv && ' here'}"><b>${level}</b><div>${
      here.length ? here.map(said) : html`<p class="aside">No separate descriptor for this step</p>`}</div></div>`;
  }));
};

export const wire = () => $('scale').addEventListener('change', event => { state.scale = event.target.value; keep(); draw(); });
