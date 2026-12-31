// Where the students are kept:
//   on your own computer (localhost)   students.db, through langlearning.py
//   on a website                       this browser only; nothing is sent anywhere
// A student is {name, lv: {L, R, S, W}, ok: {descriptor number: 1}, updated}.

const KEY = 'cefr-db';
const onOwnComputer = ['localhost', '127.0.0.1'].includes(location.hostname);

const call = async (path, options) => {
  const answer = await fetch('/api/students' + path, options);
  if (!answer.ok) throw new Error('students: ' + answer.status);
  return answer.json();
};

const database = {
  all: () => call(''),
  put: (id, student) => call('/' + encodeURIComponent(id), { method: 'PUT', body: JSON.stringify(student) }),
  remove: id => call('/' + encodeURIComponent(id), { method: 'DELETE' }),
};

// The first version of the website kept its students under "students/<id>".
const read = () => Object.fromEntries(Object.entries(JSON.parse(localStorage.getItem(KEY) || '{}'))
  .map(([id, student]) => [id.replace(/^students\//, ''), student]));
const change = f => { const all = read(); f(all); localStorage.setItem(KEY, JSON.stringify(all)); };

const browser = {
  all: async () => read(),
  put: async (id, student) => change(all => { all[id] = student; }),
  remove: async id => change(all => { delete all[id]; }),
};

const store = onOwnComputer ? database : browser;
const watchers = [];
const tell = () => store.all().then(
  all => watchers.forEach(w => w.show(all)),
  error => watchers.forEach(w => w.fail(error)));

export const allStudents = () => store.all();

/** Call `show` with all students, now and after each change. */
export const watchStudents = (show, fail) => { watchers.push({ show, fail }); return tell(); };

// One change at a time, in the order they were made.
let last = Promise.resolve();
const queue = work => { const done = last.then(work); last = done.catch(() => {}); return done.then(tell); };

export const saveStudent = (id, student) => queue(() => store.put(id, student));
export const deleteStudent = id => queue(() => store.remove(id));

addEventListener('focus', tell);                                        // changed in another browser
addEventListener('storage', event => { if (event.key === KEY) tell(); });   // or in another tab
