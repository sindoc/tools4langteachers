// The Lutino bar at the top of every page. A button opens the space it names in aria-controls;
// Escape, or a click beside the bar, closes it. Works like js/lutino-menu.js on lutino.io.
const bar = document.querySelector('.lutino');
const buttons = [...bar.querySelectorAll('button[aria-controls]')];
const space = button => document.getElementById(button.getAttribute('aria-controls'));
const isOpen = button => button.getAttribute('aria-expanded') === 'true';
const set = (button, open) => {
  button.setAttribute('aria-expanded', open);
  // What is behind the hamburger always shows on a wide screen: style.css decides
  if (!button.classList.contains('burger')) space(button).hidden = !open;
};

for (const button of buttons) button.addEventListener('click', () => set(button, !isOpen(button)));

document.addEventListener('click', event => {
  if (!bar.contains(event.target)) for (const button of buttons) set(button, false);
});

document.addEventListener('keydown', event => {
  const last = event.key === 'Escape' && buttons.filter(isOpen).at(-1);
  if (!last) return;
  set(last, false);
  if (bar.contains(document.activeElement)) last.focus();
});
