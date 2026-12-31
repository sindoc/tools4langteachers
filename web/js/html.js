// HTML from templates: html`<p>${text}</p>`. Values are escaped, unless they are html`` themselves.
// Lists are joined; null, undefined and false are left out.

class Html {
  constructor(source) { this.source = source; }
}

const escape = text => String(text).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);

const source = value =>
  value === null || value === undefined || value === false ? ''
    : Array.isArray(value) ? value.map(source).join('')
    : value instanceof Html ? value.source
    : escape(value);

export const html = (strings, ...values) =>
  new Html(strings.reduce((all, string, i) => all + source(values[i - 1]) + string));

export const $ = id => document.getElementById(id);

export const fill = (element, content) => { element.innerHTML = source(content); };

/** Show which button of a group is chosen. */
export const press = (group, isChosen) => {
  for (const button of group.querySelectorAll('button')) button.setAttribute('aria-pressed', isChosen(button));
};

/** Call `choose` with the button that was clicked in `group`. */
export const onButton = (group, choose) => {
  group.addEventListener('click', event => {
    const button = event.target.closest('button');
    if (button) choose(button);
  });
};
