// Where the students are kept. The page was written for claude.ai and asks window.claude for a
// database; this gives it one:
//   on your own computer (localhost)   students.db, through langlearning.py
//   on a website                       this browser only; nothing is sent anywhere
(() => {
  const KEY = 'cefr-db', watchers = new Set();
  const local = ['localhost', '127.0.0.1'].includes(location.hostname);
  const idOf = path => path.replace(/^students\//, '');

  const call = async (path, options) => {
    const r = await fetch('/api/students' + path, options);
    if (!r.ok) throw new Error('students: ' + r.status);
    return r.json();
  };
  const server = {
    all: () => call(''),
    put: (id, body) => call('/' + encodeURIComponent(id), { method: 'PUT', body: JSON.stringify(body) }),
    remove: id => call('/' + encodeURIComponent(id), { method: 'DELETE' }),
  };

  const read = () => JSON.parse(localStorage.getItem(KEY) || '{}');
  const write = f => { const all = read(); f(all); localStorage.setItem(KEY, JSON.stringify(all)); };
  const browser = {
    all: async () => read(),
    put: async (id, body) => write(all => { all[id] = body; }),
    remove: async id => write(all => { delete all[id]; }),
  };

  const store = local ? server : browser;
  const tell = () => { if (watchers.size) store.all().then(s => watchers.forEach(w => w.next(s)), e => watchers.forEach(w => w.fail?.(e))); };
  const db = {
    doc: path => ({
      set: async body => { await store.put(idOf(path), body); tell(); },
      delete: async () => { await store.remove(idOf(path)); tell(); },
    }),
    collection: () => ({
      onSnapshot(next, fail) {
        const w = { next: s => next({ docs: Object.entries(s).map(([id, body]) => ({ id, data: () => body })) }), fail };
        watchers.add(w); tell();
        return () => watchers.delete(w);
      },
    }),
  };
  addEventListener('focus', tell);                                        // changed in another browser
  addEventListener('storage', e => { if (e.key === KEY) tell(); });       // or in another tab

  // The page opens with the student it last showed in this browser. Take that student from
  // the store, so that an old copy does not overwrite newer changes.
  const ready = async boot => {
    let st;
    try {
      const cur = JSON.parse(localStorage.getItem('cefr') || '{}').cur;
      if (cur?.id) {
        const now = (await store.all())[cur.id];
        st = { cur: now ? { id: cur.id, name: now.name, lv: now.lv, ok: now.ok } : { ...cur, id: '' } };
      }
    } catch (e) { console.error(e); }
    boot({ st });
  };
  window.claude = { use: async what => what === 'db' ? db : null, hot: { ready } };
})();
