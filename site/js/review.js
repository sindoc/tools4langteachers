// review.html: keeps what the reviewer fills in, in this browser, and copies it as text.
import { $, press, onButton } from './html.js';

const KEY = 'cefr-review';
const fields = [...document.querySelectorAll('input, textarea')];
const isChoice = field => field.type === 'radio' || field.type === 'checkbox';
const idOf = field => field.type === 'radio' ? `${field.name}=${field.value}` : field.name;

try {
  const kept = JSON.parse(localStorage.getItem(KEY) || '{}');
  for (const field of fields) {
    const value = kept[idOf(field)];
    if (value === undefined) continue;
    if (isChoice(field)) field.checked = value; else field.value = value;
  }
} catch { /* start afresh */ }

const keep = () => {
  const filled = fields.filter(f => isChoice(f) ? f.checked : f.value.trim());
  try {
    localStorage.setItem(KEY, JSON.stringify(Object.fromEntries(filled.map(f => [idOf(f), isChoice(f) ? true : f.value]))));
    $('message').textContent = '';
  } catch {
    $('message').textContent = 'This browser does not keep your comments. Copy them before you close the page.';
  }
};
document.addEventListener('input', keep);

/** "B1, writing: Change. The comment", one line for each thing that was filled in. */
const comments = () => {
  const lines = [];
  for (const part of document.querySelectorAll('.review-part')) {
    const said = [];
    for (const item of part.querySelectorAll('.to-review')) {
      const choice = item.querySelector('input[type=radio]:checked')?.value;
      const text = item.querySelector('textarea').value.trim();
      const wrong = [...item.querySelectorAll('input[type=checkbox]:checked')].map(box => `  ${box.dataset.about}`);
      if (!choice && !text && !wrong.length) continue;
      const about = item.querySelector('.judgement')?.dataset.about ?? item.querySelector('h4').textContent;
      said.push([`${about}: ${[choice, text].filter(Boolean).join('. ')}`.trim(), ...wrong].join('\n'));
    }
    if (said.length) lines.push(part.querySelector('h2').textContent, ...said, '');
  }
  return lines.length && [`Review of the CEFR planner, by ${$('reviewer').value.trim() || '(no name)'}`, '', ...lines].join('\n').trim();
};

$('copy').addEventListener('click', async () => {
  const text = comments();
  if (!text) {
    $('message').textContent = 'There is nothing to copy yet.';
    return;
  }
  try {
    await navigator.clipboard.writeText(text);
    $('message').textContent = 'Copied. Paste it into an e-mail.';
  } catch {
    $('message').textContent = 'Copy was blocked. Print the page as a PDF instead.';
  }
});

for (const button of document.querySelectorAll('button[data-print]')) {
  button.addEventListener('click', () => {
    if (button.dataset.print) document.body.dataset.print = button.dataset.print;
    window.print();
  });
}
addEventListener('afterprint', () => { delete document.body.dataset.print; });

const show = language => {
  document.documentElement.dataset.descriptors = language;
  press($('language'), button => button.dataset.value === language);
};
onButton($('language'), button => show(button.dataset.value));
show('en');
