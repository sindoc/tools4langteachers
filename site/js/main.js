// Starts the planner. The page itself is in index.html, made from XML: see README.md.
try {
  const { start } = await import('./app.js');
  await start();
} catch (error) {
  console.error(error);
  const page = document.querySelector('main > section');
  page.hidden = false;
  page.replaceChildren('The planner did not load. Reload the page to try again.');
}
