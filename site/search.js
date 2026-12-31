// Finds descriptors by word, with synonyms (synonyms.js) and either spelling of English.
const makeSearch = synonyms => {
  // One form for both sides, so that é = e, colour = color and organise = organize.
  const norm = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/œ/g, 'oe')
    .replace(/\be-mail/g, 'email').replace(/\bco-op/g, 'coop').replace(/[-‐‑’'\s]+/g, ' ')
    .replace(/iz(?=[aei]|$)/g, 'is').replace(/yz(?=[ei]|$)/g, 'ys')
    .replace(/(behavi|\bcol|\bfav|\bhum|neighb|\bhon|\blab|\brum)or/g, '$1our')
    .replace(/\b(cent|theat)er/g, '$1re').replace(/\bprogram(?=s?\b)/g, 'programme')
    .replace(/\b(dia|cata)logue/g, '$1log').replace(/(trave|cance|labe|mode|signa|counse|fulfi|enro)ll/g, '$1l')
    .replace(/skillful/g, 'skilful').replace(/\bjudgement/g, 'judgment').replace(/practis/g, 'practic')
    .replace(/\bgray/g, 'grey').replace(/\b(def|off)ense/g, '$1ence').replace(/\benquir/g, 'inquir').replace(/\blearned\b/g, 'learnt');
  const safe = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const term = t => {
    const star = t.endsWith('*'), n = norm(star ? t.slice(0, -1) : t).trim();
    return { show: star ? '' : t, n, words: n.split(' ').length,
      is: q => star ? q.startsWith(n) : q === n || q === n + 's' || q === n + 'es',
      re: '\\b' + safe(n) + (star ? '\\w*' : '(?:e?s)?') + '\\b' };
  };
  const groups = {};
  for (const l in synonyms) groups[l] = synonyms[l].map(g => Array.isArray(g) ? { say: g, find: g } : g)
    .map(g => ({ say: g.say.map(term), find: g.find.map(term) }));
  const SMALL = new Set('a an and at by for from in of on or the to with de des du et la le les un une en au aux'.split(' '));

  // "movie review" -> [{lit: movie, alts: [film, cinema]}, {lit: review, alts: []}]
  const parts = (q, l) => {
    const words = q.split(' '), out = [];
    for (let i = 0; i < words.length;) {
      let n = 1, alts = [];
      for (let k = Math.min(4, words.length - i); k; k--) {
        const said = words.slice(i, i + k).join(' '), hit = (groups[l] || []).filter(g => g.say.some(t => t.is(said)));
        if (hit.length) { n = k; alts = hit.flatMap(g => g.find).filter(t => !t.is(said)); break; }
      }
      out.push({ lit: words.slice(i, i + n).join(' '), alts }); i += n;
    }
    return out;
  };
  const one = p => p.alts.length ? `(?:${safe(p.lit)}|${p.alts.map(t => t.re).join('|')})` : safe(p.lit);

  const cache = new WeakMap;
  const text = d => { let t = cache.get(d); if (!t) cache.set(d, t = { en: norm(d.e + ' | ' + d.s), fr: norm(d.f + ' | ' + d.t) }); return t; };

  // langs: the languages on screen. The other one is searched, without synonyms, only if they have nothing.
  // exact: no synonyms.
  // Returns {hits, also: words found that were not typed, loose: words found apart, not as a phrase}
  return (rows, query, { langs = ['en', 'fr'], exact = false } = {}) => {
    const q = norm(query).trim();
    if (!q) return { hits: [], also: [], loose: false };
    const P = {};
    for (const l of langs) P[l] = exact ? [{ lit: q, alts: [] }] : parts(q, l);
    const run = make => { const m = langs.map(l => [l, make(P[l])]); return rows.filter(d => m.some(([l, is]) => is(text(d)[l]))); };
    let hits = run(p => { const r = new RegExp(p.map(one).join(' ')); return t => r.test(t); }), loose = false;
    if (!hits.length && !exact && q.includes(' ')) {
      hits = run(p => { const rs = p.filter(x => !SMALL.has(x.lit)).map(x => new RegExp(one(x))); return t => rs.length > 0 && rs.every(r => r.test(t)); });
      loose = hits.length > 0;
    }
    if (!hits.length) hits = rows.filter(d => text(d).en.includes(q) || text(d).fr.includes(q));
    const also = new Map;
    for (const l of langs) for (const p of P[l]) for (const a of p.alts) {
      const r = new RegExp(a.re, 'g');
      for (const d of hits) for (const w of text(d)[l].match(r) || []) {
        const shown = a.show || w;
        if (!w.includes(p.lit) && !also.has(a.n)) also.set(a.n, shown);
      }
    }
    return { hits, also: [...new Set(also.values())], loose };
  };
};
