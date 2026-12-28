import { WeaponSkill } from '../data/weapon-skill.mjs';
import { PoolBadge } from '../data/pool-badge.mjs';
import { MultiCast } from '../data/multi-cast.mjs';
import { TakeAim } from '../data/take-aim.mjs';
import { vcrLevel as vcrLevelOf } from '../data/item-rating.mjs';
import { Geasa } from '../data/geasa.mjs';
import { Centering } from '../data/metamagic.mjs';
import { CyberCapacity } from '../data/cyber-capacity.mjs';
import { Rigging } from '../data/rigging.mjs';
import { AstralPerception } from '../data/astral-perception.mjs';
import { LaserSight } from '../data/laser-sight.mjs';
import { Movement } from '../data/movement.mjs';
import { InvisibilityRules } from '../data/invisibility.mjs';
import { PrimaryDrone } from '../data/primary-drone.mjs';
import { VehicleArmor } from '../data/vehicle-armor.mjs';
import { AmmoStock } from '../data/ammo-stock.mjs';
import { Rocket } from '../data/rocket.mjs';
import { SpiritAttack } from '../data/spirit-attack.mjs';
import { VehicleSpell } from '../data/vehicle-spell.mjs';
import { Shotgun, CHOKE_MIN, CHOKE_MAX } from '../data/shotgun.mjs';
import { IntegralRC } from '../data/integral-rc.mjs';
import { WeaponAccessories } from '../data/weapon-accessories.mjs';
import { ItemMods } from '../data/item-mods.mjs';
import { ModRemoval } from '../data/mod-removal.mjs';
import { Magnification } from '../data/magnification.mjs';
import { PhaseTargets } from '../data/phase-targets.mjs';
import { Blast } from '../data/blast.mjs';
import { AreaEffect } from '../data/area-effect.mjs';
import { MiniGrenade } from '../data/mini-grenade.mjs';
import { SpellLimits } from '../data/spell-limits.mjs';
import { DetectionSpells } from '../data/detection-spells.mjs';
import { SpellResult } from '../data/spell-result.mjs';
import { SR3EDetection } from '../SR3EDetection.js';
import { WillingTarget } from '../data/willing-target.mjs';
import { SpellTarget } from '../data/spell-target.mjs';
import { RangeBands } from '../data/range-bands.mjs';
import { VehicleMounts } from '../data/vehicle-mounts.mjs';
import { VehicleWeaponRecoil } from '../data/vehicle-weapon-recoil.mjs';
import { Gyro } from '../data/gyro.mjs';
import { OffRoad } from '../data/off-road.mjs';
import { vehicleStat } from '../data/vehicle-mods.mjs';
import { Fling } from '../data/fling.mjs';
import { ThrownWeapons } from '../data/thrown-weapons.mjs';
import { SlingLauncher } from '../data/sling-launcher.mjs';
import { WeaponDamage } from '../data/weapon-damage.mjs';
import { Clout } from '../data/clout.mjs';
import { PermanentSpell } from '../data/permanent-spell.mjs';
import { Hands } from '../data/hands.mjs';
import { TwoWeapon } from '../data/two-weapon.mjs';
import { SpellPoolCap } from '../data/spell-pool-cap.mjs';
import { SkillRules } from '../data/skill-rules.mjs';
import { ActorRef, actorFrom, actorRef, tokenRows } from '../data/actor-ref.mjs';
import { Foci } from '../data/foci.mjs';
import { SpellPerTarget } from '../data/spell-per-target.mjs';
import { WuFa } from '../data/wu-fa.mjs';

export class SR3EItem extends Item {

  /**
   * Foundry v13/v14: DocumentStatsField._shimData() installs a deprecated getter on
   * source.flags.exportSource before migrateData runs. When _addDataFieldMigration
   * then calls hasProperty(source, "flags.exportSource"), that getter fires and logs
   * a compatibility warning — even for fresh documents that never had exportSource data.
   * We pre-empt this by removing the shim getter (or migrating real data) ourselves
   * on the raw source object before super can trigger it.
   * @override
   */
  static migrateData(source) {
    if ( source.flags ) {
      const desc = Object.getOwnPropertyDescriptor(source.flags, "exportSource");
      if ( desc?.get ) {
        // Shim getter installed by _shimData — remove it so hasProperty returns false cleanly.
        delete source.flags.exportSource;
      } else if ( desc?.value !== undefined ) {
        // Real pre-v13 data: migrate to _stats ourselves on the plain object.
        source._stats ??= {};
        source._stats.exportSource = {
          worldId:       source.flags.exportSource?.world ?? null,
          uuid:          null,
          coreVersion:   source.flags.exportSource?.coreVersion ?? null,
          systemId:      source.flags.exportSource?.system ?? null,
          systemVersion: source.flags.exportSource?.systemVersion ?? null,
        };
        delete source.flags.exportSource;
      }
    }
    return super.migrateData(source);
  }

  /** @override */
  prepareData() {
    super.prepareData();
    
    if (this.type === 'skill') {
      this._prepareSkill();
    }
  }

  /**
   * Prepare skill data
   * @private
   */
  _prepareSkill() {
    const s = this.system;
    const actor = this.actor;
    
    if (!actor) return;
    
    const attrKey   = s.linkedAttribute || 'quickness';
    const isLan     = attrKey === 'lan';
    const attrValue = isLan ? 0 : (actor.system.attributes?.[attrKey]?.value ?? 0);

    let basePool = s.rating || 0;
    if (s.specialisation && basePool > 0) basePool += 2;

    s.dicePool        = basePool;
    // Category-derived (see _skillTypeOf) — a stored skillType of 'active' may just be
    // the schema default on a skill that was created without the field being set.
    s.canDefault      = !isLan && SR3EItem._skillTypeOf(this) !== 'language';
    // SR3: defaulting to an attribute uses the FULL attribute (TN +4, no pool dice).
    s.defaultingPool  = s.canDefault ? Math.max(1, attrValue) : 0;
    s.skillRating     = s.rating || 0;
    s.attributeValue  = attrValue;
    s.specializationBonus = (s.specialisation && s.rating > 0) ? 2 : 0;
  }

  /**
   * Roll a skill test
   */
  async rollSkill(tn = 4, options = {}) {
    const actor = this.actor;
    game.sr3e.SR3EActionLedger?.begin(actor);   // snapshot for the GM's undo (TODO 48)
    if (!actor) {
      ui.notifications.warn('This skill is not owned by an actor.');
      return null;
    }
    
    const s = this.system;
    const isDefaulting = !s.rating || s.rating === 0;

    if (isDefaulting && !s.canDefault) {
      ui.notifications.warn(`${this.name} cannot be defaulted.`);
      return null;
    }

    let pool;
    let label   = `${this.name}`;
    let defTnMod = 0;

    if (isDefaulting) {
      // SR3 Default Table — let the user choose specialization / skill / attribute.
      const def = await SR3EItem.promptDefaultChoice(actor, {
        linkedAttr: s.linkedAttribute,
        message:    `No <strong>${this.name}</strong> skill — choose how to default:`,
      });
      if (!def) return null;   // cancelled
      pool     = def.pool;
      defTnMod = def.tnMod;
      label   += ` — ${def.label}`;
    } else if (options.pool != null) {
      // Caller-supplied pool — already includes any bonus dice (see
      // SR3EActorSheet._promptSkillRollOptions). Adding them again here would double-count.
      pool   = Math.max(1, options.pool);
      label += s.specialisation
        ? ` ${s.skillRating} (${s.skillRating + 2}) — ${s.specialisation}`
        : ` (Rating ${s.skillRating} = ${pool} dice)`;
    } else {
      // Rolling the skill directly off the item: build the pool here, bonus dice included.
      const bonusDice = SR3EItem._skillBonusDice(actor, this);
      pool   = Math.max(1, (s.skillRating ?? 0) + bonusDice);
      const bonusNote = bonusDice ? ` +${bonusDice}` : '';
      label += s.specialisation
        ? ` ${s.skillRating}${bonusNote} (${s.skillRating + bonusDice + 2}) — ${s.specialisation}`
        : ` (Rating ${s.skillRating}${bonusNote} = ${pool} dice)`;
    }

    if (pool < 1) {
      ui.notifications.warn(`No dice pool available for ${this.name}`);
      return null;
    }

    // TN modifier from defaulting is baked in here.
    game.sr3e.SR3EActionLedger?.charge(actor, 'useSkill', this.name);   // Use Skill — Complex, SR3 p.108 (TODO 48)
    // A Magical Skill takes the broken-geas penalty (MitS p.33, TODO 228).
    // ⚖ The skill, for Aptitude, Incompetence and the Social, Computer and Active/Knowledge Edges and Flaws (SRComp, TODO 432).
    const next = { pool, tn: tn + defTnMod, label, options: { ...options, magicalSkill: Geasa.appliesToCategory(this.system.category),
      skillName: this.name, skillCategory: this.system.category, skillType: SR3EItem._skillTypeOf(this), defaulting: isDefaulting } };
    const magical = next.options.magicalSkill;
    /* Centering (MitS pp.72-74, TODO 379): magicians center Magical Skills, adepts the areas they learned. */
    const Meta = game.sr3e.SR3EMetamagic;
    const adept = actor.system.magicType === 'Adept';
    const covered = !/^centering/i.test(this.name) && (adept
      ? Centering.adeptCovers(actor.system.metamagic, { name: this.name, category: this.system.category })
      : magical && Meta?.knows(actor, 'centering'));
    if (!covered) return actor.rollPool(next.pool, next.tn, next.label, next.options);
    const shift = options.skipWoundMod ? 0 : game.sr3e.SR3EActor.spellTNShift(actor);
    const testTN = next.tn + shift;
    return Meta.rollCentered(actor, next, { uses: adept ? ['adept', 'success', 'penalty'] : ['success', 'penalty'], testTN, baseTN: 4 + defTnMod });
  }

  /**
 * Roll a weapon attack with specialization bonus
 */
/**
   * Parse a damage code string (e.g. "9M", "12S Stun", "6L") into its components.
   * Returns { power, level, isStun } or null if unparseable.
   */
  /**
   * Melee attack — opposed test flow.
   * Attacker clicks weapon → selects target → boxing card → both roll → compare → soak.
   */
  async rollMelee() {
    if (!this.actor) { ui.notifications.warn('No actor for this weapon.'); return null; }
    return SR3EItem.rollMeleeAttack(this.actor, this);
  }

  /**
   * Synthetic "Unarmed Combat" attacker weapon (bare fists): (STR)M Stun, reach 0, UNA.
   * Not a real inventory item — used to launch an unarmed attack from the sheet or canvas.
   */
  /**
   * A weapon must be ready before it can be used (SR3 p.107, TODO 47). Called at the top of the
   * attack flows. Returns 'ready' (already, or readied now), 'anyway' (the GM waves it through), or
   * null (cancelled, or a Quick Draw roll was posted — its card fires the weapon if it clears).
   * ⚠ Warns and offers; never refuses (minimal guardrails). Readying charges Ready Weapon (Simple).
   */
  static async _ensureReady(actor, item) {
    const RW = game.sr3e.ReadyWeapon;
    if (!item || item._unarmed || RW.isReady(item)) return 'ready';
    const quick = RW.canQuickDraw(item);
    // Two pistols or SMGs may be quick-drawn together, +2 to each test (p.107, TODO 49).
    const mate  = quick ? Hands.quickDrawPartner(actor.items ?? [], item, i => RW.isReady(i), i => RW.canQuickDraw(i)) : null;
    let choice = null;
    await foundry.applications.api.DialogV2.wait({
      window: { title: `${item.name} is not ready` },
      content: `<p><strong>${item.name}</strong> is holstered, sheathed or put away — <em>"A weapon must be
        ready before it can be used"</em> (SR3 p.107).</p>
        ${quick ? `<label style="display:block;margin-top:6px"><input type="checkbox" id="sr-qd-holster" checked/>
          In a proper holster (otherwise +2 to the Quick Draw test)</label>` : ''}
        ${mate ? `<label style="display:block;margin-top:6px"><input type="checkbox" id="sr-qd-both"/>
          Draw <strong>${foundry.utils.escapeHTML(mate.name)}</strong> too — +2 to each test (SR3 p.107)</label>` : ''}`,
      buttons: [
        { label: '✋ Ready it (Simple Action)', action: 'ready', default: true, callback: () => { choice = { how: 'ready' }; } },
        ...(quick ? [{ label: '⚡ Quick Draw — Reaction (4)', action: 'quick',
          callback: (_e, _b, d) => { choice = { how: 'quick', holstered: !!d.element.querySelector('#sr-qd-holster')?.checked,
            both: !!d.element.querySelector('#sr-qd-both')?.checked }; } }] : []),
        { label: 'Attack anyway', action: 'anyway', callback: () => { choice = { how: 'anyway' }; } },
        { label: 'Cancel', action: 'cancel' },
      ],
    });
    if (!choice) return null;
    if (choice.how === 'anyway') return 'anyway';
    if (choice.how === 'ready') {
      await item.update(RW.readyUpdate(item, actor.system.attributes?.quickness?.value));
      game.sr3e.SR3EActionLedger?.charge(actor, 'readyWeapon', item.name);
      return 'ready';
    }
    // Quick Draw: draw AND fire in one Simple Action, on one success at Reaction (4) (+2 unholstered).
    const two  = !!(choice.both && mate);
    const tn   = RW.quickDrawTN({ holstered: choice.holstered, two });
    const pool = actor.system.attributes?.reaction?.value ?? 1;
    game.sr3e.SR3EActionLedger?.charge(actor, 'quickDraw', two ? `${item.name} + ${mate.name}` : item.name);
    // One Reaction Test PER weapon, each at +2 when two are drawn; the one that clears may fire, the other cannot (p.107).
    for (const gun of two ? [item, mate] : [item]) {
      await game.sr3e.SR3EActor.rollThen(actor, pool, tn, {
        label: `⚡ ${actor.name} — Quick Draw ${gun.name}: Reaction (${tn})`,
        followUp: { kind: 'quickDraw', ctx: { actorId: actorRef(actor), itemId: gun.id, tn } },
      });
    }
    return null;
  }

  /** Quick Draw's outcome, after any 💥 — one success clears the weapon (p.107). */
  static async _quickDrawRolled(ctx, res) {
    const actor = actorFrom(ctx.actorId);
    const item  = actor?.items.get(ctx.itemId);
    if (!actor || !item) return;
    const cleared = game.sr3e.ReadyWeapon.quickDrawCleared(res?.successes);
    if (cleared) await item.update({ 'system.ready': true });
    const pay = JSON.stringify({ actorId: actorRef(actor), itemId: item.id }).replace(/'/g, '&#39;');
    await ChatMessage.create({
      speaker: ChatMessage.getSpeaker({ actor }),
      content: `<div class="sr-roll-card">
        <div class="sr-roll-header">⚡ ${actor.name} — Quick Draw ${item.name}</div>
        <div class="sr-roll-result" style="color:var(${cleared ? '--sr-green' : '--sr-red'})">${res?.successes ?? 0} success${res?.successes === 1 ? '' : 'es'} vs ${ctx.tn} —
          ${cleared ? 'drawn. Fire it now, in the same action.' : 'fumbled — it cannot be fired this Combat Phase (SR3 p.107).'}</div>
        ${cleared ? `<div class="sr-roll-meta">Only a Simple Action shot — no full auto.</div>
          <button type="button" class="sr-quickdraw-fire-btn" data-payload='${pay}'>🎯 Fire ${item.name}</button>` : ''}
      </div>`,
      style: CONST.CHAT_MESSAGE_STYLES.OTHER,
    });
  }

  /** The character's skill item for a weapon skill (`data/weapon-skill.mjs`). An Off-Hand skill never serves a main weapon. */
  static weaponSkill(actor, skillName) {
    const items = [...actor.items].filter(i => !TwoWeapon.isOffHandSkill(i.name));
    return WeaponSkill.find(items, skillName, Object.values(SR3EItem.WEAPON_SKILL_MAP).map(w => w.skill));
  }

  /** The Take Aim cap with this weapon: half the skill, or its specialisation where it applies (SR3 p.107). */
  static maxAim(actor, weapon) {
    const name  = weapon._getWeaponSkill();
    const skill = SR3EItem.weaponSkill(actor, name);
    const base  = skill?.system?.skillRating ?? 0;
    const spec  = String(skill?.system?.specialisation ?? '').toLowerCase();
    const applies = spec && weapon.name.toLowerCase().includes(spec);
    return TakeAim.max(base, applies ? base + 2 : null);
  }

  /** 🎯 Take Aim from the sheet (TODO 341): a Simple Action, held on the character until something ends it. */
  static async takeAim(actor, weapon) {
    const ledger = game.sr3e.SR3EActionLedger;
    const max = SR3EItem.maxAim(actor, weapon);
    const { aim, added } = TakeAim.add(actor.system.aim, weapon.id, ledger?.phaseOf(actor) ?? '', max);
    if (!added) {
      ui.notifications.warn(`${actor.name} cannot aim ${weapon.name} further — the most is ${max} (½ skill or specialisation, SR3 p.107).`);
      return;
    }
    if (!game.sr3e.ReadyWeapon.isReady(weapon)) {
      ui.notifications.warn(`${weapon.name} is not ready — Take Aim needs a ready weapon (SR3 p.107). Counted anyway.`);
    }
    ledger?.begin(actor);   // its own snapshot for the GM's undo
    await actor.update({ 'system.aim': aim });
    await ledger?.charge(actor, 'takeAim', `Take Aim — ${weapon.name} (${aim.points} of ${max})`);
  }

  /**
   * A shot uses the aim up (TODO 341): clear what was held, then charge any Take Aims declared on the
   * dialog that had not been taken yet. ⚠ Called BEFORE Combat Pool is spent, so the pool hook does
   * not report as lost an aim this shot has already used.
   */
  static async _spendAim(actor, weapon, newActions) {
    const ledger = game.sr3e.SR3EActionLedger;
    await ledger?.dropAim(actor);
    for (let i = 0; i < newActions; i++) await ledger?.charge(actor, 'takeAim', `Take Aim — ${weapon.name}`);
  }

  /** The dialog row for Take Aim, shared by the single-target and area dialogs. */
  static _aimRow({ held = 0, max = 0, spans = false } = {}) {
    return `
      <div style="margin-bottom:10px">
        <label>Take Aim (−1 TN each):
          <input type="number" id="sr-aim" value="${Math.min(held, max)}" min="0" max="${max}"
                 style="width:50px;margin-left:8px" ${max === 0 ? 'disabled' : ''}/>
        </label>
        <span style="font-size:10px;color:var(--sr-muted);margin-left:6px">
          1 Simple Action each${max > 0
            ? ` · max <strong>${max}</strong> (½ skill or specialisation — SR3 p.107)`
            : ' · no skill with this weapon, so no aiming'}${held ? ` · <strong>${held}</strong> already taken` : ''}.
        </span>
        ${spans ? `
        <div style="font-size:10px;color:var(--sr-amber);margin-top:2px">
          ⚠ Aimed over more than one Combat Phase: spending <em>any</em> pool dice loses it (SR3 p.107).
          <label style="margin-left:6px"><input type="checkbox" id="sr-aim-keep"/> keep it anyway</label>
        </div>` : ''}
      </div>`;
  }

  static _unarmedWeapon(actor = null) {
    const own = SpiritAttack.of(actor);   // a spirit's printed attack, not a punch (SR3 p.265)
    if (own?.damage) {
      return { id: 'unarmed', name: 'Natural attack', type: 'melee', _unarmed: true, _killingHands: null,
        system: { damage: own.damage, reach: own.reach, category: 'UNA' } };
    }
    return {
      id:       'unarmed',
      name:     'Unarmed Combat',
      type:     'melee',
      _unarmed: true,
      system:   { damage: '(STR)M Stun', reach: 0, category: 'UNA' },
      // The Killing Hands level this actor owns, or null. Carried on the synthetic weapon so
      // the melee flow can OFFER it; it is never applied automatically — see below.
      _killingHands: actor?.system?.derived?.killingHands ?? null,
    };
  }

  /**
   * Apply Killing Hands to an unarmed damage code · *SR3 p.170*
   *
   * > "Normal unarmed attacks do (Strength)M Stun Damage. This power uses magic to turn
   * > unarmed attacks into lethal, physical damage. When using Unarmed Combat and Killing
   * > Hands you may do normal stun damage, or physical damage as purchased. The use of
   * > Killing Hands must be declared with the Unarmed Combat attack."
   *
   * ⚠ **Declared, never automatic.** "You MAY do normal stun damage, or physical damage as
   * purchased" is a choice made per attack, and "must be declared" settles when. An adept who
   * wants to subdue someone still punches for Stun, so applying this from the sheet would
   * take away the decision the rule exists to create.
   *
   * ⚠ **The level REPLACES the base, it does not stage it.** Killing Hands (Light) on a
   * (STR)M punch is (STR)L Physical — worse in level and better in kind. Reading it as a
   * stage-up would make the cheapest tier a straight upgrade.
   *
   * Two further clauses have no flow to attach to and are stated on the card instead: it
   * bypasses Immunity to Normal Weapons, and it works in astral combat when the adept is
   * perceiving astrally.
   */
  static killingHandsDamage(baseCode, level) {
    const lvl = String(level ?? '').toUpperCase();
    if (!'LMSD'.includes(lvl) || !lvl) return baseCode;
    const parsed = /^\s*([^\s]+?)([LMSD])\b/.exec(String(baseCode ?? ''));
    if (!parsed) return baseCode;
    // Power is unchanged — only the level, and the track.
    return `${parsed[1]}${lvl}`;
  }

  /**
   * Melee opposed-test flow for an attacker actor + attacker weapon (a real melee Item OR a
   * synthetic object like _unarmedWeapon). Select target → adjacency warn → boxing card.
   */
  static async rollMeleeAttack(actor, atkWeapon, { intercept = false } = {}) {
    if (!actor || !atkWeapon) return null;
    game.sr3e.SR3EActionLedger?.begin(actor);   // snapshot for the GM's undo (TODO 48)
    if (!(await SR3EItem._ensureReady(actor, atkWeapon))) return null;   // p.107 — TODO 47

    // Parse attacker damage code (resolve STR against attacker)
    const rawDamage  = atkWeapon.system?.damage || '';
    const damageBase = SR3EItem.parseDamageCode(rawDamage, actor);
    if (!damageBase) {
      ui.notifications.warn(`${atkWeapon.name} has no damage code set (e.g. 6M or (STR+2)M).`);
      return null;
    }

    if (SpiritAttack.of(actor)?.powersOnly) ui.notifications.warn(`${actor.name} has no physical attack in the book, only powers (SR3 pp.266-267).`);

    // Select target
    const targetActor = await SR3EItem._promptTarget(actor);
    if (!targetActor) return null;

    // Melee reaches adjacent squares only — warn (don't block) if the target is further.
    // Reach affects TN (below), not range.
    const atkTok = actor.getActiveTokens?.()[0] ?? null;
    const tgtTok = targetActor.getActiveTokens?.()[0] ?? null;
    if (atkTok && tgtTok && !SR3EItem._tokensAdjacent(atkTok, tgtTok)) {
      const dM = SR3EItem._measureDistance(atkTok, tgtTok);
      ui.notifications.warn(`${targetActor.name} is ${dM != null ? `${Math.round(dM)}m away` : 'not adjacent'} — out of reach for a melee attack.`);
    }

    // Get defender's equipped melee weapon, fall back to unarmed, then bare hands
    const defWeapon = SR3EItem._getEquippedMelee(targetActor);

    // Build rich pool info for both sides
    const atkInfo  = SR3EItem._buildMeleePoolInfo(actor, atkWeapon);
    const defInfo  = SR3EItem._buildMeleePoolInfo(targetActor, defWeapon);
    // Weapon Reach plus a troll's natural Reach (p.121) — absolute, per fighter; the
    // differential below is taken from the pair, so troll-vs-troll still cancels.
    const atkR     = game.sr3e.SR3EActor.meleeReach(atkWeapon, actor);
    const defR     = game.sr3e.SR3EActor.meleeReach(defWeapon, targetActor);
    const atkReach = atkR.total;
    const defReach = defR.total;

    // Surprise (SR3 p.109, TODO 440): warns, never refuses. The boxing card is where both sides put in Combat Pool.
    const surpriseNotes = [game.sr3e.SR3ESurprise?.warnAction(actor, targetActor), game.sr3e.SR3ESurprise?.defenceNote(targetActor, actor)].filter(Boolean);

    // SR3 Default Table — either side may lack the skill. Prompt each defaulter
    // (attacker first, then defender) and patch their pool info / TN modifier.
    const _applyMeleeDefault = async (info, dActor, who, weapon) => {
      if (!info.isDefault) return true;
      // Name the WEAPON and the skill it actually needs (TODO 45).
      //
      // This message used to be the fixed string "has no Unarmed Combat / Martial Arts
      // skill" no matter what was being wielded. It masked TODO 46 for two days: a player
      // holding a pole arm saw an unarmed-skill complaint and reasonably concluded the
      // skill lookup was broken, when the real fault was that nothing was equipped and
      // `_getEquippedMelee` had fallen through to Bare Hands. Naming the weapon makes that
      // visible in the prompt itself — "Bare Hands needs…" is instantly recognisable as
      // wrong to someone who thinks they are holding a pole arm.
      //
      // `requiredSkill` / `unarmedContext` come from _buildMeleePoolInfo, which is what
      // actually performed the lookup — so the wording cannot drift from the rule. Read
      // before the lines below overwrite `skillName` with the chosen default's label.
      const needed   = info.requiredSkill ?? info.skillName;
      const unarmed  = info.unarmedContext === true;
      const def = await SR3EItem.promptDefaultChoice(dActor, {
        linkedAttr: 'strength',
        title:      `Defaulting — ${dActor.name} (${who})`,
        message:    `${weapon?.name ?? 'This weapon'} needs `
                  + `${unarmed ? 'Unarmed Combat / Martial Arts' : needed}, `
                  + `which ${dActor.name} does not have — choose how to default:`,
      });
      if (!def) return false;   // cancelled → abort the whole attack
      info.skillDice    = def.pool;
      info.skillName    = def.label;
      info.defaultTnMod = def.tnMod;
      info.availPool    = Math.min(dActor.system.derived?.availableCombatPool ?? 0, def.poolCap);
      return true;
    };
    if (!await _applyMeleeDefault(atkInfo, actor, 'attacker', atkWeapon))       return null;
    if (!await _applyMeleeDefault(defInfo, targetActor, 'defender', defWeapon)) return null;

    // Called shot (SR3 p.114) — attacker only; +4 TN to stage damage up one level or aim
    // at a sub-component. Cancelling aborts the attack.
    // An Interception (SR3 p.108, TODO 390) is a free attack at TN 4: nothing to declare, no called shot.
    const calledShot = intercept
      ? { calledShot: 'none', calledShotTarget: '', tnMod: 0, charging: false, killingHands: null, bladePair: false, secondary: null }
      : await SR3EItem._promptCalledShot(actor, atkWeapon);
    if (!calledShot) return null;

    // Two weapons (CC p.96, TODO 375): the attacker's off hand adds dice; damage and Reach stay the primary's.
    const second = calledShot.secondary ? actor.items.get(calledShot.secondary) : null;
    if (second) {
      const off = SR3EItem.twoWeaponDice(actor, second);
      Object.assign(atkInfo, TwoWeapon.applyOffHand(atkInfo, off), {
        twoWeapon: { name: second.name, dice: off.dice, source: off.source },
      });
    }

    // The passer is taken as in Full Defense (p.108 → p.123). Offered, never applied: the Combat Pool it commits is theirs.
    if (intercept && !targetActor.system?.fullDefense) {
      const fd = await foundry.applications.api.DialogV2.confirm({
        window: { title: 'Interception — Full Defense' },
        content: `<p>${Movement.interception(true).note}</p><p>Declare Full Defense for <strong>${foundry.utils.escapeHTML(targetActor.name)}</strong> now?
          (No: the exchange runs as an ordinary defence.)</p>`,
      });
      if (fd === null) return null;   // Esc or ✕ stops the interception; No runs it as an ordinary defence
      if (fd) await targetActor.toggleFullDefense();
    }

    // ── Reach, and the election the longer-reach fighter is entitled to ──────────
    //
    // p.121: "Calculate the DIFFERENCE between the Reach Ratings of opponents. The
    // character with the longer (higher) Reach CAN CHOOSE to apply this number as either a
    // negative target number modifier to his attack test OR as a positive modifier to his
    // opponent's target number."
    //
    // The two are the same magnitude but not the same choice — the book gives the reason:
    // "beat the opponent's defenses" versus "make himself harder to hit". Against a
    // low-skill, high-pool opponent you want the penalty on them; when you simply need to
    // land the blow, you want the bonus on you.
    //
    // ⚠ Reach is a DIFFERENTIAL. Equal reach cancels and neither side benefits — two
    // staff-wielders both roll against 4, not against 2. Each side subtracting its own
    // reach was an old bug: the GAP came out right, which is why it survived play, but the
    // absolute level did not and armed-vs-armed melee was far bloodier than intended.
    //
    // Base TNs below therefore carry NO reach at all. It is applied from the holder's
    // election, which lives in that fighter's own corner of the card and defaults to the
    // self-bonus (what the system did unconditionally before).
    const reachDiff   = Math.abs(atkReach - defReach);
    const reachHolder = reachDiff === 0 ? null : (atkReach > defReach ? 'attacker' : 'defender');

    /* Killing Hands rewrites the attacker's damage code · SR3 p.170 (TODO 67).
     *
     * ⚠ Applied AFTER the declaration, not at parse time, and it replaces the level rather
     * than staging it — (STR)M Stun becomes (STR)L/M/S/D **Physical** at the purchased tier.
     * `parseDamageCode` is re-run so the Stun flag drops out of the parsed result too;
     * rewriting only the string would leave `isStun` true and send a lethal punch to the
     * Stun track.
     */
    const khDeclared = calledShot.killingHands ?? null;
    let   atkRaw     = khDeclared ? SR3EItem.killingHandsDamage(rawDamage, khDeclared) : rawDamage;
    let   atkDamage  = khDeclared ? SR3EItem.parseDamageCode(atkRaw, actor) : damageBase;
    // Matched implant blades (p.121): +½ Strength to Power, for whichever fighter holds the pair. The attacker's box is
    // in the called-shot dialog; the defender gets it automatically — its card says so.
    const _bladeBonus = (fighter, weapon) => Hands.isImplantBlade(weapon) && Hands.hasBladePair(fighter.items ?? [])
      ? Hands.bladePairBonus(fighter.system?.attributes?.strength?.value) : 0;
    const _withPower = (code, base, extra) => {
      if (!extra || !base) return { code, base };
      const b = { ...base, power: base.power + extra };
      return { code: `${b.power}${b.level}${b.isStun ? ' Stun' : ''}`, base: b };
    };
    const _atkPair = calledShot.bladePair ? _bladeBonus(actor, atkWeapon) : 0;
    if (_atkPair) { const w = _withPower(atkRaw, atkDamage, _atkPair); atkRaw = w.code; atkDamage = w.base; }
    const _defPair = _bladeBonus(targetActor, defWeapon);
    let _defDamageBase = defWeapon ? SR3EItem.parseDamageCode(defWeapon.system?.damage ?? '', targetActor) : null;
    let _defRawDamage  = defWeapon?.system?.damage ?? '';
    if (_defPair) { const w = _withPower(_defRawDamage, _defDamageBase, _defPair); _defRawDamage = w.code; _defDamageBase = w.base; }
    if (_atkPair || _defPair) {
      ui.notifications.info(`Matched implant blades (SR3 p.121): ${[_atkPair ? `${actor.name} +${_atkPair} Power` : '', _defPair ? `${targetActor.name} +${_defPair} Power` : ''].filter(Boolean).join(', ')}.`);
    }

    // Each fighter's OWN wounds raise their own TN — the Melee Modifiers Table's "Character is
    // wounded" row (p.123). The card rolls through `_rollWave`, so nothing else adds them (F3).
    // Sustained spells likewise: +2 each on "all tests" (p.178), and nothing else adds them here.
    const A         = game.sr3e.SR3EActor;
    // A gyro harness adds +4 to its wearer's melee TNs (p.282, TODO 18) — folded in with the wound.
    const atkWound  = A.woundTN(actor) + A.gyroMeleeTN(actor);
    const defWound  = A.woundTN(targetActor) + A.gyroMeleeTN(targetActor);
    const atkSust   = A.standingTN(actor);
    const defSust   = A.standingTN(targetActor);
    const atkPerc   = AstralPerception.mundaneTN(actor.system);   // SR3 p.172 (TODO 373)
    const defPerc   = AstralPerception.mundaneTN(targetActor.system);
    const atkRas    = game.sr3e.SR3EOrthoAsist.ras(actor);        // a jacked-in decker's RAS override (Matrix p.19)
    const defRas    = game.sr3e.SR3EOrthoAsist.ras(targetActor);
    const baseAtkTN = Math.max(2, 4 + (atkInfo.defaultTnMod ?? 0) + (calledShot.tnMod ?? 0) + atkWound + atkSust + atkPerc + atkRas.mod);
    const baseDefTN = Math.max(2, 4 + (defInfo.defaultTnMod ?? 0) + defWound + defSust + defPerc + defRas.mod);
    const woundNote = [atkWound && `${actor.name} wounded +${atkWound}`, defWound && `${targetActor.name} wounded +${defWound}`,
      atkSust && `${actor.name}: ${A.standingNote(actor)}`, defSust && `${targetActor.name}: ${A.standingNote(targetActor)}`,
      atkPerc && `${actor.name}: ${AstralPerception.note(actor.system)}`, defPerc && `${targetActor.name}: ${AstralPerception.note(targetActor.system)}`,
      atkRas.mod && `${actor.name}: ${atkRas.note}`, defRas.mod && `${targetActor.name}: ${defRas.note}`]
      .filter(Boolean).join(' · ');

    // Default election: the holder takes the bonus themselves.
    const dfltAtkTN = Math.max(2, baseAtkTN - (reachHolder === 'attacker' ? reachDiff : 0));
    const dfltDefTN = Math.max(2, baseDefTN - (reachHolder === 'defender' ? reachDiff : 0));

    // ── The GM sets both target numbers ─────────────────────────────────────────
    // Relayed, so the window opens on the GM rather than on whoever swung. Cancelling
    // aborts the exchange before any card is posted.
    // What each fighter's eyes are (TODO 99) and the detection behind it, for the GM window's
    // per-fighter vision rows (TODO 36). Built HERE, because the negotiate payload carries
    // names rather than actors. `detectVision`'s result is plain data, so it travels as is.
    const { detectVision, visionReminder } = await import('../SR3ECombatModifiers.js');
    const atkVis = detectVision(actor);
    const defVis = detectVision(targetActor);
    // Who is lying down (TODO 245, p.123 "Opponent prone −2"): the core `prone` status on the actor or on
    // its token (an unlinked token keeps its own). Booleans travel; the GM window preselects its row.
    const { MeleeProne } = await import('../data/melee-prone.mjs');
    const atkProne = MeleeProne.isProne(actor, atkTok);
    const defProne = MeleeProne.isProne(targetActor, tgtTok);
    // Multiple targets, p.122: "+2 per additional target struck in that Combat Phase". Who this attacker
    // already engaged is the same per-phase record the fire dialog reads (TODO 56.2); the GM window's
    // count is PREFILLED from it, never enforced.
    const _mPhase   = game.combat ? game.sr3e.SR3EActionLedger?.phase(game.combat) ?? 'none' : 'none';
    const _mKey     = tgtTok?.id ?? targetActor.id;
    const _mEngaged = PhaseTargets.current(actor.system.targetsThisPhase, _mPhase);
    const _mExtra   = intercept ? 0 : PhaseTargets.ordinal(_mEngaged, _mKey) - 1;   // an Interception takes no such modifier (p.108)
    // Another opponent in the same Complex Action (p.122, TODO 244) — charged nothing further below.
    const _mSameAction = !!game.combat?.started && PhaseTargets.sameMeleeAction(_mEngaged, _mKey);
    const gm = await game.sr3e.SR3EQuery.asGM('sr3e.melee.negotiate', {
      interception: intercept === true,
      multiPrefill: _mExtra,
      atkName:    actor.name,
      defName:    targetActor.name,
      // So the GM side can tell whether a player's character is in the fight (TODO 94).
      atkUuid:    actor.uuid,
      defUuid:    targetActor.uuid,
      atkVision:  visionReminder(actor.name, atkVis),
      defVision:  visionReminder(targetActor.name, defVis),
      atkVisionData: atkVis,
      defVisionData: defVis,
      sight:      game.sr3e.SR3ESenses?.attackSight?.(actor, targetActor) ?? null,   // TODO 325
      atkProne,
      defProne,
      // The declared movement (SR3 p.108, TODO 390) — the window preselects its movement row from these.
      atkMove:    actor.system?.movementMode ?? '',
      defMove:    targetActor.system?.movementMode ?? '',
      baseAtkTN:  dfltAtkTN,
      baseDefTN:  dfltDefTN,
      baseNote:   [reachHolder && `Reach ${reachDiff} to ${reachHolder === 'attacker' ? actor.name : targetActor.name}`, woundNote]
        .filter(Boolean).join(' · ') || null,
    }, { timeout: 300_000 });
    if (gm === null) return null;
    if (gm.adjudicated === false && _mExtra > 0) {
      // No window to prefill, so the flow applies the +2s itself (p.122) — the ranged SS shortcut's rule.
      gm.atkTN = Math.max(2, (Number(gm.atkTN) || 0) + 2 * _mExtra);
    }
    // Prone follows the same precedent (TODO 245): no window to preselect, so the flow applies the
    // p.123 −2 to whoever faces a prone opponent. With a window the GM's TNs already carry it.
    const _mProne = gm.adjudicated === false ? MeleeProne.side(atkProne, defProne) : null;
    if (_mProne) {
      const d = MeleeProne.deltas(_mProne);
      gm.atkTN = Math.max(2, (Number(gm.atkTN) || 0) + (intercept ? 0 : d.atk));
      gm.defTN = Math.max(2, (Number(gm.defTN) || 0) + d.def);
    }
    // Movement follows the same precedent (p.108, TODO 390): with no window the flow applies each fighter's declared mode itself.
    const _mMove = gm.adjudicated === false
      ? { atk: actor.system?.movementMode ?? '', def: targetActor.system?.movementMode ?? '', rough: false } : null;
    const _mMoveNote = _mMove ? Movement.meleeNote(_mMove, actor.name, targetActor.name) : '';
    if (_mMoveNote) {
      const d = Movement.meleeDeltas(_mMove);
      gm.atkTN = Math.max(2, (Number(gm.atkTN) || 0) + d.atk);
      gm.defTN = Math.max(2, (Number(gm.defTN) || 0) + d.def);
    }
    await actor.update({ 'system.targetsThisPhase': PhaseTargets.add(actor.system.targetsThisPhase, _mPhase, _mKey, tgtTok?.id ?? null, { melee: true }) });

    // Melee/Unarmed Attack — Complex, SR3 p.108 (TODO 48). The ATTACKER only: the defender's
    // half of the exchange is reactive and costs them nothing from their own phase. A further opponent
    // in the same phase is the SAME Complex Action (p.122, TODO 244): it used to be charged a second one.
    if (!_mSameAction && !intercept) game.sr3e.SR3EActionLedger?.charge(actor, 'meleeAttack', atkWeapon?.name ?? 'Unarmed');   // an Interception is free (p.108)

    await game.sr3e.SR3EActor.postMeleeCard({
      attackerActorId:  actorRef(actor),
      defenderActorId:  actorRef(targetActor),
      atkWeaponId:      atkWeapon.id,
      defWeaponId:      defWeapon?.id ?? null,
      atkWeaponName:    atkWeapon.name,
      defWeaponName:    defWeapon?.name ?? 'Bare Hands',
      atkRawDamage:     atkRaw,
      atkDamageBase:    atkDamage,
      // Declared per attack (p.170). Carried so the card can say so, and so the result can
      // note that it bypasses Immunity to Normal Weapons.
      killingHands:     khDeclared,
      // Multiple opponents, p.122 (TODO 244): the card says how, and when this IS a further opponent.
      multiOpponent:    game.combat?.started ? { sameAction: _mSameAction, ordinal: _mExtra + 1 } : null,
      // The Shock Glove's second code (SR3 p.276): the result card posts its own Resist button for it.
      atkExtraDamage:   atkWeapon?.system?.extraDamage ?? '',
      defExtraDamage:   defWeapon?.system?.extraDamage ?? '',
      defRawDamage:     _defRawDamage,
      defDamageBase:    _defDamageBase,
      atkReach,
      defReach,
      // The natural part of each Reach, so the card can show where the extra point came from.
      atkNaturalReach:  atkR.natural,
      defNaturalReach:  defR.natural,
      reachDiff,
      reachHolder,
      // The TNs as posted already carry the DEFAULT reach election (−N to the holder).
      // `handleMeleeRoll` moves it if the holder elects otherwise; it needs only
      // reachDiff/reachHolder above, so no separate "base" TN is carried.
      atkTN:            gm.atkTN,
      defTN:            gm.defTN,
      // Static wording by design: the window takes a number, not a reason.
      gmSituational:     Math.trunc(Number(gm.situational) || 0),
      gmSituationalSide: gm.situationalSide ?? null,
      gmSetTN:          gm.adjudicated === true,
      // Who was down when the flow applied prone ITSELF (no window, TODO 245) — the card says so.
      // Null whenever the GM window opened: the GM's TNs already carry it.
      autoProne:        _mProne,
      // Movement the flow applied itself (no window, p.108, TODO 390) · and an Interception's note (p.108).
      autoMoveNote:     _mMoveNote || null,
      surpriseNotes,                                  // TODO 440 — shown on the boxing card
      interception:     intercept === true,
      calledShot:       calledShot.calledShot,
      charging:         calledShot.charging === true,
      calledShotTarget: calledShot.calledShotTarget,
      atkInfo,
      defInfo,
    });
  }

  /**
   * Get the equipped melee weapon for an actor, or fall back to unarmed/bare hands.
   * Returns an item-like object or null for bare hands.
   */
  static _getEquippedMelee(actor) {
    const equippedId = actor.system.equippedMelee;
    if (equippedId) {
      const item = actor.items.get(equippedId);
      if (item) return item;
    }
    // Fall back to first unarmed/cyber item
    const unarmed = actor.items.find(i =>
      i.type === 'melee' &&
      ['CYB', 'UNA'].includes(i.system.category ?? '')
    );
    if (unarmed) return unarmed;
    if (SpiritAttack.of(actor)?.damage) return { ...SR3EItem._unarmedWeapon(actor), id: null };
    // Bare hands — synthesise a minimal object
    const str = actor.system.attributes?.strength?.value ?? 2;
    return {
      id:     null,
      name:   'Bare Hands',
      type:   'melee',
      system: {
        damage:   `${str}M Stun`,
        reach:    0,
        category: 'UNA',
      },
    };
  }

  /**
   * Bonus dice this actor gets on a specific skill, from any source — adept Improved
   * Ability, or cyberware/bioware that boosts one named skill.
   *
   * Reads the derived `skillBonusDice` map and nothing else. There is deliberately NO
   * `magicType === 'Adept'` check here: the map is only ever populated for actors who
   * qualify (see SR3EActor._prepareCharacter), so re-checking at the point of use could
   * only ever discard a bonus that derivation already decided was earned. That mismatch
   * was the original bug — the sheet read the map and showed the dice, while the roll
   * paths never consulted it at all.
   *
   * Safe to call at roll time: a button click happens long after prepareDerivedData.
   * Do NOT fold this into SR3EItem.prepareDerivedData — Foundry prepares embedded items
   * BEFORE the actor's own derived data, so the map is not reliably populated yet.
   *
   * @param {Actor|null} actor
   * @param {Item|string|null} skill  Skill Item, or its name.
   * @returns {number} dice to add, 0 when none
   */
  static _skillBonusDice(actor, skill) {
    const name = typeof skill === 'string' ? skill : skill?.name;
    if (!name) return 0;
    return actor?.system?.derived?.skillBonusDice?.[name] ?? 0;
  }

  /**
   * Build a melee dice pool for an actor using their weapon.
   * Uses skill rating if available, otherwise defaults to full Strength (+4 TN, no pool).
   */
  static _buildMeleePoolInfo(actor, weapon) {
    const map       = SR3EItem.WEAPON_SKILL_MAP;
    const code      = weapon?.system?.category ?? '';
    const skillName = map[code]?.skill ?? (
      ['CYB','UNA'].includes(code) ? 'Unarmed Combat' : 'Armed Combat'
    );
    // Unarmed: Unarmed Combat and Martial Arts (MA:) skills are interchangeable —
    // use whichever has the highest rating; default to the attribute only if neither exists.
    const isUnarmedContext = ['CYB', 'UNA'].includes(code) || skillName === 'Unarmed Combat';
    let skill;
    if (isUnarmedContext) {
      const candidates = actor.items.filter(i =>
        i.type === 'skill' && !TwoWeapon.isOffHandSkill(i.name)
          && (WeaponSkill.fits(i.name, skillName) || /^MA:/i.test(i.name))
      );
      skill = candidates.length
        ? candidates.reduce((best, s) => (s.system.rating ?? 0) > (best.system.rating ?? 0) ? s : best)
        : null;
    } else {
      skill = SR3EItem.weaponSkill(actor, skillName);
    }

    // A spirit makes its physical attacks with Reaction, not a skill, and does get Combat Pool (SR3 pp.264-266).
    const reaction = skill ? null : SpiritAttack.dice(actor);
    if (reaction != null) {
      return { skillName: `Reaction (spirit, ${SpiritAttack.PAGE})`, requiredSkill: skillName, unarmedContext: isUnarmedContext, skillCategory: '',
               skillRating: reaction, specName: '', specBonus: 0, bonusDice: 0, focusDice: 0, skillDice: reaction,
               availPool: actor.system.derived?.availableCombatPool ?? 0, isDefault: false };
    }

    const str       = actor.system.attributes?.strength?.value ?? 1;
    const isDefault = !skill;
    // Defaulting to Strength uses the FULL attribute (SR3); +4 TN and no combat pool.
    const basePool  = isDefault ? Math.max(1, str) : (skill.system.skillRating ?? skill.system.rating ?? 0);
    let specBonus   = 0;
    let specName    = '';
    if (skill?.system?.specialisation &&
        weapon?.name?.toLowerCase().includes(skill.system.specialisation.toLowerCase())) {
      specBonus = 2;
      specName  = skill.system.specialisation;
    }
    // Improved Ability / augmentation dice, keyed on the skill actually used — which for
    // unarmed may be a martial art rather than Unarmed Combat itself. Not added when
    // defaulting: there is no skill to have improved.
    const bonusDice  = isDefault ? 0 : SR3EItem._skillBonusDice(actor, skill);
    // An active weapon focus adds its Force to the combat skill (SR3 p.191, TODO 427) — not when defaulting: there is no skill.
    const focusDice  = isDefault ? 0 : Foci.weaponSkillDice(weapon?.system);
    const skillDice  = Math.max(1, basePool + specBonus + bonusDice + focusDice);
    const availPool  = isDefault ? 0 : (actor.system.derived?.availableCombatPool ?? 0);
    // Display the actual martial-art skill name when one was used instead of "Unarmed Combat".
    const displayName = (skill && skill.name !== skillName && /^MA:/i.test(skill.name)) ? skill.name : skillName;
    // Returned so the defaulting prompt can describe the requirement the way the lookup
    // ACTUALLY behaved. Re-deriving it at the message would let the two drift: `CYB` maps
    // to Cyber Implant Combat but still accepts any MA: skill, so a message keyed on the
    // skill name alone would omit the martial arts that would have satisfied it.
    // `skillCategory` rides along so the melee card can offer category-wide bonuses
    // (Enhanced Articulation, M&M p.66) for the skill ACTUALLY used — which for unarmed may
    // be a martial art, whose category counts as Combat skills. See SKILL_CATEGORY_COUNTS_AS.
    return { skillName: displayName, requiredSkill: skillName, unarmedContext: isUnarmedContext,
             skillCategory: skill?.system?.category ?? '',
             skillRating: basePool, specName, specBonus, bonusDice, focusDice, skillDice, availPool, isDefault };
  }

  /**
   * What a second melee weapon adds to the Attack Test (CC p.96, TODO 375): the actor's Off-Hand skill, the
   * secondary's ordinary skill under Ambidexterity 6+, else half Quickness. Rule: `TwoWeapon.offHandDice`.
   */
  static twoWeaponDice(actor, second) {
    const info    = SR3EItem._buildMeleePoolInfo(actor, second);
    const offName = TwoWeapon.offHandSkillName(second, info.requiredSkill).toLowerCase();
    const off     = actor.items.find(i => i.type === 'skill' && i.name.toLowerCase() === offName);
    const rating  = off ? (off.system.skillRating ?? off.system.rating ?? 0) : 0;
    const spec    = String(off?.system?.specialisation ?? '').toLowerCase();
    const specDice = spec && second.name.toLowerCase().includes(spec) ? 2 : 0;
    return TwoWeapon.offHandDice({
      offSkill:    rating > 0 ? rating + specDice : null,
      offBonus:    off ? SR3EItem._skillBonusDice(actor, off) : 0,
      normalSkill: info.isDefault ? null : info.skillRating + info.specBonus,
      normalBonus: info.bonusDice,
      points:      TwoWeapon.ambidexterity(actor.system),
      quickness:   actor.system.attributes?.quickness?.value,
    });
  }

  /**
   * Effective skill type for a skill Item: 'active' | 'knowledge' | 'language'.
   *
   * Category wins whenever it is set, mirroring how the actor sheet classifies skills
   * for display. The stored `system.skillType` is NOT trustworthy on its own: the schema
   * defaults it to 'active', so any skill created without it explicitly set (notably
   * characters imported before the Nullsheen importer wrote the field) reads as active
   * regardless of its real category — which let knowledge skills such as `MA:` martial
   * arts appear as valid Combat-Pool-eligible defaulting targets.
   */
  static _skillTypeOf(skill) {
    const cat = skill?.system?.category ?? '';
    const fn  = game.sr3e?.SR3E?.skillTypeForCategory;
    if (cat && typeof fn === 'function') return fn(cat);
    return skill?.system?.skillType ?? 'active';
  }

  /**
   * Every pack that declares it holds `type` items AND belongs to a source book the
   * GM has switched on. Book membership comes from `flags.<system>.book` on the pack;
   * packs without it are system content and always included.
   *
   * Always prefer this over `game.packs.get('<system>.<pack>')`. Book content lives in
   * one pack per book, so a hard-coded pack id sees only a single book's worth and
   * silently ignores the rest.
   *
   * @param {string} type            Item type, e.g. 'cyberdeck'
   * @param {object} [opts]
   * @param {boolean} [opts.ignoreBookFilter]  Include disabled books too. For places
   *   that must see everything regardless of GM visibility choices — migrations and
   *   integrity checks, not player-facing pickers.
   * @returns {CompendiumCollection[]}
   */
  static _packsForType(type, { ignoreBookFilter = false } = {}) {
    const sysId = game.system.id;
    return game.packs.filter(p => {
      const types = p.metadata?.flags?.[sysId]?.itemTypes;
      if (!Array.isArray(types) || !types.includes(type)) return false;
      if (ignoreBookFilter) return true;
      return game.sr3e?.SR3ESourceBooks?.packAllowed(p) ?? true;
    });
  }

  /**
   * All documents of `type` across every pack that declares it, sorted by name.
   * Returns [] when nothing is available.
   */
  static async _documentsOfType(type) {
    const out = [];
    for (const pack of SR3EItem._packsForType(type)) {
      try { out.push(...await pack.getDocuments()); }
      catch (err) { console.warn(`SR3E | Could not read pack ${pack.collection}:`, err); }
    }
    return out.sort((a, b) => a.name.localeCompare(b.name));
  }

  /**
   * SR3 Default Table (p.85) — interactive defaulting prompt.
   * Shown whenever an actor lacks the appropriate skill for a test.
   *
   *   Default To      TN Modifier   Dice Pool
   *   Specialization      +3        = to 1/2 specialization's base skill
   *   Skill               +2        = to 1/2 base skill being used
   *   Attribute           +4        No pool dice allowed
   *
   * The "Dice Pool" column is the CAP ON POOL DICE, not the dice you roll. You roll
   * the FULL rating (p.84): "roll a number of dice equal to your rating in the default
   * skill… the maximum number of pool dice allowed is equal to half your rating in
   * that skill (round down)."
   *
   * The book's own examples pin both halves. Ratchet, Shotgun 5, defaulting to an
   * assault rifle: "Ratchet is rolling 5 dice (his rating in the default skill), plus
   * up to 2 dice from his Combat Pool". And for a specialization, Edged Weapons 4 with
   * a sword specialization rolls the SPECIALIZATION's rating and "can use up to 2 dice
   * from his Combat Pool (half of Edged Weapons 4)" — the cap comes off the related
   * base skill, not off the specialization.
   *
   * Reading that column as the dice to roll (which this did) halves every defaulted
   * test AND drops the cap, so it errs in both directions at once.
   *
   * Lists ALL of the actor's active skills/specialisations — the GM judges relevance.
   *
   * @param {Actor}  actor
   * @param {object} opts   { message, linkedAttr, title }
   * @returns {Promise<null|{mode,pool,tnMod,allowPool,poolCap,label}>}  null if cancelled.
   *          `pool` is the dice to ROLL; `poolCap` is the most pool dice that may be
   *          added on top (0 for the Attribute tier, so it alone expresses allowPool).
   */
  /**
   * The three Default Table tiers as data — dice to roll and pool cap per option.
   *
   * Pure, and deliberately separate from the dialog: this IS the rule, and burying it
   * in template literals is how it came to halve every defaulted test unnoticed. Kept
   * testable so the book's own examples can be asserted directly.
   *
   * @returns {{specializations: object[], skills: object[], attributes: object[]}}
   *          each entry `{ value, label, dice, cap }`.
   */
  static defaultTiers(actor, opts = {}) {
    const half   = r => Math.floor((r ?? 0) / 2);
    const skills = (actor.items ?? [])
      .filter(i => i.type === 'skill'
        && SR3EItem._skillTypeOf(i) === 'active'
        && (i.system.rating ?? 0) > 0)
      .sort((a, b) => a.name.localeCompare(b.name));

    // Roll the full rating; cap the pool at half of it.
    /* ⚠ **Half the Improved Ability dice come along** · SR3 p.169 (TODO 61)
     *
     * > "If you are defaulting to the improved skill, only half (round down) of the Improved
     * > Ability dice may be used."
     *
     * This tier IS the book's "defaulting to the improved skill" — you are rolling skill X
     * against a test X does not cover. Before this, the tier was built from `system.rating`
     * alone and contributed NONE of the adept's dice: not half, zero.
     *
     * ⚠ The halving applies to the dice AFTER the p.169 cap, not to the raw power level, so
     * it reads the derived map rather than the item. `skillBonusDice` also carries
     * cyberware and bioware dice, which the book says nothing about — they are halved here
     * too, deliberately: the clause is about defaulting diluting an augmentation, and
     * splitting the map by source at the point of use is exactly the coupling the map exists
     * to avoid. Noted rather than hidden — the label says where the extra dice came from.
     */
    const skillTier = skills.map(s => {
      const r     = s.system.rating ?? 0;
      const bonus = half(SR3EItem._skillBonusDice(actor, s));
      const dice  = r + bonus;
      const extra = bonus ? ` +${bonus} augmentation (half, p.169)` : '';
      return { value: s.id, dice, cap: half(r),
               label: `${s.name} ${r}${extra} → ${dice} dice (max ${half(r)} pool)` };
    });

    // One entry per specialisation, not per skill — a skill may carry several, and each
    // has its own rating. `specialisations` holds the BONUS as `level` (1 or 2), so the
    // specialisation's rating is base + level; SkillData.migrateData converts the legacy
    // `specialisation` string into this array, so it is the only source worth reading.
    // The pool cap comes off the RELATED BASE skill, not the specialisation (p.85).
    const specTier = skills.flatMap(s => {
      const base = s.system.rating ?? 0;
      // Martial arts cannot be specialised (Cannon Companion p.86). The picklist no longer
      // offers maneuvers as specialisations, but characters built before that fix still
      // carry one on the item — so skip them here too, or those characters keep being
      // offered a Specialization tier at base+1 dice that the rules do not allow.
      if (/^MA:/i.test(s.name ?? '')) return [];
      return (s.system.specialisations ?? []).map((sp, i) => {
        const dice = base + (sp.level ?? 1);
        return { value: `${s.id}:${i}`, dice, cap: half(base),
                 label: `${s.name} (${sp.name}) ${dice} → ${dice} dice `
                      + `(max ${half(base)} pool, ½ of base ${base})` };
      });
    });

    const ATTRS = ['body', 'quickness', 'strength', 'charisma', 'intelligence', 'willpower', 'reaction'];
    const attrTier = ATTRS.map(k => {
      const v    = actor.system?.attributes?.[k]?.value ?? actor.system?.attributes?.[k]?.base ?? 0;
      const dice = Math.max(1, v);
      const lbl  = k.charAt(0).toUpperCase() + k.slice(1);
      return { value: k, dice, cap: 0, selected: k === (opts.linkedAttr ?? ''),
               label: `${lbl} ${v} → ${dice} dice` };
    });

    return { specializations: specTier, skills: skillTier, attributes: attrTier };
  }

  static async promptDefaultChoice(actor, opts = {}) {
    // Relay to whoever decides for this actor, unless we already ARE them (or
    // this call arrived over the wire, marked `_local`, and must not bounce
    // again). One guard here fixes every defaulting flow at once: the melee
    // defender, the vehicle pilot and the cybercombat defender were all being
    // asked to choose a defaulting tier on their OPPONENT's screen.
    if (!opts._local) {
      const { SR3EQuery } = game.sr3e;
      const deciderId = SR3EQuery.deciderFor(actor);
      if (deciderId && deciderId !== game.user.id) {
        return SR3EQuery.ask(deciderId, 'sr3e.default.choose', {
          exchangeId: foundry.utils.randomID(),
          actorUuid:  actor.uuid,
          message:    opts.message,
          linkedAttr: opts.linkedAttr,
          title:      opts.title,
        }, { fallback: null });   // unreachable decider → cancel, as today
      }
    }

    const tiers = SR3EItem.defaultTiers(actor, opts);
    const asOption = e =>
      `<option value="${e.value}" data-dice="${e.dice}" data-cap="${e.cap}"`
      + `${e.selected ? ' selected' : ''}>${e.label}</option>`;

    const skillOpts = tiers.skills.map(asOption).join('');
    const specOpts  = tiers.specializations.map(asOption).join('');
    const attrOpts  = tiers.attributes.map(asOption).join('');

    const wireDialog = (app, html) => {
      const modeSel  = html.querySelector('#def-mode');
      const rowSpec  = html.querySelector('#def-row-spec');
      const rowSkill = html.querySelector('#def-row-skill');
      const rowAttr  = html.querySelector('#def-row-attr');
      const diceEl   = html.querySelector('#def-dice');
      const tnEl     = html.querySelector('#def-tn');
      const poolEl   = html.querySelector('#def-pool');

      const refresh = () => {
        const mode = modeSel.value;
        rowSpec.style.display  = mode === 'specialization' ? 'block' : 'none';
        rowSkill.style.display = mode === 'skill'          ? 'block' : 'none';
        rowAttr.style.display  = mode === 'attribute'      ? 'block' : 'none';
        let sel, tnMod;
        if (mode === 'specialization') { sel = html.querySelector('#def-spec');  tnMod = 3; }
        else if (mode === 'skill')     { sel = html.querySelector('#def-skill'); tnMod = 2; }
        else                           { sel = html.querySelector('#def-attr');  tnMod = 4; }
        const opt = sel?.options[sel.selectedIndex];
        const cap = opt ? (parseInt(opt.dataset.cap) || 0) : 0;
        diceEl.textContent = opt ? (opt.dataset.dice ?? '0') : '0';
        tnEl.textContent   = `+${tnMod}`;
        poolEl.textContent = cap > 0 ? `up to ${cap}` : 'not allowed';
      };
      modeSel.addEventListener('change', refresh);
      html.querySelectorAll('#def-spec,#def-skill,#def-attr').forEach(s => s.addEventListener('change', refresh));
      refresh();
    };

    let result = null;
    await foundry.applications.api.DialogV2.wait({
      render: (_event, dialog) => wireDialog(dialog, dialog.element),
      window: { title: opts.title ?? `Defaulting — ${actor.name}` },
      content: `
        <div style="padding:6px 0;font-size:13px;">
          <p style="margin:0 0 8px;">${opts.message ?? 'No appropriate skill detected — choose how to default:'}</p>
          <label style="display:block;margin-bottom:8px;">Default to:
            <select id="def-mode" style="width:100%;margin-top:3px;">
              <option value="specialization"${specOpts ? '' : ' disabled'}>Specialization (+3 TN, pool capped at ½ base skill)</option>
              <option value="skill"${skillOpts ? '' : ' disabled'}>Skill (+2 TN, pool capped at ½ rating)</option>
              <option value="attribute" selected>Attribute (+4 TN, no pool dice)</option>
            </select>
          </label>
          <label id="def-row-spec" style="display:none;margin-bottom:8px;">Specialization:
            <select id="def-spec" style="width:100%;margin-top:3px;">${specOpts || '<option disabled>— none —</option>'}</select>
          </label>
          <label id="def-row-skill" style="display:none;margin-bottom:8px;">Related skill:
            <select id="def-skill" style="width:100%;margin-top:3px;">${skillOpts || '<option disabled>— none —</option>'}</select>
          </label>
          <label id="def-row-attr" style="display:block;margin-bottom:8px;">Attribute:
            <select id="def-attr" style="width:100%;margin-top:3px;">${attrOpts}</select>
          </label>
          <div style="background:var(--sr-surface,#1c2030);border:1px solid var(--sr-border,#3a3f55);border-radius:6px;padding:6px;font-size:12px;">
            Dice rolled: <strong id="def-dice">?</strong> &nbsp;·&nbsp; TN modifier: <strong id="def-tn">+4</strong> &nbsp;·&nbsp; Extra pool dice: <strong id="def-pool">not allowed</strong>
          </div>
        </div>`,
      buttons: [
        {
          label: 'Confirm', action: 'confirm', default: true,
          callback: (_e, _b, dlg) => {
            const el   = dlg.element;
            const mode = el.querySelector('#def-mode')?.value ?? 'attribute';
            const pick = id => {
              const sel = el.querySelector(id);
              const opt = sel?.options[sel.selectedIndex];
              return { opt, dice: parseInt(opt?.dataset.dice) || 0, cap: parseInt(opt?.dataset.cap) || 0 };
            };
            if (mode === 'specialization') {
              const { opt, dice, cap } = pick('#def-spec');
              // value is "<skillId>:<index into specialisations>"
              const [skId, spIdx] = (opt?.value ?? '').split(':');
              const sk   = skId ? actor.items.get(skId) : null;
              const spec = sk?.system.specialisations?.[Number(spIdx)];
              result = { mode, pool: dice, tnMod: 3, allowPool: cap > 0, poolCap: cap,
                         label: sk
                           ? `Defaulting → ${sk.name} (${spec?.name ?? 'spec'}) ${dice} dice, TN +3, max ${cap} pool`
                           : 'Defaulting → specialization, TN +3' };
            } else if (mode === 'skill') {
              const { opt, dice, cap } = pick('#def-skill');
              const sk = opt ? actor.items.get(opt.value) : null;
              result = { mode, pool: dice, tnMod: 2, allowPool: cap > 0, poolCap: cap,
                         label: sk
                           ? `Defaulting → ${sk.name} ${dice} dice, TN +2, max ${cap} pool`
                           : 'Defaulting → skill, TN +2' };
            } else {
              const { opt, dice } = pick('#def-attr');
              const key = opt?.value ?? (opts.linkedAttr ?? 'body');
              const lbl = key.charAt(0).toUpperCase() + key.slice(1);
              result = { mode: 'attribute', pool: dice || 1, tnMod: 4, allowPool: false, poolCap: 0,
                         label: `Defaulting → ${lbl} ${dice || 1} dice, TN +4 (no pool)` };
            }
          },
        },
        { label: 'Cancel', action: 'cancel' },
      ],
    });
    return result;
  }

    static _buildMeleePool(actor, weapon) {
    if (!weapon) return Math.max(1, (actor.system.attributes?.strength?.value ?? 1));

    // Determine skill from weapon category
    const map = SR3EItem.WEAPON_SKILL_MAP;
    const code = weapon.system?.category ?? '';
    const skillName = map[code]?.skill ?? (
      ['CYB','UNA'].includes(code) ? 'Unarmed Combat' : 'Armed Combat'
    );

    const skill = SR3EItem.weaponSkill(actor, skillName);

    let pool = skill ? (skill.system.skillRating ?? 0) : Math.max(1, (actor.system.attributes?.strength?.value ?? 1));

    // Specialisation bonus
    if (skill?.system?.specialisation &&
        weapon.name?.toLowerCase().includes(skill.system.specialisation.toLowerCase())) {
      pool += 2;
    }

    return Math.max(1, pool);
  }

  /**
   * Parse a damage code string into { power, level, isStun }.
   * Supports plain codes ("9M"), STR expressions ("(STR+3)M", "STR-1S", "(STR)L"),
   * and Stun suffix ("6M Stun").
   * Pass `actor` to resolve STR references; without it, STR expressions return null.
   *
   * ⚠ **`(f)` is the FLECHETTE flag** (TODO 146, SR3 p.116) — `10S(f)`, `9S(f)`, `15D(f)`. It used
   * to match neither branch below, so the whole code parsed as `null` and a grenade "did no damage".
   * The Power and Level are read as usual and the result carries `flechette: true` (present only
   * when flagged, so an unflagged code is exactly what it was). Nothing here applies the flechette
   * armour rules — that is ammunition's job (`SR3EActor.flechetteArmor`).
   *
   * ⚠ **A slash code lists ALTERNATIVES** (`10S/10D(f)` — the regular round, then the flechette
   * one; `8D(f)/8S` the other way round). The FIRST is what the item's own damage field reads:
   * it is the code the weapon has when nothing else is loaded. The flag belongs to the alternative
   * it is written on, so `10S/10D(f)` is not flechette and `8D(f)/8S` is.
   */
  static parseDamageCode(code, actor = null) {
    if (!code) return null;
    const isStun = /stun/i.test(code);
    let s = code.trim().replace(/\s*\(?\s*stun\s*\)?\s*$/i, '').trim();

    const alt = s.match(/^(\d+\s*[LMSD]\s*(?:\(f\))?)\s*\/\s*\d+\s*[LMSD]\s*(?:\(f\))?$/i);
    if (alt) s = alt[1].trim();
    const flagged = /\(f\)\s*$/i.test(s);
    if (flagged) {
      const parsed = SR3EItem.parseDamageCode(s.replace(/\s*\(f\)\s*$/i, '') + (isStun ? ' Stun' : ''), actor);
      return parsed ? { ...parsed, flechette: true } : null;
    }

    // Fast path: plain numeric code like "9M"
    const plain = s.match(/^(\d+)\s*([LMSDlmsd])$/i);
    if (plain) {
      return { power: parseInt(plain[1]), level: plain[2].toUpperCase(), isStun };
    }

    // STR expression: optional parens/brackets wrapping a math expression that may include STR
    // Accepts: (STR+3)M  STR-1S  (STR)L  (STR*2)M  [STR+2]M
    const exprMatch = s.match(/^[\[(]?(.*?)[\])]?\s*([LMSDlmsd])$/i);
    if (exprMatch && /STR/i.test(exprMatch[1])) {
      if (!actor) return null;
      const str    = actor.system.attributes?.strength?.value ?? 0;
      const expr   = exprMatch[1].replace(/STR/gi, String(str))
                                  .replace(/[^0-9+\-*/().]/g, '');
      if (!/^[\d\s+\-*/().]+$/.test(expr)) return null;
      let power;
      try { power = Math.floor(new Function(`"use strict"; return (${expr})`)()) }
      catch { return null; }
      if (!isFinite(power)) return null;
      return { power: Math.max(0, power), level: exprMatch[2].toUpperCase(), isStun };
    }

    return null;
  }

  /**
   * The ammunition key the soak card should apply for THIS weapon — flechette rules for a weapon or
   * grenade that carries them (TODO 156). **Pure.**
   *
   * > "Guns with flechette ammo already figured into their Damage Code have an (f) notation following
   * > the Damage Code."                                                            — SR3 p.116
   * > "Determine damage from AP grenades according to the flechette rules (p. 116)." — SR3 p.119
   *
   * ⚠ An `(f)` code already CONTAINS the level increase, so it gets `flechette-coded` (the armour rule
   * only); a plain code with the checkbox ticked gets `flechette` (level increase against the
   * unarmoured, dermal armour, and the armour rule). ⚠ A flechette weapon takes NO other ammunition
   * (`weaponAcceptsAmmoType`, the maintainer's ruling 2026-09-24), so whatever `loaded` says, the weapon's
   * own rules apply — a gun that had gel loaded before the rule existed is still a flechette gun.
   */
  static flechetteAmmo(system, loaded = 'regular') {
    // Normal rounds in a Roomsweeper: the (f) is not in the code being fired (damageCode dropped it), SR3 p.277.
    if (Shotgun.firesNormalRounds(system)) return loaded;
    const coded = SR3EItem.parseDamageCode(system?.damage ?? '')?.flechette === true;
    if (coded) return 'flechette-coded';
    return system?.flechette === true ? 'flechette' : loaded;
  }

  /**
   * May this weapon be loaded with this ammunition type? **Pure.** A weapon that carries the flechette
   * rules already has them in its Damage Code (p.116: *"Guns with flechette ammo already figured into
   * their Damage Code have an (f) notation"*), so only ordinary rounds — its own — go in it. Gel, APDS,
   * explosive and a second flechette would each change a code that already includes flechette.
   */
  static weaponAcceptsAmmoType(system, ammoType = 'regular') {
    // A shotgun-rules weapon takes normal rounds or shotgun rounds and nothing else (SR3 p.277) — the maintainer, 2026-10-18.
    // ⚠ `Shotgun.usesRules`, not the checkbox alone: a category-ShtG gun with the box unticked (Ploder's Ares Thunderer,
    // reported 2026-10-28) was sold and loaded Explosive clips.
    if (Shotgun.usesRules(system)) return ['regular', 'shot'].includes(ammoType || 'regular');
    if (SR3EItem.flechetteAmmo(system, 'regular') === 'regular') return true;
    return (ammoType || 'regular') === 'regular';
  }

  /**
   * Stage damage upward by the given number of net successes.
   * Rules: every 2 successes = +1 stage (L→M→S→D).
   *
   * ⚠ **SR3 gives two different answers past Deadly, and both are RAW.** This is not a
   * contradiction to tidy away — it is a general rule with a melee-specific exception,
   * and the specific one wins where it applies.
   *
   * **General (p.113), the default here.** Deadly is the ceiling and surplus successes
   * are discarded: *"If the weapon damage is staged below Light… then no damage is done.
   * On the other end of the spectrum, Deadly damage is the highest level of damage
   * possible."* Power matters twice over, because it is also the Damage Resistance TN —
   * an invented point makes the soak harder AND the wound worse.
   *
   * **Melee (p.122), `opts.meleeRules`.** *"If the Damage Level has been increased to
   * Deadly, extra successes can be used to stage the Power Rating up. For every two
   * successes the Power Rating increases by one."*
   *
   * **Astral combat counts as melee** — *"Astral combat uses the same rules as Melee
   * Combat"* (p.174) — so it passes the flag too. Matrix and contested tests do not:
   * nothing makes them melee, so they take the general rule.
   *
   * @param {{power:number, level:string, isStun:boolean}} base
   * @param {number} netSuccesses
   * @param {object} [opts]
   * @param {boolean} [opts.meleeRules=false]  apply the p.122 melee exception
   * @returns {{power:number, level:string, isStun:boolean, staged:number}}
   *          `staged` = number of LEVEL steps taken (Power bumps are not steps)
   */
  static stageDamage(base, netSuccesses, opts = {}) {
    const STAGES = ['L', 'M', 'S', 'D'];
    const { level, isStun } = base;
    let power     = base.power;
    let idx       = STAGES.indexOf(level);
    let remaining = netSuccesses;
    let staged    = 0;

    while (remaining >= 2 && idx < STAGES.length - 1) {
      remaining -= 2;
      idx++;
      staged++;
    }

    // Melee/astral only: what is left over past Deadly raises Power (p.122).
    // Everywhere else it is discarded (p.113).
    if (opts.meleeRules && idx === STAGES.length - 1 && remaining >= 2) {
      power += Math.floor(remaining / 2);
    }

    return { power, level: STAGES[idx], isStun, staged };
  }

  async rollWeapon(options = {}) {
  if (this.type === 'vehicleweapon') return this.rollVehicleWeapon(options);

  const actor = this.actor;
  // A barrel destroyed by a failed gas-vent removal (TODO 277): warned, never refused — the GM rules what it can still do.
  const repair = ModRemoval.needsRepair(this);
  if (repair) ui.notifications.warn(`${this.name}: ${repair.reason ?? 'damaged'} — it needs repair.`);
  game.sr3e.SR3EActionLedger?.begin(actor);   // snapshot for the GM's undo (TODO 48)
  if (!actor) {
    ui.notifications.warn('No actor for this weapon.');
    return null;
  }
  // A weapon must be ready before it can be used (SR3 p.107, TODO 47) — a Quick Draw card's 🎯 Fire
  // arrives already drawn (`quickDrawn`), so it skips the gate.
  if (!options.quickDrawn && !(await SR3EItem._ensureReady(actor, this))) return null;

  // Out-of-ammo guard (only when tracking) — empty weapons are inoperable.
  if (game.settings.get('The2ndChumming3e', 'trackAmmo')) {
    if (this.type === 'firearm' && (this.system.loadedRounds ?? 0) <= 0) {
      ui.notifications.warn(`${this.name} is empty — reload before firing.`);
      return null;
    }
    if (this._usesNockedAmmo() && (this.system.loadedRounds ?? 0) <= 0) {
      const noun = this._weaponLoadMechanism() === 'bolt' ? 'bolt' : 'arrow';
      ui.notifications.warn(`${this.name} has no ${noun} nocked — reload before firing.`);
      return null;
    }
    if (this._isConsumable() && (this.system.quantity ?? 0) <= 0) {
      ui.notifications.warn(`No ${this.name} left to throw.`);
      return null;
    }
  }

  // A spent disposable launcher (CC p.28, TODO 365): said and asked, never refused.
  if (this.type === 'firearm' && Rocket.isLauncher(this.system) && !(await SR3EItem._confirmSpent(this, 'fire'))) return null;

  // The Sling Launcher scatters its payload like an aerodynamic grenade (CC p.13, TODO 413) — whatever its AoE box says.
  const sling = SlingLauncher.is(this);
  const isAoE = sling || (this.system.isAoE ?? false);
  let rawDamage = Shotgun.damageCode(this.system) || '';   // normal rounds in a Roomsweeper: 9M (SR3 p.277)
  if (sling) rawDamage = '';   // the sling's damage is "Per object": the payload's (CC p.13)

  if (isAoE) {
    // ── AoE path (thrown / launched) ──────────────────────────────────────────
    // 1) Nominate the blast point with a template. 2) Roll to throw. 3) In resolution,
    //    scatter relocates the blast, re-detects who's caught (incl. the thrower!),
    //    optionally runs Chunky Salsa, then posts soak cards. See SR3EActor._postWaveCard.
    if (!canvas?.ready) {
      ui.notifications.warn('AoE attacks need a scene — place the attacker and targets on a map.');
      return null;
    }
    // A launcher fires the mini-grenade it was loaded with: its Damage Code, blast and area are the
    // grenade's — "by grenade", SR3 p.283 (TODO 163). A thrown grenade is its own round.
    // A Sling Launcher throws what it is given (CC p.13, TODO 413): the payload, and who holds the ends, are asked first.
    let slingSetup = null;
    if (sling) {
      slingSetup = await SR3EItem._promptSlingSetup(actor, this);
      if (!slingSetup) return null;
    }
    const grenade    = sling ? slingSetup.grenade : this._loadedGrenade();
    const round      = sling ? (grenade?.system ?? {}) : MiniGrenade.round(this.system, grenade?.system ?? null);
    const roundName  = grenade ? `${this.name} (${grenade.name})` : this.name;
    if (sling) rawDamage = slingSetup.damageCode;
    else if (grenade?.system.damage) rawDamage = grenade.system.damage;
    const parsedRaw  = SR3EItem.parseDamageCode(rawDamage, actor);
    // A gas / smoke / flash grenade has no Damage Code but still lands and marks an area (TODO 155, p.283).
    // A sling's object with none just lands: said, with a 1 m mark, its effect the GM's.
    const areaEffect = AreaEffect.of(round, parsedRaw)
      ?? (sling && !parsedRaw ? { text: 'The object lands here — its effect is the GM\'s (CC p.13).', radius: 1, turns: null } : null);
    const power  = parsedRaw?.power ?? 5;
    // The blast reaches as far as its Power lasts at THIS grenade's falloff — a defensive grenade
    // (−1 per half metre) runs out at half the distance (SR3 p.119, TODO 150).
    const placed = await SR3EItem._placeBlastTemplate(actor, areaEffect
      ? (areaEffect.radius ?? 1)
      : Blast.radius(power, Blast.rate(round.blast)));
    if (!placed) return null; // cancelled placement

    const aToken        = actor.getActiveTokens?.()[0] ?? null;
    const throwerCenter = aToken ? { x: aToken.center.x, y: aToken.center.y } : null;
    let throwDistance = null;
    if (throwerCenter) {
      try { throwDistance = canvas.grid.measurePath([throwerCenter, placed.center])?.distance ?? null; }
      catch { throwDistance = null; }
    }

    // Step 2: Roll options (TN auto range mod by grenade type, damage code, type, chunky)
    // The wound (and layered armour) go into the dialog TN — the throw skips rollPool's wound modifier.
    const pre = SR3EItem.throwPreTN({
      woundMod: actor.system.woundMod ?? 0,
      armorQTN: this._getDefaultAttribute() === 'quickness' ? (actor.system.derived?.armorQuicknessTN ?? 0) : 0,
      perceiving: AstralPerception.mundaneTN(actor.system),
      ras: game.sr3e.SR3EOrthoAsist.ras(actor),
    });
    if (sling && slingSetup.anchored) {   // two characters hold the ends: +1 TN (CC p.13)
      pre.mod += SlingLauncher.tnMod(true);
      pre.parts.push(`Two anchors +${SlingLauncher.tnMod(true)}`);
    }
    const launcher   = this.type === 'firearm' && MiniGrenade.isLauncher(this.system);
    // Rockets and missiles (SR3 p.120, TODO 233): the loaded round says which, and its warhead.
    const rocket       = this.type === 'firearm' && Rocket.isLauncher(this.system);
    const intelligence = rocket ? Rocket.intelligence(grenade?.system) : 0;
    const vehicles     = rocket && intelligence > 0 ? (canvas.tokens?.placeables ?? [])
      .filter(t => t.actor?.type === 'vehicle')
      .map(t => ({ name: t.actor.name, signature: Rocket.signatureOf(t.actor.system),
        dist: Math.round(canvas.grid.measurePath([placed.center, t.center])?.distance ?? Infinity) }))
      .filter(v => v.dist <= placed.radius) : [];
    // Take Aim applies to a thrown grenade or a launcher too (SR3 p.107, TODO 341).
    const aim = { max: SR3EItem.maxAim(actor, this), held: TakeAim.points(actor.system.aim, this.id) };
    aim.spans = aim.held > 0 && TakeAim.spans(actor.system.aim, game.sr3e.SR3EActionLedger?.phaseOf(actor));
    const weaponOpts = await SR3EItem._promptWeaponRollOptionsAoE(rawDamage, actor, { throwDistance, pre, launcher, aim, rocket, intelligence, vehicles,
      launcherName: this.name, roundTN: rocket ? Rocket.targetMod(grenade?.system) : 0,
      slingStrength: sling ? slingSetup.strength : null });
    if (!weaponOpts) return null;

    let   tn                 = weaponOpts.tn;
    Object.assign(options, weaponOpts.karma ?? {});   // 🍀 extra dice, hold, Hooper-Nelson
    const effectiveRawDamage = weaponOpts.damageCode;
    const damageBase         = SR3EItem.parseDamageCode(effectiveRawDamage, actor);
    if (!damageBase && !areaEffect) {
      ui.notifications.warn(`${this.name} has no damage code set. Edit the item to add one (e.g. 9M, 8M Stun).`);
      return null;
    }

    // Step 3: Build attacker (throwing) pool
    const skillName = this._getWeaponSkill();
    const skill     = SR3EItem.weaponSkill(actor, skillName);

    let pool  = 0;
    let label = `${roundName} [${effectiveRawDamage || 'object'}] — ${launcher || rocket || sling ? 'Fire' : 'Throw'}`;
    if (sling) label += ` (range at Strength ${slingSetup.strength}${slingSetup.anchored ? '; two anchors: +1 TN, +1 scatter die' : ''})`;
    let defTnMod = 0, defAllowPool = false, defPoolCap = Infinity;
    if (skill) {
      // Improved Ability / augmentation dice for this weapon's skill.
      const bonusDice  = SR3EItem._skillBonusDice(actor, skill);
      pool = (skill.system.skillRating || 0) + bonusDice;
      const skillSpec  = skill.system.specialisation;
      const baseRating = skill.system.skillRating || 0;
      const bonusNote  = bonusDice ? ` +${bonusDice}` : '';
      const specMatch  = skillSpec && (
        this.name.toLowerCase() === skillSpec.toLowerCase() ||
        this.name.toLowerCase().includes(skillSpec.toLowerCase())
      );
      if (specMatch) {
        pool += 2;
        label += ` (${skill.name} ${baseRating}${bonusNote} (${baseRating + bonusDice + 2}) — ${skillSpec})`;
      } else {
        label += ` (${skill.name} ${baseRating}${bonusNote})`;
      }
    } else {
      // SR3 Default Table — let the user choose specialization / skill / attribute.
      const def = await SR3EItem.promptDefaultChoice(actor, {
        linkedAttr: this._getDefaultAttribute(),
        message:    `No <strong>${skillName}</strong> skill — choose how to default:`,
      });
      if (!def) return null;   // cancelled
      pool         = def.pool;
      defTnMod     = def.tnMod;
      defAllowPool = def.allowPool;
      defPoolCap   = def.poolCap;
      label       += ` — ${def.label}`;
    }

    // Combat pool allowed unless defaulting to an attribute, and capped by the
    // Default Table at half the rating being defaulted from (SR3 p.84-85).
    // Bought Karma dice are capped by the skill/attribute dice, not Combat Pool's (SR3 p.246).
    const karmaDiceCap = pool;
    const availableCombatPool = Math.min(
      actor.system.derived?.availableCombatPool ?? 0, defPoolCap);
    // Unlike the single-target path this KEEPS the `> 0` guard, deliberately. The
    // AoE flow has no GM TN window (`_promptWeaponRollOptionsAoE` keeps its own
    // attacker-side TN), so the attacker's roll-options Confirm is already their
    // roll trigger — prompting again with nothing to allocate would be a dead click.
    let combatDice = 0;
    if ((skill || defAllowPool) && availableCombatPool > 0) {
      combatDice = await this._promptCombatPool(availableCombatPool);
      if (combatDice === null) return null;   // cancelled — abort before anything is committed
    }
    // Pool dice are chosen after this dialog, so a multi-phase aim lost to them is put back here.
    const aimShot = TakeAim.shot({ ...aim, declared: weaponOpts.aim, poolDice: combatDice, keep: weaponOpts.keepAim });
    if (aimShot.lost) {
      tn = weaponOpts.tnUnaimed;
      ui.notifications.warn(`${actor.name}: aim lost — pool dice spent on an aim held over more than one Combat Phase (SR3 p.107).`);
    }
    if (aimShot.bonus) label += ` — aimed −${aimShot.bonus}`;
    await SR3EItem._spendAim(actor, this, aimShot.newActions);
    if (combatDice > 0) {
      // Roll the grant, not the request — see tests/pool-spend.test.mjs.
      const spent = await actor.spendCombatPool(combatDice);
      if (spent !== combatDice) {
        ui.notifications.warn(`${actor.name}: only ${spent} of ${combatDice} Combat Pool dice were available.`);
      }
      pool  += spent;
      label += ` + ${spent} Combat Pool`;
    }

    // A missile's targeting circuits add its Intelligence in dice (SR3 p.120).
    if (weaponOpts.useGuidance && intelligence > 0) {
      pool  += intelligence;
      label += ` + ${intelligence} missile Intelligence`;
    }
    pool  = Math.max(1, pool);
    tn    = tn + defTnMod;   // bake defaulting TN modifier

    options.weaponItemId     = this.id;
    options.actorId          = actorRef(actor);   // an unlinked attacker's own token (TODO 260)
    options.rawDamage        = effectiveRawDamage;
    options.damageBase       = damageBase;
    options.isWeaponRoll     = true;
    options.isMelee          = false;
    options.isAoE            = true;
    options.aoeCenter        = placed.center;          // nominated epicentre (canvas pixels)
    options.aoeRadius        = placed.radius;          // blast radius (metres)
    options.aoeThrowerCenter = throwerCenter;          // for relative scatter direction
    options.aoeChunky        = weaponOpts.useSalsaGUI; // resolve confined space after scatter
    // When and whether it goes off (SR3 p.118, p.282, TODO 373).
    options.aoeImpact        = weaponOpts.onImpact === true;
    options.aoeLauncher      = launcher;
    options.aoeSafetyOff     = launcher && this.system.miniSafetyOff === true;
    options.aoeBlast         = round.blast ?? '';   // falloff per metre, read at resolution (TODO 150, 163)
    options.aoeEffect        = areaEffect ? { name: roundName, ...areaEffect } : null;   // no-damage area grenade (TODO 155)
    options.ammoType         = SR3EItem.flechetteAmmo(round);   // AP grenades: the flechette rules, p.119 (TODO 156)
    options.grenadeType      = weaponOpts.grenadeType ?? 'standard';
    options.aoeWarhead       = rocket ? Rocket.warhead(grenade?.system) : '';   // '' = not a rocket (TODO 233)
    options.aoeIntelligence  = intelligence;   // comes off the scatter (p.120)
    options.aoeScatterBonus  = rocket ? Rocket.scatterBonus(grenade?.system) : 0;   // 2D6 + 2 (CC p.28, TODO 365)
    options.aoeScatterDice   = sling ? SlingLauncher.extraScatterDice(slingSetup.anchored) : 0;   // +1 die with two anchors (CC p.13, TODO 413)
    options.aoeRocketNotes   = rocket ? Rocket.fireNotes(this, grenade?.system) : [];   // exhaust, designator, spent — said, never applied
    options.skipWoundMod     = true;   // pre-applied in the roll-options TN (throwPreTN)

    // A thrown grenade is Throw Weapon; a launcher is Fire Weapon — Simple, SR3 p.106-107 (TODO 48).
    game.sr3e.SR3EActionLedger?.charge(actor, this._isConsumable() ? 'throwWeapon' : 'fireWeapon', this.name);
    await this._consumeThrown();
    if (sling && grenade) await grenade._consumeThrown();   // the grenade it threw (CC p.13)
    await this._spendLaunchedRound();
    if (rocket && Rocket.disposable(this.name, this.system)) await this.setFlag('The2ndChumming3e', 'spent', true);   // CC p.28 (TODO 365)
    return actor.rollPool(pool, tn, label, { ...options, karmaDiceCap });
  }

  // ── Single-target path ─────────────────────────────────────────────────────
  // --- Step 1: Select target (prefer a single canvas target so range can be measured) ---
  let targetActor, targetToken = null;
  const _acq = SR3EItem._acquireCanvasTarget();
  if (_acq) {
    targetActor = _acq.actor;
    targetToken = _acq.token;
  } else {
    targetActor = await SR3EItem._promptTarget(actor);
    if (!targetActor) return null;
    targetToken = targetActor.getActiveTokens?.()[0] ?? null;
  }

  // Who this character has already shot at this Combat Phase (TODO 56.2) — prefills the fire dialog's
  // target ordinal (+2 each, p.111) and the metres the fire walks from the last one (p.116).
  const _phase     = game.combat ? game.sr3e.SR3EActionLedger?.phase(game.combat) ?? 'none' : 'none';
  const _targetKey = targetToken?.id ?? targetActor.id;
  const _engaged   = PhaseTargets.current(actor.system.targetsThisPhase, _phase);
  const _prevTgt   = PhaseTargets.previous(_engaged, _targetKey);
  const _prevTok   = _prevTgt?.tokenId ? canvas?.tokens?.get?.(_prevTgt.tokenId) ?? null : null;
  const _walkM     = _prevTok && targetToken ? SR3EItem._measureDistance(_prevTok, targetToken) : null;
  const targetPrefill = { ordinal: PhaseTargets.ordinal(_engaged, _targetKey), engaged: _engaged.length,
                          metres: _walkM != null ? Math.round(_walkM) : null };

  // --- Step 1.5: Loaded ammo (firearms only) ---
  // Ammo is loaded into the weapon via the Reload button; firing uses whatever is loaded.
  let ammoType = 'regular';
  if (this.type === 'firearm') {
    const SR3E   = game.sr3e.SR3E;
    ammoType     = this.system.loadedAmmoType ?? 'regular';
    // Apply attack-time type rules (power modifier + stun flag) to the raw damage code.
    // Armour-interacting types (APDS/Flechette) and Anti-Vehicle resolve later.
    const rules  = SR3E.ammoTypes[ammoType] ?? {};
    const parsed = SR3EItem.parseDamageCode(rawDamage, actor);
    if (parsed && ((rules.powerMod ?? 0) !== 0 || rules.isStun)) {
      const newPower = parsed.power + (rules.powerMod ?? 0);
      const stun     = parsed.isStun || !!rules.isStun;
      rawDamage = `${newPower}${parsed.level}${stun ? ' Stun' : ''}`;
    }
  }

  // --- Step 2: Fire mode selection (firearms only) ---
  let fireModeResult = null;
  let fireModeRounds = 0;
  let recoilCtx = null;     // this shot's recoil inputs, for the GM window's pod rows (TODO 276)
  let modePowerBonus = 0;   // burst / full-auto Power added to the code (SR3 p.115) — hardened armour ignores it (p.132)
  if (this.type === 'firearm') {
    const availableModes = this._getAvailableModes();
    if (availableModes.length > 0) {
      // SS-only weapons: skip the dialog — no recoil, no damage mods
      const isHeavy   = RangeBands.isHeavyWeapon(this.system.category);
      const isShotgun = Shotgun.usesRules(this.system);   // ShtG, or a shotgun-rules weapon (Roomsweeper, SR3 p.277)
      // Two guns (TODO 49, SR3 p.112): the other pistol/SMG-class gun in hand is offered in this dialog, so both fire
      // modes are known before either gun rolls (each takes the other's recoil, `Hands.pairRecoil`).
      const _partner = options.pairedShot ? null
        : Hands.secondGun(actor.items ?? [], this, i => game.sr3e.ReadyWeapon.isReady(i) && Hands.hasRounds(i, game.settings.get('The2ndChumming3e', 'trackAmmo')));
      // CC p.94 (optional, TODO 375): both guns in the same action type — which lets full auto pair with full auto.
      const _ccPair = !!_partner && !!game.sr3e.SR3ESourceBooks?.optionalRuleAllowed('cc');
      const _partnerModes = _partner ? _partner._getAvailableModes().filter(m => _ccPair || m !== 'FA') : [];
      if (options.pairedShot) {
        // The second gun of a pair: its mode was chosen with the first; it is fired in the same action (not charged again).
        const m = options.pairedShot.mode;
        const rounds = m === 'FA' ? options.pairedShot.rounds : m === 'BF' ? 3 : m === 'SA' ? 1 : 0;
        const comp = (actor.system.recoilCompensation ?? 0) + IntegralRC.totalComp(this.system, false);
        const own  = SR3EItem.recoilTN({ mode: m, roundsBefore: options.pairedShot.roundsBefore, roundsThisShot: rounds, totalComp: comp });
        fireModeResult = { mode: m, rounds, roundsWasted: 0, shotgunSpread: 0, weaponComp: IntegralRC.totalComp(this.system, false),
          recoilTN: Hands.pairRecoil(own, options.pairedShot.otherFresh),
          additionalTNPenalty: SR3EItem.multiTargetTN(targetPrefill.ordinal) };
      } else if (availableModes.length === 1 && availableModes[0] === 'SS' && !_partnerModes.length) {
        fireModeResult = { mode: 'SS', rounds: 0, roundsWasted: 0, recoilTN: 0, shotgunSpread: 0,
          // No dialog to ask, so the ordinal comes from who was already shot at (TODO 56.2).
          additionalTNPenalty: SR3EItem.multiTargetTN(targetPrefill.ordinal) };
      } else {
        fireModeResult = await SR3EItem._promptFireMode(availableModes, actor, this, isHeavy, isShotgun,
          { ...targetPrefill, pair: _partnerModes.length ? { weapon: _partner, modes: _partnerModes, cc: _ccPair } : null });
        if (!fireModeResult) return null;
      }

      // ── SHORT BURSTS (SR3 p.115) ──────────────────────────────────────────
      //
      // A burst fired on a nearly-empty clip is not simply a burst that hits less hard: at
      // two rounds it is +2 Power with NO level increase and +2 recoil, and at one round it
      // stops being a burst at all and resolves as a single shot. `resolveBurst` owns those
      // three cases; here we just adopt what it says.
      //
      // Only meaningful while `trackAmmo` is on — otherwise the clip is not modelled, the
      // available count is null, and every burst is a full burst exactly as before.
      let shortBurst = false;
      const _roundsBefore = options.pairedShot?.roundsBefore ?? actor.system.roundsFiredThisPhase ?? 0;
      const _otherRecoil  = options.pairedShot?.otherFresh ?? fireModeResult.pair?.otherFresh ?? 0;
      if (fireModeResult.mode === 'BF' && game.settings.get('The2ndChumming3e', 'trackAmmo')) {
        const burst = SR3EItem.resolveBurst(this.system.loadedRounds ?? 0);
        shortBurst  = burst.shortBurst;
        if (burst.mode !== fireModeResult.mode || burst.rounds !== fireModeResult.rounds) {
          fireModeResult.mode   = burst.mode;
          fireModeResult.rounds = burst.rounds;
          // Recoil was computed in the dialog for a FULL burst, so it has to be redone once
          // the clip has had its say. Same pure function the dialog used. ⚠ Of two guns, each keeps the OTHER gun's
          // recoil (p.112), and the second gun counts from before the first one fired (2026-12-23: both were lost here).
          const again = roundsBefore => SR3EItem.recoilTN({
            mode:           burst.mode,
            roundsBefore,
            roundsThisShot: SR3EItem.roundsExpended({ ...fireModeResult, rounds: burst.rounds }),
            totalComp:      (actor.system.recoilCompensation ?? 0) + (fireModeResult.weaponComp ?? IntegralRC.totalComp(this.system, false))
              + (fireModeResult.mountComp ?? 0),
            isHeavy, isShotgun, shortBurst, halve: !!fireModeResult.halve,
          });
          fireModeResult.recoilTN = Hands.pairRecoil(again(_roundsBefore), _otherRecoil);
          if (fireModeResult.pair) fireModeResult.pair.ownFresh = again(0);
          ui.notifications.warn(burst.mode === 'SS'
            ? `${this.name} has 1 round left — resolving as a single shot, not a burst.`
            : `${this.name} has only 2 rounds left — SHORT BURST: +2 Power, no level increase.`);
        }
      }

      // Everything that counts rounds down the barrel counts the walking-fire waste too —
      // the phase cap, recoil and the magazine. Only damage uses `rounds` alone. See
      // roundsExpended for why the three used to disagree.
      fireModeRounds = SR3EItem.roundsExpended(fireModeResult);
      recoilCtx = { mode: fireModeResult.mode, roundsBefore: _roundsBefore, roundsThisShot: fireModeRounds, other: _otherRecoil,
        totalComp: (actor.system.recoilCompensation ?? 0) + (fireModeResult.weaponComp ?? IntegralRC.totalComp(this.system, false))
          + (fireModeResult.mountComp ?? 0),
        isHeavy, isShotgun, shortBurst, halve: !!fireModeResult.halve, tn: fireModeResult.recoilTN ?? 0 };

      // ── Per-phase firing allowance ────────────────────────────────────────
      // Warns, never blocks: the caps are stated in Actions and this system does not model
      // the action economy, so phaseFireWarning() infers them from rounds fired. See its doc.
      const _phaseWarn = options.pairedShot ? null : SR3EItem.phaseFireWarning(
        fireModeResult.mode, actor.system.roundsFiredThisPhase ?? 0, fireModeRounds);
      if (_phaseWarn) ui.notifications.warn(_phaseWarn);

      // FA-only ammo (Tracer) warning
      const ammoRules = game.sr3e.SR3E.ammoTypes[ammoType] ?? {};
      if (ammoRules.faOnly && fireModeResult.mode !== 'FA') {
        ui.notifications.warn(`${ammoRules.label} ammo can only be used in Full Auto.`);
      }
      if (ammoRules.shotgunOnly && !isShotgun) {
        ui.notifications.warn(`${ammoRules.label} is shotgun ammunition (SR3 p.117) — ${this.name} is not a shotgun.`);
      }
      // Apply mode damage modifiers to rawDamage
      const parsed = SR3EItem.parseDamageCode(rawDamage, actor);
      if (parsed) {
        // Pure, and shared with the fire-mode dialog's preview — see fireModeDamage.
        const staged = SR3EItem.fireModeDamage({
          power:    parsed.power,
          level:    parsed.level ?? 'M',
          mode:     fireModeResult.mode,
          rounds:   fireModeResult.rounds,
          isTracer: !!ammoRules.tracer,
          shortBurst,
        });
        modePowerBonus = staged.power - parsed.power;
        rawDamage = `${staged.power}${staged.level}${parsed.isStun ? ' Stun' : ''}`;
      }
    }
  }
  const modeRawDamage = rawDamage;   // the code the dialog starts from, burst / full-auto bonus included

  // Range — auto-measured from tokens when available (firearms, bows/crossbows, thrown).
  // Passed to the roll dialog as an editable dropdown so the GM can override the band.
  let rangeInfo = null;
  let minRangeWarning = '';
  if (['firearm', 'projectile', 'thrown'].includes(this.type)) {
    const bands  = this._getRangeBands(actor);
    const aToken = actor.getActiveTokens?.()[0] ?? null;
    const metres = SR3EItem._measureDistance(aToken, targetToken);
    // SR3 p.111: an asterisked weapon "cannot be fired at targets closer than the minimum value given under
    // Short Range" (grenade launcher 5 m, missile launcher 20 m). Warn, never refuse.
    minRangeWarning = RangeBands.minimumRangeWarning(this.system.category, metres);
    if (minRangeWarning) ui.notifications.warn(`${this.name}: ${minRangeWarning}`);
    if (bands && metres != null) {
      const band = SR3EItem._rangeBandForDistance(bands, metres);
      rangeInfo = { bandIdx: band.idx, distance: metres, beyond: band.beyond };
      if (band.beyond) ui.notifications.warn(`${targetActor.name} is beyond ${this.name}'s extreme range.`);
      // Image magnification (SR3 p.110, TODO 276): the best device in use moves the band toward Short by its rating — the
      // dropdown starts there and stays editable. They never stack (TODO 235).
      // CC p.94 (TODO 375): two guns get nothing from imaging systems — no scope, cybereye or helmet magnification.
      const twoGuns = TwoWeapon.withdrawsMagnification({ pair: fireModeResult?.pair, paired: options.pairedShot,
        cc: game.sr3e.SR3ESourceBooks?.optionalRuleAllowed('cc') });
      const mag = Magnification.best(this, actor.items);
      if (mag.rating > 0 && !band.beyond) {
        const to = Magnification.shift(band.idx, mag.rating);
        if (to !== band.idx) rangeInfo = twoGuns
          ? { ...rangeInfo, magWithdrawn: mag.source }
          : { ...rangeInfo, bandIdx: to, magnified: { from: band.idx, rating: mag.rating, source: mag.source } };
      }
    }
  }

  // Shot spreads (SR3 p.117, TODO 57): from the measured distance and the choke; else what was declared.
  // Each spread is −1 Power, −1 to the attacker's TN and +1 to the defender's Dodge TN (p.113).
  let shot = null;
  if (this.type === 'firearm' && Shotgun.firesShot(this)) {
    const choke    = fireModeResult?.choke ?? Shotgun.choke(this.system.choke);
    const measured = rangeInfo?.distance != null;
    const spreads  = measured ? Shotgun.spreads(rangeInfo.distance, choke) : (fireModeResult?.shotgunSpread ?? 0);
    shot = { choke, measured, ...Shotgun.effects(spreads) };
    if (fireModeResult) fireModeResult.shotgunSpread = shot.dodge;
    const p = SR3EItem.parseDamageCode(rawDamage, actor);
    if (p && shot.power) {
      if (p.power + shot.power <= 0) {
        ui.notifications.warn(`${this.name}: at choke ${choke} the shot has spread ${spreads} times and its Power is gone — ineffective (SR3 p.117).`);
        return null;
      }
      rawDamage = `${p.power + shot.power}${p.level}${p.isStun ? ' Stun' : ''}`;
    }
  }

  // --- Step 3: Roll options dialog (TN + damage code + range + vehicle modifier) ---
  // A worn gyro soaks recoil first — p.113's one allowance against recoil + movement, cumulative with
  // compensation (already inside recoilTN). Its full rating also offsets movement in the GM window — the
  // maintainer's ruling (TODO 18), CC p.34's Max-Gyro wording.
  // TODO 368: the harness or a Cyberarm Gyromount (the higher; a weapon above an LMG is not held by the arm).
  const gyroSource   = game.sr3e.SR3EActor.gyroFor(actor, this);
  const gyro         = game.sr3e.SR3EActor.gyroOnRecoil(gyroSource.rating, fireModeResult?.recoilTN ?? 0);
  const recoilTNMod  = gyro.recoil;
  const woundPenalty = -(actor.system.woundMod ?? 0);
  // Layered armour · SR3 p.285 (TODO 112): +N to "all skills linked to Quickness" — which most
  // ranged weapon skills are. Pre-applied like the wound modifier, and itemised beside it.
  const armorQTN     = this._getDefaultAttribute() === 'quickness'
    ? (actor.system.derived?.armorQuicknessTN ?? 0) : 0;
  // Sustained spells, +2 each on all tests (p.178) — pre-applied with the wound modifier, so
  // `rollPool` is told to skip both.
  const sustainTN    = game.sr3e.SR3EActor.standingTN(actor);
  const perceiveTN   = AstralPerception.mundaneTN(actor.system);   // SR3 p.172 (TODO 373)
  const ras          = game.sr3e.SR3EOrthoAsist.ras(actor);        // a jacked-in decker's RAS override (Matrix p.19)
  const extraTNMod   = recoilTNMod + (fireModeResult?.additionalTNPenalty ?? 0) + woundPenalty + armorQTN + sustainTN + (shot?.tn ?? 0) + perceiveTN + ras.mod;
  const tnBreakdownParts = [];
  if (recoilTNMod)                           tnBreakdownParts.push(`Recoil +${recoilTNMod}`);
  if (gyro.used)                             tnBreakdownParts.push(`Gyro −${gyro.used} of recoil (up to ${gyro.left} off movement too)`);
  for (const w of gyroSource.warnings)       tnBreakdownParts.push(`⚠ ${w}`);
  if (fireModeResult?.additionalTNPenalty)   tnBreakdownParts.push(`Multi-target +${fireModeResult.additionalTNPenalty}`);
  if (woundPenalty > 0)                      tnBreakdownParts.push(`Wound +${woundPenalty}`);
  if (minRangeWarning)                       tnBreakdownParts.push(`⚠ ${minRangeWarning}`);
  if (armorQTN > 0)                          tnBreakdownParts.push(`Layered armour +${armorQTN}`);
  if (sustainTN > 0)                         tnBreakdownParts.push(game.sr3e.SR3EActor.standingNote(actor));
  if (perceiveTN > 0)                        tnBreakdownParts.push(AstralPerception.note(actor.system));
  if (ras.mod)                               tnBreakdownParts.push(ras.note);
  if (shot?.spreads) tnBreakdownParts.push(`Shot spread −${shot.spreads} (choke ${shot.choke}, ${shot.spreads + 1} m wide; Power −${shot.spreads}, their Dodge +${shot.spreads})`);
  if (shot) tnBreakdownParts.push('Shot: everyone in the spread is a valid target, and each gets +1 Damage Resistance die per other target in front of them (p.117 — GM)');
  // Tracer TN bonus is conditional (beyond Short range, non-smartgun) so it is shown
  // as a note for the GM to apply manually rather than baked into the TN.
  const tracerRules = game.sr3e.SR3E.ammoTypes[ammoType] ?? {};
  if (tracerRules.tracer && fireModeResult?.mode === 'FA') {
    const tracerTN = Math.floor(fireModeResult.rounds / 3);
    if (tracerTN > 0) tnBreakdownParts.push(`Tracer −${tracerTN} (beyond Short, non-smartgun — apply manually)`);
  }
  // Called shots are forbidden in Full Auto (SR3 p.114); allowed for every other mode and
  // for melee/thrown/projectile single-target attacks.
  const calledShotAllowed = !(this.type === 'firearm' && fireModeResult?.mode === 'FA');

  // --- The GM sets the situational TN FIRST -------------------------------------
  //
  // Order matters for the human, not the code: the attacker should not be asked to
  // commit Combat Pool against a target number they cannot see yet. So the GM's
  // modifier window resolves BEFORE the attacker's screen opens, and its result
  // becomes the base the attacker's own declarations (range, called shot, take aim)
  // adjust from. Writes nothing either way — see the SR3EQuery negotiate handler.
  // Take Aim (SR3 p.107): the cap and what is already held on this weapon (TODO 341). Resolved here
  // because the roll-options dialog opens before step 4 looks the skill up.
  const _aim = {
    max:   SR3EItem.maxAim(actor, this),
    held:  TakeAim.points(actor.system.aim, this.id),
  };
  _aim.spans = _aim.held > 0 && TakeAim.spans(actor.system.aim, game.sr3e.SR3EActionLedger?.phaseOf(actor));

  // ⚠ The window opens on the TN INCLUDING the measured range band — the attacker's dialog adds range back on top
  // of the GM's delta, so leaving it out here showed the GM a TN one band lower than the player rolled.
  const _gmBase = RangeBands.gmWindowBase(extraTNMod, rangeInfo?.bandIdx ?? -1, game.sr3e.SR3E.rangeTN ?? [0, 1, 2, 5]);
  const _baseTNForGM = _gmBase.baseTN;
  const negotiation = await game.sr3e.SR3EQuery.asGM('sr3e.attack.negotiate', {
    attackerUuid: actor.uuid,
    defenderUuid: targetActor.uuid,
    weaponId:     this.id,
    attackerName: actor.name,
    targetName:   targetActor.name,
    weaponName:   this.name,
    baseTN:       _baseTNForGM,
    baseNote:     [...tnBreakdownParts, ...(_gmBase.note ? [_gmBase.note] : [])].join(' | ') || null,
    gyroLeft:     gyro.left,   // TODO 18 — offsets the Attacker movement rows (p.113)
    gyroRating:   gyroSource.rating,
    gyroUsed:     gyro.used,
    pairOrdinal:  options.pairedShot ? 1 : 0,   // which of two guns — Ambidexterity's split (CC p.96)
    // A bipod / tripod on the gun (TODO 276): the GM ticks it when the shooter is stationary with it set up.
    // …and its printed bracketed RC (SR3 p.276), the GM's call per shot too (mods ruling Q13, 2026-11-07).
    pods:         [...ItemMods.pods(this), ...IntegralRC.podEntry(this.system)],
    recoil:       recoilCtx,
    // Smoke on the map (TODO 164): offered to the window as a preselected Visibility Table row, never forced.
    smoke:        await game.sr3e.SR3EActor.smokeOffer(actor, [targetActor]).catch(() => null),
    distance:     rangeInfo?.distance ?? null,   // the laser sight's 50 m limit (SR3 p.112, TODO 373)
    // The map's vision modes and the light on the target (TODO 325): pre-selections, never forced.
    sight:        game.sr3e.SR3ESenses?.attackSight?.(actor, targetActor, this) ?? null,
  }, { timeout: 300_000 });

  if (negotiation === null) return null;   // GM cancelled the attack — nothing written

  // How much the GM moved the TN. Applied on top of the attacker's own dialog maths
  // so range/called-shot/aim keep working exactly as before rather than being
  // silently overridden.
  const gmTNDelta = Number.isFinite(negotiation?.tn) ? (negotiation.tn - _baseTNForGM) : 0;

  // Name the GM's free modifier on the card. Static wording by design — the window takes a
  // number, not a reason, so the card says THAT a situational modifier was applied and by
  // how much, and the table asks the GM why.
  const _gmSit = Math.trunc(Number(negotiation?.situational) || 0);
  if (_gmSit) tnBreakdownParts.push(`GM situational modifier ${_gmSit > 0 ? '+' : ''}${_gmSit}`);
  if (negotiation?.movementNote) tnBreakdownParts.push(negotiation.movementNote);   // no GM window (TODO 373)

  game.sr3e.SR3ESurprise?.warnAction(actor, targetActor);   // SR3 p.109 — warns, never refuses (TODO 440)
  const weaponOpts = await SR3EItem._promptWeaponRollOptions(targetActor, rawDamage, actor, extraTNMod,
    tnBreakdownParts.length ? tnBreakdownParts.join(' | ') : null, rangeInfo, calledShotAllowed,
    // Lock the attacker's TN field only when a GM actually adjudicated. `negotiation.mods`
    // must NOT be used for this: the skip path returns `{}`, which is truthy, so the field
    // locked on every GM-run NPC attack with no window to unlock it (TODO 50).
    { gmTNDelta, gmSetTN: negotiation?.adjudicated === true, aim: _aim });
  if (!weaponOpts) return null;

  // Anti-Vehicle ammo bypasses the vehicle Power/2 reduction (same effect as the AV-munition checkbox)
  if (ammoType === 'antiVehicle') weaponOpts.avMunition = true;

  let tn = weaponOpts.tn;
  Object.assign(options, weaponOpts.karma ?? {});   // 🍀 extra dice, hold, Hooper-Nelson

  // Resolve final damage (vehicle modifier unless AV munition)
  let effectiveRawDamage = weaponOpts.damageCode;
  let damageBase = SR3EItem.parseDamageCode(effectiveRawDamage, actor);
  if (!damageBase) {
    ui.notifications.warn(`${this.name} has no damage code set. Edit the item to add one (e.g. 9M, (STR+2)M, 6S Stun).`);
  }
  if (targetActor.type === 'vehicle' && damageBase) {
    // Hardened armour compares the reduced Power WITHOUT the burst / full-auto bonus (SR3 p.132, p.149). A code the
    // GM retyped in the dialog is taken as the weapon's own Power (there is no way to tell what they meant).
    const unaug = VehicleArmor.unaugmentedPower(damageBase.power, weaponOpts.damageCode === modeRawDamage ? modePowerBonus : 0);
    const hardenedPower = SR3EItem.vehicleTargetDamage({ ...damageBase, power: unaug }, { av: weaponOpts.avMunition }).damage.power;
    const vd = SR3EItem.vehicleTargetDamage(damageBase, { av: weaponOpts.avMunition });
    damageBase = { ...vd.damage, hardenedPower };
    effectiveRawDamage = `${damageBase.power}${damageBase.level}${damageBase.isStun ? ' Stun' : ''}`;
    if (vd.noEffect) ui.notifications.warn(`${this.name}: ${vd.note}`);
  } else if (damageBase) {
    // Worn hardened armour compares the same unaugmented Power (CC p.51, TODO 276).
    damageBase = { ...damageBase, hardenedPower: VehicleArmor.unaugmentedPower(damageBase.power, weaponOpts.damageCode === modeRawDamage ? modePowerBonus : 0) };
  }

  // The defender declares nothing yet — under RAW they decide after this roll
  // resolves (SR3 sequence step 4). See SR3EActor.handleDodgeDeclare.
  let committedDodgeDice = 0;

  // --- Step 4: Build attacker pool ---
  const skillName = this._getWeaponSkill();
  const skill = SR3EItem.weaponSkill(actor, skillName);

  let pool  = 0;
  let label = `${this.name}`;
  if (damageBase) label += ` [${effectiveRawDamage}]`;
  label += ` vs ${targetActor.name}`;
  if (_gmSit) label += ` — GM situational modifier ${_gmSit > 0 ? '+' : ''}${_gmSit}`;

  let defTnMod = 0, defAllowPool = false, defPoolCap = Infinity;
  if (skill) {
    // Improved Ability / augmentation dice for this weapon's skill.
    const bonusDice  = SR3EItem._skillBonusDice(actor, skill);
    pool = (skill.system.skillRating || 0) + bonusDice;
    const skillSpec  = skill.system.specialisation;
    const baseRating = skill.system.skillRating || 0;
    const bonusNote  = bonusDice ? ` +${bonusDice}` : '';
    const specMatch  = skillSpec && (
      this.name.toLowerCase() === skillSpec.toLowerCase() ||
      this.name.toLowerCase().includes(skillSpec.toLowerCase())
    );
    if (specMatch) {
      pool += 2;
      label += ` (${skill.name} ${baseRating}${bonusNote} (${baseRating + bonusDice + 2}) — ${skillSpec})`;
    } else {
      label += ` (${skill.name} ${baseRating}${bonusNote})`;
    }
  } else {
    // SR3 Default Table — let the user choose specialization / skill / attribute.
    const def = await SR3EItem.promptDefaultChoice(actor, {
      linkedAttr: this._getDefaultAttribute(),
      message:    `No appropriate weapon skill — choose how to default:`,
    });
    if (!def) return null;   // cancelled
    pool         = def.pool;
    defTnMod     = def.tnMod;
    defAllowPool = def.allowPool;
    defPoolCap   = def.poolCap;
    label       += ` — ${def.label}`;
  }

  // Combat Pool was allocated on the roll-options screen, alongside the GM's TN —
  // one dialog, one click, and the attacker could see what they were allocating
  // against. Pool is not allowed when defaulting to an attribute (SR3 Default Table).
  //
  // That screen opens BEFORE defaulting is resolved (skill lookup happens after), so
  // it cannot know the Default Table's pool cap at offer time. The cap is enforced
  // here instead, at the point of actually spending — clamping what was requested
  // rather than what was offered (SR3 p.84-85: half the rating defaulted from).
  await SR3EItem._spendAim(actor, this, weaponOpts.newAimActions ?? 0);
  if (weaponOpts.aim) label += ` — aimed −${weaponOpts.aim}`;
  let karmaDiceCap = null;
  {
    const requested  = (skill || defAllowPool)
      ? Math.min(Math.max(0, weaponOpts.poolDice ?? 0), defPoolCap)
      : 0;
    // Bought Karma dice are capped by the skill/attribute dice, "not including dice from other
    // pools" (SR3 p.246) — so the ceiling is the pool BEFORE Combat Pool joins it.
    karmaDiceCap = pool;
    const combatDice = requested > 0 ? await actor.spendCombatPool(requested) : 0;
    if (combatDice > 0) {
      pool  += combatDice;
      label += ` + ${combatDice} Combat Pool`;
    }
  }

  // Note the called shot on the card label (the +4 TN is already baked into tn; a
  // stage-up has already been applied to effectiveRawDamage).
  if (weaponOpts.calledShot === 'stage') {
    label += ' — 🎯 Called Shot (damage staged up)';
  } else if (weaponOpts.calledShot === 'subtarget') {
    label += ` — 🎯 Called Shot${weaponOpts.calledShotTarget ? `: ${weaponOpts.calledShotTarget}` : ''}`;
  }

  pool  = Math.max(1, pool);
  tn    = tn + defTnMod;   // bake defaulting TN modifier

  // ╔════════════════════ POINT OF NO RETURN ════════════════════════════════╗
  // Every abort path is behind us: the fire-mode dialog, the GM's TN window, the
  // SR3 Default Table and the Combat Pool dialog can all still cancel ABOVE this
  // line, and cancelling any of them writes nothing anywhere.
  //
  // NOTHING belonging to the DEFENDER is touched here at all. Per the SR3 sequence
  // the defender does not decide until step 4, after this roll resolves, so their
  // pool is spent by SR3EActor.handleDodgeDeclare when they actually choose to
  // spend it. Only the attacker's own resources are committed below.
  //
  // DO NOT ADD A WRITE ABOVE THIS BLOCK. The attacker's own commits (recoil,
  // magazine, nocked round, thrown quantity) are all already below it.
  // ╚════════════════════════════════════════════════════════════════════════╝

  // Store full context
  options.weaponItemId       = this.id;
  options.actorId            = actorRef(actor);   // an unlinked attacker's own token (TODO 260)
  options.targetActorId      = actorRef(targetActor);   // a token actor's uuid (TODO 260)
  options.rawDamage          = effectiveRawDamage;
  options.damageBase         = damageBase;
  options.isWeaponRoll       = true;
  options.isMelee            = ['melee'].includes(this.type);
  options.committedDodgeDice = committedDodgeDice;
  options.skipWoundMod       = true;
  options.skipSustainMod     = true;   // pre-applied in the roll-options TN, beside the wound
  options.ammoType           = SR3EItem.flechetteAmmo(this.system, ammoType);   // carried to the soak card for APDS/Flechette

  // p.113's Dodge Test modifiers, carried to the defender. Rounds are those sent at THIS
  // target — NOT roundsExpended: walking-fire waste travels between targets and is not
  // volume of fire this defender is dodging. The wound modifier is read from the defender
  // at dodge time, not from here.
  options.burstRounds        = ['BF', 'FA'].includes(fireModeResult?.mode)
    ? (fireModeResult?.rounds ?? 0) : 0;
  options.shotgunSpread      = fireModeResult?.shotgunSpread ?? 0;

  /* Missile Parry (p.170) needs two things the defender cannot see: what KIND of weapon is
   * incoming — the power catches arrows and thrown knives, never bullets — and the range band,
   * because its TN is 10 minus that band's base target number. */
  options.weaponType         = this.type;
  options.rangeBandIdx       = Number.isInteger(weaponOpts?.rangeBandIdx) ? weaponOpts.rangeBandIdx : null;
  // A called shot at the target's weapon (SR3 p.114, TODO 367): the card offers the GM the weapon's damage.
  options.calledWeapon       = weaponOpts?.calledShot === 'subtarget' && WeaponDamage.mentionsWeapon(weaponOpts.calledShotTarget);

  // Commit recoil — update rounds fired counter before the roll — and who was shot at (TODO 56.2).
  {
    const changes = { 'system.targetsThisPhase': PhaseTargets.add(actor.system.targetsThisPhase, _phase, _targetKey, targetToken?.id ?? null) };
    if (fireModeRounds > 0) changes['system.roundsFiredThisPhase'] = (actor.system.roundsFiredThisPhase ?? 0) + fireModeRounds;
    await actor.update(changes);
  }

  // Decrement the weapon's loaded magazine when tracking is enabled. Bullets fired =
  // max(1, mode rounds) plus walking-fire waste. Warns (never blocks) when the mag runs dry.
  if (this.type === 'firearm' && game.settings.get('The2ndChumming3e', 'trackAmmo')) {
    const bulletsFired = Math.max(1, SR3EItem.roundsExpended(fireModeResult ?? { rounds: 1 }));
    const loaded       = this.system.loadedRounds ?? 0;
    if (loaded <= 0) {
      ui.notifications.warn(`${this.name} has no rounds loaded — firing anyway. Reload from the weapons tab.`);
    } else {
      const newLoaded = Math.max(0, loaded - bulletsFired);
      await this.update({ 'system.loadedRounds': newLoaded });
      if (newLoaded === 0)          ui.notifications.warn(`${this.name} is now empty — reload.`);
      else if (loaded < bulletsFired) ui.notifications.warn(`${this.name} ran dry mid-burst (${loaded} were loaded).`);
    }
  }

  // Bows/crossbows spend their single nocked arrow/bolt; must re-nock before firing again.
  if (this._usesNockedAmmo() && game.settings.get('The2ndChumming3e', 'trackAmmo')) {
    const loaded = this.system.loadedRounds ?? 0;
    if (loaded > 0) {
      await this.update({ 'system.loadedRounds': loaded - 1 });
      const noun = this._weaponLoadMechanism() === 'bolt' ? 'bolt' : 'arrow';
      ui.notifications.info(`${this.name} loosed — no ${noun} nocked. Reload to nock another.`);
    }
  }

  // The action it is (TODO 48): thrown — Throw Weapon; a gun or bow — by FIRE MODE, because full
  // auto is a different action (Fire Automatic Weapon, Complex, p.108) from SS/SA/BF (Simple, p.106).
  // Two guns are ONE action (p.106): the first gun charges it, the second (`pairedShot`) does not.
  const _pair = fireModeResult?.pair ?? null;
  if (!options.quickDrawn && !options.pairedShot) {
    game.sr3e.SR3EActionLedger?.charge(actor,
      this._isConsumable() ? 'throwWeapon' : _pair ? Hands.pairAction(fireModeResult?.mode, _pair.mode) : game.sr3e.SR3EActionLedger.rules.fireAction(fireModeResult?.mode),
      `${this.name}${fireModeResult?.mode ? ` (${fireModeResult.mode})` : ''}${_pair ? ` + ${actor.items.get(_pair.weaponId)?.name ?? 'second gun'} (${_pair.mode})` : ''}`);
  }
  await this._consumeThrown();
  const _rolled = await actor.rollPool(pool, tn, label, { ...options, karmaDiceCap });
  if (_pair) {
    const partner = actor.items.get(_pair.weaponId);
    if (partner) await partner.rollWeapon({ pairedShot: { mode: _pair.mode, rounds: _pair.rounds, otherFresh: _pair.ownFresh, roundsBefore: _pair.roundsBefore } });
  }
  return _rolled;
}

  /**
   * Vehicle / drone weapon attack flow.
   *
   * Pool:
   *   VCR (jumped in):                    pilot actor's Gunnery skill + wound mod, Control Pool
   *   RCD or Autonomous:                  vehicle's Pilot rating, no pools (SR3 p.154)
   *
   * TN: target Sig + range modifier (editable)
   * Fire Control: bonus dice added to pool (vehicle mod)
   */
  async rollVehicleWeapon(options = {}) {
    const actor = this.actor;
    game.sr3e.SR3EActionLedger?.begin(actor);   // snapshot for the GM's undo (TODO 48)
    if (!actor) { ui.notifications.warn('No actor for this weapon.'); return null; }
    game.sr3e.SR3EDroneNetwork?.warnIfOffNetwork(actor, this);   // TODO 231 — ⚠ only (SR3 p.156)

    let rawDamage = this.system.damage || '';

    // Step 1: Target
    const targetActor = await SR3EItem._promptTarget(actor);
    if (!targetActor) return null;
    // Surprise (SR3 p.109, TODO 440): the vehicle or its driver may be the one who was surprised. Warns, never refuses.
    if (!game.sr3e.SR3ESurprise?.warnAction(actor, targetActor)) {
      const driver = actorFrom(actor.system.driverActorId?.trim() ?? '');
      if (driver) game.sr3e.SR3ESurprise?.warnAction(driver, targetActor);
    }

    // Step 1b: Fire mode and RECOIL (SR3 p.151, p.153; TODO 282) — the mount's halving or compensation, a recoil adjuster, a gyro.
    // A laser and the water cannon have none (R3R p.88, SR3 p.307); a weapon of single shots has nothing to accumulate.
    const vmount   = VehicleMounts.mountOf(actor.items, this);
    const vProfile = VehicleWeaponRecoil.profile(this);
    const vComp    = VehicleWeaponRecoil.compensation({ mount: vmount, adjuster: VehicleWeaponRecoil.adjusterRating(actor.items),
      gyro: VehicleWeaponRecoil.gyroRating(actor.items), vehicleRc: actor.system?.recoilCompensation ?? 0 });
    // R3 p.142 (TODO 368): what the vehicle's gyros say — stated in the dialog, nothing applied here (Handling is `VehicleMods`'s).
    vComp.notes = Gyro.vehicle({ rating: VehicleWeaponRecoil.gyroRating(actor.items), body: actor.system?.attributes?.body?.base ?? 0 }).notes;
    let vFire = { mode: vProfile.modes.length === 1 ? vProfile.modes[0] : (vProfile.modes[0] ?? ''), rounds: 0, recoilTN: 0, comp: vComp.rc };
    if (vProfile.recoils) {
      vFire = await SR3EItem._promptVehicleFireMode(this, actor, vProfile, vComp, vmount);
      if (!vFire) return null;
      const parsedMode = SR3EItem.parseDamageCode(rawDamage, actor);
      if (parsedMode && ['BF', 'FA'].includes(vFire.mode)) {
        const staged = SR3EItem.fireModeDamage({ power: parsedMode.power, level: parsedMode.level ?? 'M', mode: vFire.mode, rounds: vFire.rounds });
        rawDamage = `${staged.power}${staged.level}${parsedMode.isStun ? ' Stun' : ''}`;
      }
    }

    // Step 2: Resolve attacker pool
    const driverActId = actor.system.driverActorId?.trim() ?? '';
    const controlMode = actor.system.controlMode ?? '';
    const vcrMode     = controlMode === 'vcr';
    let   pilotActor  = driverActId ? actorFrom(driverActId) : null;
    let   pool          = 0;
    let   poolLabel     = '';
    let   pilotWoundMod = 0;
    let   pilotSustain  = 0;
    let   pilotPerceive = 0;
    let   gunneryDefaulting   = false;
    let   gunneryDefTnMod     = 0;
    let   gunneryDefAllowPool = false;
    let   gunneryDefPoolCap   = Infinity;

    let vcrLevel = 0;
    // Jumped in (VCR) the rigger rolls their own Gunnery; a secondary drone or the captain's chair
    // (RCD) rolls the drone's Pilot Rating, with no pools (SR3 p.154).
    const roller = Rigging.droneTestRoller(controlMode, !!pilotActor);
    if (pilotActor && roller === 'rigger') {
      const modeLabel  = 'VCR';
      const gunnery    = pilotActor.items.find(i => i.type === 'skill' && /gunnery/i.test(i.name));
      if (gunnery) {
        // Improved Ability / augmentation dice on the gunner's Gunnery skill.
        const bonusDice = SR3EItem._skillBonusDice(pilotActor, gunnery);
        const base = (gunnery.system.skillRating ?? gunnery.system.rating ?? 0) + bonusDice;
        const shown = `${gunnery.system.skillRating ?? gunnery.system.rating ?? 0}${bonusDice ? ` +${bonusDice}` : ''}`;
        const spec  = gunnery.system.specialisation ?? '';
        const specMatch = spec && (
          this.name.toLowerCase().includes(spec.toLowerCase()) ||
          (this.system.weaponType ?? '').toLowerCase().includes(spec.toLowerCase())
        );
        pool      = specMatch ? base + 2 : base;
        poolLabel = specMatch
          ? `${pilotActor.name} (${modeLabel}): Gunnery ${shown} (${pool}) — ${spec}`
          : `${pilotActor.name} (${modeLabel}): Gunnery ${shown}`;
      } else {
        // SR3 Default Table — let the user choose specialization / skill / attribute for the pilot.
        const def = await SR3EItem.promptDefaultChoice(pilotActor, {
          linkedAttr: 'intelligence',
          message:    `${pilotActor.name} has no <strong>Gunnery</strong> skill — choose how to default:`,
        });
        if (!def) return null;   // cancelled
        pool                = def.pool;
        poolLabel           = `${pilotActor.name} (${modeLabel}): ${def.label}`;
        gunneryDefaulting   = true;
        gunneryDefTnMod     = def.tnMod;
        gunneryDefAllowPool = def.allowPool;
        gunneryDefPoolCap   = def.poolCap;
      }
      // The gunner's wounds are a TARGET NUMBER modifier (SR3 p.125), read from the derived
      // `woundMod` so Pain Resistance, Damage Compensators and the Pain Editor count. This used to
      // take them off the DICE POOL, re-derived from the raw boxes — wrong in kind and blind to all
      // three. The roll goes through the vehicle's rollPool, which has no wounds of its own, so the
      // TN has to carry the pilot's.
      pilotWoundMod = game.sr3e.SR3EActor.woundTN(pilotActor);
      pilotSustain  = game.sr3e.SR3EActor.standingTN(pilotActor);   // p.178 spells + M&M p.110 drugs, all tests
      pilotPerceive = AstralPerception.mundaneTN(pilotActor.system);   // SR3 p.172 (TODO 373)

      if (vcrMode) {
        const activeVCRId = pilotActor.system.activeVCRItemId ?? '';
        const vcrItem = activeVCRId
          ? pilotActor.items.get(activeVCRId)
          : CyberCapacity.findVcr(pilotActor.items);   // a built-in rig too (TODO 276)
        // ⚠ `vcrLevel()`, not `system.rating`: the shipped rigs store 0 with the level in the name.
        if (vcrItem) vcrLevel = vcrLevelOf(vcrItem);
      }
    } else {
      const pilotRating = vehicleStat(actor, 'pilot');
      pool      = pilotRating;
      poolLabel = pilotActor
        ? `RCD (${pilotActor.name}, captain's chair): Pilot ${pilotRating}`
        : `Autonomous: Pilot ${pilotRating}`;
    }

    // Control Pool for gunnery: VCR only — Reaction base + 2 × VCR, at most the skill dice (SR3 p.44).
    // RCD cannot use Control Pool for weapon tests; Auto has no pool at all.
    let controlPoolMax = 0;
    if (vcrMode && pilotActor) {
      const reactionBase = pilotActor.system.attributes?.reaction?.base ?? 0;
      // Only what is left this Combat Turn (TODO 373).
      controlPoolMax = Rigging.controlPoolDice(Math.min(Rigging.controlPool(reactionBase, vcrLevel),
        pilotActor.system.derived?.availableControlPool ?? 0), pool);
    }
    // No pool dice allowed when defaulting to an attribute.
    if (gunneryDefaulting) controlPoolMax = Math.min(controlPoolMax, gunneryDefPoolCap);

    // Combat Pool for the jumped-in rigger only (SR3 p.154, p.152, p.157) — a secondary drone gets none.
    const combatPoolMax = Rigging.gunneryCombatPool(roller, pilotActor?.system?.derived?.availableCombatPool ?? 0,
      { defaulting: gunneryDefaulting, poolCap: gunneryDefPoolCap });

    // Firing from a secondary drone while jumped into another (SR3 p.157, TODO 237) — warn, never refuse.
    const primaryWarn = PrimaryDrone.fireWarning(
      { id: actor.id, name: actor.name, rigger: driverActId, mode: controlMode },
      PrimaryDrone.roster(game.actors), (a, b) => ActorRef.same(a, b));
    if (primaryWarn) ui.notifications.warn(`${actor.name}: ${primaryWarn}.`);

    // Step 3: Roll options dialog
    const baseSig  = targetActor.type === 'vehicle'
      ? vehicleStat(targetActor, 'sig')
      : 4;
    const weaponOpts = await SR3EItem._promptVehicleWeaponRollOptions(
      this, targetActor, pool, poolLabel, baseSig, rawDamage, vcrLevel, controlPoolMax, combatPoolMax
    );
    if (!weaponOpts) return null;

    // Charge the Combat Pool through the pool helper and roll what it actually deducted (tests/pool-spend).
    let combatDice = 0;
    if (combatPoolMax > 0 && pilotActor && weaponOpts.combatPool > 0) {
      combatDice = await pilotActor.spendCombatPool(Math.min(weaponOpts.combatPool, combatPoolMax));
      if (combatDice < weaponOpts.combatPool) {
        ui.notifications.warn(`${pilotActor.name}: only ${combatDice} of ${weaponOpts.combatPool} Combat Pool dice were available.`);
      }
    }

    // Charge the Control Pool too and roll what was actually deducted (TODO 373).
    let controlDice = 0;
    if (controlPoolMax > 0 && pilotActor && weaponOpts.controlPool > 0) {
      controlDice = await pilotActor.spendControlPool(Math.min(weaponOpts.controlPool, controlPoolMax));
      if (controlDice < weaponOpts.controlPool) {
        ui.notifications.warn(`${pilotActor.name}: only ${controlDice} of ${weaponOpts.controlPool} Control Pool dice were available.`);
      }
    }

    // Sensor-enhanced gunnery adds half the Sensor Rating (round down) as DICE · SR3 p.152.
    const finalPool = Math.max(1, pool + controlDice + combatDice + (weaponOpts.sensorDice ?? 0));
    const tn        = weaponOpts.tn + gunneryDefTnMod + pilotWoundMod + pilotSustain + pilotPerceive + vFire.recoilTN;   // defaulting + the gunner's wounds, spells and astral sight + recoil
    const cpNote    = (controlDice > 0 ? ` + CP${controlDice}` : '')
                    + (pilotPerceive > 0 ? ` (perceiving +${pilotPerceive})` : '')
                    + (combatDice > 0 ? ` + Combat Pool ${combatDice}` : '')
                    + (weaponOpts.sensorDice > 0 ? ` + Sensor ${weaponOpts.sensorDice}` : '');
    const woundNote = (vFire.recoilTN > 0 ? ` (recoil +${vFire.recoilTN})` : '')
                    + (pilotWoundMod > 0 ? ` (${pilotActor.name} wounded +${pilotWoundMod} TN)` : '')
                    + (pilotSustain  > 0 ? ` (${game.sr3e.SR3EActor.standingNote(pilotActor)})` : '');
    const label     = `🚗 ${this.name} [${weaponOpts.damageCode}] vs ${targetActor.name} — ${poolLabel}${cpNote}${woundNote}${primaryWarn ? ` — ⚠ ${actor.name} is ${primaryWarn}` : ''}`;

    // Step 4: Vehicle damage modifier (unless AV munition)
    let effectiveRawDamage = weaponOpts.damageCode;
    let damageBase = SR3EItem.parseDamageCode(effectiveRawDamage, actor);
    if (!damageBase) {
      ui.notifications.warn(`${this.name} has no damage code set.`);
    }
    if (targetActor.type === 'vehicle' && damageBase) {
      const vd = SR3EItem.vehicleTargetDamage(damageBase, { av: weaponOpts.avMunition });
      damageBase = vd.damage;
      effectiveRawDamage = `${damageBase.power}${damageBase.level}${damageBase.isStun ? ' Stun' : ''}`;
      if (vd.noEffect) ui.notifications.warn(`${this.name}: ${vd.note}`);
    }
    // An AV munition halves the vehicle's armour instead (p.149) — the soak card reads it from here.
    if (weaponOpts.avMunition) options.ammoType = 'antiVehicle';

    options.weaponItemId       = this.id;
    options.actorId            = actorRef(actor);   // an unlinked attacker's own token (TODO 260)
    options.targetActorId      = actorRef(targetActor);   // a token actor's uuid (TODO 260)
    options.rawDamage          = effectiveRawDamage;
    options.damageBase         = damageBase;
    options.isWeaponRoll       = true;
    options.isMelee            = false;
    options.committedDodgeDice = 0;

    // Fire Mounted or Vehicle Weapon — Complex, SR3 p.108 (TODO 48). Charged to whichever of the
    // vehicle and its pilot holds the Combat Phase; the ledger ignores the one that does not.
    for (const who of new Set([actor, pilotActor].filter(Boolean))) game.sr3e.SR3EActionLedger?.charge(who, 'fireVehicleWeapon', this.name);

    // Commit the rounds to the phase counter (recoil accumulates, SR3 p.153) and, for a side-firing fixed mount, post the
    // Handling penalty and OFFER the Crash Test — never rolled for them (SR3 p.307, R3R p.136; TODO 308).
    const vRounds = VehicleWeaponRecoil.roundsFor(vFire.mode, vFire.rounds);
    if (vRounds > 0) await actor.update({ 'system.roundsFiredThisPhase': (vFire.before ?? actor.system.roundsFiredThisPhase ?? 0) + vRounds });
    await SR3EItem._postSideFireCard(actor, vmount, vFire.recoilTN);

    return actor.rollPool(finalPool, tn, label, options);
  }

  /**
   * The vehicle weapon's fire mode and recoil dialog (TODO 282). Same recoil figure a firearm gets (`VehicleWeaponRecoil.recoilTN`,
   * cross-checked against `SR3EItem.recoilTN`); the compensation is editable. Returns `{ mode, rounds, recoilTN, comp }` or null.
   */
  static async _promptVehicleFireMode(weapon, vehicle, profile, comp, mount) {
    const halve = !!mount?.halve;
    const before = vehicle.system?.roundsFiredThisPhase ?? 0;
    const firedBefore = el => Math.max(0, parseInt(el.querySelector('#vfm-before')?.value) || 0);   // editable: nothing clears it outside a fight
    const esc = v => foundry.utils.escapeHTML(String(v ?? ''));
    const labels = { SS: 'SS — single shot', SA: 'SA — semi-auto', BF: 'BF — burst fire', FA: 'FA — full auto' };
    const modeOpts = profile.modes.map(m => `<option value="${m}">${labels[m]}</option>`).join('');
    const mountLine = mount
      ? esc(mount.halve ? `${mount.mod.name}: recoil halved before compensation, no heavy-weapon doubling (${VehicleMounts.PAGES[mount.kind]})`
                        : `${mount.mod.name}: +${mount.rc} compensation (${VehicleMounts.PAGES[mount.kind]})`)
      : 'Not linked to a mount — no halving and no mount compensation; pick its mount on the Weapons tab.';
    const partsLine = comp.parts.length ? comp.parts.map(p => `${esc(p.label)} ${p.amount} (${esc(p.page)})`).join(' · ') : 'none';
    let result = null;
    await foundry.applications.api.DialogV2.wait({
      window: { title: `${weapon.name} — Fire Mode & Recoil` },
      render: (_event, dialog) => {
        const el = dialog.element;
        const out = el.querySelector('#vfm-out');
        const upd = () => {
          const mode = el.querySelector('#vfm-mode')?.value;
          const fa = mode === 'FA';
          el.querySelector('#vfm-fa-row').style.display = fa ? '' : 'none';
          const n = parseInt(el.querySelector('#vfm-fa')?.value) || 3;
          const c = parseInt(el.querySelector('#vfm-comp')?.value) || 0;
          const tn = VehicleWeaponRecoil.recoilTN({ mode, roundsBefore: firedBefore(el), roundsThisShot: n, comp: c, heavy: profile.heavy, halve });
          out.textContent = `Recoil +${tn} to the target number`;
        };
        el.querySelectorAll('#vfm-mode, #vfm-fa, #vfm-comp, #vfm-before').forEach(x => x.addEventListener('input', upd));
        upd();
      },
      content: `
        <p style="font-size:12px;margin:0 0 6px">${mountLine}</p>
        ${profile.heavy && !halve ? '<p style="font-size:12px;color:var(--sr-amber);margin:0 0 6px">⚠ Heavy weapon: 2× uncompensated recoil (SR3 p.153)</p>' : ''}
        ${comp.warnings.map(w => `<p style="font-size:12px;color:var(--sr-amber);margin:0 0 6px">⚠ ${esc(w)}</p>`).join('')}
        ${(comp.notes ?? []).map(n => `<p style="font-size:12px;color:var(--sr-muted);margin:0 0 6px">${esc(n)}</p>`).join('')}
        <p style="font-size:12px;margin:0 0 6px">Compensation: ${partsLine}</p>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:6px 12px;font-size:12px">
          <label>Mode <select id="vfm-mode">${modeOpts}</select></label>
          <label>Compensation <input type="number" id="vfm-comp" value="${comp.rc}" min="0"/></label>
          <label>Rounds already fired this phase <input type="number" id="vfm-before" value="${before}" min="0"/></label>
          <label id="vfm-fa-row" style="display:none">Full-auto rounds <input type="number" id="vfm-fa" value="10" min="3" max="10"/></label>
        </div>
        <p id="vfm-out" style="font-weight:bold;margin:8px 0 0"></p>`,
      buttons: [
        { label: 'Fire', action: 'fire', default: true, callback: (_e, _b, dialog) => {
          const el = dialog.element;
          const mode = el.querySelector('#vfm-mode')?.value ?? 'SS';
          const rounds = mode === 'FA' ? Math.min(10, Math.max(3, parseInt(el.querySelector('#vfm-fa')?.value) || 3)) : VehicleWeaponRecoil.roundsFor(mode);
          const c = Math.max(0, parseInt(el.querySelector('#vfm-comp')?.value) || 0);
          result = { mode, rounds, comp: c, before: firedBefore(el),
            recoilTN: VehicleWeaponRecoil.recoilTN({ mode, roundsBefore: firedBefore(el), roundsThisShot: rounds, comp: c, heavy: profile.heavy, halve }) };
        } },
        { label: 'Cancel', action: 'cancel' },
      ],
    });
    return result;
  }

  /**
   * A side-firing fixed mount was fired (SR3 p.307, R3R p.136; TODO 308): state the Handling it makes the driver test against
   * and OFFER the Driving Test against it (`.sr-side-drive-btn`, R3 p.136) and the Crash Test (`.sr-crash-open-btn`). Nothing is rolled
   * or applied here. No card for any other mount.
   */
  static async _postSideFireCard(vehicle, mount, recoil) {
    const side = VehicleWeaponRecoil.sideFire({ mount, recoil, handling: OffRoad.handling(vehicle), vehicleType: vehicle.system?.vehicleType });
    if (!side) return null;
    // The driver rolls the Driving Test (a jumped-in rigger or the seated driver); with none, the vehicle's own decider.
    const driver = actorFrom(vehicle.system?.driverActorId?.trim() ?? '');
    const driverRef = actorRef(driver ?? vehicle);
    return ChatMessage.create({
      speaker: ChatMessage.getSpeaker({ actor: vehicle }),
      content: `<div class="sr-roll-card">
        <div class="sr-roll-header">🚗 ${foundry.utils.escapeHTML(vehicle.name)} — side-firing mount</div>
        <div class="sr-staging-result" style="color:var(--sr-amber)">${foundry.utils.escapeHTML(side.note)}</div>
        <div class="sr-soak-action">
          <button class="sr-side-drive-btn" data-vehicle-id="${actorRef(vehicle)}" data-decider-id="${driverRef}" data-added="${side.added}">🚗 Driving Test vs Handling ${side.against}</button>
          <button class="sr-crash-open-btn" data-vehicle-id="${actorRef(vehicle)}">💥 ${foundry.utils.escapeHTML(vehicle.name)} — Crash Test</button>
        </div>
      </div>`,
    });
  }

  /**
   * Roll options dialog for vehicle weapon attacks.
   */
  static async _promptVehicleWeaponRollOptions(weapon, targetActor, pool, poolLabel, baseSig, rawDamage, _vcrLevel = 0, controlPoolMax = 0, combatPoolMax = 0) {
    const isVehicleTarget = targetActor.type === 'vehicle';
    const sensorRating    = vehicleStat(weapon.actor, 'sensor');
    /* Sensor-enhanced gunnery · SR3 p.152: "rolls a number of dice equal to the character's Gunnery
     * Skill plus half the vehicle's Sensor Rating (round down) … The test target number is equal to
     * the target's Signature", modified by the p.154 table. Steeler's example (p.153): Sig 5, −3
     * direct LOS, Gunnery 4 + Sensor 3/2 = 5 dice. ⚠ Neither the Sensor nor the VCR comes off the
     * TN — the code subtracted one or the other until the 0.6.1 rules check (TODO 168). */
    const sensorDice      = SR3EItem.sensorGunneryDice(sensorRating);
    const defaultTN       = Math.max(2, baseSig);

    // Signal-degradation modifiers on the firing vehicle's network: manual gunnery suffers the
    // Simsense penalty, indirect fire the System penalty (R3 pp.37-38). Folded into the TN live.
    const SR3EActor = game.sr3e.SR3EActor;
    const simMod = SR3EActor._signalTierMod(weapon.actor?.system?.signalMonitor?.simsense ?? 0);
    const sysMod = SR3EActor._signalTierMod(weapon.actor?.system?.signalMonitor?.system ?? 0);
    const shotOpts = [
      ['direct',   0,      'Direct fire (no network mod)'],
      ['manual',   simMod, `Manual gunnery (Simsense +${simMod})`],
      ['indirect', sysMod, `Indirect fire (System +${sysMod})`],
    ];

    const wireDialog = (_app, html) => {
      const el = html?.querySelector ? html : html?.[0];
      const sel = el.querySelector('#vw-shottype');
      const sig = el.querySelector('#vw-sig');
      sel?.addEventListener('change', () => {   // drawn only when the network is degraded
        const mod = parseInt(sel.selectedOptions[0]?.dataset.mod) || 0;
        if (sig) sig.value = defaultTN + mod;
      });
    };

    let result = null;
    await foundry.applications.api.DialogV2.wait({
      render: (_event, dialog) => wireDialog(dialog, dialog.element),
      window: { title: `${weapon.name} — Attack Options` },
      content: `
        <style>
          .vw-info { background:var(--sr-surface);border:1px solid var(--sr-border);border-radius:var(--r);padding:8px;font-size:12px;margin-bottom:10px; }
          .vw-info-row { display:flex;justify-content:space-between;margin:2px 0;color:var(--sr-muted); }
          .vw-info-row span:last-child { color:var(--sr-text);font-weight:bold; }
          .vw-grid { display:grid;grid-template-columns:1fr 1fr;gap:6px 12px;font-size:12px; }
          .vw-full { grid-column:1/-1; }
          label.vw-field { display:flex;flex-direction:column;gap:3px;color:var(--sr-muted); }
          label.vw-field select, label.vw-field input {
            background:var(--sr-surface);color:var(--sr-text);border:1px solid var(--sr-accent);
            border-radius:var(--r);padding:2px 5px;width:100%;box-sizing:border-box;
          }
        </style>
        <div class="vw-info">
          <div class="vw-info-row"><span>Pool</span><span>${poolLabel}</span></div>
          <div class="vw-info-row"><span>Sensor</span><span>${sensorRating}</span></div>
          <div class="vw-info-row"><span>Target</span><span>${targetActor.name}${isVehicleTarget ? ` (Sig ${baseSig})` : ''}</span></div>
        </div>
        <div class="vw-grid">
          <label class="vw-field">Base TN (Sig)
            <input type="number" id="vw-sig" value="${defaultTN}" min="2" max="30"/>
          </label>
          <label class="vw-field">Range modifier
            <select id="vw-range">
              <option value="0">Short (+0)</option>
              <option value="2">Medium (+2)</option>
              <option value="4">Long (+4)</option>
              <option value="8">Extreme (+8)</option>
            </select>
          </label>
          ${(simMod || sysMod) ? `
          <label class="vw-field vw-full" title="Network degradation modifies gunnery through the drone">Shot type (signal degradation)
            <select id="vw-shottype">
              ${shotOpts.map(([k, m, lbl]) => `<option value="${k}" data-mod="${m}">${lbl}</option>`).join('')}
            </select>
          </label>` : ''}
          ${controlPoolMax > 0
            ? `<label class="vw-field">Control Pool dice (max ${controlPoolMax})
                 <input type="number" id="vw-fc" value="${controlPoolMax}" min="0" max="${controlPoolMax}"/>
               </label>`
            : `<label class="vw-field" style="color:var(--sr-muted)">Control Pool
                 <input type="number" id="vw-fc" value="0" min="0" max="0" disabled style="opacity:0.4"
                        title="Control Pool unavailable — VCR required for gunnery"/>
               </label>`
          }
          ${combatPoolMax > 0
            ? `<label class="vw-field" title="SR3 p.154: a jumped-in rigger may use Combat Pool dice for the drone; p.152 adds them to the Sensor-Enhanced Gunnery Test">Combat Pool dice (max ${combatPoolMax})
                 <input type="number" id="vw-cbp" value="0" min="0" max="${combatPoolMax}"/>
               </label>` : ''}
          <label class="vw-field vw-full" title="SR3 p.152 — needs a successful Sensor Test to lock on first. Manual gunnery gets no Sensor dice.">
            <span><input type="checkbox" id="vw-sensor" ${sensorDice > 0 ? 'checked' : 'disabled'}/>
            Sensor-enhanced gunnery: +${sensorDice} dice (½ Sensor ${sensorRating}, round down)</span>
          </label>
          <label class="vw-field">Damage Code
            <input type="text" id="vw-damage" value="${rawDamage}"/>
          </label>
          ${isVehicleTarget ? `
            <div class="vw-full" style="padding:6px 8px;background:var(--sr-surface);border:1px solid var(--sr-accent);border-radius:var(--r);font-size:11px">
              <div style="color:var(--sr-accent);margin-bottom:4px">⚠ Vehicle target (SR3 p.149): Power ÷2 (round down), Level −1; Light damage has no effect</div>
              <label style="display:flex;align-items:center;gap:6px;cursor:pointer">
                <input type="checkbox" id="vw-av"/>
                AV munition <span style="color:var(--sr-muted)">(no halving or level drop; the armour is halved instead)</span>
              </label>
            </div>
          ` : ''}
        </div>
      `,
      buttons: [
        {
          label: 'Roll',
          action: 'roll',
          default: true,
          callback: (_e, _b, dialog) => {
            const el  = dialog.element;
            const sig = Math.max(2, parseInt(el.querySelector('#vw-sig')?.value)   || baseSig);
            const rng = parseInt(el.querySelector('#vw-range')?.value) || 0;
            result = {
              tn:          Math.max(2, sig + rng),
              controlPool: Math.max(0, parseInt(el.querySelector('#vw-fc')?.value) || 0),
              combatPool:  Math.min(combatPoolMax, Math.max(0, parseInt(el.querySelector('#vw-cbp')?.value) || 0)),
              damageCode:  el.querySelector('#vw-damage')?.value.trim() || rawDamage,
              avMunition:  el.querySelector('#vw-av')?.checked ?? false,
              sensorDice:  el.querySelector('#vw-sensor')?.checked ? sensorDice : 0,
            };
          }
        },
        { label: 'Cancel', action: 'cancel' },
      ],
    });
    return result;
  }

  /**
   * True for weapons consumed on use (thrown weapons / grenades). Bows are reusable.
   */
  _isConsumable() {
    return ThrownWeapons.isConsumed(this, game.sr3e.SR3E.thrownCategories);   // a sling is not (TODO 363)
  }

  /**
   * True for bows/crossbows that nock a single arrow/bolt from the ammo stockpile
   * (capacity 1, deplete like firearm magazines). Slings are excluded by config.
   */
  _usesNockedAmmo() {
    return this.type === 'projectile'
      && !!game.sr3e.SR3E.nockedAmmoByCategory?.[this.system.category ?? ''];
  }

  /**
   * The loading mechanism this weapon feeds from — firearms parse it from their ammo-capacity
   * string ("15(c)" → 'c'); nocked bows/crossbows map their category → 'arrow' / 'bolt'.
   */
  _weaponLoadMechanism() {
    if (this.type === 'firearm') return SR3EItem._parseLoadMechanism(this.system.ammunition ?? '');
    if (this.type === 'projectile') return game.sr3e.SR3E.nockedAmmoByCategory?.[this.system.category ?? ''] ?? '';
    return '';
  }

  /**
   * Magazine size — firearms parse it from the ammo-capacity string; nocked bows/crossbows
   * hold exactly one round.
   */
  _weaponMagazineSize() {
    if (this.type === 'firearm') return SR3EItem._parseMagazineSize(this.system.ammunition ?? '');
    if (this._usesNockedAmmo()) return 1;
    return 0;
  }

  /**
   * The mini-grenade a grenade launcher is loaded with — the ammunition item its last reload came from
   * (`equippedAmmoId`) — or null: not a launcher, nothing recorded, or that stock is gone (the launcher's
   * own fields are used then, as before). TODO 163, SR3 p.283.
   */
  _loadedGrenade() {
    if (this.type !== 'firearm' || !(MiniGrenade.isLauncher(this.system) || Rocket.isLauncher(this.system))) return null;
    const ammo = this.actor?.items.get(this.system.equippedAmmoId || '');
    return ammo?.type === 'ammunition' ? ammo : null;
  }

  /**
   * A launched grenade spends one round from the magazine when ammo tracking is on. The AoE path never
   * did, so a launcher fired forever (found with TODO 163).
   */
  async _spendLaunchedRound() {
    if (this.type !== 'firearm' || !game.settings.get('The2ndChumming3e', 'trackAmmo')) return;
    const loaded = this.system.loadedRounds ?? 0;
    if (loaded <= 0) return;   // guarded earlier
    await this.update({ 'system.loadedRounds': loaded - 1 });
    if (loaded === 1) ui.notifications.warn(`${this.name} is now empty — reload.`);
  }

  /**
   * Decrement a thrown weapon's readied batch, and its quantity when ammo tracking is on.
   */
  async _consumeThrown() {
    if (!this._isConsumable()) return;
    // One fewer of the readied batch (TODO 342) — what is in hand, whether or not ammunition is tracked.
    const held = game.sr3e.ReadyWeapon.throwUpdate(this);
    if (held) await this.update(held);
    if (!game.settings.get('The2ndChumming3e', 'trackAmmo')) return;
    const qty = this.system.quantity ?? 0;
    if (qty <= 0) return; // guarded earlier, but be safe
    const newQty = qty - 1;
    await this.update({ 'system.quantity': newQty });
    if (newQty === 0) ui.notifications.warn(`That was your last ${this.name}.`);
  }

  /**
   * Parse a weapon's loading mechanism from its ammo-capacity string.
   * e.g. "15(c)" → 'c', "5 (cy)" → 'cy', "40(sb)" → 'sb', "(Internal)" → 'internal'.
   * Matches the longest code first so "cy"/"sb" win over "c"/"s". Returns '' if none found.
   */
  static _parseLoadMechanism(ammoCapacityStr) {
    const m = String(ammoCapacityStr ?? '').match(/\(([^)]+)\)/);
    if (!m) return '';
    const code = m[1].trim().toLowerCase();
    const keys = Object.keys(game.sr3e.SR3E.ammoLoadMechanisms);
    // exact match first, then longest-prefix
    if (keys.includes(code)) return code;
    const sorted = keys.slice().sort((a, b) => b.length - a.length);
    return sorted.find(k => code.startsWith(k)) ?? '';
  }

  /**
   * Parse a weapon's magazine size (the number) from its ammo-capacity string.
   * e.g. "15(c)" → 15, "5 (cy)" → 5, "(Internal)" → 0. Returns 0 if no number.
   */
  static _parseMagazineSize(ammoCapacityStr) {
    const m = String(ammoCapacityStr ?? '').match(/(\d+)/);
    return m ? parseInt(m[1]) : 0;
  }

  /**
   * This weapon's range bands [shortMax, mediumMax, longMax, extremeMax] in metres.
   * Priority: weapon rangeOverride ("5/15/30/50") → fixed category table (firearms,
   * SR3E.weaponRanges) → Strength-scaled table (bows/thrown, SR3E.weaponRangeMultipliers
   * × the attacker's Strength). Returns null if none apply.
   */
  _getRangeBands(actor = this.actor) {
    const override = (this.system.rangeOverride ?? '').trim();
    if (override) {
      const parts = override.split(/[\/,\s]+/).map(Number).filter(n => !isNaN(n));
      if (parts.length === 4) return parts;
    }
    const cat = this.system.category ?? '';
    const fixed = game.sr3e.SR3E.weaponRanges?.[cat];
    if (fixed) return fixed;
    const mult = game.sr3e.SR3E.weaponRangeMultipliers?.[cat];
    if (mult) {
      // SR3 p.110/p.118: a bow's or crossbow's range comes from the WEAPON's Strength Minimum, not the archer's
      // Strength; thrown weapons keep the thrower's.
      const str = RangeBands.rangeStrength(cat, this.system.strMin,
        actor?.system?.attributes?.strength?.value ?? actor?.system?.attributes?.strength?.base ?? 1);
      return mult.map(m => m * str);
    }
    return null;
  }

  /**
   * Classify a distance (metres) into a range band. Returns
   * { idx, label, tnMod, beyond } — beyond=true means past Extreme (out of range).
   */
  static _rangeBandForDistance(bands, metres) {
    const labels = ['Short', 'Medium', 'Long', 'Extreme'];
    // F6 — Extreme is TN 9, i.e. +5 (SR3 p.111); this fallback said +3 until 0.5.2.
    const tn     = game.sr3e.SR3E?.rangeTN ?? [0, 1, 2, 5];
    for (let i = 0; i < 4; i++) {
      if (metres <= bands[i]) return { idx: i, label: labels[i], tnMod: tn[i] ?? 0, beyond: false };
    }
    return { idx: 3, label: 'Beyond Extreme', tnMod: tn[3] ?? 5, beyond: true };
  }

  /**
   * Grid distance (scene units, assumed metres) between two tokens, or null if it
   * can't be measured (missing token, different scenes, no canvas).
   */
  static _measureDistance(aToken, tToken) {
    if (!aToken || !tToken || !canvas?.ready) return null;
    const aScene = aToken.scene?.id ?? aToken.document?.parent?.id;
    const tScene = tToken.scene?.id ?? tToken.document?.parent?.id;
    if (aScene && tScene && aScene !== tScene) return null;
    const a = aToken.center ?? aToken.object?.center;
    const t = tToken.center ?? tToken.object?.center;
    if (!a || !t) return null;
    try {
      const path = canvas.grid.measurePath([a, t]);
      return path?.distance ?? null;
    } catch {
      return null;
    }
  }

  /**
   * True when two tokens occupy the same or an adjacent square (the 8 surrounding squares) —
   * "adjacent squares only" for melee, independent of the scene's diagonal rule. Returns true
   * when adjacency can't be determined (no canvas/tokens) so callers never warn spuriously.
   */
  static _tokensAdjacent(aToken, tToken) {
    if (!aToken || !tToken || !canvas?.ready) return true;
    const a = aToken.center ?? aToken.object?.center;
    const t = tToken.center ?? tToken.object?.center;
    if (!a || !t) return true;
    try {
      const ao = canvas.grid.getOffset(a);
      const to = canvas.grid.getOffset(t);
      return Math.abs(ao.i - to.i) <= 1 && Math.abs(ao.j - to.j) <= 1;
    } catch {
      const dM = SR3EItem._measureDistance(aToken, tToken);
      const gridM = canvas.dimensions?.distance ?? 1;
      return dM == null || dM <= gridM * 1.5;
    }
  }

  /**
   * Resolve the attack target. Prefers a single canvas target (the "T" tool) so its
   * token can be measured; returns { actor, token } or null to fall back to the dialog.
   */
  static _acquireCanvasTarget() {
    const targets = Array.from(game.user?.targets ?? []);
    if (targets.length === 1 && targets[0]?.actor) {
      return { actor: targets[0].actor, token: targets[0] };
    }
    return null;
  }

  /**
   * A disposable launcher that has fired is "useless except as an unwieldly club" (CC p.28, TODO 365). Not a refusal:
   * the GM may rule otherwise (a houseruled reload kit), so ask — and a yes puts it back in service.
   * Resolves true when nothing is spent, or the player says go on.
   */
  static async _confirmSpent(item, verb) {
    if (!Rocket.disposable(item.name, item.system) || !item.getFlag('The2ndChumming3e', 'spent')) return true;
    const go = await foundry.applications.api.DialogV2.confirm({
      window: { title: `${item.name} is spent` },
      content: `<p>${foundry.utils.escapeHTML(item.name)} is a disposable launcher and has already been fired — useless except as a club (CC p.28).</p><p>${verb === 'load' ? 'Load it' : 'Fire it'} anyway? The GM's ruling.</p>`,
      yes: { default: false },
    });
    if (go) await item.unsetFlag('The2ndChumming3e', 'spent');
    return !!go;
  }

  /**
   * Reload this firearm (or nock a bow/crossbow) from the actor's ammo stock · SR3 p.280, TODO 114.
   *
   * Magazine size comes from the gun's ammo-capacity string; compatible stock is filtered by
   * loading mechanism. `AmmoStock` holds the rule — the book's Ammo Reloading Table:
   * - **a reload** (pre-filled clip, speed loader, belt) is SWAPPED — one is used, and the rounds
   *   left in the old one are lost;
   * - **loose rounds** TOP UP, a Complex Action per (Quickness) rounds (2 for break action), and the
   *   dialog asks how many go in this time.
   * The action it takes is said, never enforced (TODO 48). Ammo tracking off: only the type is set.
   */
  async reload() {
    if (this.type !== 'firearm' && !this._usesNockedAmmo()) return;
    const actor = this.actor;
    if (!actor) return;
    if (this.type === 'firearm' && Rocket.isLauncher(this.system) && !(await SR3EItem._confirmSpent(this, 'load'))) return;
    game.sr3e.SR3EActionLedger?.begin(actor);   // snapshot for the GM's undo (TODO 48)
    const SR3E    = game.sr3e.SR3E;
    const trackOn = game.settings.get('The2ndChumming3e', 'trackAmmo');
    const gunMech = this._weaponLoadMechanism();
    const magSize = this._weaponMagazineSize();

    if (trackOn && magSize <= 0) {
      ui.notifications.warn(`${this.name} has no magazine size — set its ammo capacity (e.g. 15(c)) on the item.`);
      return;
    }

    // ⚠ Not from storage — the stash is not on the character (TODO 113), the same rule as worn
    // armour and a medkit. A stack split into storage used to be offered here.
    // The gun's ammunition class (SR3 p.279): a box already stated for another class is not offered.
    const gunClass = this.type === 'firearm' ? AmmoStock.gunClass(this.system.category) : null;
    // A shotgun-rules weapon (Roomsweeper, SR3 p.277) also takes shotgun ammunition (p.279).
    const gunClasses = this.type === 'firearm' ? AmmoStock.gunClasses(this.system) : null;
    const grenadeLauncher = this.type === 'firearm' && MiniGrenade.isLauncher(this.system);
    const rocketLauncher  = this.type === 'firearm' && Rocket.isLauncher(this.system);
    const launcher = grenadeLauncher || rocketLauncher;   // its load is one round ITEM (damage and blast are the round's)
    let stock = actor.items.filter(i =>
      i.type === 'ammunition' && !i.getFlag('The2ndChumming3e', 'stored')
      && AmmoStock.fits(i.system, gunMech, gunClasses, this.name)   // loose rounds fit any gun of their class; a clip only its own weapon (p.281)
      && SR3EItem.weaponAcceptsAmmoType(this.system, i.system.ammoType ?? 'regular')   // a flechette weapon takes no other type (TODO 161)
      && (!grenadeLauncher || MiniGrenade.isMiniGrenade(i.system))   // a launcher fires only mini-grenades (SR3 p.279, TODO 163)
      && (!rocketLauncher || (Rocket.isRocket(i.system) && Rocket.fitsLauncher(i.system, this.name))));   // …and a missile launcher only rockets and missiles (p.120), a specialized one only its own (CC p.28, TODO 365)
    if (trackOn) stock = stock.filter(i => AmmoStock.stock(i.system).count > 0);
    if (stock.length === 0) {
      // Clips this gun would take but for their weapon — say whose they are (SR3 p.281, TODO 203).
      const others = actor.items.filter(i => i.type === 'ammunition' && !i.getFlag('The2ndChumming3e', 'stored')
        && AmmoStock.fits(i.system, gunMech, gunClasses) && !AmmoStock.weaponFits(i.system, this.name));
      if (others.length) {
        ui.notifications.warn(`No compatible ammo in stock for ${this.name} — spare clips are not interchangeable (SR3 p.281): ${others.map(i => `${i.name} is for the ${i.system.forWeapon}`).join('; ')}. Change "Clip for" on the item if that is wrong.`);
        return;
      }
      ui.notifications.warn(Shotgun.usesRules(this.system)
        ? `No compatible ammo in stock for ${this.name} — it takes normal rounds or shotgun rounds (SR3 p.277).`
        : SR3EItem.flechetteAmmo(this.system, 'regular') === 'regular'
        ? `No compatible ammo in stock for ${this.name}${gunClass ? ` (${gunClass} class — SR3 p.279)` : ''}.`
        : `No compatible ammo in stock for ${this.name} — a flechette weapon takes only ordinary rounds (SR3 p.116).`);
      return;
    }

    // A launcher's load is one grenade item (TODO 163) — see AmmoStock.reloadPlan.
    const loadedId = launcher ? (this.system.equippedAmmoId || '') : '';
    const current = { rounds: this.system.loadedRounds ?? 0, type: this.system.loadedAmmoType ?? null, ammoId: loadedId };
    const choice  = await SR3EItem._promptReloadChoice(stock, this, magSize, trackOn, current);
    if (!choice?.id) return;
    const ammo = actor.items.get(choice.id);
    if (!ammo) return;
    const type      = ammo.system.ammoType ?? 'regular';
    const typeLabel = SR3E.ammoTypes[type]?.label ?? 'Regular';
    // A box with no class stated is stated now: the ammunition was bought for this class of gun (p.279).
    const stampClass = this.type === 'firearm' ? AmmoStock.classForType(this.system, type) : gunClass;
    if (stampClass && !String(ammo.system.gunClass ?? '').trim()) await ammo.update({ 'system.gunClass': stampClass });
    // An unassigned clip becomes this weapon's the first time it is loaded (SR3 p.281, TODO 203).
    const stampGun = this.type === 'firearm' ? AmmoStock.clipStamp(ammo.system, this.name) : null;
    if (stampGun) {
      await ammo.update({ 'system.forWeapon': stampGun });
      ui.notifications.info(`${ammo.name} is now the ${stampGun}'s — spare clips are not interchangeable (SR3 p.281).`);
    }

    if (!trackOn) {
      await this.update({ 'system.loadedAmmoType': type, 'system.loadedRounds': magSize, 'system.equippedAmmoId': ammo.id });
      // The actions are the book's whether or not the rounds are counted (TODO 340; found by the §40 walk).
      SR3EItem._chargeReload(actor, this, ammo.system, Math.max(0, magSize - (current.rounds || 0)), gunMech);
      ui.notifications.info(`${this.name} loaded with ${typeLabel}.`);
      return;
    }

    const plan = AmmoStock.reloadPlan(ammo.system, magSize, current, { want: choice.want, ammoId: ammo.id });
    if (plan.taken <= 0) {
      ui.notifications.info(`${this.name} is already full — nothing loaded.`);
      return;
    }
    await ammo.update({ [`system.${plan.field}`]: plan.remaining });
    // `equippedAmmoId` — the stock this load came from; a launcher fires that grenade (`_loadedGrenade`).
    await this.update({ 'system.loadedAmmoType': type, 'system.loadedRounds': plan.loaded, 'system.equippedAmmoId': ammo.id });
    const returnedTo = plan.returned > 0 ? await SR3EItem._returnRounds(actor, gunMech, current.type, plan.returned, AmmoStock.classForType(this.system, current.type) ?? gunClass, loadedId) : null;
    const quickness = actor.system?.attributes?.quickness?.value ?? 1;
    const actions   = AmmoStock.reloadActions(ammo.system, { taken: plan.taken, quickness, gunMech }).text;
    // Charge what the Ammo Reloading Table says it took (TODO 48): a clip swap is Remove Clip + Insert
    // Clip (two Simple, p.107/106), loose rounds a Complex each (Reload Firearm, p.108), and nocking an
    // arrow or bolt is Ready Weapon (p.106 — "a bow … previously made ready using … Ready Weapon").
    SR3EItem._chargeReload(actor, this, ammo.system, plan.taken, gunMech);
    const parts = [
      `${this.name}: ${plan.loaded}/${magSize} × ${typeLabel}`,
      plan.topUp ? `topped up with ${plan.taken}` : '',
      plan.mismatch ? `a ${ammo.system.roundsPerReload}-round reload in a gun that holds ${magSize}` : '',
      plan.discarded ? `${plan.discarded} unfired round${plan.discarded === 1 ? '' : 's'} lost with the old load` : '',
      returnedTo ? `${plan.returned} unfired round${plan.returned === 1 ? '' : 's'} unloaded into ${returnedTo}` : '',
      `${AmmoStock.describe({ ...ammo.system, [plan.field]: plan.remaining })} left`,
    ].filter(Boolean);
    ui.notifications.info(`${parts.join(' — ')}.${actions ? ` Takes: ${actions}.` : ''}`);
  }

  /**
   * Charge a reload to the ledger (TODO 48) — what the Ammo Reloading Table says it took: a clip swap is
   * Remove Clip + Insert Clip (two Simple, p.107/106), loose rounds a Complex each (Reload Firearm, p.108),
   * nocking an arrow or bolt is Ready Weapon (p.106). Called with ammunition tracking on AND off: the
   * actions are spent either way (with tracking off `taken` is the rounds the gun was short).
   */
  static _chargeReload(actor, weapon, ammoSys, taken, gunMech) {
    const LG = game.sr3e.SR3EActionLedger;
    const quickness = actor.system?.attributes?.quickness?.value ?? 1;
    const cost = AmmoStock.reloadActions(ammoSys, { taken, quickness, gunMech });
    if (/^(arrow|bolt)$/.test(gunMech)) LG?.charge(actor, 'readyWeapon', weapon.name);
    else if (cost.simple >= 2) { LG?.charge(actor, 'removeClip', weapon.name).then(() => LG?.charge(actor, 'insertClip', weapon.name)); }
    else for (let i = 0; i < cost.complex; i++) LG?.charge(actor, 'reloadFirearm', weapon.name);
  }

  /**
   * Empty a firearm · TODO 134 (there was no way to unload one). The unfired rounds go back into the
   * character's LOOSE-round stock of their type (`_returnRounds`) — never into a clip item, which is
   * what TODO 133 reported: a partly fired clip is not a full one, so the rounds come back loose,
   * the same rule that makes loading round by round lossless (the maintainer, 2026-09-13).
   * A clip gun charges Remove Clip (SR3 p.107); the book has no action for anything else.
   * Ammo tracking off: there is no count to return, so the button is not offered.
   */
  async unload() {
    if (this.type !== 'firearm') return;
    const actor = this.actor;
    if (!actor) return;
    const n = this.system.loadedRounds ?? 0;
    if (n <= 0) { ui.notifications.info(`${this.name} is already empty.`); return; }
    game.sr3e.SR3EActionLedger?.begin(actor);   // snapshot for the GM's undo (TODO 48)
    const gunMech  = this._weaponLoadMechanism();
    const gunClass = AmmoStock.gunClass(this.system.category);
    const type     = this.system.loadedAmmoType ?? 'regular';
    await this.update({ 'system.loadedRounds': 0 });
    const homeId   = MiniGrenade.isLauncher(this.system) || Rocket.isLauncher(this.system) ? (this.system.equippedAmmoId || '') : '';   // TODO 163
    const into = await SR3EItem._returnRounds(actor, gunMech, type, n, AmmoStock.classForType(this.system, type) ?? gunClass, homeId);
    const cost = AmmoStock.unloadActions(gunMech);
    if (cost.simple > 0) game.sr3e.SR3EActionLedger?.charge(actor, 'removeClip', this.name);
    ui.notifications.info(`${this.name}: ${n} unfired round${n === 1 ? '' : 's'} unloaded into ${into} — ${cost.text}.`);
  }

  /**
   * Put unfired rounds taken OUT of a gun back into the character's loose-round stock of that
   * type — the one it already carries, else a new item. Loading round by round never loses a round
   * (the maintainer, 2026-09-13), and a gun holds one ammunition type, so switching type this way
   * unloads the old rounds rather than discarding them. Returns the stock item's name.
   */
  static async _returnRounds(actor, mech, type, n, gunClass = null, homeId = '') {
    const t = type || 'regular';
    // A launcher's mini-grenades go back to the grenade they were loaded from, or to a new box — never
    // to another box of the type: every mini-grenade is `regular`, so that would pour defensive rounds
    // into an offensive box (TODO 163).
    const own = homeId ? actor.items.get(homeId) : null;
    const ownFits = own?.type === 'ammunition' && AmmoStock.unit(own.system) === 'rounds';
    // Rounds out of a gun are that gun's class (p.279): they go back to a box of the same class.
    const sameType = () => actor.items.find(i => i.type === 'ammunition' && !i.getFlag('The2ndChumming3e', 'stored')
      && AmmoStock.fits(i.system, mech, gunClass) && (i.system.ammoType ?? 'regular') === t
      && (!gunClass || String(i.system.gunClass ?? '') === gunClass)
      && AmmoStock.unit(i.system) === 'rounds'
      && !AmmoStock.fromName(i.name));   // never a clip still counted in rounds — the rounds would read as full clips (TODO 133)
    const home = homeId ? (ownFits ? own : null) : sameType();
    if (home) {
      await home.update({ 'system.rounds': (home.system.rounds ?? 0) + n });
      return home.name;
    }
    const label = game.sr3e.SR3E.ammoTypes[t]?.label ?? 'Regular';
    const [made] = await actor.createEmbeddedDocuments('Item', [{ name: `${label} rounds (unloaded)`, type: 'ammunition',
      system: { ammoType: t, loadMechanism: mech || 'c', countedIn: 'rounds', rounds: n, gunClass: gunClass ?? '' } }]);
    return made?.name ?? `${label} rounds`;
  }

  /**
   * Reload dialog — pick the stock to load and, for loose rounds, how many go in this time.
   * Returns `{ id, want }` (`want` null = fill it) or null when cancelled. The action each choice
   * takes (SR3 p.280) is shown live.
   */
  static async _promptReloadChoice(stock, weapon, magSize, trackOn, current = {}) {
    const SR3E      = game.sr3e.SR3E;
    const mech      = weapon._weaponLoadMechanism();
    const mechLabel = mech ? (SR3E.ammoLoadMechanisms[mech] ?? mech) : '';
    const quickness = weapon.actor?.system?.attributes?.quickness?.value ?? 1;
    const opts = stock.map((a, i) => {
      const typeLabel = SR3E.ammoTypes[a.system.ammoType ?? 'regular']?.label ?? 'Regular';
      const stockTxt  = trackOn ? ` — ${AmmoStock.describe(a.system)}` : '';
      return `<option value="${a.id}" ${i === 0 ? 'selected' : ''}>${a.name} (${typeLabel})${stockTxt}</option>`;
    }).join('');
    const inGun = trackOn && (current.rounds ?? 0) > 0
      ? ` In the gun now: <strong>${current.rounds}/${magSize}</strong> ${SR3E.ammoTypes[current.type ?? 'regular']?.label ?? ''}.` : '';

    // Per dialog, never the global renderDialogV2 hook (TODO 20).
    const wireReload = (_app, html) => {
      const sel = html.querySelector('#reload-select');
      const row = html.querySelector('#reload-rounds-row');
      const inp = html.querySelector('#reload-rounds');
      const out = html.querySelector('#reload-plan');
      if (!sel || !out) return;
      const refresh = (fromSelect = false) => {
        const ammo = stock.find(a => a.id === sel.value);
        if (!ammo || !trackOn) { out.textContent = ''; if (row) row.style.display = 'none'; return; }
        const loose = AmmoStock.stock(ammo.system).unit === 'rounds';
        const full  = AmmoStock.reloadPlan(ammo.system, magSize, current, { ammoId: ammo.id });   // fill it
        if (row) row.style.display = loose ? '' : 'none';
        if (loose && inp) {
          inp.max = String(full.taken);
          if (fromSelect || inp.value === '') inp.value = String(full.taken);
        }
        const want = loose && inp ? Number(inp.value) : null;
        const plan = AmmoStock.reloadPlan(ammo.system, magSize, current, { want, ammoId: ammo.id });
        const act  = AmmoStock.reloadActions(ammo.system, { taken: plan.taken, quickness, gunMech: mech }).text;
        out.textContent = plan.taken <= 0 ? 'Already full.'
          : `${plan.loaded}/${magSize} in the gun afterwards${plan.discarded ? ` — ${plan.discarded} unfired lost` : ''}${plan.returned ? ` — ${plan.returned} unfired go back into stock` : ''}.${act ? ` ${act}.` : ''}`;
      };
      sel.addEventListener('change', () => refresh(true));
      inp?.addEventListener('input', () => refresh(false));
      refresh(true);
    };

    let result = null;
    await foundry.applications.api.DialogV2.wait({
      render: (_event, dialog) => wireReload(dialog, dialog.element),
      window: { title: `${weapon.name} — Reload` },
      content: `
        <div style="padding:8px 0">
          <p style="margin:0 0 8px;font-size:12px;color:var(--sr-muted)">
            Choose ammo to load${mechLabel ? ` (only <strong>${mechLabel}</strong> ammo shown)` : ''}.${inGun}
          </p>
          <select id="reload-select" style="width:100%">${opts}</select>
          <label id="reload-rounds-row" style="display:none;margin-top:6px;font-size:12px">
            Loose rounds to insert:
            <input type="number" id="reload-rounds" min="0" step="1" style="width:60px"/>
          </label>
          <p id="reload-plan" style="margin:6px 0 0;font-size:12px;color:var(--sr-muted)"></p>
        </div>`,
      buttons: [
        {
          label: 'Reload',
          action: 'reload',
          default: true,
          callback: (_e, _b, dialog) => {
            const el   = dialog.element;
            const id   = el.querySelector('#reload-select')?.value ?? null;
            const row  = el.querySelector('#reload-rounds-row');
            const want = row && row.style.display !== 'none' ? Math.max(0, parseInt(el.querySelector('#reload-rounds')?.value) || 0) : null;
            result = id ? { id, want } : null;
          },
        },
        { label: 'Cancel', action: 'cancel' },
      ],
    });
    return result;
  }

  /**
   * Nominate a circular blast point on the canvas. Draws a plain PIXI circle that follows
   * the cursor — no MeasuredTemplate document OR placeable (both are deprecated in Foundry
   * v14, merged into Region) — so nothing here emits a compatibility warning. Left-click
   * detonates, right-click / Esc cancels. Returns { center, radius } (scene coords) or null.
   */
  static async _placeBlastTemplate(actor, radius, hint = `Aim the ${radius}m blast — left-click to detonate, right-click or Esc to cancel.`) {
    if (!canvas?.ready) return null;
    const aToken = actor.getActiveTokens?.()[0] ?? null;
    const origin = aToken
      ? { x: aToken.center.x, y: aToken.center.y }
      : { x: canvas.dimensions.width / 2, y: canvas.dimensions.height / 2 };

    const pxPerM   = canvas.dimensions.size / canvas.dimensions.distance;
    const radiusPx = Math.max(1, radius * pxPerM);

    // The layer holding our graphics shares the scene coordinate system, so positions read
    // back directly as scene coords (what aoeCenter / token.center expect).
    const layer = canvas.interface ?? canvas.primary ?? canvas.stage;
    const g     = new PIXI.Graphics();
    layer.addChild(g);

    const draw = (x, y) => {
      g.clear();
      g.beginFill(0xcc3300, 0.20);
      g.lineStyle(2, 0xcc3300, 0.9);
      g.drawCircle(x, y, radiusPx);
      g.endFill();
    };
    const snap = (x, y) => {
      try {
        const p = canvas.grid.getSnappedPoint({ x, y }, { mode: CONST.GRID_SNAPPING_MODES.CENTER });
        return { x: p.x, y: p.y };
      } catch { return { x, y }; }
    };

    let cx = origin.x, cy = origin.y;
    draw(cx, cy);

    ui.notifications.info(hint);

    return await new Promise(resolve => {
      const cleanup = () => {
        canvas.stage.off('pointermove', onMove);
        canvas.stage.off('pointerdown', onDown);
        window.removeEventListener('keydown', onKey, true);
        canvas.app?.view?.removeEventListener?.('contextmenu', onContext, true);
        try { g.destroy(); } catch { /* ignore */ }
      };
      const onMove = (event) => {
        try {
          const local = layer.toLocal(event.global);
          const s = snap(local.x, local.y);
          cx = s.x; cy = s.y;
          draw(cx, cy);
        } catch { /* ignore */ }
      };
      const onDown = (event) => {
        const btn = event.button ?? event.data?.button ?? 0;
        if (btn !== 0) return;          // let right-click reach the contextmenu handler
        cleanup();
        resolve({ center: { x: cx, y: cy }, radius });
      };
      const onContext = (event) => { event.preventDefault(); cleanup(); resolve(null); };
      const onKey = (event) => { if (event.key === 'Escape') { event.preventDefault(); event.stopPropagation(); cleanup(); resolve(null); } };

      canvas.stage.on('pointermove', onMove);
      canvas.stage.on('pointerdown', onDown);
      window.addEventListener('keydown', onKey, true);
      canvas.app?.view?.addEventListener?.('contextmenu', onContext, true);
    });
  }

  /**
   * Roll options for a thrown / launched AoE weapon: TN (auto range mod by grenade type),
   * damage code, grenade type, and a Confined Space (Chunky Salsa) tickbox. Targets and
   * scatter are resolved AFTER the throw roll. opts.throwDistance = thrower→nominated metres.
   * Returns { tn, damageCode, grenadeType, useSalsaGUI, karma } or null.
   */
  /**
   * The attacker-side modifiers a thrown AoE weapon's TN carries before range — pure.
   *
   * The throw rolls with `skipWoundMod`, exactly as the single-target path does, because the
   * roll-options TN is meant to hold the wound already. The grenade dialog never added it, so a
   * wounded character threw at an unhurt TN (found 2026-09-14). Layered armour (SR3 p.285) rides
   * with it on a Quickness-linked skill, as it does in the single-target dialog.
   *
   * @param {{woundMod?: number, armorQTN?: number}} o  woundMod is NEGATIVE, as everywhere
   * @returns {{mod: number, parts: string[]}}
   */
  static throwPreTN({ woundMod = 0, armorQTN = 0, perceiving = 0, ras = null } = {}) {
    const wound = Math.max(0, -Math.min(0, Number(woundMod) || 0));
    const armor = Math.max(0, Number(armorQTN) || 0);
    const parts = [];
    if (wound) parts.push(`Wound +${wound}`);
    if (armor) parts.push(`Layered armour +${armor}`);
    const perc = Math.max(0, Number(perceiving) || 0);
    if (perc) parts.push(`Perceiving astrally +${perc}`);
    const jacked = Math.max(0, Number(ras?.mod) || 0);
    if (jacked) parts.push(ras.note);
    return { mod: wound + armor + perc + jacked, parts };
  }

  /**
   * The Sling Launcher's setup · CC p.13 (TODO 413): what it throws (a grenade the character carries, or any
   * object under a kilogram), and whether two characters hold the ends. Their Strengths are typed — they are
   * other people — and the lowest of the three sets the range. Returns
   * `{ grenade, damageCode, anchored, anchors, strength }`, or null if cancelled.
   */
  static async _promptSlingSetup(actor, weapon) {
    const esc      = foundry.utils.escapeHTML;
    const track    = game.settings.get('The2ndChumming3e', 'trackAmmo');
    const grenades = actor.items.filter(i => i.type === 'thrown' && (i.system.isAoE ?? false)
      && !i.getFlag('The2ndChumming3e', 'stored') && (!track || (i.system.quantity ?? 0) > 0));
    const own      = Math.max(1, actor.system?.attributes?.strength?.value ?? actor.system?.attributes?.strength?.base ?? 1);
    const strMin   = Number(weapon.system?.strMin) || 5;
    const wire = (_app, html) => {
      const el = html?.querySelector ? html : (html?.[0] ?? null);
      if (!el) return;
      const pick = el.querySelector('#sr-sling-payload');
      const dmg  = el.querySelector('#sr-sling-damage');
      const anc  = el.querySelector('#sr-sling-anchored');
      const note = el.querySelector('#sr-sling-note');
      const sync = () => {
        const g = grenades.find(i => i.id === pick?.value);
        if (dmg) { dmg.readOnly = !!g; if (g) dmg.value = g.system.damage ?? ''; }
        el.querySelectorAll('.sr-sling-anchor-str').forEach(n => { n.disabled = !anc?.checked; });
        const anchors = [...el.querySelectorAll('.sr-sling-anchor-str')].map(n => Number(n.value));
        const notes = SlingLauncher.setupNotes({ strMin, drawer: own, anchors, anchored: !!anc?.checked });
        if (note) note.innerHTML = notes.map(n => `<div>${esc(n)}</div>`).join('');
      };
      pick?.addEventListener('change', sync);
      anc?.addEventListener('change', sync);
      el.querySelectorAll('.sr-sling-anchor-str').forEach(n => n.addEventListener('input', sync));
      sync();
    };
    let result = null;
    await foundry.applications.api.DialogV2.wait({
      render: (_event, dialog) => wire(dialog, dialog.element),
      window: { title: `${weapon.name} — payload and anchors` },
      content: `
        <div style="padding:8px 0">
          <div style="margin-bottom:10px"><label>Payload:
            <select id="sr-sling-payload" style="margin-left:8px"><option value="">Another object (under ${SlingLauncher.MAX_KG} kg)</option>
              ${grenades.map(g => `<option value="${g.id}">${esc(g.name)}${track ? ` (×${g.system.quantity ?? 0})` : ''}</option>`).join('')}
            </select></label></div>
          <div style="margin-bottom:10px"><label>Damage Code of the object:
            <input type="text" id="sr-sling-damage" value="" placeholder="none" style="width:80px;margin-left:8px"/></label>
            <div style="font-size:11px;color:var(--sr-muted);margin-top:4px">Blank: it just lands where it scatters and its effect is yours to rule (CC p.13: "Per object").</div></div>
          <div style="margin-bottom:10px"><label><input type="checkbox" id="sr-sling-anchored"/>
            Two characters hold the ends while you draw (+1 target number, +1 scatter die)</label>
            <div style="margin-top:4px">Their Strength:
              <input type="number" class="sr-sling-anchor-str" value="${own}" min="1" style="width:50px;margin:0 6px" disabled/>
              <input type="number" class="sr-sling-anchor-str" value="${own}" min="1" style="width:50px" disabled/></div></div>
          <div id="sr-sling-note" style="font-size:11px;color:var(--sr-amber)"></div>
          <div style="font-size:11px;color:var(--sr-muted);margin-top:6px">Range is an aerodynamic grenade's (SR3 p.119) at the lowest Strength of those holding it (your own is ${own}); it scatters the same way. Each must meet Strength ${strMin}.</div>
        </div>`,
      buttons: [{
        label: 'Continue', action: 'ok', default: true,
        callback: (_e, _b, dialog) => {
          const el       = dialog.element;
          const anchored = !!el.querySelector('#sr-sling-anchored')?.checked;
          const anchors  = [...el.querySelectorAll('.sr-sling-anchor-str')].map(n => Number(n.value));
          const grenade  = grenades.find(i => i.id === el.querySelector('#sr-sling-payload')?.value) ?? null;
          result = {
            grenade, anchored, anchors,
            damageCode: grenade ? (grenade.system.damage ?? '') : (el.querySelector('#sr-sling-damage')?.value ?? '').trim(),
            strength: SlingLauncher.strength(own, anchors, anchored) ?? own,
          };
        },
      }, { label: 'Cancel', action: 'cancel' }],
    });
    return result;
  }

  static async _promptWeaponRollOptionsAoE(rawDamage, actor, opts = {}) {
    const SR3E       = game.sr3e.SR3E;
    const throwDist  = opts.throwDistance ?? null;
    // Wound (and layered armour) — pre-applied, since the throw skips rollPool's wound modifier.
    const pre        = opts.pre ?? { mod: 0, parts: [] };
    const roundTN    = Number(opts.roundTN) || 0;   // a round's own modifier — the Vogeljager at the ground, +4 (CC p.28, TODO 365)
    const baseTN     = 4 + pre.mod + roundTN;
    // The Sling Launcher ranges at the lowest Strength of those holding it (CC p.13, TODO 413).
    const str        = Math.max(1, opts.slingStrength ?? actor?.system?.attributes?.strength?.value
                              ?? actor?.system?.attributes?.strength?.base ?? 1);
    // ⚠ GRENADES have their own target-number row — Long is 8, not 6 (SR3 p.119). This used
    // to read `rangeTN`, which is the FIREARMS row, so every long throw was two points easier
    // than the book allows.
    const rangeTNarr = SR3E.grenadeRangeTN ?? [0, 1, 4, 5];
    // A missile launcher offers only the rocket row; nothing else offers it (TODO 233).
    const gTypes     = Object.fromEntries(Object.entries(SR3E.grenadeTypes ?? {})
      .filter(([k]) => (k === 'rocket') === !!opts.rocket)
      .filter(([k]) => !opts.slingStrength || k === SlingLauncher.GRENADE_TYPE));   // a sling ranges and scatters as an aerodynamic grenade (CC p.13)

    // Range band for a grenade type at the throw distance → { label, tnMod, beyond } or null.
    function bandFor(type) {
      if (throwDist == null) return null;
      const cfg = gTypes[type]; if (!cfg) return null;
      const bands = cfg.rangeFixed ? (opts.rocket ? Rocket.rangeBands(cfg.rangeFixed, opts.launcherName) : cfg.rangeFixed)   // the Briefcase Rocket: half (SotA2064 p.34)
        : (cfg.rangeMult ? cfg.rangeMult.map(m => m * str) : null);
      if (!bands) return null;
      const labels = ['Short', 'Medium', 'Long', 'Extreme'];
      const tns = cfg.rangeTN ?? rangeTNarr;   // rockets use the ordinary row (p.111), grenades their own (p.119)
      for (let i = 0; i < 4; i++) if (throwDist <= bands[i]) return { label: labels[i], tnMod: tns[i] ?? 0, beyond: false };
      return { label: 'Beyond Extreme', tnMod: tns[3] ?? 5, beyond: true };
    }

    // A launcher scatters and ranges as one (SR3 p.119); anything else starts at the first type.
    const initType  = opts.launcher && gTypes.launcher ? 'launcher' : (Object.keys(gTypes)[0] ?? 'standard');
    const typeOpts  = Object.entries(gTypes).map(([k, v]) =>
      `<option value="${k}" ${k === initType ? 'selected' : ''}>${v.label}</option>`).join('');
    const aimCtx    = { max: 0, held: 0, spans: false, ...opts.aim };
    const heldAim   = Math.min(aimCtx.held, aimCtx.max);
    const defaultTN = Math.max(2, baseTN + (bandFor(initType)?.tnMod ?? 0) - heldAim);
    // SR3 p.118: a mini-grenade arms only after about five metres — said, never enforced.
    const armNote   = opts.launcher && !MiniGrenade.arms(throwDist)
      ? `<div style="font-size:11px;color:var(--sr-amber);margin-top:4px">⚠ Under ${MiniGrenade.ARMS_AT} m: a mini-grenade does not arm before it has travelled about ${MiniGrenade.ARMS_AT} metres, and does not detonate if it hits anything first (SR3 p.118).</div>`
      : opts.rocket && Rocket.tooClose(throwDist, opts.launcherName)
      ? `<div style="font-size:11px;color:var(--sr-amber);margin-top:4px">⚠ Under ${Rocket.minRange(opts.launcherName)} m, a missile launcher's minimum range (SR3 p.111).</div>`
      : '';
    // A missile: its Intelligence in dice, and a vehicle's Signature as the TN (SR3 p.120, TODO 233).
    const missileRows = opts.rocket && opts.intelligence > 0 ? `
          <div style="margin-bottom:10px"><label><input type="checkbox" id="sr-guidance" checked/>
            Use the missile's targeting circuits (+${opts.intelligence} dice, SR3 p.120)</label></div>
          ${(opts.vehicles ?? []).length ? `<div style="margin-bottom:10px"><label>Fired at a vehicle:
            <select id="sr-missile-vehicle" style="margin-left:8px"><option value="">No — range sets the TN</option>
              ${opts.vehicles.map(v => `<option value="${Number(v.signature) || 0}">${foundry.utils.escapeHTML(v.name)} (Signature ${Number(v.signature) || 0})</option>`).join('')}
            </select></label>
            <label style="margin-left:8px"><input type="checkbox" id="sr-missile-urban"/> city or industrial area (+2)</label></div>` : ''}` : '';

    const AOE_TITLE = 'AoE Weapon Roll Options';
    const wireAoe = (app, html) => {
      const el = html?.querySelector ? html : (html?.[0] ?? null);
      if (!el) return;
      const sel  = el.querySelector('#sr-grenade-type');
      const tnIn = el.querySelector('#sr-tn');
      const note = el.querySelector('#sr-range-note');
      const aimIn = el.querySelector('#sr-aim');
      const recompute = () => {
        const b = bandFor(sel?.value);
        const aimed = TakeAim.shot({ ...aimCtx, declared: aimIn?.value }).bonus;
        // A missile at a vehicle: its Signature replaces the base 4 and the range (p.120); wounds and aim still count.
        const sig = el.querySelector('#sr-missile-vehicle')?.value;
        const target = sig
          ? Rocket.vehicleTN(sig, el.querySelector('#sr-missile-urban')?.checked) + pre.mod + roundTN
          : baseTN + (b?.tnMod ?? 0);
        if (tnIn) tnIn.value = Math.max(2, target - aimed);
        if (note) note.textContent = b
          ? `Range: ${b.label} (${Math.round(throwDist)}m) → TN ${baseTN + b.tnMod}${b.beyond ? ' — beyond Extreme' : ''}`
          : '';
      };
      sel?.addEventListener('change', recompute);
      aimIn?.addEventListener('input', recompute);
      el.querySelector('#sr-missile-vehicle')?.addEventListener('change', recompute);
      el.querySelector('#sr-missile-urban')?.addEventListener('change', recompute);
      recompute();
    };

    let result = null;
    await foundry.applications.api.DialogV2.wait({
      render: (_event, dialog) => wireAoe(dialog, dialog.element),
      window: { title: AOE_TITLE },
      content: `
        <div style="padding:8px 0">
          <div style="margin-bottom:10px"><label>${opts.rocket ? 'Projectile' : 'Grenade Type'}:
            <select id="sr-grenade-type" style="margin-left:8px">${typeOpts}</select></label>
            <div id="sr-range-note" style="font-size:11px;color:var(--sr-amber);margin-top:4px"></div>
            ${armNote}
          </div>
          <div style="margin-bottom:10px"><label>Target Number (TN):
            <input type="number" id="sr-tn" value="${defaultTN}" min="2" max="30" style="width:60px;margin-left:8px"/></label>
            ${pre.parts.length ? `<div style="font-size:11px;color:var(--sr-amber);margin-top:4px">⚡ TN modifiers: ${pre.parts.join(", ")} (pre-applied)</div>` : ''}
            ${roundTN ? `<div style="font-size:11px;color:var(--sr-amber);margin-top:4px">⚡ This round: ${roundTN > 0 ? '+' : ''}${roundTN} to the target number (CC p.28, pre-applied)</div>` : ''}</div>
          <div style="margin-bottom:10px"><label>Damage Code:
            <input type="text" id="sr-damage" value="${rawDamage}" ${opts.slingStrength ? 'readonly title="The payload is chosen before the throw"' : ''} style="width:80px;margin-left:8px"/></label></div>
          ${missileRows}
          ${SR3EItem._aimRow(aimCtx)}
          ${game.sr3e.SR3EActor.karmaRollRow(actor)}
          ${game.sr3e.SR3ESurprise?.banner(game.sr3e.SR3ESurprise.actionNote(actor)) ?? ''}
          <div style="margin-bottom:8px;padding:6px 8px;background:var(--sr-surface);border:1px solid var(--sr-border);border-radius:var(--r)">
            <label style="display:flex;align-items:center;gap:8px;cursor:pointer;font-weight:bold">
              <input type="checkbox" id="salsa-toggle"/> 💥 Confined Space (Chunky Salsa)?
            </label>
            <div style="font-size:11px;color:var(--sr-muted);margin-top:4px">Resolved after the throw &amp; scatter, in the Chunky Salsa tool, on whoever is actually caught in the blast.</div>
          </div>
          ${!opts.launcher && !opts.rocket ? `<div style="margin-bottom:8px"><label style="display:flex;align-items:center;gap:8px">
            <input type="checkbox" id="sr-impact"/> Set to explode on impact (SR3 p.282) — otherwise it goes off on your next Combat Phase (p.118)
          </label></div>` : ''}
          <div style="color:var(--sr-muted);font-size:11px">Targets &amp; scatter are determined after you roll to throw. No dodge — those caught soak.</div>
        </div>
      `,
      buttons: [
        {
          label: 'Roll to Throw',
          action: 'roll',
          default: true,
          callback: (_e, _b, dialog) => {
            const el = dialog.element;
            const tn      = Math.max(2, parseInt(el.querySelector('#sr-tn')?.value) || 4);
            const aimed   = TakeAim.shot({ ...aimCtx, declared: el.querySelector('#sr-aim')?.value }).declared;
            result = {
              tn,
              aim:         aimed,
              tnUnaimed:   tn + aimed,
              keepAim:     !!el.querySelector('#sr-aim-keep')?.checked,
              damageCode:  el.querySelector('#sr-damage')?.value.trim() || rawDamage,
              grenadeType: el.querySelector('#sr-grenade-type')?.value ?? initType,
              useGuidance: el.querySelector('#sr-guidance')?.checked ?? false,
              useSalsaGUI: el.querySelector('#salsa-toggle')?.checked ?? false,
              onImpact:    el.querySelector('#sr-impact')?.checked ?? false,
              // 🍀 { karmaHold, karmaDice, hooperNelson } — charged by rollPool (SR3 p.246).
              karma:       game.sr3e.SR3EActor.readKarmaRollRow(el),
            };
          }
        },
        { label: 'Cancel', action: 'cancel' }
      ]
    });
    return result;
  }

  static async _promptWeaponRollOptions(targetActor, rawDamage, actor, totalTNMod = 0, modBreakdown = null, rangeInfo = null, calledShotAllowed = true, gmCtx = {}) {
    const isVehicle  = targetActor.type === 'vehicle';
    const rangeTNarr = game.sr3e.SR3E.rangeTN ?? [0, 1, 2, 5];
    const rangeLabels = ['Short', 'Medium', 'Long', 'Extreme'];

    // The GM has ALREADY set the situational TN by the time this opens — their
    // adjustment arrives as `gmCtx.gmTNDelta` and is folded into every TN the
    // dialog computes. The attacker's own declarations (range, called shot, take
    // aim) still adjust from there, because those are the attacker's call.
    const gmTNDelta   = Number(gmCtx.gmTNDelta) || 0;
    const gmWillSetTN = Boolean(gmCtx.gmSetTN) || gmTNDelta !== 0;
    // Take Aim (SR3 p.107): { max, held, spans }, from the caller which has the weapon in hand.
    const aimCtx      = { max: 0, held: 0, spans: false, ...gmCtx.aim };

    // Combat Pool is offered on THIS screen so the attacker allocates it while
    // looking at the target number they are allocating against — and so the whole
    // attack is one dialog instead of a chain of modals flashing past.
    const availPool = actor?.system?.derived?.availableCombatPool ?? 0;

    // Base TN excludes range; range is added from the (editable) dropdown below.
    // The GM's situational adjustment is folded in here so every downstream
    // computation — the default value and the live recompute — carries it.
    const baseTN     = 4 + totalTNMod + gmTNDelta;
    const initBand   = rangeInfo?.bandIdx ?? -1;
    const initRangeTN = initBand >= 0 ? (rangeTNarr[initBand] ?? 0) : 0;
    const defaultTN  = Math.max(2, baseTN + initRangeTN - Math.min(aimCtx.held, aimCtx.max));

    const modNote   = (totalTNMod !== 0 || modBreakdown)
      ? `<div style="font-size:11px;color:var(--sr-amber);margin-top:4px">⚡ TN modifiers: ${modBreakdown ?? (totalTNMod > 0 ? `+${totalTNMod}` : totalTNMod)} (pre-applied)</div>`
      : '';

    // Range dropdown — pre-set to the measured band, but the GM can override it (the TN
    // recomputes live). Shows the measured distance for context.
    const rangeRow = rangeInfo ? `
      <div style="margin-bottom:10px">
        <label>Range:
          <select id="sr-range" data-base="${baseTN}" style="margin-left:8px">
            ${rangeLabels.map((l, i) => `<option value="${i}" ${i === initBand ? 'selected' : ''}>${l} (TN ${baseTN + (rangeTNarr[i] ?? 0)})</option>`).join('')}
          </select>
        </label>
        <span style="font-size:11px;color:var(--sr-muted);margin-left:8px">measured ${Math.round(rangeInfo.distance)}m${rangeInfo.beyond ? ' — beyond Extreme' : ''}</span>
        ${rangeInfo.magWithdrawn ? `<div style="font-size:11px;color:var(--sr-amber);margin-top:2px">🔭 ${foundry.utils.escapeHTML(String(rangeInfo.magWithdrawn))} — no magnification with a gun in each hand (CC p.94)</div>` : ''}
        ${rangeInfo.magnified ? `<div style="font-size:11px;color:var(--sr-accent);margin-top:2px">🔭 ${foundry.utils.escapeHTML(String(rangeInfo.magnified.source ?? ''))} — magnification ${rangeInfo.magnified.rating}: ${rangeLabels[rangeInfo.magnified.from] ?? '?'} → ${rangeLabels[rangeInfo.bandIdx] ?? '?'} (SR3 p.110; the best device only)</div>` : ''}
      </div>` : '';

    // Called Shot (SR3 p.114) — declared before the roll. +4 TN for either staging the
    // base damage up one level OR aiming at a specific sub-component (vehicle-sized+).
    // Not offered for Full-Auto (the caller passes calledShotAllowed=false) or AoE. Take Aim has
    // its own row (`_aimRow`): the book limits it by weapon, not by fire mode.
    const calledRow = calledShotAllowed ? `
      <div style="margin-bottom:10px;padding:8px;background:var(--sr-surface);border:1px solid var(--sr-border);border-radius:var(--r)">
        <label>🎯 Called Shot:
          <select id="sr-called" style="margin-left:8px">
            <option value="none" selected>None</option>
            <option value="stage">Stage up damage (+4 TN)</option>
            <option value="subtarget">Specific sub-target (+4 TN)</option>
          </select>
        </label>
        <div id="sr-subtarget-row" style="margin-top:6px;display:none">
          <label>Component:
            <input type="text" id="sr-subtarget" placeholder="e.g. tires, window, fuel tank, their gun" style="width:170px;margin-left:8px"/>
          </label>
          <div style="font-size:10px;color:var(--sr-muted);margin-top:2px">Vehicle-sized or larger targets only; the GM may allow a hand-held weapon (p.114) — the card then offers its damage. Usually needs Moderate+ damage to destroy.</div>
        </div>
      </div>` : '';

    // Live TN recompute, wired through DialogV2.wait's `render` option below.
    // NOT a `renderDialogV2` hook: that hook is global, so two attackers firing at
    // once register both handlers before either dialog renders — the first gets
    // wired twice with the second's closure, the second not at all, and the TN
    // silently stops updating. (The old comment here claimed `wait` does not call
    // `render`; that was wrong — see CLAUDE.md, corrected against dialog.mjs:420.)
    const wireRecompute = (_event, dialog) => {
      const el        = dialog.element;
      const tnInput   = el.querySelector('#sr-tn');
      const sel       = el.querySelector('#sr-range');
      const calledSel = el.querySelector('#sr-called');
      const aimInput  = el.querySelector('#sr-aim');
      const keepAim   = el.querySelector('#sr-aim-keep');
      const poolInput = el.querySelector('#sr-pool');
      const subRow    = el.querySelector('#sr-subtarget-row');
      const recompute = () => {
        const rangeTN = sel ? (rangeTNarr[parseInt(sel.value)] ?? 0) : initRangeTN;
        const called  = (calledSel && calledSel.value !== 'none') ? 4 : 0;
        // Clamp to the p.107 cap on READ — the input's `max` is advisory and a
        // typed value sails straight past it.
        const aim     = TakeAim.shot({ ...aimCtx, declared: aimInput?.value,
          poolDice: poolInput?.value, keep: !!keepAim?.checked }).bonus;
        if (aimInput && (parseInt(aimInput.value) || 0) > aimCtx.max) aimInput.value = aimCtx.max;
        if (tnInput) tnInput.value = Math.max(2, baseTN + rangeTN + called - aim);
      };
      sel?.addEventListener('change', recompute);
      aimInput?.addEventListener('input', recompute);
      keepAim?.addEventListener('change', recompute);
      // Pool dice only move the TN when they break a multi-phase aim — otherwise leave a typed TN alone.
      if (aimCtx.spans) poolInput?.addEventListener('input', recompute);
      calledSel?.addEventListener('change', () => {
        if (subRow) subRow.style.display = calledSel.value === 'subtarget' ? '' : 'none';
        recompute();
      });
    };

    let result = null;
    await foundry.applications.api.DialogV2.wait({
      window: { title: 'Weapon Roll Options' },
      content: `
        <div style="padding:8px 0">
          ${rangeRow}
          <div style="margin-bottom:10px">
            <label>Target Number (TN):
              <input type="number" id="sr-tn" value="${defaultTN}" min="2" max="30"
                     style="width:60px;margin-left:8px${gmWillSetTN ? ';opacity:.5' : ''}"
                     ${gmWillSetTN ? 'readonly tabindex="-1" title="The GM sets the final TN for this attack."' : ''}/>
            </label>
            ${gmWillSetTN
              ? `<div style="font-size:11px;color:var(--sr-green);margin-top:4px">
                   ✓ The GM has set this target number${gmTNDelta !== 0
                     ? ` (${gmTNDelta > 0 ? '+' : ''}${gmTNDelta} from situational modifiers)` : ''}.
                   Your range, called shot and take-aim choices adjust it below.
                 </div>`
              : ''}
            ${modNote}
          </div>
          <div style="margin-bottom:10px">
            <label>Damage Code:
              <input type="text" id="sr-damage" value="${rawDamage}" style="width:80px;margin-left:8px"/>
            </label>
          </div>
          ${calledRow}
          ${SR3EItem._aimRow(aimCtx)}
          ${isVehicle ? `
            <div style="margin-bottom:10px;padding:8px;background:var(--sr-surface);border:1px solid var(--sr-accent);border-radius:var(--r)">
              <div style="color:var(--sr-accent);font-size:11px">⚠ Vehicle target: Power ÷2 (round up), Stage −1 will be applied <span style="color:var(--sr-muted)">(load Anti-Vehicle ammo to bypass)</span></div>
            </div>
          ` : ''}
          ${game.sr3e.SR3EActor.karmaRollRow(actor)}
          ${game.sr3e.SR3ESurprise?.banner(game.sr3e.SR3ESurprise.actionNote(actor, targetActor)) ?? ''}
          <div style="margin:10px 0;padding:8px;background:var(--sr-surface);border-radius:var(--r)">
            <label>🎲 Combat Pool dice:
              <input type="number" id="sr-pool" value="0" min="0" max="${availPool}"
                     style="width:55px;margin-left:8px" ${availPool === 0 ? 'disabled' : ''}/>
            </label> ${PoolBadge.html(availPool)}
            <div style="font-size:10px;color:var(--sr-muted);margin-top:2px">
              ${availPool > 0
                ? `Dice spent here are unavailable to resist damage.`
                : 'No Combat Pool available.'}
            </div>
          </div>
          <div style="color:var(--sr-muted);font-size:11px">Rule of Six (exploding 6s) always active</div>
        </div>
      `,
      buttons: [
        {
          // The attacker's roll trigger. The GM has already set the TN by this point,
          // so this dialog genuinely does roll — one screen, one click.
          label: '🎲 Roll',
          action: 'roll',
          default: true,
          callback: (_e, _b, dialog) => {
            const html = dialog.element;
            const tn = Math.max(2, parseInt(html.querySelector('#sr-tn')?.value) || 4);
            const poolDice = Math.min(Math.max(0, parseInt(html.querySelector('#sr-pool')?.value) || 0), availPool);
            let damageCode = html.querySelector('#sr-damage')?.value.trim() || rawDamage;
            // Called shot: the TN penalty is already folded into #sr-tn above; here we
            // apply the "stage up one level" damage option and capture the sub-target.
            const calledShot       = html.querySelector('#sr-called')?.value ?? 'none';
            const calledShotTarget = (html.querySelector('#sr-subtarget')?.value || '').trim();
            if (calledShot === 'stage') {
              const p = SR3EItem.parseDamageCode(damageCode, actor);
              if (p) {
                const S = ['L', 'M', 'S', 'D'];
                let i = S.indexOf(p.level);
                i = i < 0 ? 1 : Math.min(3, i + 1);
                damageCode = `${p.power}${S[i]}${p.isStun ? ' Stun' : ''}`;
              }
            }
            // avMunition is now driven by Anti-Vehicle ammo type, not a manual checkbox
            /* The band the attack actually resolved at — the dropdown's value, since the
             * shooter may have overridden the measured one. Carried to the defender for
             * Missile Parry's TN (p.170), which is 10 minus this band's base TN. */
            const bandSel  = dialog.element.querySelector('#sr-range');
            const rangeBandIdx = bandSel ? (parseInt(bandSel.value) ?? null) : (rangeInfo?.bandIdx ?? null);
            const aimShot = TakeAim.shot({ ...aimCtx, declared: html.querySelector('#sr-aim')?.value,
              poolDice, keep: !!html.querySelector('#sr-aim-keep')?.checked });
            result = { tn, damageCode, aim: aimShot.bonus, newAimActions: aimShot.newActions, avMunition: false, karma: game.sr3e.SR3EActor.readKarmaRollRow(html),
                       calledShot, calledShotTarget, poolDice,
                       rangeBandIdx: Number.isInteger(rangeBandIdx) ? rangeBandIdx : null };
          }
        },
        { label: 'Cancel', action: 'cancel' }
      ],
      render: wireRecompute,
    });
    return result;
  }

  /**
   * Standalone Called Shot prompt (SR3 p.114) for flows that don't use the ranged
   * roll-options dialog — i.e. melee. Returns { calledShot, calledShotTarget, tnMod }
   * where tnMod = +4 if a called shot is chosen, or null if cancelled.
   */
  static async _promptCalledShot(actor, weapon = null) {
    const wireDialog = (_app, html) => {
      const el = html?.querySelector ? html : html?.[0];
      const calledSel = el.querySelector('#sr-called-cs');
      const subRow    = el.querySelector('#sr-subtarget-row-cs');
      calledSel?.addEventListener('change', () => {
        if (subRow) subRow.style.display = calledSel.value === 'subtarget' ? '' : 'none';
      });
      // Two weapons OR the p.121 matched-blade Power, never both (the maintainer, TODO 375).
      const second = el.querySelector('#sr-second-cs');
      const blades = el.querySelector('#sr-bladepair-cs');
      second?.addEventListener('change', () => {
        if (!blades) return;
        blades.disabled = !!second.value;
        blades.checked  = !second.value;
      });
    };

    // Charging Attack is Cannon Companion content (p.86), so it is offered only when that book
    // is in play — the first MECHANICAL use of the source-book filter. See
    // SR3ESourceBooks.optionalRuleAllowed for why optional rules ride the per-book toggle
    // rather than getting a settings list of their own.
    const chargingOffered = game.sr3e.SR3ESourceBooks.optionalRuleAllowed('cc');

    /* Killing Hands · SR3 p.170 — offered only for an UNARMED attack by an adept who bought
     * it. "The use of Killing Hands must be declared with the Unarmed Combat attack", so this
     * dialog is exactly the right moment: attacker-side, after defaulting, before the roll.
     */
    const khLevel = (weapon?.system?.category === 'UNA' || weapon?._unarmed)
      ? (weapon?._killingHands ?? actor?.system?.derived?.killingHands ?? null)
      : null;
    const KH_NAME = { L: 'Light', M: 'Moderate', S: 'Serious', D: 'Deadly' };

    // Matched hand razors / spurs · SR3 p.121 (TODO 49): two cyber-implant melee weapons add half Strength to Power.
    const bladePairOffered = !!weapon && Hands.isImplantBlade(weapon) && Hands.hasBladePair(actor?.items ?? []);
    const bladePairBonus   = Hands.bladePairBonus(actor?.system?.attributes?.strength?.value);

    // Two-Weapon Melee · CC p.96 (TODO 375): the other weapons in hand that could go in the off hand.
    const seconds = weapon && !weapon._unarmed && game.sr3e.SR3ESourceBooks.optionalRuleAllowed('cc')
      ? TwoWeapon.secondaries(actor?.items ?? [], weapon, i => game.sr3e.ReadyWeapon.isReady(i), i => Hands.handsFor(i))
      : [];

    let result = { calledShot: 'none', calledShotTarget: '', tnMod: 0, charging: false, killingHands: null, bladePair: false, secondary: null };
    let cancelled = true;
    await foundry.applications.api.DialogV2.wait({
      render: (_event, dialog) => wireDialog(dialog, dialog.element),
      window: { title: 'Called Shot (optional)' },
      content: `
        <div style="padding:8px 0">
          <div style="margin-bottom:8px">
            <label>🎯 Called Shot:
              <select id="sr-called-cs" style="margin-left:8px">
                <option value="none" selected>None</option>
                <option value="stage">Stage up damage (+4 TN)</option>
                <option value="subtarget">Specific sub-target (+4 TN)</option>
              </select>
            </label>
          </div>
          <div id="sr-subtarget-row-cs" style="margin-bottom:8px;display:none">
            <label>Component:
              <input type="text" id="sr-subtarget-cs" placeholder="e.g. tires, window, fuel tank, their gun" style="width:170px;margin-left:8px"/>
            </label>
            <div style="font-size:10px;color:var(--sr-muted);margin-top:2px">Vehicle-sized or larger targets only; the GM may allow a hand-held weapon (p.114) — the card then offers its damage.</div>
          </div>
          ${chargingOffered ? `
          <div style="margin-bottom:8px;padding:6px 8px;background:var(--sr-surface);border:1px solid var(--sr-border);border-radius:var(--r)">
            <label style="display:flex;align-items:center;gap:8px">
              <input type="checkbox" id="sr-charging-cs"/>
              <span>🏃 <strong>Charging Attack</strong> — +1 Power <span style="color:var(--sr-muted);font-size:11px">(CC p.86)</span></span>
            </label>
            <div style="font-size:10px;color:var(--sr-muted);margin-top:3px;margin-left:22px">
              Declared, not measured: the book wants 2+ metres of <em>continuous</em> movement
              across passes, which no single action can show. ⚠ If the charge FAILS you make a
              Quickness (5) Test or fall prone — or, if the defender hurts you, your Knockdown
              Test is at +2 instead.
            </div>
          </div>` : ''}
          ${bladePairOffered ? `
          <div style="margin-bottom:8px;padding:6px 8px;background:var(--sr-surface);border:1px solid var(--sr-border);border-radius:var(--r)">
            <label style="display:flex;align-items:center;gap:8px">
              <input type="checkbox" id="sr-bladepair-cs" checked/>
              <span>🗡🗡 <strong>Matched implant blades</strong> — +${bladePairBonus} Power (½ Strength)
                <span style="color:var(--sr-muted);font-size:11px">(SR3 p.121; none on the test itself)</span></span>
            </label>
          </div>` : ''}
          ${seconds.length ? `
          <div style="margin-bottom:8px;padding:6px 8px;background:var(--sr-surface);border:1px solid var(--sr-border);border-radius:var(--r)">
            <label>⚔⚔ <strong>Two weapons</strong> — off hand:
              <select id="sr-second-cs" style="margin-left:8px">
                <option value="" selected>— one weapon —</option>
                ${seconds.map(w => `<option value="${w.id}">${foundry.utils.escapeHTML(w.name)}${w.listed ? '' : ' ⚠ not on the table'}</option>`).join('')}
              </select>
            </label>
            <div style="font-size:10px;color:var(--sr-muted);margin-top:3px">
              Adds half your Off-Hand skill's dice (none: half Quickness, +4 TN, no Combat Pool); damage and Reach are
              the ${foundry.utils.escapeHTML(weapon.name)}'s (CC p.96). The off-hand weapon may not be the larger one —
              your call.${TwoWeapon.isPrimaryListed(weapon) ? '' : ' ⚠ The primary weapon is not on the Two-Weapon Melee Table.'}
              ${bladePairOffered ? 'Instead of the matched-blade Power, not with it.' : ''}
            </div>
          </div>` : ''}
          ${khLevel ? `
          <div style="margin-bottom:8px;padding:6px 8px;background:var(--sr-surface);border:1px solid var(--sr-gold);border-radius:var(--r)">
            <label style="display:flex;align-items:center;gap:8px">
              <input type="checkbox" id="sr-killinghands-cs"/>
              <span>✊ <strong>Killing Hands</strong> — ${KH_NAME[khLevel]} <em>Physical</em>
                <span style="color:var(--sr-muted);font-size:11px">(SR3 p.170)</span></span>
            </label>
            <div style="font-size:10px;color:var(--sr-muted);margin-top:3px;margin-left:22px">
              Replaces the (STR)M Stun of a normal punch with (STR)${khLevel} Physical — the
              purchased level, not a stage up. Leave unticked to punch for Stun.
              Also bypasses Immunity to Normal Weapons, and works in astral combat if you are
              perceiving astrally.
            </div>
          </div>` : ''}
          <div style="color:var(--sr-muted);font-size:11px;margin-top:8px">The +4 TN is added to your attack TN on the boxing card.</div>
        </div>
      `,
      buttons: [
        {
          label: 'Confirm', action: 'confirm', default: true,
          callback: (_e, _b, dialog) => {
            cancelled = false;
            const html = dialog.element;
            const calledShot       = html.querySelector('#sr-called-cs')?.value ?? 'none';
            const calledShotTarget = (html.querySelector('#sr-subtarget-cs')?.value || '').trim();
            // No Take Aim here: it is for ready RANGED weapons only (SR3 p.107).
            const tnMod = calledShot !== 'none' ? 4 : 0;
            // ⚠ Charging moves POWER, not the TN — it is deliberately absent from `tnMod`.
            const charging = html.querySelector('#sr-charging-cs')?.checked ?? false;
            const killingHands = (html.querySelector('#sr-killinghands-cs')?.checked && khLevel)
              ? khLevel : null;
            const secondary = html.querySelector('#sr-second-cs')?.value || null;
            const bladePair = TwoWeapon.bladePair({ offered: bladePairOffered, secondary,
              ticked: !!html.querySelector('#sr-bladepair-cs')?.checked });
            result = { calledShot, calledShotTarget, tnMod, charging, killingHands, bladePair, secondary };
          }
        },
        { label: 'Cancel', action: 'cancel' },
      ],
    });
    if (cancelled) return null;
    return result;
  }

  /**
   * Ask the defender to commit dodge dice before the attack is rolled.
   * Returns number of dice committed (0 = no dodge), or null if cancelled.
   */
  /**
   * The GM's TN window — requirement 3.
   *
   * Renders the SR3 p.112 modifier checkboxes, sums them live into an editable
   * TN, and clamps the DISPLAYED value at 2 while showing the raw sum when they
   * differ, so stacking modifiers past the floor stays visible instead of
   * silently vanishing.
   *
   * When this GM is also the defender's decider — a player shooting a GM-owned
   * NPC, the most common case — the dodge rows render INSIDE this window via
   * `opts.dodge`, so the GM is never asked twice for one attack.
   *
   * @param {object} ctx
   * @param {object} [opts]
   * @param {object} [opts.dodge]  { availPool, defenderName } to merge the dodge row in
   * @returns {Promise<null|{tn:number, mods:object, dodgeDice:number|null}>}  null = GM cancelled
   */
  /**
   * Read the GM window's modifier controls into a `sumModifiers` state object.
   *
   * Shared by the live recompute and the Confirm callback deliberately. They were two
   * near-identical inline loops; letting them drift would show the GM one target number
   * and commit a different one — the kind of bug nobody reports because the displayed
   * value looks right.
   *
   * @param {HTMLElement} el  the dialog element
   * @param {Function} visibilityModifier  injected so this stays free of the dynamic import
   */
  static _readGMModifierState(el, visibilityModifier) {
    const state = {};
    el.querySelectorAll('.sr-gm-mod').forEach(c => { if (c.checked) state[c.dataset.key] = true; });
    el.querySelectorAll('.sr-gm-mod-per').forEach(n => {
      const v = parseInt(n.value) || 0; if (v > 0) state[n.dataset.key] = v;
    });
    // Signed, and read even when 0 — `sumModifiers` handles `value` rows before its falsy
    // guard for exactly this reason.
    el.querySelectorAll('.sr-gm-mod-sit').forEach(n => {
      state[n.dataset.key] = Math.trunc(Number(n.value) || 0);
    });
    // Blind Fire's figure can be halved by ultrasound against an invisible target (TODO 357, SR3 p.282) — `sumModifiers` reads it.
    const bf = el.querySelector('.sr-gm-mod[data-key="blindFire"]');
    if (bf?.dataset.tn) state.blindFireTN = Number(bf.dataset.tn);
    const cond = el.querySelector('.sr-gm-vis-cond')?.value ?? '';
    const vis  = el.querySelector('.sr-gm-vis-type')?.value ?? 'normal';
    state.visibility = cond ? visibilityModifier(cond, vis) : 0;
    return state;
  }

  /**
   * The GM's target-number window for MELEE.  · *SR3 p.123*
   *
   * Separate from `_promptGMAttackWindow` rather than a mode of it, because melee asks a
   * structurally different question. Ranged resolves ONE target number; melee resolves
   * TWO, and most rows move both at once in opposite directions — "friends in the melee"
   * is a single fact that helps one fighter and hurts the other by the same amount. A
   * shared window would have to special-case every row anyway.
   *
   * ⚠ **It returns final TNs, computed from DELTAS.** `rollMeleeAttack` has already built
   * both base TNs out of reach, defaulting tiers and any called shot; the modifier rows add
   * on top of those rather than replacing them, so `sumMeleeModifiers` hands back
   * `{atk, def}` deltas and the fields show base + delta. The GM can still overwrite either
   * field outright — that is the escape hatch, not the mechanism.
   *
   * ⚠ **Nothing in this window belongs to a fighter.** The reach election is the one melee
   * choice that is a player's: the longer-reach fighter picks whether their advantage lands
   * as a bonus to themselves or a penalty on the opponent. It lives in that fighter's own
   * corner of the boxing card. Putting it here would repeat precisely the mistake the
   * contested rework removed.
   *
   * @returns {Promise<{atkTN:number, defTN:number, adjudicated:boolean}|null>}
   *          null when the GM cancels the exchange outright.
   */
  static async _promptGMMeleeWindow(ctx) {
    const { meleeModifierGroups, sumMeleeModifiers, meleeVisibilityModifier,
            SR3E_VISIBILITY_TABLE, SR3E_VISION_TYPES, escapeHTML,
            preVisionKey, modeVisionNote, lightCondition } =
      await import('../SR3ECombatModifiers.js');
    const { MeleeProne } = await import('../data/melee-prone.mjs');

    const groups  = meleeModifierGroups();
    const baseAtk = Number(ctx.baseAtkTN) || 4;
    const baseDef = Number(ctx.baseDefTN) || 4;
    const atkName = ctx.atkName ?? 'Attacker';
    const defName = ctx.defName ?? 'Defender';

    // TODO 325: the light on the defender's square is offered as the condition; each fighter's eyes follow their map mode.
    const startCond = lightCondition(ctx.sight?.light ?? '');
    const modeOf    = { atk: ctx.sight?.atkMode ?? '', def: ctx.sight?.defMode ?? '' };
    const condOpts = ['<option value="">— not impaired —</option>']
      .concat(Object.keys(SR3E_VISIBILITY_TABLE).map(c => `<option value="${c}"${c === startCond ? ' selected' : ''}>${c}</option>`))
      .join('');
    // One vision dropdown PER FIGHTER, each pre-selected from their own eyes (TODO 36) — the
    // Melee Modifiers Table (p.123) sends each character to the Visibility Table, so a troll's
    // thermographic and a human's normal eyes give different numbers in the same darkness.
    const visOpts = pre => SR3E_VISION_TYPES
      .map(v => `<option value="${v.key}"${v.key === pre ? ' selected' : ''}>${v.label}</option>`).join('');
    const preVis  = (data, side) => preVisionKey(data, startCond, modeOf[side]);

    // `pre` preselects an option; `both` adds "both of them" (prone: each has a prone opponent).
    const selAttr = (v, pre) => (v === pre ? ' selected' : '');
    const sideSelect = (id, label, { pre = '', both = false } = {}) => `
      <label style="display:flex;align-items:center;gap:6px;margin:3px 0;font-size:12px">
        <span style="min-width:200px">${label}</span>
        <select id="${id}" style="flex:1">
          <option value=""${selAttr('', pre)}>— neither —</option>
          <option value="attacker"${selAttr('attacker', pre)}>${atkName}</option>
          <option value="defender"${selAttr('defender', pre)}>${defName}</option>
          ${both ? `<option value="both"${selAttr('both', pre)}>both of them</option>` : ''}
        </select>
      </label>`;

    // Prone (TODO 245): PRESELECTED from each fighter's core `prone` status, read by `rollMeleeAttack`
    // (`MeleeProne.isProne`) and carried as booleans — the payload has names, not actors. Offered, never
    // forced: the GM can set the row to anything, and the hint says where the preselection came from.
    const pronePre  = MeleeProne.side(ctx.atkProne === true, ctx.defProne === true) ?? '';
    const proneHint = [ctx.atkProne === true && atkName, ctx.defProne === true && defName]
      .filter(Boolean).map(n => escapeHTML(n)).join(' and ');

    const numberRow = (id, label, note, min, max, value = 0) => `
      <label style="display:flex;align-items:center;gap:6px;margin:3px 0;font-size:12px">
        <span style="min-width:200px">${label}</span>
        <input type="number" id="${id}" value="${value}" min="${min}" max="${max}" style="width:56px"/>
        <span style="font-size:11px;color:var(--sr-muted)">${note}</span>
      </label>`;

    const rowHtml = (row) => {
      switch (row.kind) {
        case 'diff':       return numberRow('gmm-friends', row.label, row.note, -9, 9);
        // Prefilled from who the attacker already struck this phase (TODO 56.2 / 38).
        case 'perAtk':     return numberRow('gmm-multi',   row.label, row.note, 0, 9, Math.max(0, Number(ctx.multiPrefill) || 0));
        case 'side':       return sideSelect('gmm-superior', row.label);
        case 'sideOpposed': return sideSelect('gmm-prone', `${row.label} — who is DOWN`, { pre: pronePre, both: true })
          + (proneHint ? `<div class="gmm-prone-hint" style="font-size:11px;color:var(--sr-muted);margin-left:206px">🔻 ${proneHint} marked prone — preselected; change it if they have stood up</div>` : '');
        case 'situational':
          // A number AND a side. `sumMeleeModifiers` returns a pair of deltas, so a bare
          // number here would have no defined meaning — see its situational branch.
          return `
            <div style="margin:3px 0;font-size:12px">
              <div style="display:flex;align-items:center;gap:6px">
                <span style="min-width:200px">${row.label}</span>
                <input type="number" id="gmm-sit" value="0" min="-20" max="20" step="1" style="width:56px"/>
                <select id="gmm-sit-side" style="flex:1">
                  <option value="atk">applies to ${atkName}</option>
                  <option value="def">applies to ${defName}</option>
                  <option value="both">applies to both</option>
                </select>
              </div>
              <div style="font-size:11px;color:var(--sr-muted);margin-left:206px">${row.note}</div>
            </div>`;
        // Blind Fire against an invisible opponent (TODO 357): a figure per fighter, pre-filled at half value (SR3 p.123)
        // from what each one's senses can find. Typed, so the GM can change either.
        case 'blindFire': {
          const bf = (side, info) => `<label style="display:flex;align-items:center;gap:6px;margin:3px 0;font-size:12px">
              <span style="min-width:200px">${side}</span>
              <input type="number" id="gmm-blind-${side === atkName ? 'atk' : 'def'}" value="${info ? InvisibilityRules.meleeBlindFire(info.tn) : 0}" min="0" max="8" style="width:56px"/>
              <span style="font-size:11px;color:var(--sr-muted)">${info ? 'invisible opponent' : '—'}</span>
            </label>${info ? `<div style="font-size:10px;color:var(--sr-amber);margin-left:206px;line-height:1.25">${escapeHTML(info.note)}</div>` : ''}`;
          return `<div style="font-size:11px;color:var(--sr-muted);margin-top:4px">${row.label} — ${row.note}</div>`
            + bf(atkName, ctx.sight?.invisible) + bf(defName, ctx.sight?.invisibleRev);
        }
        // Movement (SR3 p.108, TODO 390): a mode per fighter, preselected from each one's declaration, and the ground.
        case 'movement': {
          const modeSel = (id, who, pre) => `<label style="display:flex;align-items:center;gap:6px;margin:3px 0;font-size:12px">
              <span style="min-width:200px">${escapeHTML(who)}</span>
              <select id="${id}" style="flex:1">
                <option value=""${pre ? '' : ' selected'}>— not moving / stationary —</option>
                <option value="walk"${pre === 'walk' ? ' selected' : ''}>Walking (+1)</option>
                <option value="run"${pre === 'run' ? ' selected' : ''}>Running (+4)</option>
              </select></label>`;
          return `<div style="margin:3px 0;font-size:12px">
              <div style="font-size:11px;color:var(--sr-muted)">${row.label} — ${row.note}</div>
              ${modeSel('gmm-move-atk', atkName, ctx.atkMove)}${modeSel('gmm-move-def', defName, ctx.defMove)}
              <label style="display:flex;align-items:center;gap:6px;margin:3px 0"><input type="checkbox" id="gmm-move-rough"/>
                Rough or difficult ground (walking +2, running +6 in all)</label>
              ${(ctx.atkMove || ctx.defMove) ? `<div style="font-size:11px;color:var(--sr-muted);margin-left:206px">🏃 preselected from the declared movement — change it if they did not move</div>` : ''}
            </div>`;
        }
        case 'visibility':
          // Two axes, as in the ranged window: the condition, and which vision is in use.
          // Melee then HALVES the result (rounding down) except in Full Darkness —
          // `meleeVisibilityModifier` owns that rule, not this markup.
          return `
            <div style="margin:3px 0;font-size:12px">
              <div style="display:flex;align-items:center;gap:6px">
                <span style="min-width:200px">${row.label}</span>
                <select id="gmm-vis-cond" style="flex:1">${condOpts}</select>
              </div>
              ${[['atk', atkName, ctx.atkVisionData, ctx.atkVision],
                 ['def', defName, ctx.defVisionData, ctx.defVision]].map(([side, who, data, hint]) => `
              <div style="display:flex;align-items:center;gap:6px;margin-top:2px">
                <span style="min-width:200px;padding-left:12px">${escapeHTML(who)} sees with</span>
                <select id="gmm-vis-type-${side}" style="flex:1">${visOpts(preVis(data, side))}</select>
              </div>
              ${hint ? `<div class="gmm-vis-hint" style="font-size:11px;color:var(--sr-muted);margin-left:206px">👁 ${escapeHTML(hint)}</div>` : ''}
              ${modeVisionNote(modeOf[side]) ? `<div class="gmm-map-hint" style="font-size:11px;color:var(--sr-amber);margin-left:206px">${escapeHTML(modeVisionNote(modeOf[side]))}</div>` : ''}`).join('')}
              <div style="font-size:11px;color:var(--sr-muted);margin-left:206px">${row.note}</div>
            </div>`;
        default:
          // An unrecognised kind renders as a plain note rather than vanishing: a silently
          // dropped row is a modifier the GM was meant to apply and never saw.
          return `<div style="margin:3px 0;font-size:12px;color:var(--sr-amber)">
                    ${row.label} — apply by hand (no control for kind "${row.kind}")
                  </div>`;
      }
    };

    const groupHtml = groups.map(g => `
      <fieldset style="border:1px solid var(--sr-border);border-radius:var(--r);margin:6px 0;padding:6px 8px">
        <legend style="font-size:11px;color:var(--sr-accent);padding:0 4px">${g.label}</legend>
        ${g.rows.map(rowHtml).join('')}
      </fieldset>`).join('');

    let result = null;
    await foundry.applications.api.DialogV2.wait({
      window: { title: `GM — ${atkName} vs ${defName}` },
      content: `
        <div style="padding:4px 0;min-width:520px">
          <div style="font-size:11px;color:var(--sr-muted);margin-bottom:4px">
            Base target numbers already include reach, defaulting and any called shot.
            ${ctx.interception ? `<br>🛑 Interception (SR3 p.108): ${escapeHTML(atkName)}'s target number takes only Reach, movement and wounds; the other rows change ${escapeHTML(defName)}'s alone.` : ''}
            ${ctx.baseNote ? `<br>${ctx.baseNote}` : ''}
          </div>
          ${groupHtml}
          <div style="display:flex;gap:14px;align-items:center;margin-top:8px;flex-wrap:wrap">
            <label style="font-size:12px"><strong>${atkName}</strong> TN
              <input type="number" id="gmm-atk-tn" value="${baseAtk}" min="2" max="30" style="width:56px;margin-left:4px"/>
            </label>
            <label style="font-size:12px"><strong>${defName}</strong> TN
              <input type="number" id="gmm-def-tn" value="${baseDef}" min="2" max="30" style="width:56px;margin-left:4px"/>
            </label>
            <span id="gmm-note" style="font-size:11px;color:var(--sr-dim)"></span>
          </div>
        </div>`,

      // Per-dialog `render`, not the global `renderDialogV2` hook: two melee windows open
      // at once would cross-wire, and the symptom is a window that silently stops
      // recomputing (see CLAUDE.md).
      render: (_event, dialog) => {
        const el   = dialog.element;
        const read = () => ({
          interception:        ctx.interception === true,
          friends:             parseInt(el.querySelector('#gmm-friends')?.value) || 0,
          superiorPosition:    el.querySelector('#gmm-superior')?.value || null,
          prone:               el.querySelector('#gmm-prone')?.value || null,
          moveAtk:             el.querySelector('#gmm-move-atk')?.value || '',
          moveDef:             el.querySelector('#gmm-move-def')?.value || '',
          moveRough:           el.querySelector('#gmm-move-rough')?.checked === true,
          multiTargetAtk:      parseInt(el.querySelector('#gmm-multi')?.value) || 0,
          visibilityCondition: el.querySelector('#gmm-vis-cond')?.value || '',
          visibilityVisionAtk: el.querySelector('#gmm-vis-type-atk')?.value || 'normal',
          visibilityVisionDef: el.querySelector('#gmm-vis-type-def')?.value || 'normal',
          blindFireAtk:        parseInt(el.querySelector('#gmm-blind-atk')?.value) || 0,
          blindFireDef:        parseInt(el.querySelector('#gmm-blind-def')?.value) || 0,
          situational:         parseInt(el.querySelector('#gmm-sit')?.value) || 0,
          situationalSide:     el.querySelector('#gmm-sit-side')?.value || 'atk',
        });

        // Each fighter's pre-selected vision follows the condition until the GM picks one for
        // that fighter (TODO 36). Registered BEFORE `refresh` below so the TNs read the new
        // rows; a programmatic `.value =` fires no `change`, so only a human sets `touched`.
        const visCond = el.querySelector('#gmm-vis-cond');
        for (const [side, data] of [['atk', ctx.atkVisionData], ['def', ctx.defVisionData]]) {
          const sel = el.querySelector(`#gmm-vis-type-${side}`);
          if (!sel || !data) continue;
          let touched = false;
          sel.addEventListener('change', () => { touched = true; });
          visCond?.addEventListener('change', () => {
            if (!touched) sel.value = preVisionKey(data, visCond.value, modeOf[side]);
          });
        }

        const refresh = () => {
          const st = read();
          const d  = sumMeleeModifiers(st);
          el.querySelector('#gmm-atk-tn').value = Math.max(2, baseAtk + d.atk);
          el.querySelector('#gmm-def-tn').value = Math.max(2, baseDef + d.def);
          const sign = n => `${n >= 0 ? '+' : ''}${n}`;
          const visA = st.visibilityCondition
            ? meleeVisibilityModifier(st.visibilityCondition, st.visibilityVisionAtk) : null;
          const visD = st.visibilityCondition
            ? meleeVisibilityModifier(st.visibilityCondition, st.visibilityVisionDef) : null;
          el.querySelector('#gmm-note').textContent =
            `Δ ${sign(d.atk)} / ${sign(d.def)}`
            + (visA === null ? '' : ` · visibility halves to ${ctx.interception ? '—' : sign(visA)} / ${sign(visD)}`);
        };
        el.querySelectorAll('input, select').forEach(i => {
          i.addEventListener('input',  refresh);
          i.addEventListener('change', refresh);
        });
        refresh();
      },

      buttons: [
        {
          label: '✓ Set Target Numbers', action: 'ok', default: true,
          callback: (_e, _b, dialog) => {
            const el = dialog.element;
            const sitN = Math.trunc(Number(el.querySelector('#gmm-sit')?.value) || 0);
            result = {
              atkTN: Math.max(2, parseInt(el.querySelector('#gmm-atk-tn')?.value) || baseAtk),
              defTN: Math.max(2, parseInt(el.querySelector('#gmm-def-tn')?.value) || baseDef),
              // Reported separately from the TNs so the boxing card can SAY one was applied.
              situational:     sitN,
              situationalSide: sitN ? (el.querySelector('#gmm-sit-side')?.value || 'atk') : null,
              adjudicated: true,
            };
          },
        },
        { label: 'Cancel exchange', action: 'cancel' },
      ],
    });
    return result;
  }

  static async _promptGMAttackWindow(ctx, opts = {}) {
    const { mvpModifierGroups, sumModifiers, clampTN, guessGearModifiers, gyroOffset, exclusiveGear,
            SR3E_VISIBILITY_TABLE, SR3E_VISION_TYPES, visibilityModifier,
            detectVision, visionReminder, escapeHTML,
            preVisionKey, modeVisionNote, lightCondition, preCondition } =
      await import('../SR3ECombatModifiers.js');

    // `opts.groups` narrows the rows — an elemental spell has no Gear and, cast on an area, no
    // Target (`spellModifierGroups`, TODO 131). No Gear rows, nothing to guess.
    // Ambidexterity (CC p.96, optional) trims the second-firearm +2; which gun of the pair decides by how much.
    const secondTN = game.sr3e.SR3ESourceBooks?.optionalRuleAllowed('cc')
      ? TwoWeapon.secondFirearmTN(TwoWeapon.ambidexterity(ctx.attacker?.system), ctx.pairOrdinal) : 2;
    const groups  = opts.groups ?? mvpModifierGroups();
    const guessed = groups.some(g => g.key === 'gear') ? guessGearModifiers(ctx.attacker, ctx.weapon) : {};
    // Declared movement (SR3 p.108, TODO 373) — ticked, the GM free to change it.
    const moving = Movement.attackRows(ctx.attacker?.system?.movementMode, ctx.defender?.system?.movementMode);
    const baseTN  = Number(ctx.baseTN) || 4;
    // The target under Invisibility / Improved Invisibility, seen through the attacker's senses (TODO 357).
    const invisible = opts.groups ? null : (ctx.sight?.invisible ?? null);
    // What the attacker's eyes are (TODO 99), and the row pre-selected from them (TODO 36).
    // No attacker resolved → no line and no pre-selection: Normal, as before.
    const vision     = ctx.attacker ? detectVision(ctx.attacker) : null;
    const visionHint = vision ? visionReminder(ctx.attacker.name ?? 'Attacker', vision) : '';

    // Two columns. Each row is ONE grid item — label and its note wrapped together,
    // or the note would become a separate cell and every row after it would land in
    // the wrong column. `auto-fit` collapses to a single column on a narrow window
    // rather than squeezing, and `align-items:start` keeps rows of differing height
    // (the ones carrying notes) top-aligned instead of centred against their neighbour.
    const renderRow = row => {
      let m = row.key === 'secondFirearm' && secondTN !== row.mod
        ? { ...row, mod: secondTN, note: `${row.note}; Ambidexterity applied (CC p.96)` } : row;
      // An invisible target (TODO 357, SR3 p.195): Blind Fire is offered from what the attacker's senses can find —
      // +8, halved by ultrasound, none for technological sight or astral perception. Ticked, never forced.
      if (row.key === 'blindFire' && invisible) {
        m = { ...row, mod: invisible.tn, note: escapeHTML(invisible.note) };
      }
      // Visibility is a two-axis table lookup, not a tick: the GM picks the CONDITION
      // and which vision the attacker is using, and the modifier derives from the
      // Visibility Table. The vision is PRE-SELECTED from the attacker's metatype and
      // implants (TODO 36) and follows the condition until the GM changes it; the 👁 line
      // says what was found (TODO 99). Implants are name-matched — the TODO #18 gap — which
      // is why it stays a pre-selection.
      if (m.select === 'visibility') {
        // Smoke the fighters stand in (TODO 164): the row is OFFERED — preselected, the GM free to change it.
        const smokeCond = ctx.smoke?.condition && SR3E_VISIBILITY_TABLE[ctx.smoke.condition] ? ctx.smoke.condition : '';
        // TODO 325: the light on the target's square, and the attacker's eyes as the map has them — the worse of
        // light and smoke for those eyes is offered.
        const atkMode   = ctx.sight?.atkMode ?? '';
        const lightCond = lightCondition(ctx.sight?.light ?? '');
        const startCond = preCondition(lightCond, smokeCond, preVisionKey(vision, smokeCond, atkMode));
        const mapNote   = [modeVisionNote(atkMode), startCond && startCond === lightCond && lightCond !== smokeCond
          ? `💡 ${ctx.sight.light === 'dark' ? 'No light' : 'Dim light'} on the target — ${lightCond} offered (SR3 p.112).` : '']
          .filter(Boolean).join(' ');
        const condOpts = ['<option value="">— not impaired —</option>']
          .concat(Object.keys(SR3E_VISIBILITY_TABLE)
            .map(c => `<option value="${c}"${c === startCond ? ' selected' : ''}>${c}</option>`)).join('');
        const pre     = preVisionKey(vision, startCond, atkMode);
        const visOpts = SR3E_VISION_TYPES
          .map(v => `<option value="${v.key}"${v.key === pre ? ' selected' : ''}>${v.label}</option>`).join('');
        return `<div class="sr-gm-modrow" style="break-inside:avoid">
            <div style="display:flex;flex-direction:column;gap:3px;padding:2px 0">
              <span>${m.label}</span>
              <select class="sr-gm-vis-cond" style="width:100%">${condOpts}</select>
              <select class="sr-gm-vis-type" style="width:100%">${visOpts}</select>
              ${visionHint ? `<div class="sr-gm-vis-hint" style="font-size:10px;color:var(--sr-muted);line-height:1.25">👁 ${escapeHTML(visionHint)}</div>` : ''}
              ${mapNote ? `<div class="sr-gm-map-hint" style="font-size:10px;color:var(--sr-amber);line-height:1.25">${escapeHTML(mapNote)}</div>` : ''}
              ${smokeCond && startCond === smokeCond ? `<div class="sr-gm-smoke-hint" style="font-size:10px;color:var(--sr-amber);line-height:1.25">${escapeHTML(ctx.smoke.note ?? '')}</div>` : ''}
              <div class="sr-gm-vis-note" style="font-size:10px;color:var(--sr-dim);line-height:1.25"></div>
            </div>
          </div>`;
      }

      // The GM's free modifier: a signed number, no rule behind it. Rendered before the
      // checkbox branch because it is neither a tick nor a `per` count.
      if (m.situational) {
        return `<div class="sr-gm-modrow" style="break-inside:avoid">
            <label style="display:flex;align-items:center;gap:8px;padding:2px 0">
              <input type="number" class="sr-gm-mod-sit" data-key="${m.key}" value="0"
                     min="-20" max="20" step="1" style="width:52px;flex:none"/>
              <span>${m.label}</span>
            </label>
            ${m.note ? `<div style="font-size:10px;color:var(--sr-dim);margin-left:60px;line-height:1.25">${m.note}</div>` : ''}
          </div>`;
      }

      const declared = moving[m.key] === true;
      const unseen   = m.key === 'blindFire' && !!invisible && invisible.tn > 0;
      const pre  = (m.gear && guessed[m.key]) || declared || unseen ? 'checked' : '';
      const sign = m.mod > 0 ? `+${m.mod}` : `${m.mod}`;
      const hint = m.gear && guessed[m.key]
        ? ' <span style="color:var(--sr-gold);font-size:10px">detected</span>'
        : declared ? ' <span style="color:var(--sr-gold);font-size:10px">declared</span>'
        : unseen ? ' <span style="color:var(--sr-gold);font-size:10px">invisible target</span>' : '';
      const note = m.note
        ? `<div style="font-size:10px;color:var(--sr-dim);margin-left:22px;line-height:1.25">${m.note}</div>`
        : '';
      const control = m.per
        ? `<input type="number" class="sr-gm-mod-per" data-key="${m.key}" value="0" min="0" max="10" style="width:44px;flex:none"/>
           <span>${m.label} <strong>${sign}</strong> each${hint}</span>`
        : `<input type="checkbox" class="sr-gm-mod" data-key="${m.key}" ${pre}${m.key === 'blindFire' ? ` data-tn="${m.mod}"` : ''} style="flex:none"/>
           <span>${m.label} <strong>${sign}</strong>${hint}</span>`;
      return `<div class="sr-gm-modrow" style="break-inside:avoid">
          <label style="display:flex;align-items:center;gap:8px;padding:2px 0">${control}</label>
          ${note}
          ${m.key === 'laserSight' ? '<div class="sr-gm-laser-note" style="font-size:10px;color:var(--sr-amber);margin-left:22px;line-height:1.25"></div>' : ''}
        </div>`;
    };

    // Headings span every column (`grid-column:1/-1`) so a group always starts on a fresh
    // line — otherwise a heading would drop into the right-hand column beside the previous
    // group's last row and appear to label it.
    const rowHtml = groups.map(g => `
      <div style="grid-column:1/-1;margin:8px 0 2px;padding-bottom:2px;
                  border-bottom:1px solid var(--sr-border);
                  font-size:10px;letter-spacing:.08em;text-transform:uppercase;
                  color:var(--sr-muted)">${g.label}${g.note
        ? ` <span style="text-transform:none;letter-spacing:0;color:var(--sr-dim)">— ${g.note}</span>`
        : ''}</div>
      ${g.rows.map(renderRow).join('')}`).join('');

    const dodgeHtml = opts.dodge ? `
      <hr style="margin:10px 0;border-color:var(--sr-border)"/>
      <div style="font-size:12px;margin-bottom:4px">
        <strong>${opts.dodge.defenderName}</strong> is yours to defend
        — ${PoolBadge.html(opts.dodge.availPool)}
      </div>
      <label style="display:flex;align-items:center;gap:8px">
        🎯 Dodge with
        <input type="number" id="sr-gm-dodge" min="0" max="${opts.dodge.availPool}"
               value="0" style="width:55px" ${opts.dodge.availPool === 0 ? 'disabled' : ''}/>
        dice
      </label>` : '';

    let result = null;

    await foundry.applications.api.DialogV2.wait({
      window: { title: `GM — ${ctx.attackerName} → ${ctx.targetName} · ${ctx.weaponName}` },
      // Wide enough for the grid to actually resolve to two columns; below the
      // 240px minmax it collapses back to one rather than cramping.
      position: { width: 560 },
      content: `
        <div style="font-size:12px;color:var(--sr-muted);margin-bottom:6px">
          Base TN <strong>${baseTN}</strong>${ctx.baseNote ? ` — ${ctx.baseNote}` : ''}
        </div>
        <!-- The cap is viewport-relative, not a fixed pixel height. At 300px this scrolled on
             every screen regardless of how much room the window had, because the limit was on
             the LIST rather than on the dialog: making the window taller did nothing. 65vh lets
             the whole modifier set show on a normal display while still capping on a laptop or
             a short window, and the dialog auto-heights to whatever the list needs. -->
        <div style="max-height:65vh;overflow-y:auto;padding-right:4px;
                    display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));
                    gap:0 18px;align-items:start">${rowHtml}</div>
        ${dodgeHtml}
        <hr style="margin:10px 0;border-color:var(--sr-border)"/>
        <label style="display:flex;align-items:center;gap:8px">
          <strong>Target Number</strong>
          <input type="number" id="sr-gm-tn" value="${baseTN}" min="2" max="30" style="width:60px"/>
        </label>
        <div id="sr-gm-tn-note" style="font-size:11px;color:var(--sr-dim);margin-top:4px"></div>
        ${ctx.gyroRating ? `
        <!-- The gyro's full rating offsets movement as well as recoil (the maintainer's ruling, TODO 18;
             CC p.34). Still a number the GM can change. -->
        <label style="display:flex;align-items:center;gap:8px;margin-top:6px;font-size:12px">
          Gyro ${ctx.gyroRating} — off movement
          <input type="number" id="sr-gm-gyro" value="${ctx.gyroLeft ?? 0}" min="0" max="${ctx.gyroRating}" style="width:50px"/>
        </label>` : ''}
        <div id="sr-gm-gyro-note" style="font-size:11px;color:var(--sr-dim)"></div>
        ${(ctx.pods ?? []).length ? `
        <!-- A bipod / tripod (SR3 p.280): the GM's call per shot — set up, and the shooter stationary (the maintainer,
             2026-10-27). Its RC comes off this shot's recoil; nothing without recoil to offset. -->
        <div style="margin-top:6px;font-size:12px">${(ctx.pods ?? []).map((p, i) => `
          <label style="display:flex;align-items:center;gap:6px">
            <input type="checkbox" class="sr-gm-pod" data-rc="${Number(p.rc) || 0}" data-idx="${i}"/>
            ${p.integral ? `${escapeHTML(String(p.name ?? ''))} in use (RC +${Number(p.rc) || 0}, the bracketed figure; SR3 p.276)`
              : `${escapeHTML(String(p.name ?? ''))} set up — shooter stationary (RC ${Number(p.rc) || 0}; SR3 p.280${/tripod/i.test(p.name ?? '') ? ', prone or seated' : ''})`}
          </label>`).join('')}
          <div id="sr-gm-pod-note" style="font-size:11px;color:var(--sr-dim)"></div>
        </div>` : ''}
      `,
      buttons: [
        // NOT "Roll" — the GM sets the target number, the ATTACKER rolls. Labelling
        // this Roll made it look like the GM was rolling the player's dice.
        { label: '✓ Set Target Number', action: 'roll', default: true,
          callback: (_e, _b, dlg) => {
            const el   = dlg.element;
            const mods = SR3EItem._readGMModifierState(el, visibilityModifier);
            const dodgeEl = el.querySelector('#sr-gm-dodge');
            result = {
              // The typed field is authoritative — the GM may override the sum.
              tn:        clampTN(parseInt(el.querySelector('#sr-gm-tn')?.value)).tn,
              // Reported separately from `tn` so downstream cards can SAY a situational
              // modifier was applied. The number alone is already inside `tn`.
              situational: Math.trunc(Number(mods.situational) || 0),
              mods,
              dodgeDice: dodgeEl ? Math.min(parseInt(dodgeEl.value) || 0, opts.dodge.availPool) : null,
            };
          } },
        { label: 'Cancel attack', action: 'cancel' },
      ],
      // Per-dialog wiring. NOT a renderDialogV2 hook — with two attacks in flight
      // the global hook wires the first dialog twice (with the second's closure)
      // and the second not at all, and the GM's checkboxes silently stop working.
      render: (_event, dialog) => {
        const el   = dialog.element;
        const tnEl = el.querySelector('#sr-gm-tn');
        const note = el.querySelector('#sr-gm-tn-note');
        const gyroNote = el.querySelector('#sr-gm-gyro-note');
        const gyroEl   = el.querySelector('#sr-gm-gyro');
        const visNote = el.querySelector('.sr-gm-vis-note');

        // The pre-selected vision follows the condition — a character with thermographic and
        // low-light uses whichever sees better in it — until the GM picks one themselves.
        // Registered BEFORE the recompute listeners below, so the TN reads the new row.
        // ⚠ A programmatic `.value =` fires no `change`, so only a human sets `touched`.
        const visType = el.querySelector('.sr-gm-vis-type');
        const visCond = el.querySelector('.sr-gm-vis-cond');
        let visTouched = false;
        visType?.addEventListener('change', () => { visTouched = true; });
        visCond?.addEventListener('change', () => {
          if (vision && visType && !visTouched) visType.value = preVisionKey(vision, visCond.value, ctx.sight?.atkMode ?? '');
        });

        const recompute = () => {
          // Same reader the Confirm callback uses — two copies of this drifted apart
          // would show the GM one target number and commit another.
          const state = SR3EItem._readGMModifierState(el, visibilityModifier);
          state.secondFirearmTN = secondTN;   // Ambidexterity's figure for the second-firearm row

          // Show what the Visibility Table actually resolved to; the two dropdowns on
          // their own do not tell the GM whether they picked +2 or +8.
          if (visNote) {
            const cond = el.querySelector('.sr-gm-vis-cond')?.value ?? '';
            visNote.textContent = cond
              ? `${cond} → ${state.visibility >= 0 ? '+' : ''}${state.visibility} (SR3 p.112)`
              : '';
          }

          // A laser sight stops helping past 50 m and in mist, smoke, fog or rain (SR3 p.112, TODO 373) — a
          // warning, the row stays the GM's.
          const laserNote = el.querySelector('.sr-gm-laser-note');
          if (laserNote) {
            const ticked = el.querySelector('.sr-gm-mod[data-key="laserSight"]')?.checked;
            const warn = ticked ? LaserSight.warnings({ distance: ctx.distance ?? null, condition: el.querySelector('.sr-gm-vis-cond')?.value ?? '' }) : [];
            laserNote.textContent = warn.length ? `⚠ ${warn.join('; ')}` : '';
          }

          // A worn gyro's remainder offsets the movement rows ticked (p.113, TODO 18).
          const gyroLeft = gyroEl ? Math.max(0, parseInt(gyroEl.value) || 0) : 0;
          const gyroOff = gyroOffset(state, gyroLeft);
          // A pod the GM ticked takes its RC off this shot's recoil (TODO 276).
          const podRC = [...el.querySelectorAll('.sr-gm-pod:checked')].reduce((s, b) => s + (Number(b.dataset.rc) || 0), 0);
          const podOff = SR3EItem.podSaving(ctx.recoil, podRC);
          const podNote = el.querySelector('#sr-gm-pod-note');
          if (podNote) podNote.textContent = podRC ? `−${podOff} recoil (${ctx.recoil ? `+${ctx.recoil.tn} uncompensated before it` : 'no recoil this shot'}).` : '';
          const { tn, floored, raw } = clampTN(baseTN + sumModifiers(state) - gyroOff - podOff);
          if (gyroNote) gyroNote.textContent = ctx.gyroRating
            ? `Offsetting ${gyroOff} of movement${ctx.gyroUsed ? ` (and ${ctx.gyroUsed} came off recoil)` : ''} — a gyro works on both, in full (house ruling; CC p.34).`
            : '';
          tnEl.value      = tn;
          note.textContent = floored
            ? `Floored at ${tn} — modifiers summed to ${raw}. No target number can be less than 2 (SR3 p.112).`
            : '';
        };

        // A laser sight and the smartlink system never both (SR3 p.281; the maintainer, 2026-11-07): ticking one unticks the other.
        el.querySelectorAll('.sr-gm-mod').forEach(c => c.addEventListener('change', () => {
          if (!c.checked) return;
          for (const k of exclusiveGear(c.dataset.key)) {
            const other = el.querySelector(`.sr-gm-mod[data-key="${k}"]`);
            if (other) other.checked = false;
          }
        }));
        el.querySelectorAll('.sr-gm-mod, .sr-gm-mod-per, .sr-gm-mod-sit, .sr-gm-vis-cond, .sr-gm-vis-type, .sr-gm-pod')
          .forEach(i => i.addEventListener('change', recompute));
        // `change` alone does not fire until the number input loses focus, so the TN would
        // lag behind what the GM has typed. `input` keeps the two in step.
        el.querySelectorAll('.sr-gm-mod-sit, .sr-gm-mod-per, #sr-gm-gyro')
          .forEach(i => i.addEventListener('input', recompute));
        recompute();
      },
    });

    return result;
  }

  /**
   * Ask the defender how many Combat Pool dice to commit to dodging.
   *
   * **This function performs NO writes.** It used to announce Full Defense and
   * clear the flag inline, which meant a cancelled attack still consumed the
   * defender's whole declaration — and it cannot write anyway now that it runs
   * on the defender's client, which may not own... anything. It returns a number;
   * the GM commits it.
   *
   * @param {Actor}  defender
   * @param {string} attackerName
   * @param {string} weaponName
   * @param {object} [opts]
   * @param {string} [opts.exchangeId]  Lets the GM withdraw this dialog if the
   *   exchange resolves without it (timeout, or the GM rolling early).
   * @returns {Promise<number|null>}  Dice to commit; null if the user cancelled.
   *   Callers under a relay treat null as 0 — see the reaper rule in the plan.
   */
  static async _promptDodgeDeclaration(defender, attackerName, weaponName, opts = {}) {
    const NONE = { dice: 0, mode: 'dodge', parryTN: 0 };
    // A vehicle dodges with its jumped-in rigger's Control Pool, at Handling (SR3 p.149, TODO 373).
    if (defender.type === 'vehicle') return SR3EItem._promptRiggerDodge(defender, attackerName, weaponName, opts);

    // Full Defense: the reserve is already declared, so there is nothing to ask.
    // Read only — the announcement and the clear are the GM's job, after commit.
    const reserved = game.sr3e.SR3EActor._fullDefenseDice(defender);
    // ⚠ Full Defense returns a DODGE. It is a declared posture with pool already committed;
    // Missile Parry is a Free Action taken in the moment, and the two are not interchangeable.
    if (reserved > 0) return { dice: reserved, mode: 'dodge', parryTN: 0 };

    // p.113's Dodge Test TN, shown because it is decision-relevant: the trade is dodge
    // versus soak, and a TN of 9 makes spending pool here a much worse bet than a 4.
    const tnOpts   = {
      burstRounds:   opts.burstRounds   ?? 0,
      shotgunSpread: opts.shotgunSpread ?? 0,
      woundMod:      defender.system.woundMod ?? 0,
      sustain:       game.sr3e.SR3EActor.sustainingTN(defender),
      drugs:         game.sr3e.SR3EActor.drugTN(defender),
      stunned:       game.sr3e.SR3EActor.stunnedTN(defender),
    };
    const dodgeTN    = game.sr3e.SR3EActor.dodgeTN(tnOpts);
    const dodgeParts = game.sr3e.SR3EActor.dodgeTNParts(tnOpts);

    /* Missile Parry · SR3 p.170 — offered only when the defender bought the power AND the
     * incoming weapon is one you can catch. Reaction dice are free; Combat Pool is optional
     * ("plus any Combat Pool dice you choose to allocate"). */
    const canParry   = game.sr3e.SR3EActor.canMissileParry(defender, opts.weaponType);
    const parryRea   = defender.system.attributes?.reaction?.value ?? 0;
    const baseRngTN  = 4 + ((game.sr3e.SR3E.rangeTN ?? [0, 1, 2, 5])[opts.rangeBandIdx] ?? 0);
    // + the defender's sustained spells (p.178 — all tests but Damage Resistance). Not wounds: p.125.
    const parryTN    = game.sr3e.SR3EActor.missileParryTN(baseRngTN) + game.sr3e.SR3EActor.standingTN(defender);
    const rangeName  = ['Short', 'Medium', 'Long', 'Extreme'][opts.rangeBandIdx] ?? null;

    const availPool  = defender.system.derived?.availableCombatPool ?? 0;
    const fdNote     = (defender.system.fullDefense ?? false)
      ? '<p style="color:var(--sr-amber);font-size:11px;margin-top:8px">Full Defense active — pool already committed</p>'
      : '';

    let dodgeDice  = 0;
    let mode       = 'dodge';
    let parryTNOut = parryTN;
    let cancelled  = true;

    await foundry.applications.api.DialogV2.wait({
      window: { title: `${defender.name} — Declare Response` },
      content: `
        <p style="margin-bottom:8px">
          <strong>${defender.name}</strong>, ${attackerName} is attacking you
          with <strong>${weaponName}</strong>.
        </p>
        ${Number.isFinite(opts.attackSuccesses) ? `
        <p style="margin-bottom:8px;padding:6px 8px;background:var(--sr-red-bg);border-radius:var(--r)">
          The attack scored <strong>${opts.attackSuccesses}</strong>
          success${opts.attackSuccesses === 1 ? '' : 'es'} — you must beat that to dodge it completely.
        </p>
        <p style="margin-bottom:8px;font-size:11px;color:var(--sr-amber)">
          Pool dice spent dodging are <strong>not</strong> available to resist the damage.
        </p>` : ''}
        <p style="margin-bottom:8px;font-size:12px">
          Dodge target number: <strong>${dodgeTN}</strong>${dodgeParts.length
            ? ` <span style="font-size:11px;color:var(--sr-amber)">(4 ${dodgeParts.join(' ')})</span>`
            : ''}
        </p>
        <p style="margin-bottom:12px;font-size:11px;color:var(--sr-muted)">
          ${PoolBadge.html(availPool)}
        </p>
        ${game.sr3e.SR3ESurprise?.banner(game.sr3e.SR3ESurprise.defenceNote(defender, actorFrom(opts.attackerRef))) ?? ''}
        <div style="display:flex;flex-direction:column;gap:10px">
          <label style="display:flex;align-items:center;gap:8px">
            <input type="radio" name="dodge-choice" value="none" checked/>
            ❌ No dodge — save pool for soak
          </label>
          <label style="display:flex;align-items:center;gap:8px">
            <input type="radio" name="dodge-choice" value="dodge"/>
            🎯 Dodge with
            <input type="number" id="dodge-dice" min="1" max="${availPool}"
                   value="${Math.min(1, availPool)}" style="width:55px"
                   ${availPool === 0 ? 'disabled' : ''}/>
            dice
          </label>
          ${canParry ? `
          <label style="display:flex;align-items:center;gap:8px">
            <input type="radio" name="dodge-choice" value="parry"/>
            🖐 Missile Parry — Reaction <strong>${parryRea}</strong> +
            <input type="number" id="parry-dice" min="0" max="${availPool}"
                   value="0" style="width:55px" ${availPool === 0 ? 'disabled' : ''}/>
            pool, TN <input type="number" id="parry-tn" value="${parryTN}" min="2" max="20"
                   style="width:48px"/>
          </label>
          <p style="font-size:11px;color:var(--sr-muted);margin:-4px 0 0 26px">
            TN 10 − ${baseRngTN}${rangeName ? ` (${rangeName} range)` : ' (range unknown — assumed Short)'}.
            You must BEAT ${opts.attackSuccesses ?? 0}; a tie goes to the attacker, and unlike a
            dodge these successes do not carry into the soak. Free Action.
          </p>` : ''}
        </div>
        ${availPool === 0
          ? '<p style="color:var(--sr-red);font-size:11px;margin-top:8px">No Combat Pool remaining — cannot dodge</p>'
          : ''}
        ${fdNote}
      `,
      buttons: [
        {
          label: 'Confirm',
          action: 'confirm',
          default: true,
          callback: (_e, _b, dialog) => {
            cancelled = false;
            const choice = dialog.element.querySelector('input[name="dodge-choice"]:checked')?.value;
            if (choice === 'dodge') {
              dodgeDice = Math.min(
                parseInt(dialog.element.querySelector('#dodge-dice')?.value) || 0,
                availPool
              );
            } else if (choice === 'parry') {
              mode      = 'parry';
              parryTNOut = Math.max(2, parseInt(dialog.element.querySelector('#parry-tn')?.value) || parryTN);
              // ⚠ Pool may legitimately be 0 here — the Reaction dice alone are a valid parry.
              // The dodge branch above cannot say that, which is why this is a separate branch
              // and not a shared `dodgeDice` read.
              dodgeDice = Math.min(
                Math.max(0, parseInt(dialog.element.querySelector('#parry-dice')?.value) || 0),
                availPool
              );
            }
          }
        },
        { label: 'Cancel', action: 'cancel' },
      ],
      // Per-dialog wiring. NOT a `renderDialogV2` hook: that hook is global, so
      // two exchanges in flight would wire the first dialog twice (the second
      // time with the other's closure) and the second not at all. Registering
      // here also lets the GM withdraw this dialog if the exchange resolves
      // without it, rather than leaving a stale modal to be answered later.
      render: (_event, dialog) => {
        game.sr3e.SR3EQuery.trackDialog(opts.exchangeId, dialog);
        const implies = (sel, value) =>
          dialog.element.querySelector(sel)?.addEventListener('focus', () => {
            const radio = dialog.element.querySelector(`input[name="dodge-choice"][value="${value}"]`);
            if (radio) radio.checked = true;   // typing dice implies you meant that option
          });
        implies('#dodge-dice', 'dodge');
        implies('#parry-dice', 'parry');
        implies('#parry-tn',   'parry');
      },
    });

    game.sr3e.SR3EQuery.untrackDialog(opts.exchangeId);
    if (cancelled) return null;
    return { dice: dodgeDice, mode, parryTN: parryTNOut };
  }

  /** The rigger's dodge question: Control Pool dice and the TN, both editable. Null when cancelled. */
  static async _promptRiggerDodge(vehicle, attackerName, weaponName, opts = {}) {
    const SR3EActor = game.sr3e.SR3EActor;
    const rigger = SR3EActor.vehicleRigger(vehicle);
    if (!(rigger?.cap > 0)) return { dice: 0, mode: 'dodge', parryTN: 0 };
    const { tn, parts } = SR3EActor.riggerDodgeTN(vehicle, rigger, opts);
    let answer = null;
    await foundry.applications.api.DialogV2.wait({
      window: { title: `${rigger.driver.name} — dodge with ${vehicle.name}` },
      content: `
        <p style="margin-bottom:8px">${attackerName} is attacking <strong>${vehicle.name}</strong>
          with <strong>${weaponName}</strong> — <strong>${opts.attackSuccesses ?? 0}</strong> to beat.</p>
        ${game.sr3e.SR3ESurprise?.banner(game.sr3e.SR3ESurprise.defenceNote(rigger.driver, actorFrom(opts.attackerRef))) ?? ''}
        <p style="margin-bottom:8px;font-size:11px;color:var(--sr-muted)">
          SR3 p.149: Control Pool instead of Combat Pool. TN ${parts.join(', ')}.
          ${rigger.skill > 0 ? '' : '<br/>No skill for this vehicle — cap the dice by hand (p.85).'}
        </p>
        <label style="display:flex;align-items:center;gap:8px;margin-bottom:8px">Control Pool dice
          <input type="number" id="rig-dice" value="0" min="0" max="${rigger.cap}" style="width:55px"/>
          of ${rigger.cap} (0 = no dodge)</label>
        <label style="display:flex;align-items:center;gap:8px">Target number
          <input type="number" id="rig-tn" value="${tn}" min="2" max="30" style="width:55px"/></label>`,
      buttons: [
        { label: 'Confirm', action: 'confirm', default: true,
          callback: (_e, _b, dialog) => {
            const read = id => parseInt(dialog.element.querySelector(id)?.value) || 0;
            answer = { dice: Math.min(Math.max(0, read('#rig-dice')), rigger.cap), mode: 'dodge', parryTN: 0,
              dodgeTN: Math.max(2, read('#rig-tn') || tn) };
          } },
        { label: 'Cancel', action: 'cancel' },
      ],
      render: (_event, dialog) => game.sr3e.SR3EQuery.trackDialog(opts.exchangeId, dialog),
    });
    game.sr3e.SR3EQuery.untrackDialog(opts.exchangeId);
    return answer;
  }

  /**
   * Prompt the attacker to select a target from all non-vehicle actors.
   * Returns the selected Actor or null if cancelled.
   */
  /**
   * Target-selection dialog.
   *
   * @param {Actor}   attacker
   * @param {object}  [opts]
   * @param {boolean} [opts.allowSelf]  Offer the attacker as a target. Spells only —
   *   you have line of sight to yourself, so Increase Reflexes, Heal and the rest are
   *   legal self-casts. Weapons leave this off: nothing should let a firearm pick its
   *   own wielder out of a list.
   * @returns {Promise<Actor|null>}  null when cancelled or nothing to target.
   */
  static async _promptTarget(attacker, { allowSelf = false, selfFirst = false, title = 'Select Target', foci = false, out = null } = {}) {
    const _typeBadge = type => {
      if (type === 'npc')     return `<span style="font-size:10px;color:var(--sr-amber)"> [NPC]</span>`;
      if (type === 'vehicle') return `<span style="font-size:10px;color:var(--sr-accent)"> [Vehicle]</span>`;
      return '';
    };
    const _selfBadge = `<span style="font-size:10px;color:var(--sr-green)"> [self]</span>`;

    // ⚠ One row per TOKEN on the scene (TODO 260): an unlinked goon's actor shares its sidebar actor's id, so a
    // list of world actors handed back the sidebar NPC and the attack landed on every copy of it. On a scene the
    // rows are the tokens' own actors; theatre-of-the-mind (no usable token) falls back to the world's actors
    // through the shared rule, `sceneFirst` (F2).
    const isSelf = a => ActorRef.same(a, attacker) || (!a.isToken && a.id === attacker.id);
    const scene  = game.scenes?.viewed ?? game.scenes?.active ?? null;
    let rows = tokenRows(scene?.tokens?.contents ?? [], a => !isSelf(a) && game.sr3e.isLiveActor(a));
    if (!rows.length) {
      rows = [...game.sr3e.sceneFirst(game.actors.contents.filter(a => a.id !== attacker.id && game.sr3e.isLiveActor(a)))]
        .map(a => ({ ref: a.id, actor: a, name: a.name }));
    }

    // Self is appended AFTER the canvas filter, so a caster with no token placed can
    // still be picked, and goes LAST so it is never the pre-checked default — a stray
    // Confirm should not Manabolt the caster. When it is the only candidate it lands at
    // index 0 and is selected normally.
    // A new sense is normally the caster's own, so `selfFirst` puts them at the top, pre-checked.
    if (allowSelf && game.sr3e.isLiveActor(attacker)) rows[selfFirst ? 'unshift' : 'push']({ ref: actorRef(attacker), actor: attacker, name: attacker.name, self: true });

    if (!rows.length) {
      ui.notifications.warn('No valid targets found.');
      return null;
    }

    const choices = rows.map((r, i) => `
      <label class="sr-target-row">
        <input type="radio" name="target-actor" value="${foundry.utils.escapeHTML(r.ref)}" ${i === 0 ? 'checked' : ''}
               style="width:13px;height:13px;margin:0;accent-color:var(--sr-accent);flex-shrink:0;appearance:auto;-webkit-appearance:radio"/>
        <span>${foundry.utils.escapeHTML(r.name)}${r.self ? _selfBadge : _typeBadge(r.actor.type)}</span>
      </label>`).join('');

    /* A bonded focus is an astral object a mana COMBAT spell can be cast at (SR3 p.176, TODO 423): one row per bonded focus,
     * its bonder the defender. Offered only when the caller asks (a mana combat spell, single target). */
    const fociRows = foci ? game.sr3e.SR3EFoci.targetRows(rows.map(r => r.actor)).filter(r => !allowSelf ? r.ownerRef !== actorRef(attacker) : true) : [];
    const fociChoices = fociRows.length ? `<div style="font-size:11px;color:var(--sr-muted);margin:6px 0 2px">Foci (astral objects — resist with Force, SR3 p.176)</div>${fociRows.map(r => `
      <label class="sr-target-row">
        <input type="radio" name="target-actor" value="${foundry.utils.escapeHTML(r.ref)}"
               style="width:13px;height:13px;margin:0;accent-color:var(--sr-accent);flex-shrink:0;appearance:auto;-webkit-appearance:radio"/>
        <span>🔮 ${foundry.utils.escapeHTML(r.name)} <span style="font-size:10px;color:var(--sr-muted)">Force ${r.force} — ${foundry.utils.escapeHTML(r.owner.name)}</span></span>
      </label>`).join('')}` : '';

    let targetId = null;   // Cancel, Esc and ✕ pick nobody; Confirm reads the ticked row
    await foundry.applications.api.DialogV2.wait({
      window: { title: `${attacker.name} — ${title}` },
      content: `<div class="sr-target-list">${choices}${fociChoices}</div>`,
      buttons: [
        {
          label: 'Confirm',
          action: 'confirm',
          default: true,
          callback: (_e, _b, dialog) => {
            const checked = dialog.element.querySelector('input[name="target-actor"]:checked');
            targetId = checked?.value ?? null;
          }
        },
        { label: 'Cancel', action: 'cancel' },
      ],
    });

    if (!targetId) return null;
    const focusPick = game.sr3e?.SR3EFoci?.resolveTarget?.(targetId);
    if (focusPick) {   // the BONDER is the defender; the focus rides on `out`
      if (out) out.focus = { ownerRef: actorRef(focusPick.owner), itemId: focusPick.item.id, name: focusPick.item.name,
        force: Foci.resistForce(focusPick.focus) };   // what it rolls: a stack resists at its highest Force
      return focusPick.owner;
    }
    return actorFrom(targetId) ?? null;
  }

  /**
   * "Is the target willing?" — one tick per target of any spell but an Elemental one · SR3 p.183 (TODO 191).
   * A willing subject takes no Spell Resistance Test; the defaults come from `WillingTarget.defaultWilling`
   * (self, an actor the same player owns, a party member, a friendly token) and every one is editable.
   * Resolves to the ticked actor ids, or `null` when the caster cancels.
   */
  static async _promptWillingTargets(caster, targets, spellName, category = '') {
    const Q = game.sr3e.SR3EQuery;
    const friendly = globalThis.CONST?.TOKEN_DISPOSITIONS?.FRIENDLY ?? 1;
    const rows = targets.map(t => {
      const facts = {
        isSelf:          ActorRef.same(t, caster),
        // A player (not the GM, who owns everything) who owns both the caster and this target.
        sameOwner:       !!game.users?.some(u => !u.isGM && caster.testUserPermission?.(u, 'OWNER') && t.testUserPermission?.(u, 'OWNER')),
        bothPlayerOwned: !!(Q?.isPlayerCharacter(caster) && Q?.isPlayerCharacter(t)),
        friendlyToken:   t.getActiveTokens?.().some(tk => tk.document?.disposition === friendly) ?? false,
      };
      const on = WillingTarget.defaultWilling(facts, category);
      const why = facts.isSelf ? 'the caster' : (facts.sameOwner ? 'same owner' : (facts.bothPlayerOwned ? 'party' : (facts.friendlyToken ? 'friendly token' : '')));
      return `<label class="sr-target-row" style="display:flex;gap:6px;align-items:center">
        <input type="checkbox" name="willing" value="${foundry.utils.escapeHTML(actorRef(t))}" ${on ? 'checked' : ''}
               style="width:13px;height:13px;margin:0;appearance:auto;-webkit-appearance:checkbox"/>
        <span>${t.name}${why ? ` <span style="font-size:10px;color:var(--sr-muted)">(${why})</span>` : ''}</span>
      </label>`;
    }).join('');
    let picked = null;
    await foundry.applications.api.DialogV2.wait({
      window: { title: `${caster.name} — ${spellName}: willing targets?` },
      content: `
        <p style="font-size:12px;margin:0 0 6px">Tick each target that is <strong>willing</strong> — it makes no Spell Resistance Test and
        every success sets the spell's effect (SR3 p.183). Leave a target unticked and it resists as usual.
        ${WillingTarget.defaultsToUnwilling(category) ? '<br/><em>A Combat spell is meant to hurt — tick a target only if it has agreed to be hit.</em>' : ''}</p>
        <div class="sr-target-list">${rows}</div>`,
      buttons: [
        {
          label: 'Cast', action: 'confirm', default: true,
          callback: (_e, _b, dialog) => {
            picked = [...dialog.element.querySelectorAll('input[name="willing"]:checked')].map(i => i.value);
          },
        },
        { label: 'Cancel', action: 'cancel' },
      ],
    });
    return picked;
  }
  /**
 * Mapping from weapon category to skill
 * Based on the codes from the firearms JSON
 */
static get WEAPON_SKILL_MAP() {
  return {
    // Pistols -> Pistols skill
    'HOPist': { skill: 'Pistols', attribute: 'quickness' },
    'LPist':  { skill: 'Pistols', attribute: 'quickness' },
    'MPist':  { skill: 'Pistols', attribute: 'quickness' },
    'HPist':  { skill: 'Pistols', attribute: 'quickness' },
    'VHP':    { skill: 'Pistols', attribute: 'quickness' },
    
    // Machine Pistols -> Submachine Guns skill
    'MaPist': { skill: 'Submachine Guns', attribute: 'quickness' },

    // SMGs -> Submachine Guns skill
    'SMG':    { skill: 'Submachine Guns', attribute: 'quickness' },

    // Carbines/Assault Rifles -> Assault Rifles skill
    'Carb':   { skill: 'Assault Rifles', attribute: 'quickness' },
    'AsRf':   { skill: 'Assault Rifles', attribute: 'quickness' },
    'LCarb':  { skill: 'Assault Rifles', attribute: 'quickness' },

    // Sport/Sniper Rifles -> Rifles skill
    'SptR':   { skill: 'Rifles', attribute: 'quickness' },
    'Snip':   { skill: 'Rifles', attribute: 'quickness' },

    // Machine Guns -> Heavy Weapons skill
    'LMG':    { skill: 'Heavy Weapons', attribute: 'strength' },
    'MMG':    { skill: 'Heavy Weapons', attribute: 'strength' },
    'HMG':    { skill: 'Heavy Weapons', attribute: 'strength' },
    'MinG':   { skill: 'Heavy Weapons', attribute: 'strength' },

    // Shotguns -> Shotguns skill
    'ShtG':   { skill: 'Shotguns', attribute: 'quickness' },

    /* Special Weapons
     *
     * ⚠ **`Gunnery` is VEHICLE-MOUNTED ONLY** — *"Gunnery Skill governs the use of all
     * vehicle-mounted weapons, whether in mounts, pintles or turrets"* (SR3 p.91). A character
     * carrying the weapon never rolls it. The two categories below used to, so a runner
     * shouldering the Vigorous Assault Cannon rolled Gunnery (Intelligence) rather than
     * Heavy Weapons (Strength) — the wrong skill AND the wrong attribute.
     *
     * The book scopes the two replacements just as explicitly, each excluding vehicles:
     *   Heavy Weapons (Strength) — *"anything larger than an assault rifle, including large
     *     weapons when they are mounted on tripods, pintles, gyro-mounts or in fixed
     *     emplacements (but not in/on vehicles)"*
     *   Launch Weapons (Intelligence) — *"any device that fires a missile, rocket, or other
     *     explosive projectile (such as grenades), including mortars (but not in or on
     *     vehicles)"*
     *
     * ⚠ **Vehicle-mounted weapons are unaffected and must stay on Gunnery.** They are a
     * separate item type reached through `rollVehicleWeapon`, not through this map, which is
     * why this was invisible: the vehicle path was always right.
     *
     * 10 shipped items were affected — 2 `ACan` and 8 `MisLn`, across sr3/cc/sr2/sota2. */
    'Tasr':   { skill: 'Pistols',        attribute: 'quickness' },
    'GrLn':   { skill: 'Launch Weapons', attribute: 'intelligence' },   // grenades: named in the rule
    'MisLn':  { skill: 'Launch Weapons', attribute: 'intelligence' },   // "fires a missile, rocket"
    'ACan':   { skill: 'Heavy Weapons',  attribute: 'strength' },       // "larger than an assault rifle"
    'Las':    { skill: 'Laser Weapons',  attribute: 'quickness' },
    'Net':    { skill: 'Spray Weapons',  attribute: 'strength' },
    'NtGn':   { skill: 'Spray Weapons',  attribute: 'strength' },
    'Flthr':  { skill: 'Spray Weapons',  attribute: 'strength' },
    'MulWea': { skill: 'Pistols',        attribute: 'quickness' },

    /* Thrown weapons -> Throwing Weapons (Strength)  · TODO 148
     *
     * SR3 p.86: *"Throwing Weapons governs the use of any item thrown by the user."* Its
     * specialisations are *"including but not limited to darts, grenades, knives and shuriken"*.
     *
     * ⚠ These categories were MISSING, so `_getWeaponSkill` fell through to `'Firearms'` and a
     * thrown grenade asked for a firearm skill. ⚠ A grenade fired from a LAUNCHER is a different
     * item (`GrLn`, above) and keeps Launch Weapons. The list is `SR3E.thrownCategories`. */
    'GR':     { skill: 'Throwing Weapons', attribute: 'strength' },
    'TK':     { skill: 'Throwing Weapons', attribute: 'strength' },
    'SH':     { skill: 'Throwing Weapons', attribute: 'strength' },
    'BOL':    { skill: 'Throwing Weapons', attribute: 'strength' },
    'Imp':    { skill: 'Throwing Weapons', attribute: 'strength' },
    'Ctrp':   { skill: 'Throwing Weapons', attribute: 'strength' },
    'THR':    { skill: 'Throwing Weapons', attribute: 'strength' },

    /* Bows, crossbows and slings -> Projectile Weapons (Strength)  · TODO 157
     *
     * SR3 p.86: *"Projectile Weapons governs the use of muscle-powered projectile weapons."*
     * Specializations: *"pull-bows or crossbows"*. These rolled 'Firearms' for the same reason
     * grenades did. The list is `SR3E.bowCategories` (the sling is grouped with them there;
     * the book does not name it, but it is muscle-powered). */
    'Bow':    { skill: 'Projectile Weapons', attribute: 'strength' },
    'LCB':    { skill: 'Projectile Weapons', attribute: 'strength' },
    'MCB':    { skill: 'Projectile Weapons', attribute: 'strength' },
    'HCB':    { skill: 'Projectile Weapons', attribute: 'strength' },
    'SL':     { skill: 'Projectile Weapons', attribute: 'strength' },

    // Melee Weapons - Armed Combat
    'EDG': { skill: 'Edged Weapons',        attribute: 'strength' },
    'CLB': { skill: 'Clubs',               attribute: 'strength' },
    'POL': { skill: 'Pole Arms',           attribute: 'strength' },
    'WHP': { skill: 'Whips',              attribute: 'quickness' },

    // Melee Weapons - Unarmed Combat
    'CYB': { skill: 'Cyber Implant Combat', attribute: 'strength' },
    'UNA': { skill: 'Unarmed Combat',       attribute: 'strength' },
  };
}

/**
 * Extract weapon code from item
 * @private
 */
_getWeaponCode() {
  // If the item has a stored category (from import), use it
  if (this.system.category) {
    return this.system.category;
  }
  
  // Otherwise try to parse from name (for legacy items)
  const match = this.name.match(/\(([^)]+)\)/);
  return match ? match[1] : null;
}

/**
 * Determine which skill governs a weapon
 * @private
 */
_getWeaponSkill() {
  // A shotgun-rules weapon (the Roomsweeper) uses Shotguns whatever its range category (SR3 p.277).
  // A sling rolls Projectile Weapons though its range code is the shuriken's (CC p.13, TODO 411).
  const code = this.type === 'firearm' ? (Shotgun.skillCode(this.system) ?? this._getWeaponCode())
    : (ThrownWeapons.skillCode(this) ?? this._getWeaponCode());
  return SR3EItem.weaponSkillFor(code, this.type);
}

/**
 * The skill for a weapon category, or the type's fallback. **Pure** (TODO 148).
 * A thrown item of a category the map does not name (`other`, a `thrown`-type item) is still
 * thrown — SR3 p.86: *"Throwing Weapons governs the use of any item thrown by the user."*
 */
static weaponSkillFor(code, type) {
  if (code && SR3EItem.WEAPON_SKILL_MAP[code]) {
    return SR3EItem.WEAPON_SKILL_MAP[code].skill;
  }

  /* Fallback based on item type. ⚠ TODO 210 (reported 2026-10-11): a projectile is thrown unless it
   * is a bow, crossbow or sling — SR3 p.86, "Throwing Weapons governs the use of any item thrown by
   * the user". Only the listed thrown codes used to reach here, so a grenade with a blank category, or
   * an older copy named "… (AP)" (the name's bracket reads as its code), asked for a firearm skill. */
  if (type === 'thrown') return 'Throwing Weapons';
  if (type === 'projectile') {
    return game.sr3e.SR3E.bowCategories.includes(code ?? '') ? 'Projectile Weapons' : 'Throwing Weapons';
  }
  if (type === 'firearm') return 'Firearms';
  if (type === 'melee') return 'Armed Combat';
  if (type === 'bow') return 'Projectile Weapons';

  return 'Firearms';
}

/**
 * Get default attribute for weapon when defaulting
 * @private
 */
_getDefaultAttribute() {
  const code = this.type === 'firearm' ? (Shotgun.skillCode(this.system) ?? this._getWeaponCode()) : this._getWeaponCode();

  if (code && SR3EItem.WEAPON_SKILL_MAP[code]) {
    return SR3EItem.WEAPON_SKILL_MAP[code].attribute;
  }

  // Fallbacks
  if (this.type === 'firearm') return 'quickness';
  if (this.type === 'melee') return 'strength';
  if (this.type === 'bow') return 'strength';
  // Throwing Weapons (Strength) and Projectile Weapons (Strength) — SR3 p.86 (TODO 210).
  if (this.type === 'projectile' || this.type === 'thrown') return 'strength';

  return 'quickness';
}

/**
 * Parse the weapon's mode string into an array of available mode codes.
 * e.g. "SA/BF/FA" → ['SA','BF','FA'], "FA" → ['FA']
 */
_getAvailableModes() {
  const raw = (this.system.mode ?? '').toUpperCase();
  return raw.split('/').map(m => m.trim()).filter(m => ['SS','SA','BF','FA'].includes(m));
}

/**
 * Fire mode selection dialog.
 * Returns { mode, rounds, additionalTNPenalty, roundsWasted, recoilTN, shotgunSpread } or null.
 */
/**
 * What a burst actually becomes when the clip is nearly empty. **Pure.**  · *SR3 p.115*
 *
 * > "If a burst ends up being a round short because of insufficient ammunition in the clip,
 * > the Power Rating increases by +2, but the Damage Level does not increase. A +2 recoil
 * > modifier also applies. If a burst consists of only one round due to insufficient
 * > ammunition, resolve it as a single-shot attack."
 *
 * Three outcomes, not one:
 *
 * | rounds available | mode fired | Power | Level | recoil |
 * |---|---|---|---|---|
 * | 3+ | BF | +3 | +1 | +3 |
 * | 2  | BF (short) | **+2** | **unchanged** | **+2** |
 * | 1  | **SS** | — | — | SS rules |
 *
 * ⚠ The one-round case changes the MODE, not just the numbers. Resolving it as a weak burst
 * would still apply burst recoil and burst damage; the book says it is a single shot, which
 * means no burst bonus at all and no burst recoil.
 *
 * ⚠ Only reachable when `trackAmmo` is on — with tracking off `available` is null and a
 * burst is always a full burst, which is the pre-existing behaviour and stays that way.
 *
 * @param {number|null} available rounds left in the clip, or null when not tracking
 * @returns {{mode:'BF'|'SS', rounds:number, shortBurst:boolean}}
 */
static resolveBurst(available) {
  if (available === null || available === undefined) return { mode: 'BF', rounds: 3, shortBurst: false };
  const have = Math.max(0, Math.trunc(Number(available) || 0));
  if (have >= 3) return { mode: 'BF', rounds: 3,    shortBurst: false };
  if (have === 2) return { mode: 'BF', rounds: 2,   shortBurst: true  };
  // One round, or an empty clip the caller has already warned about.
  return { mode: 'SS', rounds: Math.min(1, have), shortBurst: false };
}

/**
 * Has this actor already used up the mode's allowance this Combat Phase? **Pure.**
 *
 * SR3 caps every mode, and the system only ever warned about one of them:
 *
 * - **SS** — "cannot be fired again during the same Combat Phase" (p.114)
 * - **SA** — "can be fired twice in the same Combat Phase" (p.115)
 * - **BF** — "a character can fire up to two bursts per Combat Phase" (p.115)
 * - **FA** — "can fire up to 10 rounds in one Combat Phase" (p.116)
 *
 * ⚠ **This is a PROXY and says so.** The real limits are expressed in Actions — a Simple
 * Action per shot or burst, a Complex Action for full auto — and this system does not model
 * the action economy at all. All we have is `roundsFiredThisPhase`, so the caps are inferred
 * from rounds. In a phase that mixes modes the inference drifts: a 3-round burst followed by
 * an SA shot reads as 4 rounds and trips the SA cap early.
 *
 * That is why it returns a WARNING and never blocks. Minimal guardrails — the GM adjudicates
 * an unusual phase, and nobody is stopped from firing.
 *
 * @returns {string|null} the warning to show, or null when within the allowance
 */
static phaseFireWarning(mode, roundsBefore = 0, roundsThisShot = 0) {
  const before = Math.max(0, Math.trunc(Number(roundsBefore) || 0));
  switch (mode) {
    case 'SS':
      return before >= 1 ? 'SS weapons cannot fire twice in a combat phase.' : null;
    case 'SA':
      return before >= 2
        ? 'Semi-automatic weapons fire at most twice per Combat Phase (SR3 p.115).' : null;
    case 'BF':
      return before >= 6
        ? 'Burst fire is limited to two bursts per Combat Phase (SR3 p.115).' : null;
    case 'FA': {
      const total = before + Math.max(0, Math.trunc(Number(roundsThisShot) || 0));
      return total > 10
        ? `Full auto is limited to 10 rounds per Combat Phase — this would be ${total} (SR3 p.116).`
        : null;
    }
    default:
      return null;
  }
}

/**
 * Rounds that actually leave the barrel for one declaration — **pure**.  · *SR3 p.116*
 *
 * The burst PLUS the walking-fire waste. "One round is wasted for every meter of distance
 * between the two targets" — wasted, but **fired**, and three separate rules care that it was:
 *
 *   - the phase budget — *"Weapons capable of full auto can fire up to 10 rounds in one
 *     Combat Phase"*; a wasted round is one of those 10
 *   - recoil — *"Each round fired imposes a +1 recoil modifier"* (p.115)
 *   - the magazine
 *
 * ⚠ **Damage is the exception, and must keep using `rounds` alone.** Power rises "for every
 * round in that full-auto burst" and the level "for every three full rounds in the full-auto
 * burst" — rounds spent walking between targets are not in the burst that reaches the target.
 * So this is deliberately not applied to `fireModeDamage`.
 *
 * Existing to be called from THREE sites is the point. They disagreed: the magazine was
 * decremented by rounds+waste while the recoil and the phase cap saw only `rounds`, so waste
 * was invisible to the leg that spent it and visible to the next one. A rigger walking fire
 * across three targets a metre apart fired 11 rounds against a cap of 10 and was never told.
 *
 * @param {{rounds?: number, roundsWasted?: number}} fireModeResult
 * @returns {number} rounds off the clip, never negative
 */
static roundsExpended({ rounds = 0, roundsWasted = 0 } = {}) {
  const n = v => Math.max(0, Math.trunc(Number(v) || 0));
  return n(rounds) + n(roundsWasted);
}

/**
 * Rounds wasted walking full-auto fire `metres` to the next target — **pure**. · *SR3 p.116*
 * One per metre — *"Smartguns never waste rounds."* (TODO 56.1). The player used to have to know to
 * leave the metres at 0; the fire dialog now ticks "Smartgun" from the gun's own `smartgun` field
 * (TODO 18), and the tick stays the player's to change.
 */
static walkingWaste(metres, smartgun = false) {
  return smartgun ? 0 : Math.max(0, Math.trunc(Number(metres) || 0));
}

/**
 * TN penalty for engaging a fresh target this Combat Phase — **pure**.  · *SR3 p.111*
 *
 * The rule sentence is unrestricted, and the mode appears only in its example:
 *
 *   > "**Multiple Targets** — If a character is attacking multiple targets within a single
 *   > Combat Phase, he adds a +2 modifier per additional target. For example, if a character
 *   > is engaging three targets on full auto-fire, his attack suffers a +2 modifier for the
 *   > second target and a +4 modifier for the third target."
 *
 * ⚠ **This is NOT a full-auto rule** — an example does not scope a rule. The p.112 table
 * carries the same number ("+2 per additional target that Combat Phase") with no mode on it
 * either. Two Simple Actions at two different targets is the ordinary way to reach it: a
 * second SA shot, a second burst, or a pistol in each hand.
 *
 * ⚠ What IS full-auto-only is **walking the fire**, and the two are easy to conflate because
 * p.116 restates the +2 beneath a *Multiple Targets* heading inside FULL-AUTO MODE: *"the
 * attacker must 'walk' the fire from one target to the next… one round is wasted for every
 * meter of distance between the two targets. Smartguns never waste rounds."* That sentence is
 * the full-auto part; the modifier above it is not.
 *
 * That matters because two other modes can legitimately engage a second target in one phase:
 * SA *"can be fired twice in the same Combat Phase"* and BF *"a character can fire up to two
 * bursts per Combat Phase"* (both p.115). Keeping the ordinal inside the dialog's FA-only
 * section meant neither could ever take the penalty — and the GM window cannot supply it
 * either, since `multiTarget` carries no `mvp` flag and so is never rendered.
 *
 * The ordinal is 1-based and counts targets, not shots: a second burst at the SAME target is
 * still the 1st target and takes nothing.
 *
 * @param {number} ordinal  which target this is in the phase (1 = first, no penalty)
 * @returns {number} the TN modifier, never negative
 */
static multiTargetTN(ordinal) {
  const n = Math.trunc(Number(ordinal) || 1);
  return n > 1 ? (n - 1) * 2 : 0;
}

/**
 * Recoil TN penalty for one shot — **pure**.  · *SR3 p.111*
 *
 * `recoil = max(0, uncompensatedRounds − totalComp) × multiplier`
 *
 * Three things here are easy to get subtly wrong, and all three were locked inside a
 * closure in the fire-mode dialog where nothing could reach them:
 *
 * 1. **BF and FA count their OWN rounds; SS and SA do not.**
 *    - *Full auto*: "Each round fired imposes a +1 recoil modifier **for the entire
 *      burst**." The Wedge example (p.115) is decisive — his first 3-round burst "generates
 *      3 points of recoil", then at 6 rounds fired the modifier is 6, then at 10 it is 10.
 *    - *Burst fire*: "+3 recoil modifier **per burst fired**", so the first burst is +3.
 *    - *Semi-auto*: "The first shot is unmodified; the second shot… takes a +1 recoil
 *      modifier." Only the round already fired counts, never this one.
 *
 *    ⚠ FA used to be lumped in with SS/SA here, counting only rounds fired BEFORE the
 *    burst. Wedge's second burst came out +0 instead of +2 and his third +2 instead of +6 —
 *    understating recoil by more the longer the fight went on, which is precisely backwards
 *    from what the rule is for.
 *
 * 2. **Compensation is subtracted BEFORE the multiplier, never after.** "Heavy Weapons
 *    Fire: 2 × **uncompensated** recoil", and the book works it: a medium machine gun
 *    firing 10 rounds with 6 points of compensation is **+8** — (10 − 6) × 2, not
 *    (10 × 2) − 6 = 14. The two agree only when compensation is 0.
 *
 * 3. **The multiplier is per-MODE, not per-weapon.** Heavy weapons (LMG/MMG/HMG/MinG)
 *    double always; shotguns double **only in BF** ("Any shotgun fired in Burst-Fire Mode
 *    is also subjected to the double recoil modifier"). A shotgun firing SA is ×1.
 *
 * @param {object} o
 * @param {string} o.mode            SS · SA · BF · FA
 * @param {number} o.roundsBefore    rounds already fired this phase
 * @param {number} [o.roundsThisShot] rounds THIS full-auto burst fires (FA only; BF is
 *                                    always 3 and SS/SA contribute nothing)
 * @param {number} o.totalComp       actor recoil comp + weapon recoil mod
 * @param {boolean} [o.isHeavy]      LMG/MMG/HMG/MinG
 * @param {boolean} [o.isShotgun]    ShtG
 * @param {boolean} [o.halve]        on a vehicle's fixed mount or turret: "reduce recoil modifiers by half before applying
 *                                    recoil compensation", which cancels the heavy-weapon double (R3R pp.136, 140; rounded
 *                                    down — the maintainer, 2026-10-27; TODO 234). The shotgun burst double still applies.
 * @returns {number} TN penalty, never negative
 */
static recoilTN({ mode, roundsBefore = 0, roundsThisShot = 0, totalComp = 0,
                  isHeavy = false, isShotgun = false, shortBurst = false, halve = false }) {
  const mult = ((isHeavy && !halve) || (isShotgun && mode === 'BF')) ? 2 : 1;
  // A SHORT BURST is its own case, not a burst that happens to fire two: "If a burst ends
  // up being a round short because of insufficient ammunition in the clip… A +2 recoil
  // modifier also applies" (p.115). So it contributes 2, not 3 — and a ONE-round burst is
  // not a burst at all, it resolves as single-shot, which contributes nothing.
  const own  = mode === 'BF' ? (shortBurst ? 2 : 3)
             : mode === 'FA' ? Math.max(0, Number(roundsThisShot) || 0)
             : 0;
  const uncompensated = roundsBefore + own;
  return Math.max(0, (halve ? Math.floor(uncompensated / 2) : uncompensated) - totalComp) * mult;
}

/**
 * Damage code after the fire mode's own modifiers — **pure**.  · *SR3 p.113*
 *
 * - **BF**: Power +3 and Damage Level +1.
 * - **FA**: Power +rounds, Level +⌊rounds / 3⌋.
 * - **SS / SA**: unchanged.
 *
 * ⚠ **Tracer is not simply "FA with a bonus".** Every third round in a tracer belt raises
 * the Damage Level but adds nothing to Power, so Power gains `rounds − ⌊rounds/3⌋`. The
 * book's own example is an SMG 5M firing 10 rounds → **12D**, not 15D. Getting this wrong
 * inflates a burst by a quarter and looks entirely plausible on the card.
 *
 * Level is capped at Deadly. Power is not — staging past Deadly is a separate rule
 * (`stageDamage`), and this is the weapon's base code, before any successes.
 *
 * @returns {{power:number, level:string}}
 */
static fireModeDamage({ power, level = 'M', mode, rounds = 0, isTracer = false,
                        shortBurst = false }) {
  const STAGES = ['L', 'M', 'S', 'D'];
  let lvlIdx = STAGES.indexOf(level);
  if (lvlIdx < 0) lvlIdx = 1;
  let pwr = Number(power) || 0;

  if (mode === 'BF') {
    // ⚠ A short burst raises Power by 2 and does NOT raise the Damage Level (p.115). That
    // asymmetry is the whole rule — treating it as a weaker burst (+2 AND +1 level) is the
    // obvious mistake, and it makes a two-round burst hit harder than the book allows.
    pwr   += shortBurst ? 2 : 3;
    if (!shortBurst) lvlIdx = Math.min(3, lvlIdx + 1);
  } else if (mode === 'FA') {
    const rds = Math.max(0, Number(rounds) || 0);
    pwr   += isTracer ? (rds - Math.floor(rds / 3)) : rds;
    lvlIdx = Math.min(3, lvlIdx + Math.floor(rds / 3));
  }
  return { power: pwr, level: STAGES[lvlIdx] };
}

/**
 * What a bipod / tripod the GM ticked takes off this shot's recoil (TODO 276, SR3 p.280): the shot's recoil TN again with
 * the pod's RC added to its compensation, against what it was. Comp comes off BEFORE the heavy-weapon doubling, so an MG's
 * tripod saves up to twice its RC. 0 with no recoil to offset. The other gun's recoil (`other`, two guns, p.112) is not this gun's to save. Pure.
 */
static podSaving(recoil, extraRC) {
  const rc = Math.max(0, Number(extraRC) || 0);
  if (!recoil || !rc) return 0;
  const after = SR3EItem.recoilTN({ ...recoil, totalComp: (Number(recoil.totalComp) || 0) + rc });
  return Math.max(0, (Number(recoil.tn) || 0) - (Number(recoil.other) || 0) - after);
}

static async _promptFireMode(availableModes, actor, weapon, isHeavy = false, isShotgun = false, prefill = {}) {
  const weaponName   = weapon.name;
  const actorComp    = actor.system.recoilCompensation ?? 0;
  // The bracketed RC (SR3 p.276) replaces the plain figure while the integral accessories are in use.
  // Whether they are in use is the GM's call per shot, in the GM's TN window, like a bipod (the maintainer, 2026-11-07, mods
  // ruling Q13) — so the fire dialog always counts the plain figure, and the GM's window offers the difference (`IntegralRC.extra`).
  const hasIntegral  = IntegralRC.has(weapon.system);
  const inUse0       = false;
  // The gun's own figure plus what its installed mods add (TODO 276). A bipod / tripod is not here: whether the shooter is
  // stationary with it set up is the GM's call, in the GM's TN window (ItemMods.pods).
  const weaponComp   = IntegralRC.totalComp(weapon.system, inUse0);
  const modsRC       = ItemMods.effective(weapon).rc;
  const roundsBefore = actor.system.roundsFiredThisPhase ?? 0;
  // A gun on a vehicle's mount (TODO 234, R3R pp.136-140): a fixed mount or turret halves the recoil before compensation and
  // cancels the heavy double; a pintle adds RC 2, a ring RC 6 — its own box, never written back to the gun or the vehicle.
  const mount        = actor.type === 'vehicle' ? VehicleMounts.recoilFor(actor.items, weapon) : null;
  const mountComp0   = mount?.rc ?? 0;
  const halve        = !!mount?.halve;

  // Delegates to the pure `SR3EItem.recoilTN` so the dialog's preview and the TN actually
  // applied cannot drift apart — they are now the same function, and it is unit-tested.
  const recoilForMode = (mode, rounds, totalComp, faRounds = 3) =>
    SR3EItem.recoilTN({ mode, roundsBefore: rounds, roundsThisShot: faRounds,
                        totalComp, isHeavy, isShotgun, halve });

  // Stage-up helper
  function stageUp(level, times) {
    const S = ['L','M','S','D'];
    return S[Math.min(3, S.indexOf(level) + times)] ?? 'D';
  }

  // Build mode option rows (radio buttons with damage preview)
  const modeInfo = {
    SS: { label: 'SS — Single Shot',      rounds: 0, powerMod: 0, stageMod: 0, note: 'Standard single-shot, no recoil accumulation.' },
    SA: { label: 'SA — Semi-Auto',        rounds: 1, powerMod: 0, stageMod: 0, note: 'Second shot this phase: cumulative +1 recoil.' },
    BF: { label: 'BF — Burst Fire',       rounds: 3, powerMod: 3, stageMod: 1, note: 'Power +3, damage level +1. Recoil stacks: +3 first burst, +6 second…' },
    FA: { label: 'FA — Full Auto',        rounds: 3, powerMod: 0, stageMod: 0, note: 'Power +rounds, level +1/3 rounds (3–10 rounds, Complex Action).' },
  };

  const totalComp = actorComp + weaponComp + mountComp0;
  const modeRows = availableModes.map((m, i) => {
    const info    = modeInfo[m] ?? { label: m, rounds: 1, powerMod: 0, stageMod: 0, note: '' };
    const isFirst = i === 0;
    const roundsPreview  = m === 'FA' ? '(see below)' : m === 'SS' ? '1 (no recoil)' : info.rounds;
    const recoilDisplay  = recoilForMode(m, roundsBefore, totalComp);
    const recoilPreview  = m === 'FA'
      ? `+${recoilDisplay} recoil + multi-target (see below)`
      : `+${recoilDisplay}`;
    return `
      <label style="display:flex;align-items:flex-start;gap:8px;margin-bottom:6px;cursor:pointer">
        <input type="radio" name="sr-fire-mode" value="${m}" ${isFirst ? 'checked' : ''} style="margin-top:2px"/>
        <span>
          <strong style="color:var(--sr-accent)">${info.label}</strong>
          <span style="font-size:11px;color:var(--sr-muted);margin-left:4px">— ${info.note}</span>
          <br><span style="font-size:11px">Rounds: <strong>${roundsPreview}</strong> &nbsp;|&nbsp; TN penalty this shot: <strong class="sr-recoil-preview" data-mode="${m}" style="color:var(--sr-amber)">${recoilPreview}</strong></span>
        </span>
      </label>`;
  }).join('');

  const isFAAvailable = availableModes.includes('FA');
  const secondSANote  = (availableModes.includes('SA') && roundsBefore >= 1)
    ? `<p style="color:var(--sr-amber);font-size:11px;margin:4px 0">⚠ You have already fired this phase (${roundsBefore} rounds) — any further shots incur cumulative recoil.</p>`
    : '';

  const faInitialDisplay = availableModes[0] === 'FA' ? 'block' : 'none';
  const faSection = isFAAvailable ? `
    <div id="fa-section" style="margin-top:8px;padding:8px;background:var(--sr-surface);border:1px solid var(--sr-border);border-radius:var(--r);display:${faInitialDisplay};">
      <label style="display:block;margin-bottom:6px"><strong>Rounds to fire (FA):</strong>
        <input type="number" id="fa-rounds" value="3" min="3" max="10" style="width:55px;margin-left:6px"/>
        <span style="font-size:11px;color:var(--sr-muted)">(3–10, Complex Action)</span>
      </label>
      <div style="font-size:11px;color:var(--sr-muted);margin-bottom:6px">Walking fire: 1 wasted round per metre between targets. Full-auto only — the +2 per target above applies to every mode.</div>
      <label style="display:block">Metres to previous target (wasted rounds):
        <input type="number" id="fa-metres" value="${prefill.metres ?? 0}" min="0" max="30" style="width:55px;margin-left:6px"/>${prefill.metres != null ? '<span style="font-size:11px;color:var(--sr-muted);margin-left:4px">(measured from the last target)</span>' : ''}
      </label>
      <label style="display:block;margin-top:4px;font-size:12px">
        <input type="checkbox" id="fa-smartgun" ${WeaponAccessories.flag(weapon, 'smartgun') ? 'checked' : ''}/>
        Smartgun — wastes no rounds walking the fire <span style="font-size:11px;color:var(--sr-muted)">(p.116; ticked from the gun)</span>
      </label>
    </div>` : '';

  // p.112's "Multiple targets +2 per additional target that Combat Phase" is a general row,
  // so it is asked for in EVERY mode — not inside `faSection`, where it used to live and
  // where SA's second shot and BF's second burst could never reach it.
  const targetOrdinal = `
    <label style="display:block;margin-top:8px;font-size:12px">Which <strong>target</strong> this Combat Phase?
      <select id="sr-target-num" style="margin-left:6px">
        ${[['1', '1st (no penalty)'], ['2', '2nd (+2 TN)'], ['3', '3rd (+4 TN)'], ['4', '4th (+6 TN)'], ['5', '5th+ (+8 TN)']]
          .map(([v, l]) => `<option value="${v}" ${Number(v) === Math.min(5, prefill.ordinal ?? 1) ? 'selected' : ''}>${l}</option>`).join('')}
      </select>
      <span style="font-size:11px;color:var(--sr-muted);margin-left:4px">(a further shot at the SAME target keeps its place)</span>
      ${prefill.engaged ? `<div style="font-size:11px;color:var(--sr-muted)">Already shot at this phase: ${prefill.engaged} target${prefill.engaged === 1 ? '' : 's'} — set from that (TODO 56.2).</div>` : ''}
    </label>`;

  // Shot spreads by the choke (p.117, TODO 57): the shooter sets it here and it is remembered on the gun.
  // With tokens on the scene the spread is worked out from the distance (scripts/data/shotgun.mjs); the
  // box below is what counts when there is no distance to measure. Slugs do not spread.
  const firesShot = Shotgun.firesShot(weapon);
  const spreadRow = isShotgun ? (firesShot ? `
    <label style="display:block;margin-top:8px;font-size:12px"><strong>Choke</strong>
      <input type="number" id="sr-shot-choke" value="${Shotgun.choke(weapon.system.choke)}" min="${CHOKE_MIN}" max="${CHOKE_MAX}" style="width:50px;margin-left:6px"/>
      <span style="font-size:11px;color:var(--sr-muted)">(2-10: the shot widens 1 m every choke metres — p.117)</span>
    </label>
    <label style="display:block;margin-top:4px;font-size:12px">Spreads at the target, if no distance is measured
      <input type="number" id="sr-shot-spread" value="0" min="0" max="10" style="width:55px;margin-left:6px"/>
      <span style="font-size:11px;color:var(--sr-muted)">(each: −1 Power, −1 your TN, +1 their Dodge TN)</span>
    </label>` : `
    <div style="margin-top:8px;font-size:11px;color:var(--sr-muted)">Slugs loaded — no spread. Load Shot ammunition to use the choke (p.117).</div>`) : '';

  const recoilState = `
    <div style="margin-top:10px;padding:6px 8px;background:#0a0a0a;border:1px solid var(--sr-border);border-radius:var(--r);font-size:11px;display:flex;align-items:center;gap:6px;flex-wrap:wrap">
      <strong>Recoil comp:</strong>
      <span title="Cyberware, bioware, shock pads etc. (from the actor)">Cyber/Body
        <input type="number" id="sr-actor-comp" value="${actorComp}" min="0" max="20" style="width:42px"/></span>
      <span>+</span>
      <span title="${modsRC ? `The weapon's own RC plus its installed mods — ${ItemMods.describe('rc', modsRC)}` : 'Gas vents, bipods etc. mounted on this weapon'}">Weapon
        <input type="number" id="sr-weapon-comp" value="${weaponComp}" min="0" max="20" style="width:42px"/></span>
      ${hasIntegral ? `<span class="sr-integral-note" style="flex-basis:100%;font-size:11px;color:var(--sr-muted)" title="SR3 p.276: numbers in parentheses are the full recoil compensation that only applies when all integral accessories are used (folding or detachable stocks, and so forth)">Integral accessories (stock folded out / tripod set up): RC ${weapon.system.recoilMod ?? 0} → ${weapon.system.recoilModIntegral} — the GM decides whether they are in use, in the GM's window.</span>` : ''}
      ${ItemMods.pods(weapon).length ? `<span style="flex-basis:100%;font-size:11px;color:var(--sr-muted)">${ItemMods.pods(weapon).map(p => foundry.utils.escapeHTML(p.name)).join(', ')} — the GM decides whether it is set up (shooter stationary), in the GM's window.</span>` : ''}
      ${mount ? `${mount.rc ? `<span>+</span><span title="${foundry.utils.escapeHTML(mount.label)}">Mount
        <input type="number" id="sr-mount-comp" value="${mountComp0}" min="0" max="20" style="width:42px"/></span>` : ''}
      <span class="sr-mount-recoil" style="flex-basis:100%;font-size:11px;color:var(--sr-muted)">🔩 ${foundry.utils.escapeHTML(mount.label)}</span>` : ''}
      <span>= <strong id="sr-total-comp">${totalComp}</strong></span>
      <span>&nbsp;|&nbsp; Rounds fired this phase: <strong id="sr-rounds-fired">${roundsBefore}</strong></span>
      ${isHeavy && !halve ? '<span style="color:var(--sr-amber)">&nbsp;|&nbsp; ⚠ Heavy weapon: 2× uncompensated recoil</span>' : ''}
      ${isShotgun ? '<span style="color:var(--sr-amber)">&nbsp;|&nbsp; ⚠ Shotgun: 2× uncompensated recoil in Burst Fire</span>' : ''}
      <button id="sr-reset-recoil" type="button" style="margin-left:auto;padding:1px 7px;font-size:10px;cursor:pointer;background:var(--sr-surface);border:1px solid var(--sr-border);border-radius:var(--r);color:var(--sr-muted)">↺ Reset</button>
    </div>`;

  // Two guns (TODO 49): fire the other gun in hand in this same action — ticked by default.
  const pairSection = prefill.pair ? `
    <div style="margin-top:8px;padding:6px 8px;border:1px solid var(--sr-border);border-radius:var(--r);font-size:12px">
      <label><input type="checkbox" id="sr-pair" checked/> <strong>Fire both</strong> — ${foundry.utils.escapeHTML(prefill.pair.weapon.name)} in the other hand, one action
        <span style="font-size:11px;color:var(--sr-muted)">(SR3 p.106, p.112${prefill.pair.cc ? '; CC p.94' : ''})</span></label>
      <label style="display:block;margin-top:4px">${foundry.utils.escapeHTML(prefill.pair.weapon.name)} fires
        <select id="sr-pair-mode" style="margin-left:6px">${Hands.pairModes(availableModes[0], prefill.pair.modes, prefill.pair.cc).map(m => `<option value="${m}">${m}</option>`).join('')}</select></label>
      <label id="sr-pair-rounds-row" style="display:${availableModes[0] === 'FA' ? 'block' : 'none'};margin-top:4px">Its rounds (FA):
        <input type="number" id="sr-pair-rounds" value="3" min="3" max="10" style="width:55px;margin-left:6px"/></label>
      <div id="sr-pair-none" style="font-size:11px;color:var(--sr-amber);display:${Hands.pairModes(availableModes[0], prefill.pair.modes, prefill.pair.cc).length ? 'none' : 'block'}">It has no mode that pairs with this one.</div>
      <div style="font-size:11px;color:var(--sr-muted)">+2 to each gun and no smartlink / goggle / laser${prefill.pair.cc ? ' / rangefinder / imaging' : ''} bonus; each gun takes the other's uncompensated recoil.
        ${prefill.pair.cc ? 'Full auto pairs with full auto, one Complex Action.' : 'Full auto cannot be paired.'}</div>
    </div>` : '';

  const fireModeTitle = `${weaponName} — Fire Mode`;
  const wireFireMode = (app, html) => {
    const el = html?.querySelector ? html : (html?.[0] ?? null);
    if (!el) return;
    el.addEventListener('change', event => {
      if (event.target.name !== 'sr-fire-mode') return;
      const faEl = el.querySelector('#fa-section');
      if (faEl) faEl.style.display = event.target.value === 'FA' ? 'block' : 'none';
      // Two guns: the other gun is offered only the modes that pair with this one.
      const pairSel = el.querySelector('#sr-pair-mode');
      if (!pairSel || !prefill.pair) return;
      const modes = Hands.pairModes(event.target.value, prefill.pair.modes, prefill.pair.cc);
      pairSel.innerHTML = modes.map(m => `<option value="${m}">${m}</option>`).join('');
      el.querySelector('#sr-pair-rounds-row').style.display = modes.includes('FA') ? 'block' : 'none';
      el.querySelector('#sr-pair-none').style.display = modes.length ? 'none' : 'block';
    });

    // Recompute the per-mode recoil previews from the current comp inputs and rounds count
    const refreshPreviews = () => {
      const aComp = Math.max(0, parseInt(el.querySelector('#sr-actor-comp')?.value)  || 0);
      const wComp = Math.max(0, parseInt(el.querySelector('#sr-weapon-comp')?.value) || 0);
      const mComp = Math.max(0, parseInt(el.querySelector('#sr-mount-comp')?.value)  || 0);
      const total = aComp + wComp + mComp;
      const rounds = parseInt(el.querySelector('#sr-rounds-fired')?.textContent) || 0;
      const totalEl = el.querySelector('#sr-total-comp');
      if (totalEl) totalEl.textContent = String(total);
      // A full-auto burst's own rounds count toward its recoil, so the preview has to track
      // the rounds field — otherwise it shows a number the shot will not actually use.
      const faRounds = Math.max(3, parseInt(el.querySelector('#fa-rounds')?.value) || 3);
      el.querySelectorAll('.sr-recoil-preview').forEach(span => {
        const m = span.dataset.mode;
        // Walking-fire waste is fired, so it is priced here as well — see roundsExpended.
        const faMetres = SR3EItem.walkingWaste(el.querySelector('#fa-metres')?.value, !!el.querySelector('#fa-smartgun')?.checked);
        const r = recoilForMode(m, rounds, total, m === 'FA' ? faRounds + faMetres : faRounds);
        span.textContent = `+${r}`;
      });
    };
    el.querySelector('#sr-actor-comp')?.addEventListener('input', refreshPreviews);
    el.querySelector('#sr-weapon-comp')?.addEventListener('input', refreshPreviews);
    el.querySelector('#fa-rounds')?.addEventListener('input', refreshPreviews);
    el.querySelector('#fa-metres')?.addEventListener('input', refreshPreviews);
    el.querySelector('#fa-smartgun')?.addEventListener('change', refreshPreviews);

    el.querySelector('#sr-reset-recoil')?.addEventListener('click', async () => {
      await actor.update({ 'system.roundsFiredThisPhase': 0 });
      el.querySelector('#sr-rounds-fired').textContent = '0';
      refreshPreviews();
    });
  };

  let result = null;
  await foundry.applications.api.DialogV2.wait({
    render: (_event, dialog) => wireFireMode(dialog, dialog.element),
    window: { title: fireModeTitle },
    content: `
      <div style="padding:8px 0">
        ${secondSANote}
        <p style="margin:0 0 8px;font-size:12px;color:var(--sr-muted)">Select firing mode:</p>
        ${modeRows}
        ${targetOrdinal}
        ${pairSection}
        ${spreadRow}
        ${faSection}
        ${recoilState}
      </div>`,
    buttons: [
      {
        label: 'Confirm Mode',
        action: 'confirm',
        default: true,
        callback: async (_e, _b, dialog) => {
          const el     = dialog.element;
          const mode   = el.querySelector('input[name="sr-fire-mode"]:checked')?.value ?? availableModes[0];
          let   rounds = modeInfo[mode]?.rounds ?? 1;
          let   additionalTNPenalty = 0;
          let   roundsWasted = 0;

          // Every mode — p.112's table row is not scoped to full auto (see multiTargetTN).
          additionalTNPenalty = SR3EItem.multiTargetTN(el.querySelector('#sr-target-num')?.value);

          if (mode === 'FA') {
            rounds = Math.min(10, Math.max(3, parseInt(el.querySelector('#fa-rounds')?.value) || 3));
            // Walking the fire IS full-auto-only (p.116).
            // Smartguns never waste rounds (p.116, TODO 56.1).
            roundsWasted = SR3EItem.walkingWaste(el.querySelector('#fa-metres')?.value, !!el.querySelector('#fa-smartgun')?.checked);
          }

          // Read (possibly edited) compensation values and persist them so they stick for next time.
          const aComp = Math.max(0, parseInt(el.querySelector('#sr-actor-comp')?.value)  || 0);
          const wComp = Math.max(0, parseInt(el.querySelector('#sr-weapon-comp')?.value) || 0);
          if (aComp !== actorComp)  await actor.update({ 'system.recoilCompensation': aComp });
          // A number typed over the weapon's figure is remembered against whichever figure was showing.
          const inUse = inUse0;
          if (wComp !== IntegralRC.totalComp(weapon.system, inUse)) {
            await weapon.update({ 'system.recoilMod': IntegralRC.baseFor(weapon.system, wComp) });
          }

          // Recoil per mode (see SR3EItem.recoilTN). BF and FA count their OWN rounds —
          // `rounds` is what this shot fires — while SS/SA count only what came before.
          // Passing `rounds` here is what makes Wedge's second burst +2 rather than +0.
          const mComp = Math.max(0, parseInt(el.querySelector('#sr-mount-comp')?.value) || 0);
          const recoilTN = recoilForMode(mode, roundsBefore, aComp + wComp + mComp,
                                         SR3EItem.roundsExpended({ rounds, roundsWasted }));
          const shotgunSpread = Math.max(0, parseInt(el.querySelector('#sr-shot-spread')?.value) || 0);
          const chokeEl = el.querySelector('#sr-shot-choke');
          const choke   = chokeEl ? Shotgun.choke(chokeEl.value) : null;
          if (choke !== null && choke !== weapon.system.choke) await weapon.update({ 'system.choke': choke });
          result = { mode, rounds, roundsWasted, recoilTN, additionalTNPenalty, shotgunSpread, choke, weaponComp: wComp, integralInUse: inUse,
            mountComp: mComp, halve };
          // Fire both (TODO 49): the other gun's FRESH recoil (this action's rounds, its own compensation) joins this gun's,
          // and ours is carried for it. Prior rounds are the one shared count and are already in `recoilTN`.
          const pm = prefill.pair ? el.querySelector('#sr-pair-mode')?.value : '';
          if (prefill.pair && el.querySelector('#sr-pair')?.checked && pm) {
            const partner = prefill.pair.weapon;
            const pComp = aComp + IntegralRC.totalComp(partner.system, false);
            const pRounds = pm === 'FA' ? Math.min(10, Math.max(3, parseInt(el.querySelector('#sr-pair-rounds')?.value) || 3)) : 0;
            // A nearly empty clip shortens its burst (p.115), so it kicks less.
            const burst = pm === 'BF' && game.settings.get('The2ndChumming3e', 'trackAmmo')
              ? SR3EItem.resolveBurst(partner.system.loadedRounds ?? 0) : { mode: pm, shortBurst: false };
            const otherFresh = SR3EItem.recoilTN({ mode: burst.mode, shortBurst: burst.shortBurst, roundsBefore: 0, roundsThisShot: pRounds, totalComp: pComp });
            const ownFresh   = SR3EItem.recoilTN({ mode, roundsBefore: 0, roundsThisShot: SR3EItem.roundsExpended({ rounds, roundsWasted }),
              totalComp: aComp + wComp + mComp, isHeavy, isShotgun, halve });
            result.recoilTN = Hands.pairRecoil(recoilTN, otherFresh);
            result.pair = { weaponId: partner.id, mode: pm, rounds: pRounds, ownFresh, otherFresh, roundsBefore };
          }
        },
      },
      { label: 'Cancel', action: 'cancel' },
    ],
  });

  return result;
}

  // ---------------------------------------------------------------------------
  // SPELLCASTING
  // ---------------------------------------------------------------------------

  /**
   * Parse a drain code into { tn, level }. Two components (SR3):
   *   • Drain Power (→ resist TN) = ⌊Force/2⌋ + the **modifier outside the brackets** (default 0;
   *     the ½F base is implicit and not written in the code).
   *   • Drain Level = the nominated Damage Level + the **modifier inside the brackets**
   *     (the inside may be written "+1" or "DL+1" / "Damage Level +1" — both mean +1 stage).
   * Examples (cast at Serious, Force 6): "(DL+1)" / "(+1)" → TN 3, level Deadly;
   *   "+1" → TN 4, level Serious; "+1(+1)" → TN 4, level Deadly.
   * Legacy fallback: if the code contains an explicit "F" formula (e.g. "(F/2+1)S"), that
   *   formula IS the TN and the level is the nominated level (or a bare letter for non-damaging
   *   spells). `damageLevel` is the cast's level (null for non-damaging spells). TN min 2.
   *
   * ⚠ **Past Deadly the level stops and the POWER rises** · SR3 p.191 (and MitS p.66, verbatim):
   * *"If a modifier would raise the Drain Level above Deadly, add +2 to the Drain Power instead for
   * each level above Deadly."* Fireball, +1(Damage Level +2), cast at Serious: Deadly, and +2 on the
   * Power. Clamped silently at Deadly until the 0.6.1 rules check (TODO 170).
   */
  /**
   * Does a damaging spell deal STUN?  · *SR3 p.191; MitS p.66*
   *
   * > "Manabolt and Manaball channel destructive magical power into the target, doing physical
   * > damage. As mana spells, they only affect living and magical targets" — SR3 p.191
   * > "Stun spells channel magical energy directly into the target, causing stun damage." — ibid.
   *
   * ⚠ **Mana/Physical decides WHAT the spell can affect, never which track it damages.** The code
   * read `type !== 'Physical'` as Stun until the 0.6.1 rules check (TODO 169), so Manabolt,
   * Manaball, Death Touch, Slay and Spiritbolt all dealt Stun.
   *
   * `system.damageTrack` is the track: `'Stun'` or `'Physical'` wins; blank means **from the
   * name** — a stun spell (Stunbolt, Stunball, Stun Touch) is Stun and everything else Physical.
   * ⚠ Not `system.damage`: that is still read as a legacy damage CODE, where "Physical" would
   * parse as an S level.
   */
  static spellDealsStun(spell) {
    const track = String(spell?.system?.damageTrack ?? '').trim();
    if (/^stun$/i.test(track))     return true;
    if (/^physical$/i.test(track)) return false;
    // Clout "does stun damage" (SR3 p.197) and has no "stun" in its name — TODO 123.
    return /stun/i.test(String(spell?.name ?? '')) || Clout.is(spell?.name);
  }

  /** Sensor-enhanced gunnery dice: half the Sensor Rating, round down · SR3 p.152. Pure. */
  static sensorGunneryDice(sensor) {
    return Math.floor(Math.max(0, Number(sensor) || 0) / 2);
  }

  /**
   * A weapon fired AT A VEHICLE · SR3 p.149. Pure — `damage` is a parsed Damage Code.
   *
   * > "the weapon's Power is reduced by half (round down) and the Damage Level is reduced by one
   * > (D to S, S to M, and M to L) … Weapons that do Light Damage cannot affect the vehicle unless
   * > the attacker uses special ammunition. … anti-vehicle munitions … do not."
   *
   * ⚠ **Round DOWN** — `Math.ceil` until the 0.6.1 rules check (TODO 168).
   * ⚠ **Light is no effect, not Light** — the level table mapped L to L. The attack is still allowed
   * (the GM may rule a round special); `noEffect` says so.
   * ⚠ **AV munitions skip both, and halve the ARMOUR instead** — the soak card does that
   * (`armorEffect: 'antiVehicle'`), because armour is the target's number, not the weapon's.
   */
  static vehicleTargetDamage(damage, { av = false } = {}) {
    if (!damage) return { damage, noEffect: false, note: '' };
    if (av) return { damage, noEffect: false, note: 'Anti-vehicle munition — no halving or level drop; armour halved (p.149)' };
    if (damage.level === 'L') {
      return { damage: { ...damage, power: Math.floor(damage.power / 2) }, noEffect: true,
        note: 'Light damage cannot affect a vehicle without special ammunition (SR3 p.149)' };
    }
    const levelDown = { D: 'S', S: 'M', M: 'L' };
    return { damage: { ...damage, power: Math.floor(damage.power / 2), level: levelDown[damage.level] ?? damage.level },
      noEffect: false, note: '' };
  }

  static parseDrainFormula(drainStr, force, damageLevel = null) {
    if (!drainStr) return null;
    const STAGES = ['L', 'M', 'S', 'D'];
    const F      = Number(force) || 0;
    const halfF  = Math.floor(F / 2);

    // Normalise: uppercase, strip spaces, brackets→parens, "DAMAGE LEVEL" → "DL".
    const s = String(drainStr).toUpperCase()
      .replace(/\s/g, '')
      .replace(/\[/g, '(').replace(/\]/g, ')')
      .replace(/DAMAGELEVEL/g, 'DL');

    // Past Deadly, each level the modifier would add is +2 Drain Power instead (p.191).
    let abovePower = 0;
    const shiftLevel = (mod) => {
      let idx = STAGES.indexOf(damageLevel ?? 'S');
      if (idx < 0) idx = 2;
      const raw = idx + (mod || 0);
      abovePower = Math.max(0, raw - 3) * 2;
      return STAGES[Math.max(0, Math.min(3, raw))];
    };

    // --- Legacy: an explicit F-formula is the drain Power itself. ---
    if (/F/.test(s)) {
      let level;
      const dl = s.match(/DL([+-]\d+)?/);
      if (dl)               level = shiftLevel(dl[1] ? parseInt(dl[1]) : 0);
      else if (damageLevel) level = damageLevel;
      else { const m = s.match(/[LMSD]/); level = m ? m[0] : 'S'; }
      const expr = s.replace(/DL([+-]\d+)?/, '').replace(/F/g, String(F))
        .replace(/[LMSD]/g, '').replace(/[()]/g, '');
      let tn = halfF;
      if (/\d/.test(expr) && /^[\d+\-*/.]+$/.test(expr)) {
        try { tn = Math.floor(new Function(`"use strict"; return (${expr})`)()); } catch { tn = halfF; }
      }
      if (!isFinite(tn)) tn = halfF;
      return { tn: Math.max(2, tn + abovePower), level };
    }

    // --- Modifier model: Power mod is OUTSIDE brackets, Level mod is INSIDE brackets. ---
    const inside    = (s.match(/\(([^)]*)\)/) || ['', ''])[1];
    const outside   = s.replace(/\([^)]*\)/g, '');
    const powerMod  = parseInt((outside.match(/[+-]?\d+/) || ['0'])[0]) || 0;

    // A bare level letter inside brackets (e.g. "(M)", "(L)") is a fixed drain level used
    // by non-combat spells — not a modifier relative to the nominated damage level.
    if (/^[LMSD]$/.test(inside)) {
      return { tn: Math.max(2, halfF + powerMod), level: inside };
    }

    const levelMod  = parseInt((inside.replace(/DL/g, '').match(/[+-]?\d+/) || ['0'])[0]) || 0;
    const level     = shiftLevel(levelMod);
    return { tn: Math.max(2, halfF + powerMod + abovePower), level };
  }

  /**
   * Extract the damage level letter from a spell's damage field.
   * Accepts "S", "FORCE S", "9M", etc. — always returns L/M/S/D.
   */
  static _parseSpellDamageLevel(damageStr) {
    if (!damageStr) return 'M';
    const match = damageStr.trim().match(/([LMSDlmsd])/i);
    return match ? match[1].toUpperCase() : 'M';
  }

  /**
   * Does this spell's cast open the GM's cover/visibility window? · SR3 p.182-183 (TODO 131)
   *
   * p.182, for every spell: *"If the caster has trouble seeing the target due to cover and visibility
   * modifiers (p. 232), the target number of the spell increases."* p.183 repeats it for elemental
   * spells. Injury and sustaining reach the Sorcery Test through `rollPool`; cover and visibility are
   * the GM's call. *"Spells with a range of touch are not subject to cover or visibility modifiers"*
   * (p.182), so a touch range (`T`, `T/D`, `T(V)`…) never opens it, and nor does a personal one (`P`):
   * the caster is the target. Until 0.6.2 only elemental spells asked, so a Manabolt at a target behind
   * cover was cast at the plain TN (rules check 0.6.2). Pure.
   */
  static spellTakesGMWindow(range) {
    return !/^\s*(T|P\b)/i.test(String(range ?? ''));   // T, T/D, T(V), T/A… · P
  }

  /**
   * Is this an Elemental Manipulation spell? **Pure.**  · *SR3 p.183, p.196*
   *
   * > "Elemental spells are treated like normal ranged attacks (see p. 109) using Sorcery as the
   * > Ranged Combat Skill. … These spells can be dodged (see p. 113)." — p.183
   * > "For elemental spells, the Resistance Test is actually a Damage Resistance Test … The Combat
   * > Pool may be used to resist elemental spells." — p.183
   *
   * ⚠ **A different resolution FAMILY, not a variant of a combat spell.** Manabolt and Powerbolt are
   *   resisted by the targeted Attribute against Force and never dodged; Fireball is dodged and then
   *   soaked with Body + Combat Pool against the staged Power less half Impact. Until 0.6 every
   *   elemental spell went down the combat-spell path — a Willpower resist, no dodge, no armour.
   * ⚠ Keyed on the item's CATEGORY, which is how every shipped elemental spell is marked
   *   (`category: 'Elemental'`, 17 in five packs). Their Target code `4(RC)` is not a signal: it
   *   parses as a fixed TN 4, which is the cast TN p.183 gives and nothing more.
   * ⚠ **An area elemental spell is dodged by EVERY target in it** — the maintainer's ruling
   *   (2026-09-22), reading MITS p.56 (*"Area spells affect all targets within the radius"*) with
   *   SR3 p.182's grenade comparison as being about WHO is caught (*"Targets hidden behind a wall
   *   within the radius of a Fireball spell will still get cooked"*), not about taking the dodge away.
   */
  static isElementalSpell(category) {
    return /^\s*elemental\s*$/i.test(String(category ?? ''));
  }

  /**
   * Does the caster choose this spell's Damage Level at casting? **Pure.**  · *SR3 p.191, p.196*
   *
   * Combat AND elemental spells both do — p.196: *"The caster chooses the spell's Base Damage Level
   * when it is cast, which also determines the base Drain Level."* The dialog offered the choice for
   * `Combat` only, so every Fireball was cast at the parser's fallback of Moderate, and its Drain with it.
   */
  static spellChoosesDamageLevel(category) {
    return /^\s*(combat|elemental)\s*$/i.test(String(category ?? ''));
  }

  /**
   * The Object Resistance adjustment for an elemental spell's SECONDARY effects. **Pure.**
   * · *SR3 p.196*: *"Add +2 to the Object Resistance if the spell has a base damage of Serious, and
   * +4 if its base damage is Moderate. An elemental spell with a Damage Level of Light does not cause
   * secondary effects."*
   *
   * Returns the modifier (`0` at Deadly), or `null` for Light — no secondary effects at all. Stated on
   * the card for the GM, never applied: the book says *"the gamemaster will have to be selective and
   * make some judgment calls."*  ⚠ It reads the BASE level chosen at casting, not the staged one.
   */
  static elementalSecondaryResistance(baseLevel) {
    return ({ L: null, M: 4, S: 2, D: 0 })[String(baseLevel ?? '').toUpperCase()] ?? null;
  }

  /**
   * Resolve a spell's cast TN + resist attribute from its Target code (the cast TN AND the
   * attribute the target resists with). The rule is `SpellTarget.resolve` (scripts/data/spell-target.mjs,
   * pure and tested): W/B/I/Q read the target, F is Force, a number is fixed, and the book's formula and
   * table codes — 10-E, DT, OR, TOX, DP, ATT, REA, 4+MIN, Fling's "See text" — are read there too.
   * Any parenthetical suffix — (R)/(T)/(RC)/(V) — is descriptive only and stripped.
   *   `ctx` — { spellName, inputs }: the spell's name (the Attribute an Increase/Decrease spell names)
   *   and what the cast dialog collected (`_promptSpellTNInputs`) for this target.
   */
  static _parseSpellTarget(spellTarget, targetActor, force, spellType, ctx = {}) {
    return SpellTarget.resolve({
      token: spellTarget, spellName: ctx.spellName ?? '', spellType, force,
      target: SR3EItem._spellTargetFacts(targetActor, !!ctx.asFocus),
      inputs: ctx.inputs ?? {},
    });
  }

  /**
   * A single-target cast at someone inside a vehicle (SR3 p.150, TODO 417): every spell but an elemental manipulation
   * needs a direct line of sight, and a mana spell does not reach a jacked-in rigger the caster cannot see. Asks the
   * caster; the answer adds Partial Cover or warns. Returns null when the caster cancels, `{ tnMod: 0, note: '' }` when
   * nothing is asked (the target is not aboard anything).
   */
  static async _askVehicleSight(caster, target, { spellType, isElemental }) {
    const none = { tnMod: 0, note: '' };
    if (!VehicleSpell.needsSight({ isElemental }) || target.type === 'vehicle') return none;
    const refs = [actorRef(target), target.id];
    const vehicle = VehicleSpell.vehicleOf(game.actors.filter(a => a.type === 'vehicle' && game.sr3e.isLiveActor(a)), refs);
    if (!vehicle) return none;
    const jacked = VehicleSpell.isJackedRigger(vehicle.system, refs);
    const q = VehicleSpell.sightQuestion({ targetName: target.name, vehicleName: vehicle.name, jacked, spellType });
    let choice = null;
    await foundry.applications.api.DialogV2.wait({
      window: { title: `${caster.name} — ${target.name} inside ${vehicle.name}` },
      content: `<p style="font-size:12px">${foundry.utils.escapeHTML(q)}</p>
        <p style="font-size:12px">Does ${foundry.utils.escapeHTML(caster.name)} see ${foundry.utils.escapeHTML(target.name)}?</p>`,
      buttons: [
        { label: 'A clear line of sight', action: 'clear', default: true, callback: () => { choice = 'clear'; } },
        { label: 'A limited one (+4 Partial Cover)', action: 'partial', callback: () => { choice = 'partial'; } },
        { label: 'No — the vehicle hides them', action: 'none', callback: () => { choice = 'none'; } },
        { label: 'Cancel', action: 'cancel' },
      ],
    });
    if (!choice) return null;
    const out = VehicleSpell.sightOutcome(choice, { targetName: target.name, jacked, spellType });
    if (out.warn) ui.notifications.warn(out.warn);
    return { tnMod: out.tnMod, note: out.note || out.warn };
  }

  /** What `SpellTarget.resolve` reads off a target; a vehicle's Body and Armor, mods included (p.150). */
  static _spellTargetFacts(actor, asFocus = false) {
    // A bonded focus is an object: its cast TN is the Object Resistance Table (p.182), asked per cast (TODO 423).
    const facts = { type: asFocus ? 'focus' : actor?.type, attributes: actor?.system?.attributes };
    if (actor?.type === 'vehicle') Object.assign(facts, { body: vehicleStat(actor, 'body'), armor: vehicleStat(actor, 'armor') });
    return facts;
  }

  /**
   * The cast dialog for a Target code that is a formula or a table · SR3 pp.182, 192, 194, 197.
   * One block per target for the Detection / Object Resistance rows (the target's own state), one
   * field for a toxin's Strength / a disease's Power / Stabilize's minutes / Fling's range band, and a
   * GM adjustment on every TN. Every figure is a default: warn, never refuse. Resolves to
   * `{ perTarget: {id: inputs}, shared }` or `null` when the caster cancels.
   */
  static async _promptSpellTNInputs(caster, targets, spell, force, { asFocus = false } = {}) {
    const token = spell.system.target ?? '', name = spell.name, type = spell.system.type ?? 'Mana';
    // Every per-target map is keyed as the card looks it up (TODO 395).
    const key = t => SpellPerTarget.key(t);
    const kinds = SpellPerTarget.map(targets, t => SpellTarget.resolve({
      token, spellName: name, spellType: type, force, target: SR3EItem._spellTargetFacts(t, asFocus) }).kind);
    const kindList = [...new Set(Object.values(kinds))];
    if (!kindList.some(k => SpellTarget.needsPrompt(k))) return { perTarget: {}, shared: {} };
    const opt = (rows, sel) => rows.map(r => `<option value="${r.key}" ${r.key === sel ? 'selected' : ''}>${r.label} — ${r.tn}</option>`).join('');
    const blocks = targets.map(t => {
      const k = kinds[key(t)];
      const resolved = SpellTarget.resolve({ token, spellName: name, spellType: type, force,
        target: SR3EItem._spellTargetFacts(t, asFocus) });
      const tk = t.getActiveTokens?.() ?? [];
      const row = SpellTarget.defaultDetectionRow({ onCanvas: tk.length > 0, visible: tk.some(x => x.visible) });
      let inner;
      if (k === 'detect') {
        inner = `<select name="row" data-t="${key(t)}">${opt(SpellTarget.DETECTION_ROWS, row)}</select>
          <label style="display:block;font-size:11px"><input type="checkbox" name="barrier" data-t="${key(t)}"
            style="appearance:auto;-webkit-appearance:checkbox"/> behind an astral barrier (+ Force ${force})</label>`;
      } else if (k === 'object') {
        inner = `<select name="row" data-t="${key(t)}">${opt(SpellTarget.OBJECT_ROWS, 'hightech')}</select>
          ${/analyze device/i.test(name) ? `<label style="display:block;font-size:11px"><input type="checkbox" name="familiar" data-t="${key(t)}"
            style="appearance:auto;-webkit-appearance:checkbox"/> familiar with the device or similar ones (−2)</label>` : ''}`;
      } else {
        inner = `<span style="font-size:11px;color:var(--sr-muted)">${resolved.source} → TN ${resolved.tn}</span>`;
      }
      return `<div style="margin:6px 0"><strong>${t.name}</strong>
        ${k === 'vehicle' ? '<span style="font-size:10px;color:var(--sr-muted)"> (vehicle — p.150)</span>' : ''}
        <div>${inner}</div></div>`;
    }).join('');
    const asks = Object.fromEntries(['row', 'barrier', 'strength', 'minutes', 'band']
      .map(f => [f, kindList.some(k => SpellTarget.asks(k)[f])]));
    /* Fling · SR3 p.197: a ranged attack. The object flung (a thrown weapon of the caster's, or another object
     * whose damage is the GM's call) and the range band — a thrown weapon's bands are its normal ones at
     * Strength = Force. The band is pre-selected from the measured distance when both tokens are on the canvas. */
    const flingHtml = (() => {
      if (!kindList.includes('fling')) return '';
      const mults = i => (game.sr3e.SR3E?.weaponRangeMultipliers?.[i.system.category] ?? []).join(',');
      const throwOpts = caster.items.filter(i => Fling.isThrowingWeapon(i)).map(i => {
        const d = Fling.damage({ weaponCode: i.system.damage, force, parse: SR3EItem.parseDamageCode });
        return `<option value="${i.id}" data-mults="${mults(i)}">${i.name} — ${d.raw}</option>`;
      }).join('');
      const bandOpts = SpellTarget.FLING_BANDS.map(b => `<option value="${b.key}" data-label="${b.label}" data-tn="${b.tn}">${b.label} — ${b.tn}</option>`).join('');
      return `<div class="sr-fling">Object flung: <select name="flingItem"><option value="" data-mults="">Another object (damage is the GM's call)</option>${throwOpts}</select>
        <div>Damage Code of another object: <input type="text" name="flingCode" value="" placeholder="e.g. ${force}L" style="width:80px"/>
          <span style="font-size:11px;color:var(--sr-muted)">a thrown weapon does its own code at Strength ${force} (= Force); any other object's damage is not printed — the GM's call (blank = ${force}L)</span></div>
        <div>Range to the target: <select name="band">${bandOpts}</select>
          <div style="font-size:11px;color:var(--sr-muted)">"Treat the Sorcery Test as a normal Ranged Combat Test" (p.197): the base TN by range band (p.112); the target may dodge, then resists the damage (no Spell Resistance Test).
          Throwing weapons use their normal range based on the spell's effective Strength (= Force); another object has no printed range — name the band.</div></div></div>`;
    })();
    const aTok = caster.getActiveTokens?.()[0], tTok = targets.length === 1 ? targets[0].getActiveTokens?.()[0] : null;
    const flingMetres = aTok && tTok ? SR3EItem._measureDistance(aTok, tTok) : null;
    const wireFling = (_app, html) => {
      const sel = html.querySelector('[name="flingItem"]'), band = html.querySelector('[name="band"]'), code = html.querySelector('[name="flingCode"]');
      if (!sel || !band) return;
      let touched = false;
      const refresh = () => {
        const mults = (sel.selectedOptions[0]?.dataset.mults ?? '').split(',').filter(Boolean).map(Number);
        const bands = Fling.bands(mults, force);
        [...band.options].forEach((o, i) => { o.textContent = `${o.dataset.label} — ${o.dataset.tn}${bands ? ` (to ${bands[i]} m)` : ''}`; });
        if (code) code.disabled = !!sel.value;
        const auto = bands ? Fling.bandForDistance(bands, flingMetres) : null;
        if (auto && !touched) band.value = auto;
      };
      band.addEventListener('change', () => { touched = true; });
      sel.addEventListener('change', refresh);
      refresh();
    };
    const shared = `
      ${kindList.includes('toxin') || kindList.includes('disease') ? `<div>${kindList.includes('toxin') ? "Toxin's Strength" : "Disease's Power"}:
        <input type="number" name="strength" min="1" value="" style="width:60px"/>
        <span style="font-size:11px;color:var(--sr-muted)">the target number is this (p.193) — the system cannot know it</span></div>` : ''}
      ${asks.minutes ? `<div>Minutes since the Deadly damage: <input type="number" name="minutes" min="0" value="0" style="width:60px"/>
        <span style="font-size:11px;color:var(--sr-muted)">TN = 4 + minutes (p.194)</span></div>` : ''}
      ${asks.band ? flingHtml : ''}
      <div style="margin-top:6px">GM adjustment to the TN: <input type="number" name="adjust" value="0" style="width:60px"/>
        <span style="font-size:11px;color:var(--sr-muted)">every figure above is a default — change it freely</span></div>`;
    let out = null;
    await foundry.applications.api.DialogV2.wait({
      render: (_event, dialog) => wireFling(dialog, dialog.element),
      window: { title: `${caster.name} — ${name}: target number` },
      content: `<p style="font-size:12px;margin:0 0 6px">${name}'s Target is <strong>${String(token).trim() || '—'}</strong>.</p>${blocks}${shared}`,
      buttons: [
        {
          label: 'Cast', action: 'confirm', default: true,
          callback: (_e, _b, dialog) => {
            const el = dialog.element, q = sel => el.querySelector(sel);
            const num = sel => { const v = parseInt(q(sel)?.value); return Number.isFinite(v) ? v : undefined; };
            const adjust = num('[name="adjust"]') ?? 0;
            const perTarget = {};
            for (const t of targets) {
              perTarget[key(t)] = {
                row: q(`[name="row"][data-t="${key(t)}"]`)?.value,
                barrier: !!q(`[name="barrier"][data-t="${key(t)}"]`)?.checked,
                familiar: !!q(`[name="familiar"][data-t="${key(t)}"]`)?.checked,
                strength: num('[name="strength"]'),
                minutes: num('[name="minutes"]'),
                band: q('[name="band"]')?.value,
                adjust,
              };
            }
            const fling = asks.band ? { itemId: q('[name="flingItem"]')?.value || '', code: q('[name="flingCode"]')?.value ?? '' } : null;
            out = { perTarget, shared: { adjust, fling } };
          },
        },
        { label: 'Cancel', action: 'cancel' },
      ],
    });
    return out;
  }

  /**
   * Multi-select target dialog for spellcasting.
   * Shows each candidate's relevant TN (Essence or Body).
   * Returns array of Actor objects, or null if cancelled / nothing selected.
   */
  static async _promptTargetsMulti(attacker, spellType, spellTarget, force, spellName = '') {
    // The caster is a candidate too — an area spell catches them if they stand in it (SR3 p.181).
    // One row per token on the scene — each unlinked goon its own target (TODO 260) — else everyone (F2).
    const ok = a => game.sr3e.isLiveActor(a);
    const scene = game.scenes?.viewed ?? game.scenes?.active ?? null;
    let rows = tokenRows(scene?.tokens?.contents ?? [], ok);
    if (!rows.length) rows = game.sr3e.sceneFirst(game.actors.contents.filter(ok)).map(a => ({ ref: a.id, actor: a, name: a.name }));
    if (rows.length === 0) {
      ui.notifications.warn('No valid targets found.');
      return null;
    }

    const choices = rows.map(({ ref, actor: a, name }) => {
      const parsed = SR3EItem._parseSpellTarget(spellTarget, a, force, spellType, { spellName });
      return `
        <label class="sr-target-row">
          <input type="checkbox" name="target-actor" value="${foundry.utils.escapeHTML(ref)}"
                 style="width:13px;height:13px;margin:0;accent-color:var(--sr-accent);flex-shrink:0;appearance:auto;-webkit-appearance:checkbox"/>
          <span>${foundry.utils.escapeHTML(name)} <span style="font-size:11px;color:var(--sr-muted)">(${parsed.attrLabel} → TN ${parsed.tn})</span></span>
        </label>`;
    }).join('');

    let targetIds = [];
    let cancelled = true;
    await foundry.applications.api.DialogV2.wait({
      window: { title: `${attacker.name} — Select Target(s)` },
      content: `<div class="sr-target-list">${choices}</div>`,
      buttons: [
        {
          label: 'Cast',
          action: 'confirm',
          default: true,
          callback: (_e, _b, dialog) => {
            cancelled = false;
            dialog.element.querySelectorAll('input[name="target-actor"]:checked')
              .forEach(cb => targetIds.push(cb.value));
          }
        },
        { label: 'Cancel', action: 'cancel' },
      ],
    });

    if (cancelled || targetIds.length === 0) return null;
    return targetIds.map(id => actorFrom(id)).filter(Boolean);
  }

  /**
   * Prompt the caster to allocate Spell Pool dice.
   */
  static async _promptMagicPool(actor, maxDice, note = '') {
    if (maxDice <= 0) return 0;
    let result = null;   // null = cancelled, which stops the cast; 0 = Confirm with none
    await foundry.applications.api.DialogV2.wait({
      window: { title: `${actor.name} — Spell Pool` },
      content: `
        <p><strong>${actor.name}</strong>, how many Spell Pool dice to add?</p>
        <p style="font-size:11px;color:var(--sr-muted)">Available: <strong>${maxDice}</strong> (0 = none)</p>
        ${note ? `<p style="font-size:11px;color:var(--sr-amber)">${note}</p>` : ''}
        <input type="number" id="magic-dice" min="0" max="${maxDice}" value="0" style="width:80px"/>
      `,
      buttons: [
        {
          label: 'Confirm',
          action: 'confirm',
          default: true,
          callback: (_e, _b, dialog) => {
            result = Math.min(
              parseInt(dialog.element.querySelector('#magic-dice')?.value) || 0,
              maxDice
            );
          }
        },
        { label: 'Cancel', action: 'cancel' },
      ],
    });
    return result;
  }

  /**
   * Full spellcasting flow.
   *
   * 1. Choose Force
   * 2. Select targets
   * 3. The cast TN — an elemental spell opens the GM's cover/visibility window (TODO 131)
   * 4. Allocate Spell Pool
   * 5. Roll Sorcery + Spell Pool dice vs target Essence/Body
   * 6. On hit: each target gets a Resist Spell button (Willpower/Body, TN = Force)
   * 7. Drain button always posted for the caster
   */
  async rollSpell(options = {}) {
    const actor = this.actor;
    // Several spells in one action (p.181, TODO 370): one snapshot and one charge for the whole group.
    const multi = options.multi ?? null;
    if (!multi?.group.charged) game.sr3e.SR3EActionLedger?.begin(actor);   // snapshot for the GM's undo (TODO 48)
    if (!actor) { ui.notifications.warn('No actor for this spell.'); return null; }
    game.sr3e.SR3EAstralDomains?.warnInterface(actor, 'spell');   // MitS p.31, TODO 652

    const magicBase = actor.system.attributes?.magic?.base ?? 0;
    if (magicBase <= 0) {
      ui.notifications.warn(`${actor.name} is not Awakened (Magic attribute is 0).`);
      return null;
    }

    // A Wu Fa casts only its stem's spell category (MitS p.19) — a warning, never a refusal.
    const wuFaSaid = WuFa.spellWarning(actor.system, this.system.category);
    if (wuFaSaid) ui.notifications.warn(`${actor.name}: ${wuFaSaid}`);

    // Find Sorcery skill
    const sorcerySkill       = actor.items.find(i => i.type === 'skill' && /sorcery/i.test(i.name));
    const sorceryRating      = sorcerySkill?.system?.rating ?? 0;
    const castSpec           = SkillRules.specBonus(sorcerySkill?.system, /spellcasting/i);
    const hasSpellcastingSpec = castSpec > 0;
    // Dice this spell may roll: all of Sorcery, or its share of a multi-spell action.
    const allocated = multi ? multi.sorceryDice : sorceryRating + castSpec;

    // Area spells are encoded by an "(A)" suffix on the Range code (e.g. "LOS (A)").
    const isAoE     = /\(A\)/i.test(this.system.range ?? '');
    const magicAttr = actor.system.attributes?.magic?.value ?? magicBase;

    // Combat AND elemental spells let the caster pick the Damage Level at cast time — it sets both
    // the target's damage and the caster's Drain level (p.191, p.196). Other spells skip it.
    // (Spells have no fixed damage code; the category says whether one is damaging.)
    // Clout (SR3 p.197) drains "(Damage Level)": its level is chosen at cast like a combat spell's — TODO 123.
    const isClout      = Clout.is(this.name);
    const isCombat     = SR3EItem.spellChoosesDamageLevel(this.system.category) || isClout;
    const isElemental  = SR3EItem.isElementalSpell(this.system.category);
    const defaultLevel = SR3EItem._parseSpellDamageLevel(this.system.damage);
    const LEVEL_NAMES  = { L: 'Light', M: 'Moderate', S: 'Serious', D: 'Deadly' };

    /* The Force this spell was learned at · SR3 p.178 — "can never cast the spell at a higher
     * Force than they have learned". ⚠ A null (or a pre-0.6 spell that never had the field) is
     * NOT RECORDED, so it caps nothing; the dialog says so rather than silently allowing anything. */
    const learnedForce = Number(this.system.force) > 0 ? Number(this.system.force) : null;
    /* Default to the learned Force when there is one — a caster who wants less says so. Otherwise
     * the old behaviour, the Sorcery rating, which is a sane starting guess and nothing more. */
    const defaultForce = learnedForce ?? Math.max(1, sorceryRating);

    // Step 1: Choose Force (+ Damage Level, + area radius for AoE spells)
    let force        = null;
    let damageLevel  = defaultLevel;
    // Heal, Treat, Resist Pain, Antidote…: no damage, but the Drain Level is the wound's, the poison's or the disease's (SR3 pp.193-194).
    const drainSource = isCombat ? null : PermanentSpell.drainLevelSource(this.system.drain, this.system.category);
    let drainPick     = '';
    let aoeRadius    = Math.max(1, magicAttr);
    let aoeWithheld  = 0;                      // Sorcery dice held back to change the radius (p.181)
    let castCancelled = true;
    let areaNotes     = [];                    // what an area spell did about a vehicle (p.150)
    let occupantSight = null;              // the caster's answer on seeing someone inside a vehicle (p.150, TODO 417)
    // A new sense (p.191): a subject first, then what is detected — and the GM rolls in secret (p.182).
    const takesSense  = DetectionSpells.takesSense(this.system.category, this.name);
    let gmRolls       = false;
    const radiusPreview = el => {
      const out = el.querySelector('#spell-radius-out');
      if (!out) return;
      const w = Math.max(0, parseInt(el.querySelector('#spell-withhold')?.value) || 0);
      const m = el.querySelector('#spell-radius-mode')?.value ?? 'widen';
      out.textContent = `${SR3EItem.spellAreaRadius(magicAttr, w, m)} m`;
    };
    await foundry.applications.api.DialogV2.wait({
      render: (_event, dialog) => {
        const el = dialog.element;
        el.querySelector('#spell-withhold')?.addEventListener('input', () => radiusPreview(el));
        el.querySelector('#spell-radius-mode')?.addEventListener('change', () => radiusPreview(el));
      },
      window: { title: `${actor.name} — Cast ${this.name}` },
      content: `
        <p>Cast <strong>${this.name}</strong> at what Force?</p>
        <div style="font-size:12px;margin-bottom:8px">
          Sorcery dice:
          <strong>${multi ? `${allocated} (this spell's share, ${multi.index + 1} of ${multi.count})` : hasSpellcastingSpec
            ? `${sorceryRating} <span style="color:var(--sr-accent)">(${sorceryRating + castSpec})</span> — Spellcasting spec`
            : (sorceryRating || '(none)')
          }</strong>
          <div style="color:var(--sr-muted);margin-top:4px">
            ${actor.system.astralMode === 'astral'
              ? `Astrally projecting → Drain is <strong style="color:var(--sr-red)">Physical</strong> at any Force (p.183)`
              : `Force &gt; Magic ${magicAttr} → Drain is <strong style="color:var(--sr-red)">Physical</strong> instead of Stun`}
          </div>
          ${SpellLimits.isLimited(this) ? `<div style="color:var(--sr-amber);margin-top:4px">Limited: ${SpellLimits.describe(this)}${SpellLimits.drainReduction(this) ? ` — the Force is lowered by ${SpellLimits.drainReduction(this)} for Drain, including the Stun/Physical test (p.180)` : ''}</div>` : ''}
        </div>
        <div style="display:flex;align-items:center;gap:8px">
          Force: <input type="number" id="spell-force" min="1" max="${learnedForce ?? 99}"
                 value="${defaultForce}" style="width:60px"/>
          ${learnedForce
            ? `<span style="font-size:11px;color:var(--sr-muted)">learned at Force ${learnedForce} — may be cast lower, never higher (p.178)</span>`
            : '<span style="font-size:11px;color:var(--sr-amber)">no learned Force recorded on this spell — uncapped</span>'}
        </div>
        ${isCombat ? `
        <div style="display:flex;align-items:center;gap:8px;margin-top:8px">
          Damage level:
          <select id="spell-damage" style="width:110px">
            ${['L', 'M', 'S', 'D'].map(l => `<option value="${l}" ${l === defaultLevel ? 'selected' : ''}>${LEVEL_NAMES[l]} (${l})</option>`).join('')}
          </select>
          <span style="font-size:11px;color:var(--sr-muted)">target damage &amp; drain level</span>
        </div>` : ''}
        ${drainSource ? `
        <div style="display:flex;align-items:center;gap:8px;margin-top:8px">
          Drain Level:
          <select id="spell-drain-level">
            ${drainSource.track ? `<option value="">${drainSource.what} (read from the sheet)</option>` : ''}
            ${['L', 'M', 'S', 'D'].map(l => `<option value="${l}">${LEVEL_NAMES[l]} (${l})</option>`).join('')}
          </select>
          <span style="font-size:11px;color:var(--sr-muted)">${drainSource.what} (SR3 pp.193-194)</span>
        </div>` : ''}
        ${takesSense ? `
        <label style="display:flex;gap:6px;align-items:center;margin-top:8px">
          <input type="checkbox" id="spell-gmroll" checked style="width:13px;height:13px;margin:0;appearance:auto;-webkit-appearance:checkbox"/>
          The GM rolls secretly (p.182)
        </label>
        <div style="font-size:11px;color:var(--sr-muted)">The sense reaches Force × Magic ${magicAttr}${DetectionSpells.isExtended(this) ? ' × 10 (Extended Sense, MitS p.140)' : ''} metres (p.191).</div>` : ''}
        ${isAoE ? `
        <div style="display:flex;align-items:center;gap:8px;margin-top:8px;flex-wrap:wrap">
          Withhold <input type="number" id="spell-withhold" min="0" max="${Math.max(0, allocated - 1)}"
                 value="0" style="width:50px"/> Sorcery dice to
          <select id="spell-radius-mode">
            <option value="widen">widen (+1 m each)</option>
            <option value="narrow">narrow (−1 m per 2)</option>
          </select>
          → radius <strong id="spell-radius-out">${aoeRadius} m</strong>
          <div style="font-size:11px;color:var(--sr-muted);width:100%">
            Base radius = Magic ${magicAttr} m. Withheld dice are not rolled and cannot be used for other Sorcery Tests (SR3 p.181).
          </div>
        </div>` : ''}
      `,
      buttons: [
        {
          label: 'Next',
          action: 'confirm',
          default: true,
          callback: (_e, _b, dialog) => {
            castCancelled = false;
            // ⚠ CLAMPED here, not merely in the markup: `max` is a hint the browser applies to
            //   spinner clicks only, and a typed 99 sails past it — the same defect the drain pool
            //   note records. With no learned Force recorded, nothing is capped.
            force = Math.max(1, parseInt(dialog.element.querySelector('#spell-force')?.value) || 1);
            if (learnedForce) force = Math.min(force, learnedForce);
            gmRolls = !!dialog.element.querySelector('#spell-gmroll')?.checked;
            if (isCombat) damageLevel = dialog.element.querySelector('#spell-damage')?.value || defaultLevel;
            if (drainSource) drainPick = dialog.element.querySelector('#spell-drain-level')?.value ?? '';
            if (isAoE) {
              const maxHold = Math.max(0, allocated - 1);
              aoeWithheld = Math.min(maxHold, Math.max(0, parseInt(dialog.element.querySelector('#spell-withhold')?.value) || 0));
              const mode  = dialog.element.querySelector('#spell-radius-mode')?.value ?? 'widen';
              aoeRadius   = SR3EItem.spellAreaRadius(magicAttr, aoeWithheld, mode);
            }
          }
        },
        { label: 'Cancel', action: 'cancel' },
      ],
    });
    if (castCancelled || force === null) return null;

    // SR3 p.183: Physical when Force exceeds the Magic Attribute — or, whatever the Force, when the
    // caster is astrally projecting. The astral half was missing.
    // ⚠ A limit taken off Drain lowers the Force BEFORE this test and before the Drain Modifier (p.180,
    // TODO 223) — Bones's Force 8 Fireball, limit −2, drains as Force 6 and stays Stun at Magic 6.
    const drainForce      = SpellLimits.drainForce(force, this);
    const drainIsPhysical = game.sr3e.SR3EActor.drainIsPhysical(drainForce, actor.system.attributes,
      { astral: actor.system.astralMode === 'astral', focusMagic: game.sr3e.SR3EFoci.powerMagic(actor) });   // a power focus counts as Magic (p.190)
    // Warn, never refuse: the fetish at hand and the Exclusive Action are the table's to police.
    for (const w of SpellLimits.castWarnings(this)) ui.notifications.warn(`${this.name}: ${w}`);

    // Step 2: Select target(s)
    const spellType   = this.system.type ?? 'Mana';
    const spellTarget = this.system.target ?? '';

    let targetActors;
    let focusTarget = null;   // a bonded focus the spell is cast at (SR3 p.176, TODO 423); its bonder is the one in `targetActors`
    let committedDodgeDice = 0;
    let aoeRegionId = null, aoeMarkerId = null, aoeCenter = null;
    let senseSubject = null;
    /** A cancelled cast: the area marker was drawn when the centre was placed, and none may stay. */
    const dropArea = async () => {
      if (aoeRegionId) await canvas.scene?.deleteEmbeddedDocuments('Region', [aoeRegionId]).catch(() => {});
      if (aoeMarkerId) game.sr3e._blastMarkers?.get(aoeMarkerId)?.destroy();
      return null;
    };
    // Extended Sense and the line-of-sight version are learned into the spell; Drain Level +1 each (MitS p.140, TODO 383).
    const senseExtended = DetectionSpells.isExtended(this);
    const senseLOS      = DetectionSpells.isLOS(this);
    const castRange     = DetectionSpells.castRange(this.system.range, senseLOS);
    const senseRange = DetectionSpells.range(force, game.sr3e.SR3EActor.magicAttribute(actor.system.attributes), senseExtended);
    // A secret roll needs a GM to make it; dice entered by hand have nothing to roll secretly.
    if (gmRolls && (options.physicalDice || !game.users.activeGM)) {
      ui.notifications.warn(`${this.name}: ${options.physicalDice ? 'physical dice' : 'no GM connected'} — rolling openly (p.182 has the GM roll in secret).`);
      gmRolls = false;
    }

    if (takesSense) {
      // "cast on any willing subject (including the caster) … must be touched" (p.191) — touch, or the line
      // of sight of a spell learned that way, is the table's.
      senseSubject = await SR3EItem._promptTarget(actor, { allowSelf: true, selfFirst: true, title: 'Who gets the sense?' });
      if (!senseSubject) return null;
      // Secret: the GM picks what is detected, on their screen — a list here would name hidden tokens.
      targetActors = gmRolls ? [] : await SR3EDetection.promptTargets(actor, senseSubject,
        { spellName: this.name, metres: senseRange, area: DetectionSpells.isArea(this.system.range) });
      if (targetActors === null) return null;
    } else if (isAoE) {
      // Vehicles are caught too, with everyone aboard; a mana spell does nothing to them (p.150, TODO 406).
      const reach = caught => {
        const area = VehicleSpell.areaTargets(caught, { spellType, refOf: actorRef, find: actorFrom });
        areaNotes = VehicleSpell.areaNotes(area, { statsOf: v => ({ body: vehicleStat(v, 'body'), armor: vehicleStat(v, 'armor') }) });
        return area.targets;
      };
      // Nominate the area on the canvas, then auto-detect every live actor inside the radius
      // (no scatter, no falloff — each target resists at full Force). Off-canvas → manual list.
      if (canvas?.ready) {
        const placed = await SR3EItem._placeBlastTemplate(actor, aoeRadius);
        if (!placed) return null;   // cancelled placement
        aoeCenter = placed.center;
        targetActors = reach(SR3EItem._actorsInRadius(aoeCenter, aoeRadius, actor));
        const marker = await game.sr3e.SR3EActor._drawBlastArea(aoeCenter, aoeRadius, { name: `${this.name} (area)`, color: '#8030c0' });
        aoeRegionId = marker.regionId;
        aoeMarkerId = marker.markerId;
        if (targetActors.length === 0) {
          ui.notifications.info(`${this.name}: no targets in the ${aoeRadius}m area — casting anyway (drain still applies).`);
        }
      } else {
        // No scene — fall back to the manual checkbox list.
        const picked = await SR3EItem._promptTargetsMulti(actor, spellType, spellTarget, force, this.name);
        if (!picked || picked.length === 0) return null;
        targetActors = reach(picked);
      }
    } else {
      // allowSelf: line of sight to yourself is line of sight. Health spells in
      // particular (Heal, Increase Attribute, Increase Reflexes) are normally self-cast.
      // The GM judges whether a given spell makes sense on its caster — minimal guardrails.
      // A mana COMBAT spell may be cast at a bonded focus instead of a person (SR3 p.176, TODO 423).
      const pickOut = {};
      const targetActor = await SR3EItem._promptTarget(actor, { allowSelf: true,
        foci: /mana/i.test(spellType) && /^\s*combat\s*$/i.test(String(this.system.category ?? '')), out: pickOut });
      if (!targetActor) return null;
      targetActors = [targetActor];
      focusTarget = pickOut.focus ?? null;
      // A focus is not aboard anything; only a person target is asked about a vehicle's line of sight.
      if (!focusTarget) {
        // Someone inside a vehicle needs the caster's line of sight (SR3 p.150, TODO 417): asked, warned, never refused.
        occupantSight = await SR3EItem._askVehicleSight(actor, targetActor, { spellType, isElemental });
        if (occupantSight === null) return null;
        if (occupantSight.note) areaNotes.push(occupantSight.note);
      }
      // Combat spells are resisted (the targeted Attribute vs Force), never dodged. Elemental spells
      // ARE dodged, then soaked (p.183) — decided after the cast, in `_spellResistButton`.
    }

    /* Willing subjects · SR3 p.183 (TODO 191): *"Living targets may always make a Spell Resistance Test
     * against spells, unless the target of the spell is willing."* A non-damaging spell offers the choice
     * per target — defaulted from self / an owned or friendly actor, always the caster's to change. */
    let willingTargetIds = [];
    // A spell aimed at someone who surprised the caster is an action against them (SR3 p.109, TODO 440). Warns, never refuses.
    if (targetActors.length) targetActors.forEach(t => game.sr3e.SR3ESurprise?.warnAction(actor, t));
    else game.sr3e.SR3ESurprise?.warnAction(actor);
    const isFling = SpellTarget.kind(this.system.target, this.name) === 'fling';   // a ranged attack (p.197)
    if (WillingTarget.canBeWilling(this.system.category) && !isFling && !isClout && targetActors.length) {
      const picked = await SR3EItem._promptWillingTargets(actor, targetActors, this.name, this.system.category);
      if (picked === null) return dropArea();   // cancelled
      willingTargetIds = WillingTarget.carriedIds(this.system.category, targetActors.map(t => actorRef(t)), picked);
    }

    // Step 3: the cast TN. SR3 combat spell = opposed test.
    //   Cast:   Sorcery vs TN = the spell's Target attribute on the target (W→Willpower,
    //           B→Body, F→Force, or a fixed number).
    //   Resist: target rolls that SAME attribute vs TN = Force (handled at resist time).
    //   Net successes (caster − resister) stage the base damage. No soak.
    //
    // ⚠ Several targets: "roll the dice once. Compare the results against the target number for
    //   each valid target … Successes are counted separately for each target" (SR3 p.182). The dice
    //   roll at the HIGHEST target number — a die stops exploding once it reaches the roll's TN, so
    //   only then can every lower TN be counted from the same dice — and each target's hits are
    //   counted against its own (`hitsAgainst`, in _postWaveCard). Until 0.6.1 the FIRST target's
    //   TN was used for everyone (TODO 171).
    /* The Target codes that are a formula or a table (10-E, DT, OR, TOX, DP, ATT, REA, 4+MIN, Fling) are read
     * by `SpellTarget.resolve`; the ones that need the caster's say-so (a Detection row, a toxin's Strength,
     * the minutes since the Deadly damage, Fling's range band) are asked here, after targeting, with a GM
     * adjustment on every TN. Every figure is a default (warn, never refuse). */
    const tnInputs = targetActors.length
      ? await SR3EItem._promptSpellTNInputs(actor, targetActors, this, force, { asFocus: !!focusTarget })
      : { perTarget: {}, shared: {} };
    if (tnInputs === null) return dropArea();   // cancelled — nothing spent yet
    const parseFor = t => SR3EItem._parseSpellTarget(spellTarget, t, force, spellType,
      { spellName: this.name, asFocus: !!focusTarget, inputs: tnInputs.perTarget[SpellPerTarget.key(t)] ?? {} });
    // Shielding (MitS p.79): +1 TN per die on a protected target, capped per initiate at their grade.
    // Keyed by `SpellPerTarget.key`, as the result card reads them — never by id (TODO 395).
    const shields = SpellPerTarget.map(targetActors, t => game.sr3e.SR3EActor.shieldingOn(actorRef(t)).tn);
    let targetTNs = SpellPerTarget.map(targetActors, t => parseFor(t).tn + shields[SpellPerTarget.key(t)]);
    const hardest   = targetActors.reduce((best, t) =>
      (!best || targetTNs[SpellPerTarget.key(t)] > targetTNs[SpellPerTarget.key(best)]) ? t : best, null);
    const primaryTarget  = hardest ?? null;
    const parsedPrimary  = primaryTarget ? parseFor(primaryTarget) : null;
    const primaryShield  = primaryTarget ? shields[SpellPerTarget.key(primaryTarget)] : 0;
    let tn               = parsedPrimary ? parsedPrimary.tn + primaryShield
      // Nothing targeted: the spell's own number (Clairvoyance's 6; the Detection table's out of sight).
      : takesSense ? SpellTarget.resolve({ token: spellTarget, spellName: this.name, spellType, force }).tn
        : Math.max(2, force);
    const tnsDiffer      = new Set(Object.values(targetTNs)).size > 1;
    // Human-readable source of the cast TN, shown on the result card.
    let tnSource;
    if (!parsedPrimary || parsedPrimary.attrLabel === 'Force') tnSource = `Force ${force}`;
    else if (parsedPrimary.attrLabel.startsWith('Fixed'))      tnSource = 'fixed';
    else if (['attr', 'blank'].includes(parsedPrimary.kind))   tnSource = `${primaryTarget.name}'s ${parsedPrimary.attrLabel}`;
    else tnSource = `${primaryTarget.name}: ${parsedPrimary.source}${parsedPrimary.check ? ' ⚠' : ''}`;
    if (tnsDiffer) tnSource = `each target's own; rolled at the highest, ${tnSource}`;
    if (primaryShield) tnSource += `; shielding +${primaryShield}`;

    /* The GM's TN window for a cast · SR3 p.182-183 (TODO 131): *"If the caster has trouble seeing
     * the target due to cover and visibility modifiers, the target number of the spell increases"*
     * (p.182, every spell). Injury and sustaining are `rollPool`'s; cover and visibility are the GM's,
     * on the ranged window's `gmApprovesTN` rule. Asked BEFORE the Spell Pool is committed, as ranged
     * asks before the attacker's screen — nobody spends dice against a number they cannot see. Range
     * stays out; touch and personal spells never ask (p.182). One window per cast: its difference moves
     * every target's TN and the roll's alike. */
    const baseCastTN = tn;   // before cover and visibility: what Centering against penalties may not go below (MitS p.73)
    // A limited sight line through blown-out windows is Partial Cover, +4 on the Sorcery Test (SR3 p.150, TODO 417).
    if (occupantSight?.tnMod) {
      tn += occupantSight.tnMod;
      targetTNs = Object.fromEntries(Object.entries(targetTNs).map(([id, n]) => [id, n + occupantSight.tnMod]));
      tnSource += `; partial cover through the windows +${occupantSight.tnMod}`;
    }
    let _windowAdjudicated = false;   // did a GM look at it — the window carries the caster's declared movement (SR3 p.108, TODO 390)
    if (SR3EItem.spellTakesGMWindow(castRange) || isFling || isClout) {   // Fling: a ranged attack, cover and visibility count
      const negotiation = await game.sr3e.SR3EQuery.asGM('sr3e.spell.negotiate', {
        attackerUuid: actor.uuid,
        targetUuids:  targetActors.map(t => t.uuid),
        attackerName: actor.name,
        targetName:   isAoE ? `area (${aoeRadius} m)` : (targetActors[0]?.name ?? '—'),
        weaponName:   this.name,
        smoke:        await game.sr3e.SR3EActor.smokeOffer(actor, isAoE ? [] : targetActors).catch(() => null),   // TODO 164
        sight:        isAoE ? null : game.sr3e.SR3ESenses?.attackSight?.(actor, targetActors[0]) ?? null,   // TODO 325
        // Only an ELEMENTAL area drops the Target rows: its blast reaches behind a wall (p.182). Any
        // other area spell affects only targets the caster can see, so their cover still counts.
        area:         isAoE && isElemental,
        baseTN:       tn,
        baseNote:     (isAoE && areaNotes.length ? `${areaNotes.join(' ')} ` : '') + (primaryShield ? `shielding +${primaryShield} is already in it (MitS p.79); ` : '') + (!isElemental
          ? (isAoE
            ? 'area spell (p.182) — a target completely hidden from the caster is not affected at all; partial cover and visibility raise the TN. Wounds and sustaining are added at the roll.'
            : 'the caster must see the target; cover and visibility raise the TN (p.182). Wounds and sustaining are added at the roll.')
          : isAoE
            ? 'elemental area spell, regardless of range (p.183) — visibility is the caster’s view of the centre; cover does not shelter anyone in the area (p.182). Wounds and sustaining are added at the roll.'
            : 'elemental spell, regardless of range (p.183). Wounds and sustaining are added at the roll.'),
      }, { timeout: 300_000 });
      if (negotiation === null) {              // GM cancelled the cast — nothing spent yet
        return dropArea();
      }

      const gmDelta = Number.isFinite(negotiation?.tn) ? negotiation.tn - tn : 0;
      if (gmDelta) {
        tn        = Math.max(2, tn + gmDelta);
        targetTNs = Object.fromEntries(Object.entries(targetTNs).map(([id, n]) => [id, Math.max(2, n + gmDelta)]));
        tnSource += `; GM ${gmDelta > 0 ? '+' : ''}${gmDelta} cover/visibility`;
      }
      const sit = Math.trunc(Number(negotiation?.situational) || 0);
      if (sit) tnSource += ` (incl. GM situational modifier ${sit > 0 ? '+' : ''}${sit})`;
      _windowAdjudicated = negotiation?.adjudicated === true;
    }
    // A caster who is walking or running takes p.108's +1 / +4 on the Sorcery Test (TODO 390). The GM's window ticks it from the
    // declaration and the GM may untick it; touch and personal spells, and a table that skips the window, get it here.
    if (!_windowAdjudicated) {
      const mv = Movement.declared(actor.system);
      if (mv.mod) {
        tn += mv.mod;
        targetTNs = Object.fromEntries(Object.entries(targetTNs).map(([id, n]) => [id, n + mv.mod]));
        tnSource += `; ${mv.mode === 'run' ? 'running' : 'walking'} +${mv.mod} (p.108)`;
      }
    }

    // Step 4: Spell Pool allocation — compute from raw fields, not derived cache
    const sAttr     = actor.system.attributes ?? {};
    // Dice withheld to change an area spell's radius are not rolled (p.181).
    const sorceryDice = Math.max(0, allocated - aoeWithheld);

    // The sheet's Spell Pool — SR3EActor.spellPoolFor, effective values (F5; this read `base`).
    const spBase2    = game.sr3e.SR3EActor.spellPoolFor(sAttr) ?? 0;
    const spTotal2   = spBase2 + (actor.system.spellPoolMod ?? 0);
    const availMagic = Math.max(0, spTotal2 - (actor.system.spellPoolSpent ?? 0));

    let magicDice = 0;
    if (availMagic > 0) {
      // "No more Spell Pool dice can be added to the test than the Sorcery dice allocated" (SR3 p.182) — TODO 123.
      magicDice = await SR3EItem._promptMagicPool(actor, SpellPoolCap.sorceryTest(availMagic, sorceryDice),
        SpellPoolCap.note(availMagic, sorceryDice));
      if (magicDice === null) return dropArea();   // cancelled — nothing spent yet
      // A secret cast spends on the GM's client, once the GM has confirmed it.
      if (magicDice > 0 && !gmRolls) {
        // Roll the grant, not the request — see tests/pool-spend.test.mjs.
        const spent = await actor.spendSpellPool(magicDice);
        if (spent !== magicDice) {
          ui.notifications.warn(`${actor.name}: only ${spent} of ${magicDice} Spell Pool dice were available.`);
        }
        magicDice = spent;
      }
    }

    // Spell, category and power foci add their Force in dice (SR3 p.190) — asked, never added by themselves. A secret
    // (GM-rolled) cast skips the prompt: the dice roll on the GM's client.
    const focusRoll = gmRolls ? { dice: 0, parts: [] }
      : await game.sr3e.SR3EFoci.promptDice(actor, { test: { kind: 'sorcery', spell: { name: this.name, category: this.system.category } } });
    // An elemental's Aid Sorcery gives dice for its element's category, each costing it a point of Force (SR3 p.187).
    const aidRoll = gmRolls ? { dice: 0, parts: [] } : await game.sr3e.SR3EConjuring.promptAid(actor, { category: this.system.category });
    const pool = Math.max(1, sorceryDice + magicDice + focusRoll.dice + aidRoll.dice);   // a secret cast rolls its own, on the GM's client
    const spellPoolForDrain = Math.max(0, spTotal2 - (actor.system.spellPoolSpent ?? 0));


    // Build damage context — power = Force, level chosen at cast (drives target damage AND drain level).
    // Damage track: SR3EItem.spellDealsStun — Physical unless it is a stun spell (SR3 p.191).
    const level      = damageLevel;
    const isStun     = SR3EItem.spellDealsStun(this);
    /* Fling (p.197): the object's damage, not Force + a chosen level. A thrown weapon's own code at Strength = Force. */
    const flingPick   = tnInputs.shared?.fling;
    const flingDamage = isFling ? Fling.damage({
      weaponCode: flingPick?.itemId ? actor.items.get(flingPick.itemId)?.system?.damage : null,
      typedCode:  flingPick?.code, force, parse: SR3EItem.parseDamageCode }) : null;
    const damageBase = flingDamage ? flingDamage.base : { power: force, level, isStun };
    const rawDamage  = flingDamage ? flingDamage.raw : `${force}${level}`;
    // Unhurt, or no patient: Light, the lowest there is.
    const drainDL    = isCombat ? damageLevel : !drainSource ? null
      : drainPick || game.sr3e.SR3EHealing.woundLevel(primaryTarget?.system?.wounds?.[drainSource.track]?.value) || 'L';
    const senseSteps = (senseExtended ? 1 : 0) + (senseLOS ? 1 : 0);
    const raisedDrain = DetectionSpells.drain(this.system.drain, senseSteps);
    const drainStr   = raisedDrain ?? this.system.drain ?? '';
    const senseNote  = !senseSteps ? '' : `${[senseExtended ? 'Extended Sense' : '', senseLOS ? 'line of sight' : ''].filter(Boolean).join(' + ')}: ${
      raisedDrain === null ? `raise the Drain Level by ${senseSteps} by hand — the code “${this.system.drain}” was not read`
        : `Drain Level +${senseSteps}, ${raisedDrain}`} (MitS p.140)`;
    if (raisedDrain === null) ui.notifications.warn(`${this.name}: ${senseNote}`);

    const targetNames  = targetActors.length ? targetActors.map(t => t.name).join(', ')
                       : (isAoE ? `area (${aoeRadius}m)` : '—');
    const sorceryLabel = hasSpellcastingSpec
      ? `Sorcery ${sorceryRating} (${sorceryRating + castSpec}) — Spellcasting`
      : `Sorcery ${sorceryRating}`;
    const helped       = [...focusRoll.parts, ...aidRoll.parts];   // foci and an elemental's dice are named, as on the Drain card
    const label        = `🔮 ${this.name} [F${force}] ${sorceryLabel}${helped.length ? ` + ${helped.join(', ')}` : ''} → ${targetNames}`
      + (multi ? ` (spell ${multi.index + 1} of ${multi.count}, ${allocated} Sorcery)` : '');

    const spellContext = {
      attackerActorId:   actorRef(actor),
      targetActorIds:    targetActors.map(t => actorRef(t)),
      // A bonded focus the spell was cast AT (p.176): its bonder is the defender, the focus resists with its Force (TODO 423).
      focusTarget,
      // Targets that take no Spell Resistance Test (p.183, TODO 191); non-damaging spells only.
      willingTargetIds,
      touch:             /^\s*T/i.test(castRange),
      spellId:           this.id,
      spellName:         this.name,
      force,
      spellType,
      spellTarget,
      // Elemental Manipulation (p.183): each target dodges and soaks instead of resisting.
      isElemental,
      // An area spell that met a vehicle says who else it reached, or that mana does nothing (p.150, TODO 406).
      areaNotes,
      // Fling (p.197): a ranged attack — dodge, then Damage Resistance against the object; no Spell Resistance.
      isFling,
      // Clout (p.197): a ranged attack doing Stun, dodged, resisted on full Impact armour — TODO 123.
      isClout,
      // A Combat spell on a vehicle is damaged outright (p.150, TODO 386).
      isCombatSpell:     /^\s*combat\s*$/i.test(String(this.system.category ?? '')),
      flingNote:         flingDamage ? `Object damage: ${flingDamage.source}${flingDamage.gmCall ? ' ⚠' : ''}` : '',
      isAoE,
      aoeRegionId,
      aoeMarkerId,
      tnSource,
      // Each target's own cast TN, and the one the dice rolled at (p.182) — TODO 171.
      targetTNs,
      castTN:            tn,
      rawDamage,
      damageBase,
      drainStr,
      // The Force it drains as, and the notes for the card (p.180, TODO 223).
      drainForce,
      limitDrainNote:    SpellLimits.drainNote(force, this),
      limitWarnings:     SpellLimits.castWarnings(this),
      // SR3: failed-drain damage uses the nominated Damage Level (combat and elemental spells).
      drainLevel:        drainDL,
      sorceryRating,
      drainIsPhysical,
      spellPoolForDrain,
      committedDodgeDice,
      // Sustained spells AT THE MOMENT of casting — this spell's Drain (p.180) counts these, never
      // the spell itself, even if its 🔒 Sustain is clicked before Resist Drain.
      sustainTN:         multi?.group.sustainTN ?? game.sr3e.SR3EActor.standingTN(actor),
      // +2 per extra spell in this action, on every spell's Drain (p.181, TODO 370).
      multiDrain:        multi ? MultiCast.drainModifier(multi.count) : 0,
      // For the 🔒 Sustain offer on the result card (Sustained and Permanent spells, p.178).
      duration:          this.system.duration ?? '',
      targetNames,
      // No damage to stage: a resisted target gets a stated result, not a wound button (p.183, TODO 384).
      noDamage:          !(SpellResult.isDamaging(this.system.category, this.name) || isFling || isClout),
      category:          this.system.category,
      bookPage:          this.system.bookPage,
      senseNote,
      // A new sense (p.191-192, TODO 230): no damage — a range and the Results table. Not Combat Sense.
      isDetection:       takesSense,
      subjectName:       senseSubject?.name,
      senseRange:        takesSense ? senseRange : undefined,
    };

    if (gmRolls) {
      const res = await game.sr3e.SR3EQuery.asGM('sr3e.spell.detect', {
        casterUuid: actor.uuid,
        subjectRef: actorRef(senseSubject),
        spell:      { name: this.name, target: spellTarget, type: spellType, range: this.system.range ?? '', extended: senseExtended },
        force, sorceryDice, magicDice,
      }, { timeout: 600_000 });
      if (!res || res.cancelled) { ui.notifications.info(`${this.name}: the GM did not roll — nothing was spent.`); return null; }
      // One of several spells: one Complex Action for them all, and the rest go on (p.181).
      if (!multi?.group.charged) game.sr3e.SR3EActionLedger?.charge(actor, 'castSpell', this.name);
      if (multi) { multi.group.charged = true; multi.cast = true; }
      await SR3EDetection.postCasterCard(actor,
        { ...spellContext, spellPoolForDrain: Math.max(0, spellPoolForDrain - (res.spent ?? 0)) }, { glitch: res.glitch });
      return res;
    }

    if (!multi?.group.charged) {
      game.sr3e.SR3EActionLedger?.charge(actor, 'castSpell', this.name);   // Cast Spell — Complex, SR3 p.108 (TODO 48)
    }
    if (multi) { multi.group.charged = true; multi.cast = true; }
    const castTN  = tn + game.sr3e.SR3EActor.spellTNShift(actor);
    const drainTN = (SR3EItem.parseDrainFormula(drainStr, drainForce, drainDL)?.tn ?? 0)
      + (spellContext.sustainTN ?? 0) + (spellContext.multiDrain ?? 0);
    return game.sr3e.SR3EMetamagic.rollCentered(actor, { pool, tn, label, options: {
      isSpellRoll:        true,
      spellContext,
      rawDamage,
      damageBase,
      attackerActorId:    actorRef(actor),
      targetActorId:      actorRef(primaryTarget) ?? actor.id,
      committedDodgeDice,
      physicalDice:       options.physicalDice ?? false,
    } }, { uses: ['success', 'drain', 'penalty'], testTN: castTN, baseTN: baseCastTN, drainTN });
  }

  /**
   * Cast several spells with one Complex Action · SR3 p.181 (TODO 370). The planner splits the Sorcery dice;
   * each spell then runs through `rollSpell` (its own targets, Spell Pool and Drain).
   */
  static async castSeveral(actor, { physicalDice = false } = {}) {
    const sorcery   = actor.items.find(i => i.type === 'skill' && /sorcery/i.test(i.name));
    const rating    = sorcery?.system?.rating ?? 0;
    const bonus     = SkillRules.specBonus(sorcery?.system, /spellcasting/i);
    const dice      = rating + bonus;
    const spells    = actor.items.filter(i => i.type === 'spell');
    if (!spells.length || rating < 1) {
      ui.notifications.warn(`${actor.name} needs Sorcery and at least one spell.`);
      return;
    }
    const esc     = foundry.utils.escapeHTML;
    const options = spells.map(s => `<option value="${s.id}">${esc(s.name)}</option>`).join('');
    const rows    = Array.from({ length: Math.min(MultiCast.maxSpells(rating), 12) }, (_, i) => `
      <div style="display:flex;gap:8px;align-items:center;margin-top:4px">
        <select class="mc-spell" style="flex:1"><option value="">— spell ${i + 1} —</option>${options}</select>
        <input type="number" class="mc-dice" min="1" max="${dice}" value="1" style="width:55px" title="Sorcery dice"/>
      </div>`).join('');

    const read = el => [...el.querySelectorAll('.mc-spell')].map((sel, i) => ({
      item: actor.items.get(sel.value),
      dice: MultiCast.dice(el.querySelectorAll('.mc-dice')[i].value),
    })).filter(r => r.item).map(r => ({ ...r, name: r.item.name, exclusive: !!r.item.system.limitExclusive }));
    const wireMultiCast = (_event, dialog) => {
      const el = dialog.element;
      const update = () => {
        const plan = read(el);
        const used = plan.reduce((n, r) => n + r.dice, 0);
        el.querySelector('#mc-status').textContent = [
          `${used} of ${dice} Sorcery dice`,
          `Drain TN +${MultiCast.drainModifier(plan.length)} on every spell`,
          ...MultiCast.warnings({ rows: plan, sorceryRating: rating, sorceryDice: dice }).map(w => `⚠ ${w}`),
        ].join(' · ');
      };
      el.querySelectorAll('.mc-spell, .mc-dice').forEach(n => n.addEventListener('input', update));
      update();
    };

    let plan = null;
    await foundry.applications.api.DialogV2.wait({
      window: { title: `${actor.name} — Cast several spells` },
      content: `
        <p style="margin:0 0 6px;font-size:12px">One Complex Action (p.181). Split your ${dice} Sorcery dice — at least one
          per spell, at most ${MultiCast.maxSpells(rating)} spells. Spell Pool dice are asked per spell.</p>
        ${rows}
        <div id="mc-status" style="margin-top:8px;font-size:11px;color:var(--sr-amber)"></div>`,
      buttons: [
        { label: 'Cast', action: 'confirm', default: true, callback: (_e, _b, dialog) => { plan = read(dialog.element); } },
        { label: 'Cancel', action: 'cancel' },
      ],
      render: wireMultiCast,
    });
    if (!plan?.length) return;
    for (const w of MultiCast.warnings({ rows: plan, sorceryRating: rating, sorceryDice: dice })) ui.notifications.warn(w);

    // Sustaining is read once: the spells are simultaneous, so one of them never counts another (p.180).
    const group = { charged: false, sustainTN: game.sr3e.SR3EActor.standingTN(actor) };
    for (const [index, row] of plan.entries()) {
      const multi = { index, count: plan.length, sorceryDice: row.dice, group, cast: false };
      await row.item.rollSpell({ physicalDice, multi });
      if (multi.cast) continue;
      if (!group.charged) return;                 // nothing cast yet: the whole action is abandoned
      ui.notifications.warn(`${row.name} was not cast — the Drain of the others still counts ${plan.length} spells.`);
    }
  }

  /**
   * An area spell's radius · SR3 p.181: "The base radius for all area spells is the caster's
   * Magic Attribute in meters. … The caster can reduce the base radius by 1 meter for every 2 dice
   * withheld from the Sorcery Test. … every die withheld from the Sorcery Test increases the radius
   * by 1 meter." Pure; at least 1 m. It was a free number until 0.6.1 (TODO 171).
   */
  static spellAreaRadius(magic, withheld = 0, mode = 'widen') {
    const base = Math.max(0, Math.floor(Number(magic) || 0));
    const w    = Math.max(0, Math.floor(Number(withheld) || 0));
    return Math.max(1, mode === 'narrow' ? base - Math.floor(w / 2) : base + w);
  }

  /**
   * Live actors, vehicles included, whose token centre is within `radiusM` metres of an
   * area-spell's centre. Returns the actor list (deduped).
   *
   * ⚠ **The caster is INCLUDED** · SR3 p.181: "Area spells affect all valid targets within the
   * radius of effect, friend and foe alike (including the caster)." It was skipped until 0.6.1
   * (TODO 171). `caster` is kept in the signature for callers; it no longer filters.
   */
  static _actorsInRadius(center, radiusM, _caster) {
    const seen = new Set();
    const out  = [];
    for (const tok of (canvas?.tokens?.placeables ?? [])) {
      const a = tok.actor;
      if (!a) continue;
      if (!game.sr3e.isLiveActor(a)) continue;
      // By reference, not id: two unlinked goons of one NPC share an id and are two targets (TODO 260).
      if (seen.has(actorRef(a))) continue;
      let dM; try { dM = canvas.grid.measurePath([center, tok.center])?.distance ?? Infinity; }
      catch { dM = Infinity; }
      if (dM <= radiusM) { seen.add(actorRef(a)); out.push(a); }
    }
    return out;
  }

  /**
   * Prompt for combat pool allocation
   * @private
   */
  /**
   * Ask the attacker how many Combat Pool dice to commit.
   *
   * @param   {number} maxDice  Available pool. 0 or less skips the dialog entirely.
   * @returns {Promise<number|null>}  Dice to commit, or **null if the user cancelled or
   *   dismissed the dialog** — callers must treat null as "abort the attack", matching
   *   `promptDefaultChoice` and `_promptDodgeDeclaration`. Returns 0 only when there was
   *   no pool to offer, or the user deliberately committed zero dice.
   */
  async _promptCombatPool(maxDice) {
    const actorName = this.actor?.name ?? 'Attacker';
    const hasPool   = maxDice > 0;

    // Stays null unless Confirm runs, so Cancel *and* dismissal (Esc / ✕) both yield null.
    // DialogV2.wait defaults rejectClose:false, so dismissal resolves rather than throwing.
    let dice = null;

    await foundry.applications.api.DialogV2.wait({
      window: { title: hasPool ? `${actorName} — Combat Pool` : `${actorName} — Ready to Roll` },
      content: hasPool
        ? `
        <p><strong>${actorName}</strong>, how many dice from your Combat Pool would you like to add to this attack?</p>
        <p style="font-size:11px;color:var(--sr-muted)">Available: <strong>${maxDice}</strong> dice (0 = none)</p>
        <input type="number" id="combat-dice" min="0" max="${maxDice}" value="0" style="width:80px"/>
      `
        : `
        <p><strong>${actorName}</strong> — the GM has set the target number.</p>
        <p style="font-size:11px;color:var(--sr-muted)">No Combat Pool available to allocate.</p>
      `,
      buttons: [
        {
          // The ATTACKER's roll trigger. The GM's window only sets the TN; this is
          // the click that actually throws the dice, so it is labelled accordingly.
          label: '🎲 Roll',
          action: 'roll',
          default: true,
          callback: (_event, _button, dialog) => {
            dice = hasPool
              ? Math.min(parseInt(dialog.element.querySelector('#combat-dice')?.value) || 0, maxDice)
              : 0;
          }
        },
        { label: 'Cancel', action: 'cancel' },
      ],
    });

    return dice;
  }
}