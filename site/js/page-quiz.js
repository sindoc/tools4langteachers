// "Quiz me": which level is this descriptor?
import { $, html, fill, onButton } from './html.js';
import { CLASSROOM, MAIN_LEVELS, mainLevel, realDescriptors, skillOf } from './content.js';
import { state, keep } from './state.js';
import { descriptorHtml, inOneLanguage, plainText } from './descriptors.js';

let question, answer;
const score = { right: 0, all: 0 };

const ask = () => {
  const asked = state.qs === 'all' ? CLASSROOM.map(skill => skill.letter) : [state.qs];
  const pool = realDescriptors.filter(d => asked.includes(d.scale.skill));
  question = pool[Math.floor(Math.random() * pool.length)];
  answer = null;
};

/** The CEFR says some things in the same words at more than one level. */
const rightLevels = () => realDescriptors.filter(d => plainText(d.en) === plainText(question.en)).map(d => mainLevel(d.level));

export const draw = () => {
  if (!question) ask();
  $('quiz-skill').value = state.qs;
  const right = rightLevels(), looks = level => answer && right.includes(level) ? 'right' : answer === level ? 'wrong' : '';
  // no marks and no number here: they would help
  const plain = { en: plainText(question.en), fr: plainText(question.fr) };
  fill($('quiz'), html`
    <p class="aside">${skillOf(question.scale.skill).title} · ${inOneLanguage(question.scale)}</p>
    <p class="quiz-question"><span class="descriptor"><span lang="en">${plain.en}</span><span lang="fr">${plain.fr}</span></span></p>
    <div class="answers">${MAIN_LEVELS.map(level => html`<button data-answer="${level}" class="${looks(level)}"${answer && html` disabled`}>${level}</button>`)}</div>
    <div class="quiz-feedback" role="status">${answer && html`
      <p class="result"><b>${right.includes(answer) ? 'Correct.' : 'Not quite.'}</b> This is ${question.level} (#${question.n}).</p>
      <p class="buttons"><button class="button" id="quiz-next">Next question</button><button class="button" id="quiz-compare">Compare with other levels</button></p>`}
      <p class="aside">${score.all ? `${score.right} of ${score.all} correct` : 'Your score starts with the first answer.'}</p>
    </div>`);
};

export const wire = () => {
  $('quiz-skill').addEventListener('change', event => { state.qs = event.target.value; keep(); ask(); draw(); });
  onButton($('quiz'), button => {
    if (button.dataset.answer) {
      answer = button.dataset.answer;
      score.all++;
      if (rightLevels().includes(answer)) score.right++;
      draw();
      $('quiz-next').focus();
    } else if (button.id === 'quiz-next') {
      ask();
      draw();
      $('quiz').querySelector('[data-answer]').focus();
    } else {
      state.scale = question.scale.id;
      state.lv = question.level;
      keep();
      location.hash = 'ladder';
    }
  });
};
