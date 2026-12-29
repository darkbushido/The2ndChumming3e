/**
 * World migrations — bring documents already in play up to date with a system change.
 *
 * ⚠ **FOUNDRY EMBEDS ITEMS, IT DOES NOT LINK THEM.** An actor holding "Enhanced Articulation"
 * carries its OWN copy, made at drag time. Correcting the compendium entry changes nothing for
 * anyone who already has one, and there is no relink — the copy belongs to that character now,
 * deliberately, because players customise them. So a pack fix needs a second pass over the
 * world, and this is it.
 *
 * ⚠ **Compendium packs are NOT migrated here, and that is on purpose.** Packs ship as files
 * with the system, so a pack correction belongs in the pack itself (see
 * `tools/patch-enhanced-articulation.mjs`) rather than being re-applied in every world on every
 * load. This migrates what the world owns.
 *
 * ## Adding a migration
 *
 * Append to `MIGRATIONS` with the system version that introduces it. Entries run in order, and
 * only those newer than the world's stored version run at all.
 *
 * Two rules, both learned from the shape of this system rather than invented:
 *
 * 1. **Fill blanks; do not overwrite decisions.** A GM who has already typed a value keeps it.
 *    Every field patch here goes through `_fillBlank`.
 * 2. **Be idempotent.** Re-running must be a no-op. The version stamp is a fast path, not a
 *    guarantee — a half-finished run leaves the stamp unchanged and the next load repeats it.
 */

import { PackRepair } from './data/pack-repair.mjs';
import { JohnsonGearFixes } from './data/johnson-gear-fixes.mjs';
import { SRCG_BONUSES } from './data/srcg-bonuses.js';
import { expandCyberwareName } from './data/cyberware-names.js';
import { parseJohnsonNotes, isJohnsonNote } from './data/johnson-notes.mjs';
import { TokenSight } from './data/token-sight.mjs';
import { Ledger } from './data/ledger.mjs';
import { knownRating } from './data/item-rating.mjs';
import { AmmoStock } from './data/ammo-stock.mjs';
import { restockImage, restockActorImage } from './data/item-icons.mjs';
import { NullsheenChargen } from './data/nullsheen-chargen.mjs';
import { ZoeArmor } from './data/zoe-armor.mjs';
import { ImplantIcons } from './data/implant-icons.mjs';
import { FirearmIcons } from './data/firearm-icons.mjs';
import { DrugIcons } from './data/drug-icons.mjs';
import { SpellIcons } from './data/spell-icons.mjs';
import { VehicleIcons } from './data/vehicle-icons.mjs';
import { PackFixes070 } from './data/pack-corrections-0-7-0.mjs';
import { VehicleTypes } from './data/vehicle-types.mjs';
import { PackFixes0100 } from './data/pack-corrections-0-10-0.mjs';
import { BookNumbers0100 } from './data/book-numbers-0-10-0.mjs';
import { SpellBookFixes } from './data/spell-book-fixes.mjs';
import { ReadyWeapon } from './data/ready-weapon.mjs';
import { VehicleArt } from './data/vehicle-art.mjs';
import { ModRatings } from './data/mod-ratings.mjs';
import { ModFor } from './data/mod-for.mjs';
import { ModBookFixes } from './data/mod-book-fixes.mjs';
import { Legality } from './data/legality.mjs';
import { ModEffects } from './data/mod-effects.mjs';
import { IntegralMods } from './data/integral-mods.mjs';
import { PrintedRC } from './data/printed-rc.mjs';
import { DesignCosts } from './data/design-costs.mjs';
import { IcBookFixes } from './data/ic-book-fixes.mjs';
import { IcDamage } from './data/ic-damage.mjs';
import { MagicTypeFix } from './data/magic-type-fix.mjs';
import { actorFrom } from './data/actor-ref.mjs';
import { WeaponCategoryFixes } from './data/weapon-category-fixes.mjs';
import { convergenceDelta } from './data/sheaf-steps.mjs';
import { OrthodoxMode } from './data/orthodox-mode.mjs';
import { ExampleCharacterArt } from './data/example-character-art.mjs';
import { SpiritArt } from './data/spirit-art.mjs';
import { SkillDescriptions } from './data/skill-descriptions.mjs';
import { CharacterPackMerge } from './data/character-pack-merge.mjs';
import { CharacterFolders, PACK as CHAR_PACK } from './data/character-folders.mjs';
import { ModDescriptions } from './data/mod-descriptions.mjs';
import { SpellDescriptions } from './data/spell-descriptions.mjs';
import { HollowPoint } from './data/hollow-point.mjs';
import { WeaponDescriptions } from './data/weapon-descriptions.mjs';
import { ThrownWeapons } from './data/thrown-weapons.mjs';
import { ShockCharges } from './data/shock-charges.mjs';
import { WareDescriptions } from './data/ware-descriptions.mjs';
import { GearDescriptions } from './data/gear-descriptions.mjs';
import { VmDescriptions } from './data/vehicle-matrix-descriptions.mjs';
import { ClipConceal } from './data/clip-conceal.mjs';
import { BookCorrections092 } from './data/book-corrections-092.mjs';
import { BeltAvailability } from './data/belt-availability.mjs';
import { ArchetypeFixes } from './data/archetype-fixes.mjs';
import { VirtualInstructor } from './data/virtual-instructor.mjs';
import { JohnsonGrades } from './data/johnson-grades.mjs';
import { JohnsonStubs } from './data/johnson-stubs.mjs';
import { JohnsonCorrections } from './data/johnson-corrections.mjs';
import { MeleeReach } from './data/melee-reach.mjs';
import { ContactLevels } from './data/contacts.mjs';
import { AmbidexterityMigration } from './data/ambidexterity-migration.mjs';
import { QualityMigration } from './data/quality-migration.mjs';
import { NeuroImplants } from './data/neuro-implants.mjs';

const SYSTEM = 'The2ndChumming3e';
const SETTING = 'systemMigrationVersion';

/**
 * Fill a field only when the document has no meaningful value there.
 *
 * `0` and `''` count as unset: these are schema defaults on `NumberField`/`StringField`, so a
 * field that has never been touched is indistinguishable from one deliberately set to its
 * default. Treating them as unset is what makes the migration useful at all; the cost is that
 * a GM who deliberately set 0 gets it refilled once, which is why migrations are narrow and
 * name a specific item rather than sweeping a type.
 */
function _fillBlank(system, field, value) {
  const current = system?.[field];
  const unset = current === undefined || current === null || current === '' || current === 0;
  if (!unset || current === value) return null;
  return value;
}

/**
 * Patch embedded items on one actor by NAME.
 *
 * @returns {object|null} an update payload for `actor.update`, or null when nothing changed
 */
function _patchItemsByName(actor, byName, fixItem = null) {
  const items = actor?.items ?? [];
  const changed = [];

  for (const item of items) {
    /* ⚠ **BOTH SIDES ARE NORMALISED THROUGH `expandCyberwareName`** — TODO 87.
     *
     * `SRCG_BONUSES` is keyed by the book's wording (the generator expands as it writes), and an
     * item may carry either spelling depending on whether migration `0.4.5.13` has run for that
     * world. Passing the item through the same function makes all four cases land on one key:
     *
     *   pack item after the rename   name expanded, srcgName abbreviated → expand(srcgName) ✓
     *   embedded copy before it      name abbreviated, no srcgName       → expand(name)     ✓
     *   an item never abbreviated    expand() is the identity            ✓
     *   a GM-renamed item            srcgName still carries the identity ✓
     *
     * ⚠ **`srcgName` is read FIRST because it is the upstream identity**, and survives a GM
     * renaming the item on their own sheet. `name` is only the fallback for items that predate
     * the field. Matching on `name` alone would work today and break the moment someone edits
     * a name — silently, since a missing bonus raises nothing. */
    const patch = byName[expandCyberwareName(item.system?.srcgName || item.name)];
    if (!patch) continue;
    // ⚠ `type` is a GUARD, not a field. This map is keyed by name alone and now spans
    // cyberware, bioware and adept powers, so without it a shared name would write one
    // type's bonuses onto another's item — and `system.type` is not a field any of them has.
    // An entry with no `type` (a hand-written migration like Enhanced Articulation) matches
    // any item, which is the old behaviour and stays correct for a name naming one thing.
    if (patch.type && item.type !== patch.type) continue;
    const delta = {};
    for (const [field, value] of Object.entries(patch)) {
      if (field === 'type') continue;
      const v = _fillBlank(item.system, field, value);
      if (v !== null) delta[`system.${field}`] = v;
    }
    if (Object.keys(delta).length) changed.push({ _id: item.id, ...delta });
  }

  /* ── The corrective pass ────────────────────────────────────────────────────────
   *
   * ⚠ **This is the only thing here that OVERWRITES.** Every other migration fills blanks
   * and a GM who typed a value keeps it — that rule exists because a migration cannot tell
   * a deliberate choice from a default.
   *
   * A fixer is for the case where it can: a value that is not merely different but
   * *meaningless on that document*, and actively wrong. It runs separately, returns an
   * explicit delta or null, and each one has to argue for itself at the call site.
   */
  if (fixItem) {
    for (const item of items) {
      const delta = fixItem(item);
      if (delta && Object.keys(delta).length) {
        const existing = changed.find(c => c._id === item.id);
        if (existing) Object.assign(existing, delta);
        else changed.push({ _id: item.id, ...delta });
      }
    }
  }

  return changed.length ? changed : null;
}

/**
 * The mechanism a reload of `size` rounds is for: its own, unless that is the default `c` and
 * exactly one of the character's guns takes a reload of that size by another mechanism.
 */
function reloadMechanism(item, size) {
  const own = item.system?.loadMechanism ?? 'c';
  if (own !== 'c') return own;
  const caps = [...(item.parent?.items ?? [])].filter(i => i.type === 'firearm').map(i => i.system?.ammunition);
  const found = AmmoStock.mechanismFor(size, caps);
  return found && found !== 'c' ? found : own;
}

/**
 * Pre-filled clips and reloads counted in reloads, not rounds (TODO 114) — the 0.5.2 migration,
 * shared with 0.6.2, which re-runs it for worlds stamped 0.5.2 before it existed (TODO 143).
 *
 * A "7-round cy reload ×6" or an imported "10-Rnd Clip (Explosive) ×2" was counted in
 * ROUNDS — and the importer never set any, so it sat at 0 and could not be loaded at all.
 */
function clipsToReloads(item) {
  if (item.type !== 'ammunition') return null;
  const sys = item.system ?? {};
  if (sys.countedIn === 'reloads' || Number(sys.rounds) > 0 || Number(sys.reloads) > 0) return null;
  const r = AmmoStock.fromName(item.name);
  if (!r) return null;
  const delta = {};
  const mech = reloadMechanism(item, r.roundsPerReload);
  if (mech !== (sys.loadMechanism ?? 'c')) delta['system.loadMechanism'] = mech;
  // ⚠ Only a clip, drum, cylinder or belt has pre-filled reloads (SR3 p.280). Anything else is
  // loaded by hand, so the same stock goes in as loose rounds — still marked, so it is migrated once.
  const count = r.reloads ?? 1;
  if (AmmoStock.kind(mech) === 'either') Object.assign(delta, { 'system.countedIn': 'reloads', 'system.reloads': count, 'system.roundsPerReload': r.roundsPerReload });
  else Object.assign(delta, { 'system.countedIn': 'reloads', 'system.rounds': count * r.roundsPerReload });
  if (r.ammoType && r.ammoType !== 'regular' && (sys.ammoType ?? 'regular') === 'regular') delta['system.ammoType'] = r.ammoType;
  return delta;
}

/**
 * The migrations themselves.
 *
 * `version` is the system version that INTRODUCES the change — a world on that version or
 * newer has already had it.
 */
