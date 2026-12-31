// Lists of grammar, functions and vocabulary, from the Core Inventory.
import { html } from './html.js';

const item = entry => entry.point
  ? html`<li>${entry.point}${entry.taught && html`<span>${entry.taught}</span>`}</li>`
  : html`<li>${entry}</li>`;

export const list = (title, entries) => html`<section><h3>${title}</h3><ul>${entries.map(item)}</ul></section>`;

export const stack = (...lists) => html`<div class="stack">${lists}</div>`;
