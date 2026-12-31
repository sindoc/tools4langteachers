// The content, made from xml/ by xslt/json.xsl.

const load = async name => {
  const answer = await fetch(`data/${name}.json`);
  if (!answer.ok) throw new Error(`data/${name}.json: ${answer.status}`);
  return answer.json();
};

export const [planner, { scales }, synonyms, companion] =
  await Promise.all([load('planner'), load('descriptors'), load('synonyms'), load('companion')]);

// Every descriptor knows its scale. One with `none` only says that the CEFR has nothing at that level.
for (const scale of scales) for (const descriptor of scale.descriptors) descriptor.scale = scale;
export const descriptors = scales.flatMap(scale => scale.descriptors).sort((a, b) => a.n - b.n);
export const realDescriptors = descriptors.filter(d => !d.none);

export const LEVELS = planner.levels.map(level => level.code);
export const MAIN_LEVELS = planner.levels.filter(level => level.code === level.main).map(level => level.code);
export const rank = code => LEVELS.indexOf(code);
export const levelOf = code => planner.levels[rank(code)];

/** "B1+" is the stronger half of "B1". */
export const mainLevel = code => levelOf(code).main;

export const SKILLS = planner.skills;
export const CLASSROOM = SKILLS.filter(skill => skill.classroom);
export const skillOf = letter => SKILLS.find(skill => skill.letter === letter);
export const scalesOf = letter => scales.filter(scale => scale.skill === letter);