const MIGRATIONS = [
  {
    version: '0.4.5.4',
    label: 'Enhanced Articulation — category skill bonus (M&M p.66)',
    /**
     * TODO 10 added `improvedSkillCategory`, and the compendium entry was corrected in the
     * pack. Actors who already owned a copy still carry the empty version, so the Roll Skill
     * dialog offers them nothing.
     *
     * ⚠ Five categories, not four — the book's Vehicle sentence is easy to miss.
     * ⚠ Commas only; "Build/Repair skills" contains a slash.
     */
    items: {
      'Enhanced Articulation': {
        improvedSkillCategory:
          'Combat skills, Physical skills, Technical skills, Build/Repair skills, Vehicle skills',
        improvedSkillDice: 1,
      },
    },
  },
  {
    version: '0.4.5.5',
    label: 'Cyberware/bioware attribute bonuses from the SRCG `Mods` field (TODO 8)',
    /**
     * No shipped cyberware or bioware document carried a single `bonus*` value — the `v2`
     * populate rewrite dropped the parsing the legacy macro had. So every one of them was
     * mechanically inert, which is why Enhanced Articulation appeared to do nothing.
     *
     * The map is generated: `node tools/build-mods-bonuses.mjs`. 142 items.
     *
     * ⚠ Fills blanks only, like every migration here — a GM who typed their own value keeps
     * it. That matters more than usual at this size: this touches 142 item names at once.
     */
    items: SRCG_BONUSES,
  },
  {
    version: '0.4.5.6',
    label: 'Adept powers — bonuses, and clearing Attribute Boost skill dice (TODO 59, 63)',
    /**
     * All 117 shipped adept powers were mechanically inert: `build-mods-bonuses.mjs` read
     * only Cyberware.json and Bioware.json, so no adept power reached `SRCG_BONUSES`, and
     * `AdeptPowerData` declared no `mods` field, so the 14 that ship with a `mods` string
     * lost it at load anyway. Both are fixed; this carries the result to worlds in play.
     *
     * ⚠ `SRCG_BONUSES` is re-applied wholesale rather than filtered to the 9 new adept
     * entries. It fills blanks only, so re-running it over cyberware and bioware changes
     * nothing — and naming a subset here would be a second list to keep in step with the
     * generated one.
     */
    items: SRCG_BONUSES,
    /**
     * ⚠ **The one corrective migration.** It CLEARS a value a GM may have typed.
     *
     * The item sheet offered "Improves Skill" on all 117 powers, so an `Attribute Boost(STR)`
     * could be — and in play was — configured to grant +4 dice to Unarmed Combat. Attribute
     * Boost grants no skill dice under any reading of SR3 p.168: it is an activated,
     * expiring boost to a Physical Attribute, paid for with Drain.
     *
     * So the field is not "a GM's preference this migration should respect". It is a control
     * that should never have been rendered, and the dice it produces are dice the character
     * is not entitled to roll. The sheet no longer offers it; this removes what it left
     * behind.
     *
     * ⚠ Scoped to `attributeBoost` powers ONLY. Improved Ability's `improvedSkillName` is
     * the whole point of that power and must survive untouched.
     */
    fixItem: (item) => {
      if (item.type !== 'adeptpower') return null;
      if (!item.system?.improvedSkillName) return null;
      const kind = globalThis.game?.sr3e?.SR3E?.adeptPowerKind?.(item.name);
      if (kind !== 'attributeBoost') return null;
      console.log(`SR3E | clearing bogus "Improves Skill" on ${item.name} `
        + `(was "${item.system.improvedSkillName}") — SR3 p.168 grants no skill dice`);
      return { 'system.improvedSkillName': '' };
    },
  },
  {
    version: '0.4.5.7',
    label: 'Karma Pool starts at 1 (SR3 p.244, TODO 80)',
    /**
     * > "Every twentieth point has been added to the Karma Pool (**each character starts with
     * > 1 Karma Pool**) and the rest has gone to Good Karma."   — p.244
     *
     * `karmaPool` initialised to 0, so every character has been a point short since the field
     * existed. The schema default is now 1, which fixes new actors and does nothing for
     * anyone already playing.
     *
     * ⚠ **Fill-blanks cannot do this**, and that is the whole difficulty: 0 is both "never
     * touched" and a value a GM may have set on purpose. So this does not fill a blank — it
     * recognises a Pool that still equals **exactly** what the old, wrong formula produced
     * (`⌊total / 20⌋`, with no starting point) and moves it to the right one. A GM who has
     * adjusted the Pool by hand — up or down, including to 0 on a character who should have
     * more — no longer matches, and is left alone.
     *
     * ⚠ A brand-new character has total 0 and Pool 0 under the old formula, 1 under the new,
     * so they are corrected too. That is the intended case, not a false positive.
     */
    fixActor: (actor) => {
      if (actor.type !== 'character' && actor.type !== 'npc') return null;
      const pool  = actor.system?.karmaPool;
      const total = actor.system?.totalKarma ?? 0;
      if (typeof pool !== 'number') return null;
      /* ⚠ **A Pool the ledger has seen written is somebody's** (Karma audit, 2026-10-25). Burning
       * (since 2026-10-11) lowers the size for ever (p.246), and can land it on ⌊total / 20⌋ — a
       * human at 34 career karma with a Pool of 4 burns 3 and sits at 1 — which `force()` then
       * "corrected" to 2, giving a burned point back. */
      if (Ledger.touched(actor.system, 'pool')) return null;
      /* ⚠ Deliberately NOT `karmaPoolForTotal`, which since TODO 81 divides by 10 for
       * humans. This migration corrects the STARTING POINT and nothing else, so it must stay
       * pinned to the arithmetic the old code actually used — `⌊total / 20⌋` for every
       * metatype — plus one. Calling the shared helper would silently turn a documented +1
       * into a 3 → 7 jump for humans, computed from a `totalKarma` that TODO 81 shows was
       * never reliably written. */
      const buggy   = Math.floor(Math.max(0, total) / 20);
      const correct = buggy + 1;
      if (pool !== buggy || pool === correct) return null;   // hand-adjusted, or already right
      console.log(`SR3E | ${actor.name}: Karma Pool ${pool} → ${correct} `
        + '(p.244 — every character starts with 1)');
      return { 'system.karmaPool': correct };
    },
  },
  {
    version: '0.4.5.11',
    label: "Little Black Book contacts — PR and Karma Pool out of prose (TODO 83)",
    /**
     * All 62 actors in `sr3e-mr-johnsons-contacts` carried their real numbers as PROSE:
     *
     *   > Mr. Johnson's Little Black Book, p.53. PR 3. Karma Pool 6.
     *
     * `system.karmaPool` was never written, and `professionalRating` did not exist. The pack
     * is fixed (`tools/patch-johnson-contacts.mjs`) — **but Foundry EMBEDS, it does not link**,
     * so anyone who already dragged one of these into a world holds their own stale copy and
     * a pack fix reaches them never. Hence this.
     *
     * ⚠ **Gated on `isJohnsonNote`, not on parseability.** The parser will happily find a
     * "Karma Pool 6" in any actor's notes; only the book citation makes it this book's data. A
     * GM who typed that as a reminder on their own NPC must not have it written into a field.
     *
     * ⚠ **`karmaPool` is filled at 0 or 1 ONLY, and that ambiguity is real.** 0 is the
     * pre-0.4.5.7 default and 1 is the current one — but several contacts legitimately have a
     * Karma Pool of 1, so "1" cannot be told apart from a GM's deliberate value. Writing the
     * book's number over a 1 is judged safe because these are shipped NPC archetypes whose own
     * note states the value; anything ABOVE 1 is left alone, because that can only be a value
     * somebody chose.
     *
     * ⚠ **`professionalRating` fills only at 0**, its schema default, which is unambiguous.
     */
    fixActor: (actor) => {
      if (actor.type !== 'character' && actor.type !== 'npc') return null;
      const notes = actor.system?.notes ?? '';
      if (!isJohnsonNote(notes)) return null;

      const { professionalRating, karmaPool } = parseJohnsonNotes(notes);
      const delta = {};

      if (professionalRating !== undefined && !(actor.system?.professionalRating ?? 0)) {
        delta['system.professionalRating'] = professionalRating;
      }
      const pool = actor.system?.karmaPool ?? 0;
      // ⚠ Not once the ledger has seen the Pool written: a contact who burned down to 1 is not a
      // blank (p.246; Karma audit, 2026-10-25) — see 0.4.5.7.
      if (karmaPool !== undefined && pool <= 1 && pool !== karmaPool && !Ledger.touched(actor.system, 'pool')) {
        delta['system.karmaPool'] = karmaPool;
      }

      if (!Object.keys(delta).length) return null;
      console.log(`SR3E | ${actor.name}: Little Black Book stats out of notes`, delta);
      return delta;
    },
  },
  {
    version: '0.4.5.13',
    label: 'Cyberware names — expand the upstream abbreviations (TODO 87)',
    /**
     * The shipped packs inherited contracted names from the Shadowrun Character Generator's
     * fixed-width UI — `Muscle Replac. [1]`, `Eyes, Vis Mag Ele[1]`, `Str Enh [3] (Pair)`.
     * 107 stems across 221 items. The packs are fixed (`tools/rename-cyberware.mjs`), but
     * **Foundry EMBEDS**, so every character already holding one keeps the abbreviation.
     *
     * ⚠ **This OVERWRITES `name`, so it argues its case.** A name is not a GM's setting; it
     * is data that came from the pack, and every abbreviation in the map was read off the
     * printed page. The map is a closed list of 107 upstream strings — an item whose name a
     * GM actually chose cannot match one, because matching requires the exact upstream prefix.
     *
     * ⚠ **`srcgName` is written FIRST and is what makes this safe.** `SRCG_BONUSES` is keyed
     * by the upstream name and generated from upstream data; **43 of its 151 entries** name an
     * item this renames, including all four Muscle Replacement grades. Without the field the
     * rename would silently stop those bonuses applying — no error, the bonus simply absent.
     * `_patchItemsByName` reads `srcgName` before `name` for exactly this reason.
     *
     * ⚠ **Idempotent by the presence of `srcgName`**, not by the name having changed — an
     * expanded name no longer matches any key, so re-running is a no-op either way, but the
     * explicit guard is what stops a second run overwriting a `srcgName` already recorded.
     */
    fixItem: (item) => {
      if (!['cyberware', 'bioware'].includes(item.type)) return null;
      if (item.system?.srcgName) return null;                 // already migrated
      const next = expandCyberwareName(item.name);
      if (next === item.name) return null;                    // never abbreviated
      return { name: next, 'system.srcgName': item.name };
    },
  },
  {
    version: '0.5.2',
    label: 'Ratings out of names into the editable field (reported in play)',
    /**
     * A Medkit [6], a Wired Reflexes [2], a Vehicle Control Rig [2] — the rating lived in the
     * NAME. The shipped packs store `rating: 0` on 537 of 540 bracketed cyberware and all 72
     * bracketed bioware, and gear had no rating field at all. `itemRating()` now reads the name
     * when the field is 0, so play is already right; this copies the number into the field so
     * the sheet shows it and a GM can change it.
     *
     * A fixer, but a FILL-BLANKS one: it writes only when the field is 0, null or '' and the
     * name carries a rating, so a GM who typed a rating keeps it and a second run is a no-op.
     * `medical` keeps its rating as a string ("+2" is a real value there).
     *
     * ⚠ **For GEAR, the field is the rating and null means none** (the maintainer, 2026-09-14;
     * cyberware and bioware are out of scope — TODO 122). So a gear item's legacy
     * `0` with nothing to fill it from becomes `null` — the old default read as "look at the name",
     * the new one reads as "no rating", and leaving a 0 would keep the two meanings mixed. The fill
     * also reads the generator's Rating column (`GEAR_RATINGS`): a plain *Medkit* is 3 (SR3 p.304).
     */
    fixItem: (item) => {
      if (!['gear', 'cyberware', 'bioware', 'medical'].includes(item.type)) return null;
      const cur = item.system?.rating;
      if (!(cur === undefined || cur === null || cur === '' || Number(cur) === 0)) return null;
      const r = knownRating(item.name);
      // Gear only: its field is nullable and null is "none". Cyberware/bioware keep 0 (TODO 122).
      if (!r) return item.type === 'gear' && cur === 0 ? { 'system.rating': null } : null;
      return { 'system.rating': item.type === 'medical' ? String(r) : r };
    },
  },
  {
    version: '0.5.2',
    label: 'Pre-filled clips and reloads counted in reloads, not rounds (TODO 114, reported in play)',
    /**
     * A "7-round cy reload ×6" or an imported "10-Rnd Clip (Explosive) ×2" was counted in
     * ROUNDS — and the importer never set any, so it sat at 0 and could not be loaded at all.
     *
     * A fixer, but a FILL-BLANKS one: it acts only on ammunition whose stock is EMPTY in both
     * units (`rounds` 0 and `reloads` 0) and whose name says it is a reload. A GM who typed a
     * stock of 42 rounds keeps it, counted as before. `ammoType` is set only from its schema
     * default, Regular — an Explosive clip stored as Regular is not a choice anyone made — and
     * `loadMechanism` only from its default `c`, when exactly one of the character's guns takes
     * a reload of that size. The name keeps its "×6"; renaming is the GM's call.
     */
    fixItem: clipsToReloads,
  },
  {
    version: '0.6.2',
    label: 'Clips still counted in rounds: the 0.5.2 conversion again, and typed counts (TODO 143)',
    /**
     * Reported in the trial session: clips that "did not migrate" loaded as loose rounds (TODO 142)
     * and took unloaded rounds back as full clips (TODO 133).
     *
     * ⚠ **Why 0.5.2 missed them.** `system.json` went to 0.5.2 with the gear-ratings migration
     * (e449b395, 2026-09-13 17:04); the clip conversion was added under the SAME number four hours
     * later (69948719). A world loaded in between was stamped 0.5.2 and never ran it. So this
     * re-runs it under a new number — it is fill-blanks and idempotent, so a world that did run it
     * gets nothing.
     *
     * It also converts a clip a GM had given a ROUND count, which 0.5.2 left alone — but only when
     * the count divides evenly into reloads (`AmmoStock.reloadsFromRounds`), so no round is lost or
     * made up. An uneven count stays loose rounds: which ones are loose is the GM's call.
     */
    fixItem: (item) => {
      if (item.type !== 'ammunition') return null;
      const empty = clipsToReloads(item);
      if (empty) return empty;
      // ⚠ Overwrites `rounds` — the one field that held the stock — with the same stock in reloads.
      // Only an even division gets here, so the round count is unchanged.
      const sys  = item.system ?? {};
      const size = AmmoStock.fromName(item.name)?.roundsPerReload ?? 0;
      const mech = reloadMechanism(item, size);
      const r    = AmmoStock.reloadsFromRounds(item.name, { ...sys, loadMechanism: mech });
      if (!r) return null;
      const delta = { 'system.countedIn': 'reloads', 'system.reloads': r.reloads, 'system.roundsPerReload': r.roundsPerReload, 'system.rounds': 0 };
      if (mech !== (sys.loadMechanism ?? 'c')) delta['system.loadMechanism'] = mech;
      const type = AmmoStock.fromName(item.name)?.ammoType;
      if (type && type !== 'regular' && (sys.ammoType ?? 'regular') === 'regular') delta['system.ammoType'] = type;
      return delta;
    },
  },
  {
    version: '0.6.2',
    label: "Item and Matrix pictures: Foundry's white core icons become the drawn icons (ee1035f8)",
    /**
     * ⚠ **Foundry embeds items, it does not link them**, so the pack pass (`tools/apply-item-icons.mjs`)
     * reached only the compendium: gear, ammunition and medical already on a character, in the
     * world's Items sidebar or on an unlinked token kept the stock skull or item bag.
     *
     * This overwrites `img`, and argues for it: `restockImage` returns a picture ONLY when the current
     * one is stock (blank, a Foundry core icon, a type texture or one of the drawn icons — `isStockImage`).
     * A picture a GM or player chose is never touched, and a Matrix icon is never stock. Idempotent:
     * once switched, the item's picture is the wanted one and it yields null.
     */
    fixItem: (item) => {
      const img = restockImage(item);
      return img ? { img } : null;
    },
    /** The actor twin: an IC, host or agent showing a stock picture gets its Matrix icon. */
    fixActor: (actor) => {
      const img = restockActorImage(actor);
      return img ? { img } : null;
    },
  },
  {
    version: '0.7.0',
    label: 'Compendium data corrected against the books: melee, bows, spell targets, firing modes, vehicles, drones, the DocWagon medkit (rules check 0.7.0)',
    /**
     * The pack fixes of the 0.7.0 rules check, applied to copies already in a world. All of it lives in
     * `data/pack-corrections-0-7-0.mjs` (pure, tested), one entry per fix with its book page.
     *
     * ⚠ **This OVERWRITES, and argues for it:** each field changes only while it still holds EXACTLY the
     * value the old pack shipped — a value wrong against the book. Anything a GM has since edited no longer
     * matches and is left alone; a name shared by several items (the twelve Standard Bows) is gated on a
     * second field. Idempotent. The misspelt "Cyberspace Designs Dalmation" drone is renamed and corrected,
     * never deleted — a world's drone keeps its place on its scene.
     */
    fixItem: PackFixes070.fixItem,
    fixActor: PackFixes070.fixActor,
  },
  {
    version: '0.8.0',
    label: 'Carried grenades are put away, not held (TODO 254); vehicle token art for owned vehicles (TODO 257)',
    /**
     * Seen in play, 2026-10-23, on an old player character: every grenade counted as in hand. Weapons from
     * before Ready Weapon (0.6) hold `ready: true` — the field's initial, so sheets kept fighting — while new
     * ones arrive put away (`putAwayOnCreate`). Rule in `ReadyWeapon.putAwayCarriedGrenade` (pure, tested).
     *
     * ⚠ **This OVERWRITES `ready`, and argues for it:** on a grenade from an old sheet the `true` is the
     * default, not anyone's choice, and a stack of grenades all "in hand" over-fills the hands on every check.
     * A grenade someone did ready on purpose since 0.6 is put away too — the migration cannot tell — which
     * costs one Ready Weapon (Simple, p.107) to undo. Characters and NPCs only (world, unlinked tokens); the
     * Items sidebar is not a character. Idempotent: a put-away grenade yields null.
     */
    fixItem: (item) => ReadyWeapon.putAwayCarriedGrenade(item, item?.parent?.type ?? null),
    /**
     * Vehicle token art (TODO 257) — numbered 0.8.0, the release it ships in with the grenade fix (the maintainer,
     * 2026-10-24: first 0.7.1, then the release became 0.8.0). The packs now carry drawn art (`tools/build-vehicle-art.mjs`); a vehicle already in a world is its
     * own copy and kept the old texture. The maintainer asked for vehicles, not drones (2026-10-24).
     *
     * ⚠ **This OVERWRITES, and argues for it:** `VehicleArt.fixActor` changes the picture and the
     * prototype token only while they are still stock (blank, mystery man, the old type textures), and
     * the token's size only while it is still Foundry's 1 × 1 default. A chosen picture or a sized token
     * is left alone; tokens already placed on a scene keep theirs. Matched by name. Idempotent.
     */
    fixActor: VehicleArt.fixActor,
  },
  {
    version: '0.8.0',
    label: 'Every rated item\'s level moves out of its name into the rating; a link to a deleted level document is repointed (TODO 261); every mod says what it is a mod for (TODO 266)',
    /**
     * The packs now ship ONE document per rated item ("Chemical Seal", its levels in the Level dropdown) and
     * name it plainly; the level is `system.rating`. A copy already in a world still reads "Chemical Seal
     * Rating [4]" / "Wired Reflexes [2]" / "Bug Scanner Lv [3]" — and may link to a level document the collapse
     * deleted.
     *
     * ⚠ **This RENAMES, and argues for it:** only the rated item types (gear, cyberware, bioware, medical,
     * vehicle mods, ammunition, vehicle weapons), only a name ENDING in a level ("[N]", "Rating [N]", "Rating N"),
     * and the level is kept — moved into the rating when that is blank. A GM who typed a different rating keeps
     * it (and the line is logged). A name written without a level is never touched. Idempotent: a plain name
     * yields null.
     * ⚠ **It also OVERWRITES `_stats.compendiumSource`, and argues for it:** only when it names a document the
     * collapse DELETED (`COLLAPSED_SOURCES`), so nothing anyone chose can be there — it restores a dead link to
     * the document that kept the family. The kept document is never in that table, so a second run yields null.
     *
     * TODO 266 — the armour options ("+Signal Locator 7", "+Tracking Signal 3", "+Transceiver Rtg. 4") are rated types
     * now: the same rename ("Signal Locator [7]", rating 7). And every MOD says what it is a mod FOR: `system.modFor`
     * ('armor' | 'weapon' | 'cyberlimb' | 'vehicle') is filled **only while blank**, from the item's type, category or
     * the "+" of an armour option (`ModFor.of`); anything else is left untagged.
     * ⚠ **This RENAMES again, and argues for it:** the name gets its tag appended — "Chemical Seal [4]" becomes
     * "Chemical Seal (Armor) [4]", "+Signal Locator 7" becomes "Signal Locator (Armor) [7]" — only on an item that IS a
     * mod by type or category, the name's own text is never touched, the level stays after the tag, and a tag is
     * never doubled. Runs over world actors, world items and unlinked token actors like the rest. Idempotent.
     */
    fixItem: (item) => {
      const note = ModRatings.renameConflict(item);
      if (note) console.log(`SR3E | 0.8.0: ${note}`);
      return ModFor.migrateDelta(item);
    },
  },
  {
    version: '0.8.0',
    label: 'Mod values corrected to the books: Vehicle Armor costs, Concealed Armor CF, Power Amplifier CF, Remote Control ECCM, Hydraulic Jack, RC Encryption Module and cyberlimb plating legality (TODO 261)',
    /**
     * The maintainer checked the mod level tables against R3 pp.131-147 and M&M pp.24-37 and approved the
     * corrections (2026-10-24, "fix all to the book"). The packs carry them; a copy already in a world is its
     * own. The list is `ModBookFixes.FIXES` (`scripts/data/mod-book-fixes.mjs`, pure, tested, with each
     * entry's book and page) — vehicle mods on vehicle actors, cyberlimb mods on characters, the Items
     * sidebar, and unlinked tokens.
     *
     * ⚠ **This OVERWRITES, and argues for it:** a field is rewritten ONLY while it still equals the exact
     * wrong value we shipped (`from`), on a mod of that name and level. A GM who edited the cost, the CF or
     * the legality holds some other value and keeps it — the guard is the houserule protection. Idempotent:
     * once corrected nothing equals `from`, so a second run yields null.
     */
    fixItem: ModBookFixes.fixItem,
  },
  {
    version: '0.9.0',
    label: 'The rest of the levelled items are one item each: memory in Mp (pocket and wrist computers, telecoms, table-top PCs, headware Memory, optical chips), ECCM +N, virtual instruments, SkillSoft Jukeboxes and the fixed-level adept powers',
    /**
     * Reported 2026-10-25 ("pocket computer and wrist computers have rating in (250mp) brackets i thought we fixed
     * that"); the maintainer: "do the same thing that we did for mods to all the things that have levels". The 0.8.0
     * rename only knew "[N]" / "Rating N"; `ModRatings.splitName` now reads "(250Mp)", "ECCM +3", "Inst4Lev7", a
     * Jukebox's ports and the adept powers' "Level 2" / "+2" / "2". The packs ship each as ONE document.
     *
     * ⚠ **This RENAMES and OVERWRITES, for the reasons the 0.8.0 entry gives** (the same `ModFor.migrateDelta`):
     * only a name ending in one of those levels; the level moves into the rating (or, for an adept power, into
     * `system.level` — a fixed-level power's `level` was always the schema's 1, never a choice); a dead link to a
     * deleted level document is repointed. "Pocket Computer (250Mp)" becomes "Pocket Computer [250]", rating 250;
     * "Imp. Reflexes Level 2" becomes "Imp. Reflexes [2]", level 2 — whose effect, Power Point cost and Magic cap
     * read the same as before (`adeptPowerLevel` / `AdeptLevels.levelOf` fall back to `system.level`). Idempotent.
     */
    fixItem: (item) => {
      const note = ModRatings.renameConflict(item);
      if (note) console.log(`SR3E | 0.9.0: ${note}`);
      // ⚠ The rename can repoint a dead link (a deleted level document) — read the legality from where it now points.
      const delta = ModFor.migrateDelta(item) ?? {};
      // ...and the name it now has, for the copies with no usable source (the hand-kept packs' ids are not valid document ids).
      const linked = {
        ...item, name: delta.name ?? item.name,
        _stats: { ...item._stats, compendiumSource: delta['_stats.compendiumSource'] ?? item._stats?.compendiumSource },
      };
      // The books' Legality Codes (2026-10-25): FILLED while blank from the item's compendium document — never overwritten.
      Object.assign(delta, Legality.fillDelta(linked) ?? {});
      return Object.keys(delta).length ? delta : null;
    },
  },
  {
    version: '0.9.0',
    label: 'Characters and NPCs see: prototype-token vision on (TODO 262)',
    /**
     * Seen in play, 2026-10-25: contacts met from Mr. Johnson's Little Black Book came out blind. The pack and
     * `preCreateActor` now turn vision on; an actor already in a world is its own copy.
     *
     * ⚠ **This OVERWRITES `prototypeToken.sight.enabled` (false → true), and argues for it:** the maintainer's
     * decision of 2026-10-25 ("Migrate characters/NPCs") — every character and NPC should see, and a blind
     * PROTOTYPE was the shipped or core default, not a choice anyone made at the table. ⚠ Tokens already placed
     * on a scene are deliberately left alone (a GM may have blinded one on purpose): `TokenSight.fixActor` yields
     * null for an unlinked token actor, so of the three populations only world actors change. Vehicles are not
     * included. Idempotent: a seeing prototype yields null.
     */
    fixActor: TokenSight.fixActor,
  },
  {
    version: '0.9.0',
    label: 'Mods say what they change, and military armour is hardened (TODO 276)',
    /**
     * Mods are installed inside the item they modify now (TODO 276), and what each one changes is `system.modifiers`. The
     * packs ship it filled for the accessories and armour modifications the books number (`scripts/data/mod-effects.mjs`:
     * gas vents' RC, smartguns, laser sights, Chemical Seal and the rest, gel packs, helmet vision), and the Cannon
     * Companion's military armour as hardened (CC p.51). Owned copies get the same — FILL BLANKS ONLY: a copy whose
     * modifiers hold anything, or already hardened, is left alone (`ModEffects.fillDelta`). Idempotent.
     */
    fixItem: item => ModEffects.fillDelta(item),
  },
  {
    version: '0.9.0',
    label: "A firearm's printed accessories are installed mods, marked integral (TODO 276)",
    /**
     * The maintainer's rulings of 2026-10-27 (`scripts/data/integral-mods.mjs`): each accessory the free text clearly names
     * ("Laser Sight", "Gas Vent II(2RC)", "Fold Stock(1RC)") becomes an installed mod flagged `integral` — it takes its mount
     * and shows in the 🔧 list, but its RC or flag is never added again (the printed figures include it). The packs ship it
     * (`tools/fill-integral-mods.mjs`); owned copies get the same here. FILL BLANKS ONLY: a gun already holding an integral
     * mod, or marked `integralDone` (filled once — a GM who took them out keeps it that way), is left alone; the text is
     * never touched. Idempotent.
     */
    fixItem: item => IntegralMods.fillDelta(item),
  },
  {
    version: '0.9.0',
    label: "A firearm's printed Recoil Compensation (TODO 280)",
    /**
     * Found walking TESTING §77i (2026-10-27): the Cannon Companion's guns shipped with no RC, so an Ares Crusader (RC 2)
     * fired with none. `scripts/data/printed-rc.mjs` holds each gun's RC and bracketed RC as its table prints it (CC
     * pp.116-118, p.78; SR3 pp.278-279), page per row; the packs ship them (`tools/fill-printed-rc.mjs`) and owned copies
     * get the same here. FILL BLANKS ONLY: `recoilMod` while blank or 0, `recoilModIntegral` while blank, and only on a
     * gun of that name AND book page — a figure a GM typed is theirs. Idempotent.
     *
     * ⚠ **It also RENAMES one gun, and argues for it (`PrintedRC.oldPanther`):** the pack now ships the Panther Assault
     * Cannon as two versions ("[Bipod]" (2), "[Shoulder Strap Hip-Brace]" (1)); a world's copy of the old single Panther
     * becomes the bipod version — the maintainer, 2026-10-27: "assume its a bipod and update". Only the exact old name on
     * CC p.26; its text and integral mods only while the text is still the shipped "Either: …"; GM-installed mods stay.
     */
    fixItem: item => PrintedRC.fillDelta(item),
  },
  {
    version: '0.9.0',
    label: "A vehicle mod's design figures — Design Points, design CF and Load (TODO 287)",
    /**
     * The vehicle designer prices a mod fitted at design time by its Design Point cost (R3R p.112), which the packs did not
     * carry; the maintainer, 2026-11-07: "Add designCost field now". `scripts/data/design-costs.mjs` holds each entry's
     * figures (R3R pp.126-155, page per row); the packs ship them (`tools/fill-design-costs.mjs`). FILL BLANKS ONLY, and
     * only on a mod of that name AND book page — a figure a GM typed is theirs. Idempotent.
     */
    fixItem: item => DesignCosts.fillDelta(item),
  },
  {
    version: '0.9.0',
    label: 'Amphibious Package is one mod with Levels 1-3 (TODO 287, R3R p.149)',
    /**
     * The pack shipped three unlabelled "Amphibious Package" documents, one per level; it now ships one, its levels in the
     * Level dropdown (the maintainer, 2026-11-08: "One rated pack entry"). An owned copy of a deleted level document is
     * repointed to the kept one and, while its rating is BLANK, gets the level whose price it carries
     * (`ModRatings.levelFillDelta`). ⚠ The repoint OVERWRITES `_stats.compendiumSource`, and argues for it as 0.8.0's
     * does: only a link to a document that no longer exists. Idempotent.
     */
    fixItem: item => ModRatings.levelFillDelta(item),
  },
  {
    version: '0.9.0',
    label: 'IC Memory is Rating² × Final Multiplier and five IC gradings follow the stat blocks, on IC already in worlds and the hosts that stocked them (TODO 128, MDF pp.40-44)',
    /**
     * The `sr3e-mdf-ic` pack was corrected against the book (`audit/matrix-defragged-audit.md`); a copy already in a
     * world kept the old numbers. Rule in `IcBookFixes` (`scripts/data/ic-book-fixes.mjs`, pure, tested).
     *
     * ⚠ **This OVERWRITES, and argues for it:** a grading or Mp is rewritten ONLY while it still equals the exact wrong
     * value the pack shipped, on an IC of that type — an edited value is some other number and is kept. On a host the
     * stocked rows' Mp are corrected the same way (at the stocked IC's real Rating), and `memoryUsed` only while it
     * still equals the sum of the old rows. World actors and unlinked tokens; idempotent.
     */
    fixActor: actor => IcBookFixes.fixActor(actor, ref => actorFrom(ref)?.system?.rating),
  },
  {
    version: '0.9.0',
    label: 'A Defragged host Security Sheaf gets its tenth row, Convergence (TODO 128, MDF p.23-24)',
    /**
     * The book's sheaf has ten rows — TS 1-9 and Convergence (p.23, "10 Trigger Steps, with the final step resulting in
     * Convergence", p.24). Hosts seeded before this have nine rows, or ten with the last an untouched "TS 10". Rule in
     * `convergenceDelta` (`scripts/data/sheaf-steps.mjs`, pure, tested).
     *
     * ⚠ **This is a fill-blanks fix:** it appends the row only to a host with exactly rows 1-9, and relabels a tenth row only
     * while it is still the untouched "TS 10" (no text, no IC, not triggered, not hidden). A row a GM filled in or
     * renamed is theirs; an empty sheaf and an Orthodox host's tally rows are left alone. Idempotent. Hosts only (world
     * actors and unlinked tokens).
     */
    fixActor: actor => (actor?.type === 'host' ? convergenceDelta(actor.system?.triggerSteps) : null),
  },
  {
    version: '0.9.0',
    label: 'Spells corrected against the books: Stun elemental spells and Clout, ranges, a type, a drain, a duration, the Manipulation subtypes and four misspelt names (TODO 123)',
    /**
     * The spell audit (`audit/spells-audit.md`) corrected the packs against the printed entries; a copy already in a
     * world kept the old values. Rule in `SpellBookFixes` (`scripts/data/spell-book-fixes.mjs`, pure, tested), one
     * entry per fix with its book and page — the same table `tools/fix-spell-book-values.mjs` ran over the packs.
     *
     * ⚠ **This OVERWRITES, and argues for it:** each field changes only while it still holds EXACTLY the value the old
     * pack shipped — a value wrong against the book (Mass Blindness was a Mana spell, Steam did Physical damage, Fashion
     * drained Light). A value a GM has since edited no longer matches and is kept, and every entry is gated on the
     * spell's book page so a same-named spell from another book is never touched. `damageTrack` only fills the shipped
     * blank. A rename (the maintainer, 2026-11-08: "Packs + owned copies") keeps an owned copy's "(F5)" suffix.
     * World items, actors' spells and unlinked tokens; idempotent.
     */
    fixItem: item => SpellBookFixes.fixItem(item),
  },
  {
    version: '0.9.0',
    label: "Little Black Book contacts carry the book's gear, cyberware and spells (TODO 84, LBB pp.40-67)",
    /**
     * The contacts pack was corrected against the book (`audit/johnson-gear-audit.txt`); a contact already in a
     * world kept the old items. Rule in `JohnsonGearFixes` (`scripts/data/johnson-gear-fixes.mjs`, pure, tested).
     *
     * ⚠ **This OVERWRITES, adds and removes, and argues for it** (the maintainer, 2026-11-08: "Full migration"):
     * only on a contact whose compendiumSource names the pack entry (else an NPC of its exact name); a spell is
     * re-Forced only from its exact old name, an item removed only by its exact shipped name, never a skill, and
     * an item added only when the contact has nothing of that name — copied from the corrected pack contact.
     */
    fixActorItems: actor => JohnsonGearFixes.migrate(actor),
  },
  {
    version: '0.9.0',
    label: 'Street Sweeper is a shotgun and the Ballista a missile launcher, not a taser and a dart gun (TODO 301, CC pp.23, 28)',
    /**
     * Both shipped in `sr3e-cc-firearms` under the wrong category; the pack is fixed, an owned copy is its own.
     * The list is `WeaponCategoryFixes.FIXES` (`scripts/data/weapon-category-fixes.mjs`, pure, tested).
     *
     * ⚠ **This OVERWRITES, and argues for it:** a field changes only while it still holds the exact wrong value
     * we shipped, on a firearm of that exact name. A GM who re-filed either weapon keeps their choice; the
     * Street Sweeper's taser picture changes only while it is the stock icon. Idempotent.
     */
    fixItem: WeaponCategoryFixes.fixItem,
  },
  {
    version: '0.9.0',
    label: 'Orthodox deckers already logged on get the VR-Hot mode they had been using without one (MDF p.10; TODO 128)',
    /**
     * Until 2026-11-07 an Orthodox decker logged on to a host got Matrix Initiative whatever their mode; now only VR-Hot does
     * (MDF p.10), and an existing decker has no mode saved, so they quietly lost it. Rule in `OrthodoxMode.migrationDelta`
     * (`scripts/data/orthodox-mode.mjs`, pure, tested). The maintainer chose the scope, 2026-11-19: logged-on deckers only.
     *
     * ⚠ **This WRITES a mode, and argues for it:** only a `character` or `npc` with deck stats (`orthodoxDeck.mccp` > 0), logged on
     * to a host, and with NO mode saved — exactly the group that had Matrix Initiative before. A mode anyone chose, even Tortoise
     * or VR-Cold, is never touched, and a decker between runs gets nothing (a mode also puts the VR status icon on their token).
     * World actors and unlinked tokens. Idempotent: once a mode is set it yields null.
     */
    fixActor: actor => OrthodoxMode.migrationDelta(actor),
  },

  {
    version: '0.9.1',
    label: "Example characters' broken world-relative art is repointed to the default actor icon",
    /**
     * The four example characters shipped with `assets/<Name>.png` pictures that exist only on the maintainer's server.
     * Rule in `ExampleCharacterArt` (`scripts/data/example-character-art.mjs`, pure, tested).
     *
     * ⚠ **This OVERWRITES `img` and the prototype token texture, and argues for it:** only while the value is EXACTLY one of
     * the four shipped paths and `_stats.compendiumSource` names the example-characters pack. A GM's own art is never touched.
     * World actors and unlinked tokens (picture only). Idempotent.
     */
    fixActor: actor => ExampleCharacterArt.fixActor(actor),
  },

  {
    version: '0.9.1',
    label: 'Summoned spirits with a broken picture get their spirit icon',
    /**
     * Spirits were summoned with `systems/sr3e/assets/spirits/<category>.svg` (wrong system id, folder never existed).
     * Rule in `SpiritArt` (`scripts/data/spirit-art.mjs`, pure, tested).
     *
     * ⚠ **This OVERWRITES `img` and the prototype token texture, and argues for it:** only while the value starts with that
     * dead prefix; a GM's own art is never touched. World actors and unlinked tokens (picture only). Idempotent.
     */
    fixActor: actor => SpiritArt.fixActor(actor),
  },

  {
    version: '0.9.1',
    label: "The example characters' compendium source follows them into the Characters pack",
    /**
     * `sr3e-example-characters` was merged into `sr3e-sr3-archetypes` (TODO 314, same `_id`s). `CharacterPackMerge`
     * (`scripts/data/character-pack-merge.mjs`, pure, tested) re-points `_stats.compendiumSource` on a world copy.
     * ⚠ OVERWRITES that one field, and only for the four moved ids from the old pack. Runs AFTER the art entry above,
     * which accepts either pack name. World actors and unlinked tokens. Idempotent.
     */
    fixActor: actor => CharacterPackMerge.fixActor(actor),
  },

  {
    version: '0.10.0',
    label: 'The melee weapon a character is equipped with is in hand (TODO 49)',
    /**
     * Equip now puts the weapon in hand (`ReadyWeapon.equipUpdate`), and a melee weapon only defends while it is held. A sheet
     * that was equipped before this, with the weapon sheathed (`ready: false`), would stop defending with it — so the equipped
     * melee weapon is readied. Rule in `ReadyWeapon.readyEquippedMelee` (pure, tested). Characters and NPCs; idempotent.
     */
    fixItem: item => ReadyWeapon.readyEquippedMelee(item, item?.parent?.system?.equippedMelee, item?.parent?.type ?? null),
  },

  {
    version: '0.10.0',
    label: 'Weapon accessories and vehicle mods explain what they do at the table and in this system (TODO 320)',
    /**
     * The packs' descriptions gained an "At the table / In this system" note (`MOD_DESCRIPTIONS`,
     * `scripts/data/mod-descriptions.mjs`, pure, tested); an owned copy is its own document, so it gets the same note here.
     * APPENDS only: the existing text is kept, and an item that already carries a note (even one a GM edited) is left alone.
     * World items and every actor's items. Idempotent.
     */
    fixItem: item => ModDescriptions.fillDelta(item),
  },

  {
    version: '0.10.0',
    label: 'Fashion drains +1(L) and Personal Thermostat has LOS range again, as the books print them',
    /**
     * The 0.9.0 spell audit moved both off the printed entry (MitS p.147, TWL p.119); the maintainer, 2026-11-24:
     * "as printed". Rule in `SpellBookFixes.fixItem092` (`scripts/data/spell-book-fixes.mjs`, pure, tested).
     * ⚠ **This OVERWRITES, and argues for it:** a field changes only while it still holds EXACTLY the value 0.9.0
     * wrote, gated on the book page, so a GM's own value is kept. Runs BEFORE the description entry below, which
     * builds its text from these fields. World items, actors' spells and unlinked tokens; idempotent.
     */
    fixItem: item => SpellBookFixes.fixItem092(item),
  },

  {
    version: '0.10.0',
    label: 'Every pack spell explains itself: what it does, how it resolves, its duration (Permanent spells held for the base time), Drain, and what the system automates',
    /**
     * Players read Heal as a one-shot and healed nothing (game session, 0.9.1). Rule in `SpellDescriptions`
     * (`scripts/data/spell-descriptions.mjs`, pure, tested) — the same builder `tools/write-spell-descriptions.mjs` ran over the packs.
     *
     * ⚠ **This OVERWRITES, and argues for it:** only a spell whose description is still blank or EXACTLY one of the curator notes
     * the old packs shipped (kept in the new text), and only one the table knows by name and book. A GM's own text is never touched.
     * World items, actors' spells and unlinked tokens; idempotent (the new text is neither blank nor a shipped note).
     */
    fixItem: item => SpellDescriptions.fixItem(item),
  },

  {
    version: '0.10.0',
    label: 'Every pack weapon, melee weapon, grenade, bow, round and vehicle weapon says what it does at the table and what the system automates',
    /**
     * The maintainer, 2026-11-24: descriptions on all gear. Rule in `WeaponDescriptions` (`scripts/data/weapon-descriptions.mjs`,
     * pure, tested) — the same builder `tools/write-weapon-descriptions.mjs` ran over the packs.
     * FILLS ONLY: a blank description on an item the pack table knows (its book page names a source book). A GM's own text is
     * never touched. World items, actors' items and unlinked tokens; idempotent (the new text is not blank).
     */
    fixItem: item => WeaponDescriptions.fixItem(item),
  },

  {
    version: '0.10.0',
    label: 'Cyberware, bioware, drugs and medical gear say what they do at the table and in this system',
    /**
     * `WareDescriptions` (`scripts/data/ware-descriptions.mjs`, pure, tested): one note APPENDED after the existing text —
     * what the item does (book and printed page) and what the system automates, generated from its own fields. An item that
     * already carries a note, even one a GM edited, is left alone. World items and every actor's items; idempotent.
     */
    fixItem: item => WareDescriptions.fillDelta(item),
  },

  {
    version: '0.10.0',
    label: 'General gear and armour explain what they do at the table and in this system (TODO NNN)',
    /**
     * Every item in the core, Cannon Companion and M&M gear and armour packs gained an "At the table / In this system" note
     * (`GearDescriptions`, `scripts/data/gear-descriptions.mjs`, pure, tested); an owned copy is its own document, so it gets it here.
     * APPENDS only — gear to `description`, armour to `notes` — so a GM's text stays above it; an item that already carries a note,
     * a weapon accessory, a Matrix/MitS item and anything with no book page (a GM's own) is left alone. World items, actors' items
     * and unlinked tokens; idempotent.
     */
    fixItem: item => GearDescriptions.fillDelta(item),
  },

  {
    version: '0.10.0',
    label: 'Rigger 3 vehicles: six truncated names restored and six craft given the right chassis type (TODO 240)',
    /**
     * "A", "P", "Lockheed", "Aeroquip", "Biohm" and "Harland" get the printed model names; two Lockheeds and the Grande Concorde
     * become fixed-wing, the N-C Bergen road train becomes a ground vehicle, the Electronaut a submarine. Rule and table in
     * `PackFixes0100` (`scripts/data/pack-corrections-0-10-0.mjs`, pure, tested). ⚠ **OVERWRITES, and argues for it:** a copy
     * changes only while it still holds the shipped name, book page and type, and its generated note is rebuilt only while it
     * is still the pack's own. Runs BEFORE the vehicle-description entry below, which then describes the corrected type.
     * Vehicles and drones are actors; world actors and unlinked tokens; idempotent.
     */
    fixActor: actor => PackFixes0100.fixActor(actor),
  },

  {
    version: '0.10.0',
    label: 'Book vehicles the sheet had turned into cars get their type back (motorcycle, helicopter, fixed-wing, ship …)',
    /**
     * Until 2026-12-22 the vehicle sheet had no option for those types, so any edit saved the vehicle as a car. Rule in
     * `VehicleTypes.restoredType` (`scripts/data/vehicle-types.mjs`, pure, tested).
     * ⚠ **This OVERWRITES, and argues for it:** only a vehicle typed 'car' whose compendium entry (its link, else its exact name and book page) says otherwise. A GM who chose
     * 'car' on purpose is indistinguishable and is changed too — the maintainer accepted that (2026-12-22). World actors and unlinked
     * tokens; idempotent. Runs after the name fix above and before the "At the table" notes below, which read the type.
     */
    fixWorld: () => SR3EMigrations._restoreVehicleTypes(),
  },

  {
    version: '0.10.0',
    label: 'Vehicles, drones, cyberdecks, programs, agents, IC and hosts explain what they are at the table and in this system (TODO NNN)',
    /**
     * Rule in `VmDescriptions` (`scripts/data/vehicle-matrix-descriptions.mjs`, pure, tested). APPENDS only: the existing
     * `notes` (programs: `description`) stay, and a document that already carries a note (even a GM-edited one) is left alone.
     * Vehicles, agents, IC and hosts are actors (`fixActor`); cyberdecks and programs are items (`fixItem`). Idempotent.
     */
    fixItem: item => VmDescriptions.fillDelta(item),
    fixActor: actor => VmDescriptions.fillDelta(actor),
  },

  {
    version: '0.10.0',
    label: 'Prepacked clips of 20 rounds or more lose 1 Concealability per extra 10 rounds (SR3 p.281)',
    /**
     * The maintainer ruled in the 0.9.2 rules check that the Ammunition table's footnote ("-1 Concealability per extra
     * 10 rounds of ammo", SR3 p.281) applies to every generated "N-Rnd Clip": the packs were corrected, and an owned copy is
     * its own document. ⚠ **OVERWRITES** — the case is argued in `ClipConceal.fixItem` (`scripts/data/clip-conceal.mjs`):
     * only builder-made clips without the 0.9.2 `clipConceal` flag, which the update sets. World items, actors' items and
     * unlinked tokens; idempotent.
     */
    fixItem: item => ClipConceal.fixItem(item),
  },

  {
    version: '0.10.0',
    label: 'Belted ammunition adds rounds/100 to its Availability (SR3 p.281)',
    /**
     * The maintainer ruled in the 0.9.2 rules check that the Ammunition table's footnote ("Belted ammo: add rounds/100 to
     * Availability", SR3 p.281) applies to the generated belts. ⚠ **OVERWRITES**, argued in `BeltAvailability.fixItem`
     * (`scripts/data/belt-availability.mjs`): only a builder-made belt without the `beltAvail` flag whose Availability is
     * still the loose rounds' shipped figure; the update stamps the flag. World items, actors' items and unlinked tokens; idempotent.
     */
    fixItem: item => BeltAvailability.fixItem(item),
  },

  {
    version: '0.10.0',
    label: 'Core-book corrections to shipped gear: stats, pages, fire modes, names (0.9.2 rules check)',
    /**
     * The rules check found shipped figures that differ from the core rulebook; the packs were corrected and an owned copy
     * is its own document. `BookCorrections092` (`scripts/data/book-corrections-092.mjs`, pure, tested) is a table of
     * `{ name, type, field, from, to }`. ⚠ **OVERWRITES**, and argues the case there: a row fires only when the copy still
     * holds EXACTLY the figure this system shipped, so a GM's own number is left, and a second run finds nothing.
     * Runs AFTER the clip-Concealability migration above (the Hi-C rows start from its result). Vehicles and drones are
     * actors, hence `fixActor`. World items, actors' items and unlinked tokens; idempotent.
     */
    fixItem: item => BookCorrections092.fixItem(item),
    fixActor: actor => BookCorrections092.fixItem(actor),
  },

  {
    version: '0.10.0',
    label: 'IC damage follows the stat blocks: (Rating)<level> Overload, plus the Ripper and Sparky Biofeedback attacks (TODO 292, MDF pp.40-44, p.26)',
    /**
     * The `sr3e-mdf-ic` pack carried "6L Stun"-style codes authored from the old gradings; it now has each Attack utility's
     * level as Overload and a `biofeedbackDamage` for Nosebleed (Ripper) and Killjoy (Sparky). Rule in `IcDamage.fixActor`
     * (`scripts/data/ic-damage.mjs`, pure, tested).
     *
     * ⚠ **This OVERWRITES, and argues for it:** `damage` is rewritten ONLY while it still equals the exact string the pack
     * shipped for that IC type — an edited code is kept. `biofeedbackDamage` is filled only while empty. World actors and
     * unlinked tokens; idempotent. The notes text is not touched (a GM may have written in it).
     */
    fixActor: actor => IcDamage.fixActor(actor),
  },

  {
    version: '0.10.0',
    label: 'Magic Type "Full" becomes "Full Magician" — what the old Nullsheen importer wrote (TODO 303)',
    /**
     * The importer wrote `system.magicType = 'Full'`, which is no Magic Type here, so those magicians missed their spell points,
     * astral projection and donor kind. Rule in `MagicTypeFix.fixActor` (`scripts/data/magic-type-fix.mjs`, pure, tested).
     * ⚠ **OVERWRITES** one value, argued there: only the exact string "Full". World actors and unlinked tokens; idempotent.
     */
    fixActor: actor => MagicTypeFix.fixActor(actor),
  },

  {
    version: '0.10.0',
    label: 'The Characters pack moves into the Characters folder; the empty Example/Sample Characters folders go (TODO 345)',
    /**
     * `packFolders` seed only a new world, so a world made before 0.9.1 kept the pack in its own old folder (TODO 314's
     * live walk). Rule in `CharacterFolders.plan` (`scripts/data/character-folders.mjs`, pure, tested).
     * ⚠ **This OVERWRITES one world setting, and argues for it:** `core.compendiumConfiguration[<the pack>].folder` is the
     * sidebar folder the GM sees; the old folder names only ever held this pack (or the example pack it replaced). A folder is
     * deleted ONLY when it is named Example/Sample Characters and holds no pack and no sub-folder. Idempotent.
     */
    fixWorld: () => SR3EMigrations._fixCharacterFolders(),
  },

  {
    version: '0.10.0',
    label: "Sample characters: the deckers' decks ship equipped, the riggers' rigs active, the (E)/(F) spells carry their limit (TODO 329, 330, 346, SR3 p.44, p.67, p.207)",
    /**
     * Rule in `ArchetypeFixes` (`scripts/data/archetype-fixes.mjs`, pure, tested). FILLS ONLY: `equippedCyberdeck` and
     * `activeVCRItemId` while blank, `limitExclusive`/`limitFetish` while blank — matched by the sample's name and the item's shipped name.
     * World actors, actors' items and unlinked tokens; idempotent.
     */
    fixActor: actor => ArchetypeFixes.fixActor(actor),
    fixItem: item => ArchetypeFixes.fixItem(item),
  },

  {
    version: '0.10.0',
    label: 'Virtual Instructor chips priced by the formula: (skill + Instruction)² x 3 Mp, Mp x 100¥ (TODO 310, SR3 p.95, p.223, p.296)',
    /**
     * The packs sized the skill and Instruction ratings apart and added them (a Lev 7 chip at 195 Mp); SR3 p.95 adds the
     * RATINGS, then sizes (363 Mp). ⚠ **OVERWRITES**, argued in `VirtualInstructor.fixItem` (`scripts/data/virtual-instructor.mjs`):
     * cost and the description's Memory only while they still hold the shipped figure for the copy's level. World items,
     * actors' items and unlinked tokens; idempotent.
     */
    fixItem: item => VirtualInstructor.fixItem(item),
  },

  {
    version: '0.10.0',
    label: 'Cyberware and bioware pictures: the old textures become the drawn implant (eye, arm, datajack, muscle, heart…) (TODO 185)',
    /**
     * Foundry embeds items, so the pack pass (`tools/apply-item-icons.mjs`) never reaches the copies already on a
     * character. Only a STOCK picture moves (`isStockImage` via `restockImage`) — one a GM or player chose is kept.
     * Idempotent: a switched item already shows the wanted icon and yields null.
     */
    fixItem: item => ImplantIcons.fixItem(item, restockImage),
  },
  {
    version: '0.10.0',
    label: 'Firearm pictures: carbines and very heavy pistols get their own silhouette (TODO 181)',
    /**
     * Owned copies are embedded, so the pack pass misses them. Only a STOCK picture moves (`restockImage`): a carbine
     * still on the assault-rifle silhouette, a very heavy pistol on the heavy one. A chosen picture stays. Idempotent.
     */
    fixItem: item => FirearmIcons.fixItem(item, restockImage),
  },
  {
    version: '0.10.0',
    label: 'Drug pictures: the old drugs texture becomes a drawn icon — syringe, pill, inhaler, patch, gas, pathogen, poison (TODO 180)',
    /** Owned copies are embedded; only a STOCK picture moves (`restockImage`), a chosen one stays. Idempotent. */
    fixItem: item => DrugIcons.fixItem(item, restockImage),
  },
  {
    version: '0.10.0',
    label: 'Spell pictures: the old spells texture becomes a mystic circle, coloured by category (TODO 186)',
    /** Owned copies are embedded; only a STOCK picture moves (`restockImage`), a chosen one stays. Idempotent. */
    fixItem: item => SpellIcons.fixItem(item, restockImage),
  },
  {
    version: '0.10.0',
    label: "Drone pictures: a drawn icon by how the drone moves — rotor, fixed-wing, wheeled, tracked, walker… (TODO 183)",
    /**
     * Actors are embedded too. Drones only (the maintainer, 2026-12-04 — vehicles keep their model art and get a sheet
     * badge). Only a STOCK picture moves (`VehicleIcons.fixActor`): the old texture, Foundry's default or the drawn chassis
     * art. The token keeps the chassis art; a picture someone chose stays. Idempotent.
     */
    fixActor: actor => VehicleIcons.fixActor(actor),
  },

  {
    version: '0.10.0',
    label: 'Weapons linked to a vehicle mount show its badge (TODO 332)',
    /**
     * A firearm or vehicle weapon already linked to a mount (`system.mountId`, TODO 234) gets the badged icon —
     * `restockImage` derives the mount from the item's parent actor. ⚠ OVERWRITES `img`, with the 0.6.2 argument: only a
     * STOCK picture (`isStockImage`), never one someone chose. World items have no parent, so stay plain. Idempotent.
     */
    fixItem: item => ((item.type === 'firearm' || item.type === 'vehicleweapon') && restockImage(item)
      ? { img: restockImage(item) } : null),
  },

  {
    version: '0.10.0',
    label: 'Zoé armour is spelled as printed, and its duplicate pack entries are one (CC p.49)',
    /**
     * Rule in `ZoeArmor` (`scripts/data/zoe-armor.mjs`, pure, tested).
     *
     * ⚠ **This OVERWRITES, and argues for it:** only the "Zoe" / U+FFFD prefix of an armour named for one of the three
     * Zoé lines (the rest of a name is kept), a picture path that no longer exists, and a compendium source naming a
     * deleted entry. World items, actors and unlinked tokens. Idempotent.
     */
    fixItem: item => ZoeArmor.fixItem(item),
  },

  {
    version: '0.10.0',
    label: 'Skills get a description of what they do (TODO 377)',
    /** Owned skills are copies, so the pack text does not reach them. Fills a BLANK description only; idempotent. */
    fixItem: SkillDescriptions.fixItem,
  },

  {
    version: '0.10.0',
    label: "Little Black Book contacts' cyberware is alphaware / betaware as printed (TODO 294, LBB pp.40-65)",
    /**
     * The contacts pack shipped four contacts' graded cyberware as Standard; a contact already in a world keeps it.
     * Rule in `JohnsonGrades` (`scripts/data/johnson-grades.mjs`, pure, tested).
     *
     * ⚠ **This OVERWRITES, and argues for it:** grade, Essence, cost (and betaware availability) change only while
     * the implant holds EXACTLY what the old pack shipped, on a contact whose compendiumSource names the pack entry
     * (else an NPC of its exact name). A GM's own grade or price is kept. World actors and unlinked tokens. The
     * contact's Essence is its recorded `essence.lost`, which this does not touch. Idempotent.
     */
    fixActorItems: actor => JohnsonGrades.migrate(actor),
  },

  {
    version: '0.10.0',
    label: 'A sling\'s description says it rolls Projectile Weapons (TODO 411, CC p.13)',
    /**
     * The roll itself is code and reaches owned copies already. Rule in `ThrownWeapons.fixItem` (pure, tested):
     * only the old generated sentence moves. World items, actors and unlinked tokens. Idempotent.
     */
    fixItem: item => ThrownWeapons.fixItem(item),
  },

  {
    version: '0.10.0',
    label: 'The weakest Sling Shot is Strength Minimum 1, not 2 (TODO 414, CC p.13)',
    /**
     * Rule in `ThrownWeapons.fixStrMin` (pure, tested).
     * ⚠ **This OVERWRITES, and argues for it:** only a sling still holding exactly the shipped Strength Minimum 2,
     * 3L Stun and 5¥ (cc.13). World items, actors and unlinked tokens. Idempotent.
     */
    fixItem: item => ThrownWeapons.fixStrMin(item),
  },

  {
    version: '0.10.0',
    label: 'The Great Dragon ATGM and the Vogeljager launcher are missile launchers that roll Launch Weapons, and the other launchers say so (TODO 365, CC p.28)',
    /**
     * They shipped under `GATGM` and `VJMP`, which fire no missile and roll "Firearms". The pack is fixed; an owned copy is its own.
     * The Arbelast, Lasher, M79B1, Spike, Briefcase Rocket and IWS carried `Gunnery`/Quickness in their skill fields (the roll already
     * used Launch Weapons through the weapon map); those fields and the generated sentence naming the skill follow (maintainer, 2026-12-16).
     * The list is `WeaponCategoryFixes.FIXES` again (pure, tested), the same pass as TODO 301's.
     * ⚠ **This OVERWRITES, and argues for it:** a field changes only while it still holds the exact wrong value we shipped,
     * on a firearm of that exact name. Idempotent. World items, actors and unlinked tokens.
     */
    fixItem: WeaponCategoryFixes.fixItem,
  },

  {
    version: '0.10.0',
    label: 'Contacts have an SR3 Level 1-3 instead of Loyalty and Connection (TODO 269)',
    /**
     * SR3 rates a contact by Level (core rulebook p.255-256); Loyalty and Connection were never book fields. Rule in
     * `ContactLevels.migrationDelta` (`scripts/data/contacts.mjs`, pure, tested): Level = the old Loyalty held to 1-3,
     * then both old fields are zeroed (they stay declared only so this can read them). Connection is dropped.
     * ⚠ **This OVERWRITES `system.level`, and argues for it:** only on a contact that still carries a non-zero Loyalty or
     * Connection, i.e. one that has not been migrated; a Level a GM sets afterwards is never touched. Idempotent.
     * World items, every actor's items and unlinked tokens.
     */
    fixItem: item => ContactLevels.migrationDelta(item),
  },

  {
    version: '0.10.0',
    label: 'The Shock Glove and Shock Hand count their charges (TODO 239, SR3 p.276, M&M p.42)',
    /**
     * The counting is code and the capacity is read by name, so an owned glove or hand works already; only the sentence that said
     * "by hand: counting discharges / uses" (and the glove's "not tracked" note) is replaced. Rule in `ShockCharges.fixItem` (pure, tested).
     * ⚠ **This OVERWRITES, and argues for it:** only that shipped sentence, in a melee item of that name; the rest of a GM's own text stays.
     * World items, actors and unlinked tokens. Idempotent.
     */
    fixItem: item => ShockCharges.fixItem(item),
  },

  {
    version: '0.10.0',
    label: 'Ambidexterity is an Edge item: the sheet\'s old Ambidexterity box becomes the Ambidexterity Edge (CC p.96; TODO 434)',
    /**
     * The box is gone; `TwoWeapon.ambidexterity` reads only the Edge. Rule in `AmbidexterityMigration`
     * (`scripts/data/ambidexterity-migration.mjs`, pure, tested). A character or NPC whose old value was above 0 and who has no
     * Ambidexterity Edge gets one, made from the catalogue's own `sr3e-cc-edges-flaws` entry at the matching points (taken
     * "in play", so no creation balance is disturbed). ⚠ Fill, never overwrite: an actor that already has the Edge keeps it.
     * The old value is then put away (`fixActor`: the holder goes to 0; the stale stored key is inert, the model drops it). World actors and unlinked tokens; idempotent.
     */
    fixActorItems: actor => AmbidexterityMigration.migrate(actor),
    fixActor: actor => AmbidexterityMigration.clearDelta(actor),
  },

  {
    version: '0.10.0',
    label: 'Any hand-made `quality` item becomes an Edge or Flaw (the type is retired; TODO 434)',
    /**
     * Foundry holds a document whose type no longer exists as an INVALID one. This finds them in the world's items, its actors and
     * unlinked tokens, makes an `edgeflaw` from each (`QualityMigration.toEdgeFlaw`) and removes the old one; one with nothing in it
     * (a default name, no text, no cost) is just removed. No shipped pack held a quality. Idempotent: once gone there is nothing left.
     */
    fixWorld: () => SR3EMigrations._convertQualities(),
  },

  {
    version: '0.10.0',
    label: 'Implants wired into the nervous system carry the neurological tag, for cerebropathic IC (Matrix p.107; TODO 430 follow-up)',
    /**
     * `system.neurological` is new on cyberware and bioware, and the packs ship it set; this sets it on the copies a world already owns,
     * by category and name (`NeuroImplants.fixItem`, pure, tested). ⚠ **Sets only, never clears:** a box a GM ticked stays ticked, and the
     * migration touches only an implant the book calls wired whose box is clear. World items, actors and unlinked tokens; idempotent.
     */
    fixItem: item => NeuroImplants.fixItem(item),
  },

  {
    version: '0.10.0',
    label: "Little Black Book contacts: compound gear split into real items, initiate records and GM notes; Trid Pirate cyberware; magic types (TODO 326)",
    /**
     * Rule and table in `JohnsonStubs` (`scripts/data/johnson-stubs.mjs`, pure, tested): the metamagic "gear" becomes the
     * actor's Initiate Grade and metamagic list, the Security Guard's armour and the Trid Pirate's deck become pack copies,
     * and the three category lines get a GM note. The Trid Pirate's cyberears become the printed cybereyes and cyberarm
     * (LBB p.42), and blank Magic Type / tradition / totem fields are filled where the entry says them (pp.39, 54, 61, 66).
     *
     * ⚠ **This OVERWRITES and removes, and argues for it:** only a stub still exactly as the old pack shipped it (worn,
     * stored or edited keeps it), on a contact whose compendiumSource names the pack entry (else an NPC of its exact name),
     * and a grade, metamagic or magic field already set is never overwritten. The cyberware swap changes no recorded
     * Essence and needs one (`sr3eDataFix`). World actors and unlinked tokens. Idempotent.
     */
    fixActorItems: actor => JohnsonStubs.migrate(actor),
  },

  {
    version: '0.10.0',
    label: 'Corporate Security Guard: Willpower 3 and Charisma 2, as printed (LBB p.38)',
    /**
     * The two were swapped. `PackFixes0100.fixGuard` (`scripts/data/pack-corrections-0-10-0.mjs`, pure, tested). ⚠ **OVERWRITES, and argues
     * for it:** only on that contact (its compendiumSource, else an NPC of the exact name), and only while both numbers are still the
     * shipped pair. World actors and unlinked tokens; idempotent.
     */
    fixActor: actor => PackFixes0100.fixGuard(actor),
  },

  {
    version: '0.10.0',
    label: 'Melee weapons get back the Reach that drawing them or putting them away had wiped (SR3 p.121)',
    /**
     * Rule and table in `MeleeReach` (`scripts/data/melee-reach.mjs`, pure, tested): a weapon at Reach 0 whose compendium entry, name or
     * implant prints more. ⚠ **It overwrites a 0:** the bug left the same 0 a GM might have typed, on nearly every melee weapon a character
     * drew, so the printed figure wins; a houseruled 0 has to be set again. World items, actors and unlinked tokens; idempotent.
     */
    fixItem: item => MeleeReach.fixItem(item),
  },
  {
    version: '0.10.0',
    label: 'Imported characters get the Attribute, Reaction and Initiative bonuses and spell categories the Nullsheen importer left off',
    /**
     * The importer kept an implant's or adept power's `Mods` string but not its bonuses, so imported Wired Reflexes gave no Reaction, and it
     * filed Fireball under Combat and Armor under "Other" (found 2026-12-24 with the maintainer's own table). Only an item whose every bonus
     * field is still 0, and only a category the old import could have written — a GM's own number or category stays.
     */
    fixItem: item => NullsheenChargen.repairItem(item),
  },

  {
    version: '0.10.0',
    label: 'Hollow point rounds are their own ammunition type (CC p.38)',
    /**
     * They shipped, imported and were bought as Regular, with the rule left to the GM. Rule in `HollowPoint.fixItem` (pure, tested).
     * ⚠ **This OVERWRITES, and argues for it:** only a box or clip NAMED hollow point whose type is still Regular, and only the
     * generated sentences in its notes and description. A gun already loaded keeps "Regular" until its next reload.
     * World items, actors and unlinked tokens. Idempotent (the type is no longer Regular).
     */
    fixItem: item => HollowPoint.fixItem(item, i => WeaponDescriptions.fixItem(i)?.['system.description']),
  },

  {
    version: '0.10.0',
    label: 'Little Black Book contacts match the printed pages: attributes, skills, gear, powers and ratings (LBB pp.38-68)',
    /**
     * Every printed block was re-read. Rule and table in `JohnsonCorrections` (`scripts/data/johnson-corrections.mjs`, pure,
     * tested): boosted figures stored as the base (counted twice with the ware), skill names no weapon could find, lost
     * skills, gear and cyberware, adept powers with no bonus, ratings stored as quantities.
     *
     * ⚠ **This OVERWRITES and removes, and argues for it:** each change only while the copy still holds exactly the shipped
     * value, on a contact whose compendiumSource names the pack entry (else an NPC of its exact name). World actors and
     * unlinked tokens. Idempotent.
     */
    fixActorItems: actor => JohnsonCorrections.migrate(actor),
  },

  {
    version: '0.10.0',
    label: 'Stats that disagreed with the printed tables (Matrix Defragged, Rigger 3, Cannon Companion, Matrix, Man & Machine, MitS)',
    /**
     * Decks, vehicles and drones, weapons, armour, gear, implants and four spells. `BookNumbers0100`
     * (`scripts/data/book-numbers-0-10-0.mjs`, pure, tested) is a table of `{ name, type, field, from, to }`, one row per
     * field. ⚠ **OVERWRITES, and argues it there:** a row fires only while the copy still holds EXACTLY the figure this
     * system shipped (and its page, or a deck's era), so a GM's own number survives and a second run finds nothing. A
     * generated description is rebuilt only while the copy still holds it word for word. Vehicles and drones are actors;
     * world items, actors and unlinked tokens. Idempotent.
     */
    fixItem: item => BookNumbers0100.fixDoc(item),
    fixActor: actor => BookNumbers0100.fixDoc(actor),
  },

  {
    version: '0.10.0',
    label: 'The Legality Code 0.9.0 missed on owned bioware named with its level (TODO 130)',
    /** 0.9.0 looked "Muscle Augmentation [3]" up by that whole name and found nothing. Blank only; idempotent. */
    fixItem: item => (item.type === 'bioware' ? Legality.fillDelta(item) : null),
  },

  {
    version: '0.10.0',
    label: "The design figures 0.9.0 missed on an owned vehicle mod named with its level (TODO 287, 338)",
    /** 0.9.0 looked "Nitrous Oxide Injectors (Vehicle) [6]" up by that whole name and found nothing. Blanks only; idempotent. */
    fixItem: item => DesignCosts.fillDelta(item),
  },
];

