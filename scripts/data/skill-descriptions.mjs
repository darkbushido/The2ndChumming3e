/**
 * What each skill does (TODO 377) — our own words, never rulebook text. One source for the compendium
 * (`tools/fill-skill-descriptions.mjs`), the world migration, skills added from the actor sheet and the tests.
 * Cites are printed pages. `guides/rules/skills.md` says the same for players.
 */

import { SKILL_TEXT } from './skill-text.mjs';

/** Categories whose skills share one line (knowledge, language, interests); `{name}` is the skill. */
const BY_CATEGORY = {
  'Academic skills': 'Schooled knowledge of {name}: theory and facts, not hands-on work. Intelligence. (SR3 p.89-90)',
  'Interests': 'A hobby or interest: what your character knows about {name}. Intelligence. (SR3 p.90)',
  'Street knowledge': 'Street-level knowledge of {name}: who, where and how, usually tied to one sprawl. Intelligence. (SR3 p.90)',
  '6th World knowledge': 'Knowledge of the Awakened, wired world: {name}. Intelligence. (SR3 p.90)',
  'Area knowledge': 'Knowing your way around {name}: streets, places and who runs them. Intelligence. (Our own category; Knowledge Skills are SR3 p.89-90)',
  'Program design': 'The theory and design of programs and code ({name}): used to plan a program before writing it. Intelligence. (Matrix p.25)',
  'System familiarity': '{name}: knowing how this kind of Matrix system works; one test on entering one can grant extra Hacking Pool there. Intelligence. (Matrix p.24)',
  'Language': 'Speaking {name}. Roll only when understanding matters; defaults to Intelligence (+4, or +2 from a close language). (SR3 p.91)',
};

/** Background knowledge: the theory behind an Active skill (SR3 p.90). */
const BACKGROUND = 'Theory behind the {name} skill: principles and facts, without being able to do it. Specialises as the Active skill does. Intelligence. (SR3 p.90)';

export const SkillDescriptions = {
  /** The description for a skill, or '' when we have none (a skill a table invented). */
  for({ name, category, skillType } = {}) {
    if (!name) return '';
    const bare = name.replace(/ \(background\)$/, '');
    const own = SKILL_TEXT[category]?.[name];
    if (own) return own;
    if (category === 'Background knowledge') return BACKGROUND.replace('{name}', bare);
    if (skillType === 'language' || category === 'Language') return BY_CATEGORY.Language.replace('{name}', name);
    return (BY_CATEGORY[category] ?? '').replace('{name}', name);
  },

  /** Migration (`fixItem`): fill an owned skill's BLANK description. A GM's or player's own text is never touched. */
  fixItem(item) {
    if (item?.type !== 'skill' || String(item.system?.description ?? '').trim()) return null;
    const text = SkillDescriptions.for({
      name: item.system?.skillName || item.name,
      category: item.system?.category,
      skillType: item.system?.skillType,
    });
    return text ? { 'system.description': text } : null;
  },
};
