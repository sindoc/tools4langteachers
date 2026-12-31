// Finds rows by word or phrase, with synonyms (xml/synonyms.xml) and either spelling of English.
// It knows nothing of the page: tests/search.test.mjs runs it on its own.

// Both what is typed and what is searched are brought into one form,
// so that é = e, colour = color and organise = organize. The form is for comparing, not for reading.
const SPELLING = [
  [/[\u0300-\u036f]/g, ''],                                     // accents, split off by NFD
  [/œ/g, 'oe'],
  [/\be-mail/g, 'email'],
  [/\bco-op/g, 'coop'],
  [/[-‐‑’'\s]+/g, ' '],
  [/iz(?=[aei]|$)/g, 'is'],                                     // organize
  [/yz(?=[ei]|$)/g, 'ys'],                                      // analyze
  [/(behavi|\bcol|\bfav|\bhum|neighb|\bhon|\blab|\brum)or/g, '$1our'],
  [/\b(cent|theat)er/g, '$1re'],
  [/\bprogram(?=s?\b)/g, 'programme'],
  [/\b(dia|cata)logue/g, '$1log'],
  [/(trave|cance|labe|mode|signa|counse|fulfi|enro)ll/g, '$1l'],  // travelling
  [/skillful/g, 'skilful'],
  [/\bjudgement/g, 'judgment'],
  [/practis/g, 'practic'],
  [/\bgray/g, 'grey'],
  [/\b(def|off)ense/g, '$1ence'],
  [/\benquir/g, 'inquir'],
  [/\blearned\b/g, 'learnt'],
];

const normal = text => SPELLING.reduce((t, [from, to]) => t.replace(from, to), text.toLowerCase().normalize('NFD'));

// Too common to look for on their own when the words of a phrase are looked for apart
const SMALL_WORDS = new Set(('a an and at by for from in of on or the to with '
  + 'de des du et la le les un une en au aux').split(' '));

const LONGEST_SYNONYM = 4;      // words

const literally = text => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/** A word of a synonym group. "summar*" stands for every ending; any other word also for its plural. */
const makeWord = written => {
  const anyEnding = written.endsWith('*');
  const word = normal(anyEnding ? written.slice(0, -1) : written).trim();
  return {
    written: anyEnding ? null : written,
    word,
    matches: typed => anyEnding ? typed.startsWith(word) : [word, word + 's', word + 'es'].includes(typed),
    pattern: `\\b${literally(word)}${anyEnding ? '\\w*' : '(?:e?s)?'}\\b`,
  };
};

/**
 * Makes a search over rows of any kind.
 * synonyms: {en: [{typed: [word], finds: [word]}], fr: [...]}
 * textOf(row): the text to search in each language, {en, fr}
 */
export const makeSearch = (synonyms, textOf) => {
  const groups = Object.fromEntries(Object.entries(synonyms).map(([lang, all]) =>
    [lang, all.map(({ typed, finds }) => ({ typed: typed.map(makeWord), finds: finds.map(makeWord) }))]));

  const texts = new WeakMap();
  const normalText = row => {
    if (!texts.has(row)) {
      const { en, fr } = textOf(row);
      texts.set(row, { en: normal(en), fr: normal(fr) });
    }
    return texts.get(row);
  };

  /** "movie review" -> [{typed: "movie", synonyms: [film, cinema]}, {typed: "review", synonyms: []}] */
  const split = (query, lang) => {
    const words = query.split(' '), terms = [];
    while (words.length) {
      // the longest run of words that has synonyms; or else one word without
      let length = Math.min(LONGEST_SYNONYM, words.length), typed, known;
      do {
        typed = words.slice(0, length).join(' ');
        known = groups[lang].filter(group => group.typed.some(word => word.matches(typed)));
      } while (!known.length && --length);
      terms.push({
        typed: known.length ? typed : words[0],
        synonyms: known.flatMap(group => group.finds).filter(word => !word.matches(typed)),
      });
      words.splice(0, length || 1);
    }
    return terms;
  };

  /** What was typed may be part of a word; a synonym is always a whole word. */
  const patternOf = term => `(?:${[literally(term.typed), ...term.synonyms.map(word => word.pattern)].join('|')})`;

  const asPhrase = terms => {
    const phrase = new RegExp(terms.map(patternOf).join(' '));
    return text => phrase.test(text);
  };

  const inAnyOrder = terms => {
    const wanted = terms.filter(term => !SMALL_WORDS.has(term.typed)).map(term => new RegExp(patternOf(term)));
    return text => wanted.length > 0 && wanted.every(pattern => pattern.test(text));
  };

  /** The synonyms that were really found, as they are written in the list or else in the text. */
  const synonymsFound = (rows, termsIn) => {
    const found = new Map();
    for (const [lang, terms] of Object.entries(termsIn))
      for (const term of terms)
        for (const { written, word, pattern } of term.synonyms)
          for (const row of rows)
            for (const seen of normalText(row)[lang].match(new RegExp(pattern, 'g')) ?? [])
              if (!found.has(word) && !seen.includes(term.typed)) found.set(word, written ?? seen);
    return [...new Set(found.values())];
  };

  /**
   * langs: the languages on screen; the other one is searched, without synonyms, only if they have nothing.
   * exact: without synonyms.
   * Returns the hits; the synonyms among them (also); and whether the words were found, but not as a phrase (loose).
   */
  return (rows, typed, { langs = ['en', 'fr'], exact = false } = {}) => {
    const query = normal(typed).trim();
    if (!query) return { hits: [], also: [], loose: false };

    const termsIn = Object.fromEntries(langs.map(lang =>
      [lang, exact ? [{ typed: query, synonyms: [] }] : split(query, lang)]));
    const find = how => {
      const tests = langs.map(lang => [lang, how(termsIn[lang])]);
      return rows.filter(row => tests.some(([lang, matches]) => matches(normalText(row)[lang])));
    };

    let hits = find(asPhrase), loose = false;
    if (!hits.length && !exact && query.includes(' ')) {
      hits = find(inAnyOrder);
      loose = hits.length > 0;
    }
    if (!hits.length) hits = rows.filter(row => Object.values(normalText(row)).some(text => text.includes(query)));
    return { hits, also: synonymsFound(hits, termsIn), loose };
  };
};