/**
 * World settings whose DEFAULT changed · TODO 55.
 *
 * ⚠ **Foundry stores only a value someone set.** Changing a setting's default therefore changes every
 * world that never touched it — and for `trackAmmo` that means every gun in an existing world reads 0
 * rounds and cannot fire. So a world stamped BEFORE `version` with nothing stored gets the OLD default
 * written in, and keeps behaving as it did; a new world takes the new default.
 * ⚠ Not a `MIGRATIONS` entry: those must not be numbered above `system.json` (tests/migrations), and
 * 0.6 is not bumped until release. Until then a world CREATED on the branch stamps 0.5.2 and is pinned
 * OFF on its second load — harmless, and correct from the bump on.
 */
export const DEFAULT_CHANGES = [
  { key: 'trackAmmo', version: '0.6.0', was: false },
];

/** The settings to pin for a world stamped `stored` ('' = new world: none). `isSet(key)` — stored already? Pure. */
export function defaultsToPin(stored, isSet, isNewer, changes = DEFAULT_CHANGES) {
  if (!stored) return [];
  return changes.filter(c => isNewer(c.version, stored) && !isSet(c.key));
}

export const SR3EMigrations = {

  /** Register the stored version. World-scoped and hidden, like `clocks`. */
  registerSettings() {
    game.settings.register(SYSTEM, SETTING, {
      scope: 'world',
      config: false,
      type: String,
      // '' means "never migrated" — a fresh world stamps the current version and runs
      // nothing, because its documents were created against the current schema.
      default: '',
    });
  },

  /**
   * Run any migrations newer than the world's stored version.
   *
   * ⚠ GM ONLY, and specifically the ACTIVE GM. Every connected GM would otherwise run the
   * same updates simultaneously — the same reasoning as every other authoritative write in
   * this system.
   */
  async migrate() {
    if (!game.user.isGM) return;
    if (game.users.activeGM && !game.users.activeGM.isSelf) return;

    const current = game.system.version;
    const stored = game.settings.get(SYSTEM, SETTING);

    // A world that has never recorded a version: stamp and do nothing. Its documents were
    // created against whatever schema shipped with it, and running historical migrations over
    // them would be guesswork.
    if (!stored) {
      await game.settings.set(SYSTEM, SETTING, current);
      console.log(`SR3E | Migration baseline set to ${current}`);
      return;
    }

    // Keep an existing world's old default where one changed (TODO 55) — idempotent: once written, it is set.
    const store = game.settings.storage?.get('world');
    for (const c of defaultsToPin(stored, key => !!store?.getSetting(`${SYSTEM}.${key}`), foundry.utils.isNewerVersion)) {
      await game.settings.set(SYSTEM, c.key, c.was);
      console.log(`SR3E | ${c.key}: default changed in ${c.version}; this world keeps ${c.was}`);
    }

    const pending = MIGRATIONS.filter(m => foundry.utils.isNewerVersion(m.version, stored));
    if (!pending.length) return;

    ui.notifications?.info(`SR3E: applying ${pending.length} migration(s) — do not close Foundry.`);
    console.log(`SR3E | Migrating world from ${stored} to ${current}`, pending.map(m => m.version));

    let total = 0;
    for (const m of pending) {
      try {
        total += await SR3EMigrations._apply(m);
      } catch (err) {
        // Leave the stamp alone so the next load retries, and say so loudly. A migration that
        // half-ran and then reported success is the worst outcome available here.
        console.error(`SR3E | Migration ${m.version} failed — version NOT advanced.`, err);
        ui.notifications?.error(`SR3E: migration ${m.version} failed. See the console; it will retry on reload.`);
        return;
      }
    }

    await game.settings.set(SYSTEM, SETTING, current);
    const msg = total
      ? `SR3E: migrated ${total} document(s) to ${current}.`
      : `SR3E: already up to date at ${current}.`;
    console.log(`SR3E | ${msg}`);
    if (total) ui.notifications?.info(msg);
  },

  /**
   * Apply one migration across everything the world owns.
   *
   * ⚠ **Three populations, and the third is the one people forget.** World actors are obvious;
   * world items are easy; **unlinked token actors carry their own actor data on the scene** and
   * are reached through neither. A character dragged onto a scene with "Link Actor Data" off is
   * a separate document living in `scene.tokens[].actor`, and skipping it means the fix works
   * everywhere except the token actually being played.
   */
  /**
   * One actor: its embedded items, then the actor document itself.
   *
   * ⚠ **`fixActor` is the third hook and it is NOT a fill-blanks pass.** `items` fills blank
   * fields by item name and `fixItem` corrects one; both operate on embedded items, which is
   * every migration written before 0.4.5.7. A rule living on the ACTOR — the Karma Pool's
   * starting point — has nowhere to land in either. It returns a delta or `null`, and like
   * `fixItem` it must argue its case at the call site, because it can overwrite.
   */
  async _applyToActor(m, actor, label) {
    let count = 0;
    const updates = _patchItemsByName(actor, m.items ?? {}, m.fixItem);
    if (updates) {
      await actor.updateEmbeddedDocuments('Item', updates);
      count += updates.length;
      console.log(`SR3E | ${m.version}: ${label} — ${updates.length} item(s)`);
    }
    // `fixActorItems` (TODO 84) renames, deletes AND adds embedded items — returns `{updates, deletes, creates}`
    // or null, possibly async (a create copies an item out of a compendium). Must argue its case at the call site.
    // `options` goes to the delete and the create: `sr3eDataFix` keeps the Essence hooks out of a data correction.
    if (m.fixActorItems) {
      const p = await m.fixActorItems(actor);
      if (p?.updates?.length) await actor.updateEmbeddedDocuments('Item', p.updates);
      if (p?.deletes?.length) await actor.deleteEmbeddedDocuments('Item', p.deletes, p.options);
      if (p?.creates?.length) await actor.createEmbeddedDocuments('Item', p.creates, p.options);
      const n = (p?.updates?.length ?? 0) + (p?.deletes?.length ?? 0) + (p?.creates?.length ?? 0);
      if (n) { count += n; console.log(`SR3E | ${m.version}: ${label} — ${n} item change(s)`); }
    }
    if (m.fixActor) {
      const delta = m.fixActor(actor);
      if (delta) {
        // Named, so a 📒 Ledger line a migration writes does not read "By hand" (Karma audit, 2026-10-25).
        await actor.update(delta, { ledgerReason: `Migration ${m.version}: ${m.label}` });
        count++;
        console.log(`SR3E | ${m.version}: ${label} — actor`, delta);
      }
    }
    return count;
  },

  async _apply(m) {
    let count = 0;
    // `fixWorld` (TODO 345) — a world-level fix (settings, folders) that no document hook reaches. Returns a count.
    if (m.fixWorld) count += (await m.fixWorld()) ?? 0;
    if (!m.items && !m.fixItem && !m.fixActor && !m.fixActorItems) return count;

    // ── World actors ────────────────────────────────────────────────────────
    for (const actor of game.actors) {
      count += await SR3EMigrations._applyToActor(m, actor, actor.name);
    }

    // ── Unlinked token actors, scene by scene ───────────────────────────────
    for (const scene of game.scenes) {
      for (const token of scene.tokens) {
        // A LINKED token shares the world actor already handled above; patching it again
        // would be harmless but doubles the count and the log noise.
        if (token.actorLink) continue;
        const actor = token.actor;
        if (!actor) continue;
        count += await SR3EMigrations._applyToActor(
          m, actor, `${scene.name}/${token.name} (unlinked)`);
      }
    }

    // ── World items sitting loose in the sidebar ────────────────────────────
    // ⚠ Routed through `_patchItemsByName` rather than re-implementing it. This block used
    // to carry its own copy of the fill-blanks loop, so it silently missed the type guard
    // and the corrective fixer the moment either was added — a duplicate that only diverges
    // when someone extends the original, which is the worst time to notice.
    for (const item of game.items) {
      const updates = _patchItemsByName({ items: [item] }, m.items ?? {}, m.fixItem);
      if (!updates) continue;
      const { _id, ...delta } = updates[0];
      void _id;
      await item.update(delta);
      count++;
      console.log(`SR3E | ${m.version}: world item ${item.name}`);
    }

    return count;
  },

  /**
   * Re-run every migration regardless of the stored version, from the console:
   *
   *   game.sr3e.SR3EMigrations.force()
   *
   * For a GM who imported an actor from an older world, or who wants to verify. Safe, because
   * every migration fills blanks only.
   */
  async force() {
    if (!game.user.isGM) return ui.notifications?.warn('GM only.');
    let total = 0;
    for (const m of MIGRATIONS) total += await SR3EMigrations._apply(m);
    await game.settings.set(SYSTEM, SETTING, game.system.version);
    ui.notifications?.info(`SR3E: forced migration touched ${total} document(s).`);
    return total;
  },

  /**
   * Retired `quality` items (TODO 434) → `edgeflaw` (or gone, if empty). A removed type leaves INVALID documents, which Foundry
   * keeps in each collection's `invalidDocumentIds`; their source is read with `getInvalid`. Rule in `QualityMigration` (pure, tested).
   * Never throws: one that cannot be replaced is logged and left. Returns the count.
   */
  async _convertQualities() {
    let n = 0;
    const log = (where, e) => console.warn(`SR3E | 0.10.0 quality conversion: ${where}`, e);
    const each = async (coll, apply) => {
      for (const id of [...(coll?.invalidDocumentIds ?? [])]) {
        try {
          const doc = coll.getInvalid?.(id);
          const plan = QualityMigration.plan(doc?._source ?? doc?.toObject?.());
          if (plan) { await apply(id, plan); n++; }
        } catch (e) { log(`${id}`, e); }
      }
    };
    await each(game.items, async (id, plan) => {
      if (plan.create) await Item.create(plan.create);
      await Item.deleteDocuments([id]);
    });
    const actorsOf = [...game.actors];
    for (const scene of game.scenes) for (const t of scene.tokens) if (!t.actorLink && t.actor) actorsOf.push(t.actor);
    for (const actor of actorsOf) {
      await each(actor.items, async (id, plan) => {
        if (plan.create) await actor.createEmbeddedDocuments('Item', [plan.create]);
        await actor.deleteEmbeddedDocuments('Item', [id]);
      });
    }
    if (n) console.log(`SR3E | 0.10.0: retired quality items converted — ${n}`);
    return n;
  },

  /** Put back the types the vehicle sheet had overwritten with 'car'. Foundry-side only: the decision is `VehicleTypes.restoredType`. */
  async _restoreVehicleTypes() {
    const actors = [...game.actors];
    for (const scene of game.scenes) for (const t of scene.tokens) if (!t.actorLink && t.actor) actors.push(t.actor);
    const cars = actors.filter(a => a.type === 'vehicle' && a.system?.vehicleType === 'car');
    if (!cars.length) return 0;
    const entries = [];
    for (const pack of game.packs) {
      if (pack.documentName !== 'Actor' || pack.metadata?.packageName !== SYSTEM) continue;
      const index = PackRepair.usable(await pack.getIndex({ fields: ['system.vehicleType', 'system.bookPage'] }));
      for (const e of index) {
        if (e.type === 'vehicle') entries.push({ uuid: e.uuid, name: e.name, bookPage: e.system?.bookPage, type: e.system?.vehicleType });
      }
    }
    let n = 0;
    for (const actor of cars) {
      const type = VehicleTypes.restoredType(actor, entries);
      if (!type) continue;
      await actor.update({ 'system.vehicleType': type });
      console.log(`SR3E | 0.10.0: ${actor.name} — car back to ${type}`);
      n++;
    }
    return n;
  },

  /**
   * TODO 345 — carry out `CharacterFolders.plan` on this world. Returns how many things changed (0 when none).
   * Foundry-side only: the decision is the pure plan.
   */
  async _fixCharacterFolders() {
    if (!game.packs.get(CHAR_PACK)) return 0;
    const KEY = 'compendiumConfiguration';
    const cfg = foundry.utils.deepClone(game.settings.get('core', KEY) ?? {});
    const comp = game.folders.filter(f => f.type === 'Compendium');
    const folders = comp.map(f => ({ id: f.id, name: f.name, parentId: f.folder?.id ?? null,
      packs: game.packs.filter(p => p.collection !== CHAR_PACK && p.folder?.id === f.id).length,
      children: comp.filter(c => c.folder?.id === f.id).length }));
    const plan = CharacterFolders.plan({ current: cfg[CHAR_PACK]?.folder ?? null, folders });
    if (!plan) return 0;
    let n = 0;
    let to = plan.moveTo;
    if (plan.create) {
      const made = await Folder.create({ name: plan.create.name, type: 'Compendium', sorting: 'a', folder: plan.create.parentId });
      to = made.id; n++;
    }
    if (to) {
      cfg[CHAR_PACK] = { ...(cfg[CHAR_PACK] ?? {}), folder: to };
      await game.settings.set('core', KEY, cfg);
      n++;
    }
    if (plan.deletes.length) { await Folder.deleteDocuments(plan.deletes); n += plan.deletes.length; }
    console.log(`SR3E | 0.10.0: Characters pack folder — ${n} change(s)`, plan);
    return n;
  },

  /** Exposed for tests. */
  _migrations: MIGRATIONS,
  _fillBlank,
  _patchItemsByName,
};
