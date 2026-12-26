/**
 * Which of a character's skills a weapon rolls. **Pure — no Foundry.**
 *
 * The exact name wins wherever it sits in the list. Otherwise a longer name that contains it counts ("Pistols (Ares Predator)"),
 * but never a Build/Repair skill ("Pistols B/R") or a different weapon skill ("Assault Rifles" for "Rifles").
 */
const isBuildRepair = name => /\bB\s*\/\s*R\b/i.test(name);

export const WeaponSkill = {
  /** Does this skill NAME serve for `wanted`? `others` = every weapon skill's name. */
  fits(name, wanted, others = []) {
    if (!name || !wanted) return false;
    if (name === wanted) return true;
    return name.includes(wanted) && !isBuildRepair(name) && !others.includes(name);
  },

  /** The skill item to roll, or undefined (then the attack defaults). */
  find(items, wanted, others = []) {
    const skills = [...(items ?? [])].filter(i => i.type === 'skill');
    return skills.find(i => i.name === wanted) ?? skills.find(i => WeaponSkill.fits(i.name, wanted, others));
  },

  /** The Computer skill a Matrix test rolls: "Computer" itself, a longer name of it, then a "Decking" skill. Never Computer B/R. */
  computer(items) {
    const skills = [...(items ?? [])].filter(i => i.type === 'skill' && !isBuildRepair(i.name));
    return skills.find(i => /^\s*computer\s*$/i.test(i.name)) ?? skills.find(i => /computer/i.test(i.name)) ?? skills.find(i => /decking/i.test(i.name));
  },
};
