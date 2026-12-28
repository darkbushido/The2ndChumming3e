import { PoolBadge } from '../data/pool-badge.mjs';
import { WeaponSkill } from '../data/weapon-skill.mjs';
import { SR3EItem } from './SR3EItem.js';
import { parseMods } from '../SR3EMods.js';
import { usesTypedDice, typedDice, RollClicks } from '../data/roll-mode.mjs';
import { itemRating, vcrLevel as vcrLevelOf } from '../data/item-rating.mjs';
import { Rigging } from '../data/rigging.mjs';
import { InsectSpirits } from '../data/insect-spirits.mjs';
import { AmmoStock } from '../data/ammo-stock.mjs';
import { Rocket } from '../data/rocket.mjs';
import { WeaponDamage } from '../data/weapon-damage.mjs';
import * as Sustaining from '../data/sustaining.mjs';
import { HollowPoint } from '../data/hollow-point.mjs';
import { PermanentSpell } from '../data/permanent-spell.mjs';
import { DetectionSpells } from '../data/detection-spells.mjs';
import { SpellResult } from '../data/spell-result.mjs';
import { DrugRules } from '../data/drug-rules.mjs';
import { Ledger } from '../data/ledger.mjs';
import { Blast } from '../data/blast.mjs';
import { Barrier } from '../data/barrier.mjs';
import { BlastBatch, BATCH_STEP } from '../data/blast-batch.mjs';
import { AreaEffect } from '../data/area-effect.mjs';
import { MeleeProne } from '../data/melee-prone.mjs';
import { OpenSteps, STEP_BUTTONS } from '../data/open-steps.mjs';
import { SpellDefense } from '../data/spell-defense.mjs';
import { SpellPoolCap } from '../data/spell-pool-cap.mjs';
import { VehicleSpell } from '../data/vehicle-spell.mjs';
import { Centering, Shielding, Reflecting } from '../data/metamagic.mjs';
import { WillingTarget } from '../data/willing-target.mjs';
import { AreaShape } from '../data/area-shape.mjs';
import { RiggerShock, DISORIENT_MOD, DISORIENT_TN, DISORIENT_TURNS } from '../data/rigger-shock.mjs';
import { MdfRules } from '../data/mdf-rules.mjs';
import { OrthodoxTarIC } from '../data/orthodox-tar-ic.mjs';
import { HackingPool } from '../data/hacking-pool.mjs';
import { KarmaPool } from '../data/karma-uses.mjs';
import { CombatPool } from '../data/combat-pool.mjs';
import { EdgesFlaws } from '../data/edges-flaws.mjs';   // ⚖ TODO 432
import { Collisions } from '../data/collisions.mjs';
import { Apds } from '../data/apds.mjs';
import { AttackUtility } from '../data/attack-utility.mjs';
import { OrthodoxManeuvers } from '../data/orthodox-maneuvers.mjs';
import { VehicleArmor } from '../data/vehicle-armor.mjs';
import { Movement } from '../data/movement.mjs';
import { GrenadeTiming } from '../data/grenade-timing.mjs';
import { MiniGrenade } from '../data/mini-grenade.mjs';
import { VehicleDamage } from '../data/vehicle-damage.mjs';
import { VehicleMods, vehicleStat } from '../data/vehicle-mods.mjs';
import { OffRoad } from '../data/off-road.mjs';
import { ArmorMods } from '../data/armor-mods.mjs';
import { ArmorOutfits } from '../data/armor-outfits.mjs';
import { OrthodoxCybercombat } from '../data/orthodox-cybercombat.mjs';
import { OrthodoxICOptions } from '../data/orthodox-ic-options.mjs';
import { CyberCapacity } from '../data/cyber-capacity.mjs';
import { Gyro } from '../data/gyro.mjs';
import { ShockCharges } from '../data/shock-charges.mjs';
import { ItemMods } from '../data/item-mods.mjs';
import { Misfire } from '../data/misfire.mjs';
import { InitiateAstral } from '../data/initiate-astral.mjs';
import { Geasa } from '../data/geasa.mjs';
import { Initiation } from '../data/initiation.mjs';
import { ReadyWeapon } from '../data/ready-weapon.mjs';
import { AdeptGeasa } from '../data/adept-geasa.mjs';
import { MagicalPower } from '../data/magical-power.mjs';
import { Foci } from '../data/foci.mjs';
import { AdeptLevels } from '../data/adept-levels.mjs';
import { ExtraDamage } from '../data/extra-damage.mjs';
import { ShockStun, STUN_TN, STUN_STATUS, STUN_PAGE } from '../data/shock-stun.mjs';
import { ActorRef, actorFrom, actorRef, holders, tokenRows } from '../data/actor-ref.mjs';
import { MagicLoss } from '../data/magic-loss.mjs';
import { AstralObject } from '../data/astral-object.mjs';
import { AstralCombat } from '../data/astral-combat.mjs';
import { SkillRules } from '../data/skill-rules.mjs';
import { NpcCorner } from '../data/npc-corner.mjs';
import { DumpShock } from '../data/dump-shock.mjs';
import { SR3EWallBarrier } from '../SR3EWallBarrier.js';
import { IcDamage } from '../data/ic-damage.mjs';
import { OrthodoxBlackIC } from '../data/orthodox-black-ic.mjs';
import { OrthodoxWorms } from '../data/orthodox-worms.mjs';   // TODO 441
import { OrthodoxAsist } from '../data/orthodox-asist.mjs';
import { OrthodoxMode } from '../data/orthodox-mode.mjs';
import { OrthodoxIC } from '../data/orthodox-ic.mjs';   // TODO 404 — probe, scramble, crippler, ripper, trace, the MPCP shots
import { TokenNudge } from '../data/token-nudge.mjs';   // TODO 313 — the cornered +2 (SR3 p.124)

export class SR3EActor extends Actor {

  /** @inheritdoc — see SR3EItem.migrateData for explanation */
  static migrateData(source) {
    if ( source.flags ) {
      const desc = Object.getOwnPropertyDescriptor(source.flags, "exportSource");
      if ( desc?.get ) {
        delete source.flags.exportSource;
      } else if ( desc?.value !== undefined ) {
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

  // /** @override */
  // constructor(data, context) {
  //   super(data, context);
    
  //   // Ensure system object exists
  //   if (!this.system) {
  //     this.system = {};
  //   }
  //   if (!this.system.attributes) {
  //     this.system.attributes = {};
  //   }
  //   if (!this.system.wounds) {
  //     this.system.wounds = {
  //       stun: { value: 0, max: 10 },
  //       physical: { value: 0, max: 10 },
  //       overflow: { value: 0 }
  //     };
  //   }
  // }

  /** @override */
  prepareDerivedData() {
   // Guard: If system isn't ready yet, don't proceed with data preparation.
    if (!this.system) return;

    const sys  = this.system;
    // Always ensure attributes and wounds exist on sys so writes persist
    if (!sys.attributes) sys.attributes = {};
    if (!sys.wounds)     sys.wounds     = { stun: { value: 0, max: 10 }, physical: { value: 0, max: 10 }, overflow: { value: 0 } };
    const attr = sys.attributes;
    const w    = sys.wounds;

    // FIX: Ensure attributes have value property for rolling
    this._ensureAttributeValues(attr);

    const stunVal = w.stun?.value     ?? 0;
    const physVal = w.physical?.value ?? 0;
    const rawWoundMod = -(SR3EActor._trackMod(stunVal) + SR3EActor._trackMod(physVal));
    sys.rawWoundMod   = rawWoundMod;
    sys.woundMod      = Math.min(0, rawWoundMod + (sys.stimBonus ?? 0));

    if (this.type === 'character' || this.type === 'npc') {
      this._prepareCharacter(sys, attr);
    } else if (this.type === 'vehicle') {
      this._prepareVehicle(sys, attr);
    } else if (this.type === 'host') {
      this._prepareHost(sys);
    } else if (this.type === 'ic') {
      this._prepareIC(sys);
    } else if (this.type === 'agent') {
      this._prepareAgent(sys);
    } else if (this.type === 'ward') {
      this._prepareWard(sys);
    }
  }

  _prepareWard(sys) {
    sys.maxForce = Math.max(1, sys.maxForce ?? 1);
    sys.damage   = Math.max(0, Math.min(sys.maxForce, sys.damage ?? 0));
    sys.force    = Math.max(0, sys.maxForce - sys.damage);
  }

  _prepareHost(sys) {
    if (!sys.derived) sys.derived = {};
    sys.derived.memoryAvailable = (sys.memoryTotal ?? 3000) - (sys.memoryUsed ?? 0);
    sys.derived.alertTNPenalty  = (sys.alertCount ?? 0) * 2;
    sys.derived.overwatchMax    = 10;
  }

  _prepareIC(sys) {
    if (!sys.derived) sys.derived = {};
    sys.derived.initiative = sys.rating ?? 1;
    // Orthodox SR3 (SR3 Core p.223): Blue=1d6 Green=2d6 Orange=3d6 Red=4d6
    // Defragged uses hostSecurityTier; orthodox uses linked host's orthodoxSecurityCode.
    const isOrthodox = (() => { try { return game.settings.get('The2ndChumming3e', 'matrixRuleset') === 'orthodox'; } catch { return false; } })();
    // Defragged: ten boxes like every icon (MDF p.12). Orthodox keeps its own figure.
    sys.derived.woundMax = isOrthodox ? (sys.rating ?? 1) * 2 : MdfRules.ICON_BOXES;
    if (isOrthodox) {
      const hostActor = (sys.activeHostId) ? actorFrom(sys.activeHostId) : null;
      const secCode   = hostActor?.system?.orthodoxSecurityCode ?? 'Green';
      const tierDice  = { Blue: 1, Green: 2, Orange: 3, Red: 4 };
      sys.derived.initiativeDice = tierDice[secCode] ?? 2;
    } else {
      // Matrix Defragged: tier drives dice count
      const tierDice = { Ivory: 0, Blue: 1, Green: 2, Orange: 3, Red: 4, Black: 4, Ultraviolet: 4 };
      sys.derived.initiativeDice = tierDice[sys.hostSecurityTier ?? 'Green'] ?? 2;
    }
  }

  _prepareAgent(sys) {
    if (!sys.derived) sys.derived = {};
    sys.derived.woundMax   = SR3EActor.matrixIsOrthodox() ? (sys.rating ?? 1) * 2 : MdfRules.ICON_BOXES;
    sys.derived.initiative = sys.rating ?? 1;
    const tierDice = { Ivory: 0, Blue: 1, Green: 2, Orange: 3, Red: 4, Black: 4, Ultraviolet: 4 };
    sys.derived.initiativeDice = tierDice[sys.hostSecurityTier ?? 'Green'] ?? 2;
    // Mp cost = Rating² × totalMultiplier
    const skillsMult    = (sys.additionalSkills ?? []).length;
    const utilitiesMult = (sys.utilities ?? []).reduce((s, u) => s + (u.multiplier ?? 0), 0);
    const abilitiesMult = (sys.specialAbilities ?? []).reduce((s, a) => s + (a.multiplier ?? 0), 0);
    sys.derived.totalMultiplier = 1 + skillsMult + utilitiesMult + abilitiesMult;
    sys.derived.mpCost = (sys.rating ?? 1) ** 2 * sys.derived.totalMultiplier;
  }

  /* ------------------------------------------------------------------ */
  /*  Matrix combat — shared helpers                                     */
  /* ------------------------------------------------------------------ */

  /** The world runs the Orthodox ruleset (the Defragged rules below then stay out of the way). */
  static matrixIsOrthodox() {
    try { return game.settings.get('The2ndChumming3e', 'matrixRuleset') === 'orthodox'; } catch { return false; }
  }

  // Returns the Firewall rating that acts as armor when actorId soaks matrix damage:
  //   IC   → the Security Threshold of the host it is running on, else of the host it is stocked on
  //   Agent → operator's cyberdeck Firewall, else its host's Security Threshold (MDF p.36)
  static _getMatrixFirewall(actorId) {
    const actor = actorFrom(actorId);
    if (!actor) return 0;
    const running = actor.system.activeHostId ? actorFrom(actor.system.activeHostId) : null;
    if (actor.type === 'ic') {
      if (running) return running.system.securityTierThreshold ?? 0;
      for (const host of game.actors.filter(a => a.type === 'host')) {
        if ((host.system.stockedIC ?? []).some(r => r.actorId === actorId)) {
          return host.system.securityTierThreshold ?? 0;
        }
      }
      return 0;
    }
    if (actor.type === 'agent') {
      const operatorId = actor.system.operatorActorId ?? '';
      const operator   = operatorId ? actorFrom(operatorId) : null;
      const deckId = operator?.system.equippedCyberdeck ?? '';
      const deck   = deckId ? operator.items.get(deckId) : null;
      if (deck) return deck.system?.attributes?.firewall?.base ?? 0;
      return running?.system.securityTierThreshold ?? 0;
    }
    return 0;
  }

  /* ------------------------------------------------------------------ */
  /*  Matrix combat — Decker initiates cybercombat against an IC/Agent  */
  /* ------------------------------------------------------------------ */

  _matrixTNPenalty() {
    return this._matrixDeckPenalty() + this._matrixTortoisePenalty();
  }

  _matrixDeckPenalty() {
    const deckId = this.system.equippedCyberdeck ?? '';
    if (!deckId) return 0;
    const deck  = this.items.get(deckId);
    const boxes = deck?.system?.damage?.matrixConditionMonitor?.current ?? 0;
    return MdfRules.matrixCMPenalty(boxes);   // MDF p.12: +1 at box 1, +2 at 3, +3 at 6, +4 at 10
  }

  _matrixTortoisePenalty() {
    return SR3EActor.matrixIsOrthodox() ? 0 : MdfRules.tortoisePenalty(this.system.matrixUserMode);
  }

  /** The penalty by name, for a dialog's note: "Deck damage +2, Tortoise +2". */
  _matrixPenaltyLabel() {
    const deck = this._matrixDeckPenalty(), tortoise = this._matrixTortoisePenalty();
    return [deck ? `Deck damage +${deck}` : '', tortoise ? `Tortoise +${tortoise}` : ''].filter(Boolean).join(', ');
  }

  async rollCybercombat() {
    game.sr3e.SR3EActionLedger?.begin(this);
    const targets = SR3EActor._getMatrixCombatTargets(this.id);
    if (!targets.length) {
      const hostId = this.system.activeHostId ?? '';
      if (!hostId) {
        ui.notifications.warn('Not connected to a host. Select a User Mode and host on the Matrix tab.');
      } else {
        ui.notifications.warn('No valid matrix targets on this host. Other actors must be connected to the same host (and IC must be deployed).');
      }
      return;
    }

    let atk = await SR3EActor._buildCCParticipant(this, { attacking: true });
    if (!atk) return false;   // defaulting cancelled
    const askLevel = atk.utility && !atk.utility.stated;
    let level = null;
    const mcmPenalty = this._matrixTNPenalty?.() ?? 0;
    const mcmNote = mcmPenalty > 0
      ? `<p style="margin:0 0 8px;font-size:11px;color:var(--sr-red)">⚠ ${this._matrixPenaltyLabel()} TN on all matrix rolls</p>`
      : '';

    const targetOptions = targets.map(a => {
      const typeTag = a.type === 'agent' ? 'Agent' : a.type === 'ic' ? 'IC' : a.type.toUpperCase();
      const rtgTag  = (a.type === 'ic' || a.type === 'agent') ? ` (Rating ${a.system.rating ?? 1})` : '';
      const vrTag   = a.system.matrixUserMode ? ` [${a.system.matrixUserMode}]` : '';
      return `<option value="${a.id}">${a.name} [${typeTag}]${rtgTag}${vrTag}</option>`;
    }).join('');

    let targetId  = null;
    let confirmed = false;

    await foundry.applications.api.DialogV2.wait({
      window: { title: `${this.name}: Cybercombat` },
      content: `
        <div style="padding:8px 0">
          ${mcmNote}
          <p style="margin:0 0 8px;font-size:12px;color:var(--color-text-dark-secondary)">
            ${atk.skillName} &nbsp;|&nbsp; Damage: <strong>${atk.damageCode}${atk.biofeedback ? ' Biofeedback' : ''}</strong>
          </p>
          <label style="display:block">
            Target:
            <select id="cc-target" style="width:100%;margin-top:4px">${targetOptions}</select>
          </label>
          ${askLevel ? AttackUtility.levelSelectHtml('cc-level', atk.utility.name) : ''}
        </div>`,
      buttons: [
        {
          label: 'Confirm',
          action: 'confirm',
          default: true,
          callback: (_e, _b, dlg) => {
            targetId  = dlg.element.querySelector('#cc-target')?.value ?? null;
            level     = dlg.element.querySelector('#cc-level')?.value ?? null;
            confirmed = true;
          },
        },
        { label: 'Cancel', action: 'cancel' },
      ],
    });
    if (!confirmed || !targetId) return false;
    game.sr3e.SR3EActionLedger?.charge(this, 'matrixAction', 'Cybercombat');   // All Matrix actions are Complex — MDF p.8 (warn only)

    const defActor = actorFrom(targetId);
    if (!defActor) return;

    const def = await SR3EActor._buildCCParticipant(defActor);
    if (!def) return false;   // defaulting cancelled
    atk = SR3EActor._applyUtilityLevel(atk, level);

    await SR3EActor.postCybercombatCard({
      attackerActorId:  actorRef(this),
      defenderActorId:  targetId,

      atkLabel:         atk.label,
      atkSkillName:     atk.skillName,
      atkSkillDice:     atk.skillDice,
      atkHackPoolAvail: atk.hackPoolAvail,
      atkTN:            atk.tn,
      atkDamageCode:    atk.damageCode,
      atkDamageBase:    atk.damageBase,
      atkBiofeedback:   !!atk.biofeedback,
      atkFirewall:      atk.firewall,
      atkSoakPool:      atk.soakPool,
      atkUserMode:      atk.userMode,

      defLabel:         def.label,
      defSkillName:     def.skillName,
      defSkillDice:     def.skillDice,
      defHackPoolAvail: def.hackPoolAvail,
      defTN:            def.tn,
      defDamageCode:    def.damageCode,
      defDamageBase:    def.damageBase,
      defFirewall:      def.firewall,
      defSoakPool:      def.soakPool,
      defUserMode:      def.userMode,
      defBiofeedback:   !!def.biofeedback,
      defLevelAssumed:  !!def.utility && !def.utility.stated,

      attackerProgramId:       atk.programId,
      attackerOperatorActorId: atk.operatorActorId,
    });
  }

  /* ------------------------------------------------------------------ */
  /*  Matrix combat — host-based target resolution                        */
  /* ------------------------------------------------------------------ */

  static _getMatrixCombatTargets(actorId) {
    const actor = actorFrom(actorId);
    if (!actor) return [];
    const hostId = actor.system.activeHostId ?? '';
    if (!hostId) return [];

    return game.actors.filter(a => {
      if (a.id === actor.id) return false;
      // Deployed IC bypass the template filter — deployment is an explicit GM action
      if (a.type === 'ic') return (a.system.activeHostId ?? '') === hostId && (a.system.deployed ?? false);
      // All other types: respect the template flag
      if (!game.sr3e.isLiveActor(a)) return false;
      if (a.type === 'agent')
        return (a.system.activeHostId ?? '') === hostId;
      if (a.type === 'character' || a.type === 'npc')
        return (a.system.activeHostId ?? '') === hostId && !!(a.system.matrixUserMode ?? '');
      return false;
    });
  }

  /**
   * One side of a cybercombat card. `attacking` adds the decker's own wound modifier — SR3 p.125:
   * the Injury Modifier "applies to nearly all Success Tests … except those for resisting or avoiding
   * damage", so the attack takes it and the defence (avoiding the hit) does not.
   */
  static async _buildCCParticipant(actor, { attacking = false } = {}) {
    const sys = actor.system;

    if (actor.type === 'ic') {
      const rating   = sys.rating ?? 1;
      // Blank damage: the stat block's (MDF pp.40-44), else the (Rating)L every agent has (p.36).
      const dmgCode  = sys.damage?.trim() || IcDamage.forType(sys.icType, rating)?.damage || `${rating}L`;
      const tn       = SR3EActor.matrixIsOrthodox() ? 4 : MdfRules.iconTN(sys.woundValue);
      const firewall = SR3EActor._getMatrixFirewall(actor.id);
      return {
        label: 'IC', skillName: `Cybercombat (Rating ${rating})`,
        skillDice: rating, hackPoolAvail: 0, tn,
        damageCode: dmgCode, damageBase: SR3EItem.parseDamageCode(dmgCode),
        firewall, soakPool: rating, userMode: '',
        programId: null, operatorActorId: null,
      };
    }

    if (actor.type === 'agent') {
      const rating    = sys.rating ?? 1;
      const firewall  = SR3EActor._getMatrixFirewall(actor.id);
      const opId      = sys.operatorActorId ?? '';
      const operator  = opId ? actorFrom(opId) : null;
      // Only an Attack utility does damage (MDF pp.29-30); the agent's own, its (Rating)L, or a better shared one (p.36).
      const util    = AttackUtility.forAgent(rating, sys.utilities, AttackUtility.best(operator?.items));
      const dmgCode = `${util.rating}${util.level}`;
      const tn      = SR3EActor.matrixIsOrthodox() ? 4 : MdfRules.iconTN(sys.woundValue);

      return {
        label: 'Agent', skillName: `Cybercombat (Rating ${rating})`,
        skillDice: rating, hackPoolAvail: 0, tn,
        damageCode: dmgCode, damageBase: SR3EItem.parseDamageCode(dmgCode),
        firewall, soakPool: rating, userMode: '',
        programId: util.item.id ?? null, operatorActorId: opId || null,
        utility: SR3EActor._utilityInfo(util),
        biofeedback: !!util.biofeedback,
      };
    }

    // character / npc (decker)
    const ccSkill      = actor.items.find(i => i.type === 'skill' && i.name.toLowerCase().includes('cybercombat'));
    const isDefaulting = !ccSkill;
    const d            = sys.derived ?? {};
    const mcmPenalty   = actor._matrixTNPenalty?.() ?? 0;
    const deckId       = sys.equippedCyberdeck ?? '';
    const deck         = deckId ? actor.items.get(deckId) : null;

    let ccRating, hackPoolAvail, skillName, defTnMod = 0;
    if (isDefaulting) {
      // SR3 Default Table — let the user choose specialization / skill / attribute.
      const def = await game.sr3e.SR3EItem.promptDefaultChoice(actor, {
        linkedAttr: 'intelligence',
        title:      `Defaulting — ${actor.name}`,
        message:    `${actor.name} has no <strong>Cybercombat</strong> skill — choose how to default:`,
      });
      if (!def) return null;   // cancelled
      ccRating      = def.pool;
      defTnMod      = def.tnMod;
      hackPoolAvail = Math.min(d.availableHackingPool ?? d.hackingPool ?? 0, def.poolCap);
      skillName     = def.label;
    } else {
      ccRating      = ccSkill.system.rating ?? 0;
      hackPoolAvail = d.availableHackingPool ?? d.hackingPool ?? 0;
      skillName     = `Cybercombat ${ccRating}`;
    }

    const deckMpcp     = deck?.system?.attributes?.mpcp?.base ?? ccRating;
    const deckFirewall = deck?.system?.attributes?.firewall?.base ?? 0;
    // Only an Attack utility does damage, at the level it was bought at (MDF pp.29-30).
    const util         = AttackUtility.best(actor.items);
    const dmgCode      = util ? `${util.rating}${util.level}` : `${deckMpcp}L`;

    return {
      label: 'Decker', skillName,
      skillDice: ccRating, hackPoolAvail, tn: 4 + mcmPenalty + defTnMod + (attacking ? SR3EActor.woundTN(actor) : 0) + SR3EActor.standingTN(actor),
      damageCode: dmgCode, damageBase: SR3EItem.parseDamageCode(dmgCode),
      firewall: deckFirewall, soakPool: deckMpcp, userMode: sys.matrixUserMode ?? '',
      programId: util?.item.id ?? null, operatorActorId: null,
      utility: SR3EActor._utilityInfo(util),
      biofeedback: !!util?.biofeedback,
    };
  }

  /** What an attack dialog needs to know of the Attack utility in use. */
  static _utilityInfo(util) {
    return util ? { name: util.item.name, rating: util.rating, level: util.level, stated: util.stated } : null;
  }

  /** The level the player picked for an Attack utility that states none, applied to the corner built for it. */
  static _applyUtilityLevel(atk, level) {
    if (!atk.utility || atk.utility.stated || !level) return atk;
    const damageCode = `${atk.utility.rating}${level}`;
    return { ...atk, damageCode, damageBase: SR3EItem.parseDamageCode(damageCode) };
  }

  /* ------------------------------------------------------------------ */
  /*  Matrix combat — Cybercombat boxing card                            */
  /* ------------------------------------------------------------------ */

  static async postCybercombatCard(ctx) {
    const atk = actorFrom(ctx.attackerActorId);
    const def = actorFrom(ctx.defenderActorId);
    if (!atk || !def) return;

    const payload = JSON.stringify(ctx).replace(/'/g, '&#39;');

    const _vrBadge = (mode) => {
      if (!mode) return '';
      const map = {
        'VR-Hot':  { label: 'VR-Hot',  color: 'var(--sr-red)' },
        'VR-Cold': { label: 'VR-Cold', color: 'var(--sr-accent)' },
        'AR':      { label: 'AR',       color: 'var(--sr-green)' },
        'TRM':     { label: 'Tortoise', color: 'var(--sr-muted)' },
      };
      const m = map[mode];
      if (!m) return '';
      return `<span style="font-size:10px;font-weight:600;color:${m.color};margin-left:4px">[${m.label}]</span>`;
    };

    const _corner = (name, label, skillName, skillDice, hackPoolAvail, tn, damageCode, firewall, soakPool, userMode,
                     skillClass, poolClass, tnClass, dmgClass, role, owner, note = '') => `
      <div class="sr-melee-corner"
           data-corner-role="${role}" data-corner-owner="${owner ?? ''}" data-corner-label="${name}">
        <div class="sr-melee-name">${name} <span style="font-size:11px;color:var(--sr-muted)">[${label}]</span>${_vrBadge(userMode)}</div>
        <div class="sr-melee-skill">${skillName}</div>
        <div class="sr-melee-field-row">
          <span>Damage:</span>
          <div><input type="text" class="${dmgClass}" value="${damageCode}" style="width:55px"/></div>
        </div>
        <div class="sr-melee-field-row">
          <span>Skill:</span>
          <div style="display:flex;align-items:center;gap:4px">
            <input type="number" class="${skillClass}" value="${skillDice}" min="1" max="30" style="width:40px"/>
          </div>
        </div>
        <div class="sr-melee-field-row">
          <span>Pool:</span>
          <div style="display:flex;align-items:center;gap:4px">
            <input type="number" class="${poolClass}" value="0" min="0" max="${hackPoolAvail}" style="width:40px"/>
            <span>/ ${hackPoolAvail}</span>
          </div>
        </div>
        <div class="sr-melee-field-row">
          <span>TN:</span>
          <div>
            <input type="number" class="${tnClass}" value="${tn}" min="2" max="30" style="width:40px"/>
          </div>
        </div>
        <div style="font-size:10px;color:var(--sr-muted);margin-top:4px">
          Firewall: ${firewall} &nbsp;·&nbsp; Soak pool: ${soakPool}
        </div>
        ${note ? `<div style="font-size:10px;color:var(--sr-amber)">${note}</div>` : ''}
      </div>`;

    await ChatMessage.create({
      speaker: { alias: 'Matrix Combat' },
      content: `
        <div class="sr-roll-card sr-melee-card" data-twocorner="cybercombat">
          <div class="sr-roll-header">💻 CYBERCOMBAT — ${atk.name} vs ${def.name}</div>
          <div class="sr-melee-boxing">
            ${_corner(atk.name, ctx.atkLabel, ctx.atkSkillName, ctx.atkSkillDice, ctx.atkHackPoolAvail, ctx.atkTN,
                      ctx.atkDamageCode, ctx.atkFirewall, ctx.atkSoakPool, ctx.atkUserMode ?? '',
                      'sr-cc-atk-skill', 'sr-cc-atk-pool', 'sr-cc-atk-tn', 'sr-cc-atk-dmg',
                      'attacker', ctx.attackerActorId)}
            <div class="sr-melee-vs">VS</div>
            ${_corner(def.name, ctx.defLabel, ctx.defSkillName, ctx.defSkillDice, ctx.defHackPoolAvail, ctx.defTN,
                      ctx.defDamageCode, ctx.defFirewall, ctx.defSoakPool, ctx.defUserMode ?? '',
                      'sr-cc-def-skill', 'sr-cc-def-pool', 'sr-cc-def-tn', 'sr-cc-def-dmg',
                      'defender', ctx.defenderActorId,
                      ctx.defLevelAssumed ? '⚠ Attack utility states no level: Light assumed. Edit Damage if it was bought higher (MDF pp.29-30).' : '')}
          </div>
          ${SR3EActor.cornerActions(payload, [
            { role: 'attacker', label: atk.name, owner: ctx.attackerActorId },
            { role: 'defender', label: def.name, owner: ctx.defenderActorId },
          ])}
        </div>`,
      style: CONST.CHAT_MESSAGE_STYLES.ROLL,
    });
  }

  static async handleCybercombatRoll(btn, shiftKey = false) {
    const ctx  = JSON.parse(btn.dataset.payload);
    const card = btn.closest('.sr-melee-card');

    btn.disabled    = true;
    btn.textContent = '⏳ Rolling…';

    // Each side's own submission first, this card's DOM only as a fallback (TODO 24).
    const sub = SR3EActor.meleeSubmissions(btn);
    const f   = (role, cls) => SR3EActor.cornerField(sub, role, cls, card);

    const atkSkillDice = parseInt(f('attacker', 'sr-cc-atk-skill')) || ctx.atkSkillDice || 1;
    const defSkillDice = parseInt(f('defender', 'sr-cc-def-skill')) || ctx.defSkillDice || 1;
    const atkHackPool  = parseInt(f('attacker', 'sr-cc-atk-pool'))  || 0;
    const defHackPool  = parseInt(f('defender', 'sr-cc-def-pool'))  || 0;
    const atkTN        = SR3EActor.cornerTN(f('attacker', 'sr-cc-atk-tn'), ctx.atkTN);
    const defTN        = SR3EActor.cornerTN(f('defender', 'sr-cc-def-tn'), ctx.defTN);
    const atkDmgCode   = String(f('attacker', 'sr-cc-atk-dmg') ?? '').trim() || ctx.atkDamageCode;
    const defDmgCode   = String(f('defender', 'sr-cc-def-dmg') ?? '').trim() || ctx.defDamageCode;
    const atkDmgBase   = SR3EItem.parseDamageCode(atkDmgCode) ?? ctx.atkDamageBase;
    const defDmgBase   = SR3EItem.parseDamageCode(defDmgCode) ?? ctx.defDamageBase;

    const atkActor = actorFrom(ctx.attackerActorId);
    const defActor = actorFrom(ctx.defenderActorId);
    if (!atkActor || !defActor) return;

    /**
     * Charge Hacking Pool, and roll only what was actually paid for.
     *
     * ⚠ Three separate bugs lived here, and each one favoured the same side.
     *
     * 1. **The defender was never charged at all.** Only the attacker's pool was spent, so
     *    a defending decker drew free Hacking Pool dice every exchange, for ever. Same
     *    family as TODO 43.
     * 2. **Over-allocation rolled free dice.** The pool was built from the raw field while
     *    the spend was clamped to what the actor had, so typing 99 rolled 99 and paid for
     *    whatever was available.
     * 3. **The write bypassed the GM.** It was a bare `actor.update`, but resolution runs on
     *    whichever client completed the pair — routinely NOT the owner of the other side.
     *    `spendHackingPool` goes through `sr3e.pool.spend`, exactly as `spendCombatPool`
     *    does for melee, and is queued per-actor so two cards cannot race.
     *
     * IC and agents have no Hacking Pool (`hackPoolAvail` 0), so they simply spend nothing.
     */
    const _spend = async (actor, want) => {
      if (want <= 0) return 0;
      if (actor.type !== 'character' && actor.type !== 'npc') return 0;
      return await actor.spendHackingPool(want);   // returns what was ACTUALLY deducted
    };
    const atkSpent = await _spend(atkActor, atkHackPool);
    const defSpent = await _spend(defActor, defHackPool);

    const atkPool = Math.max(1, atkSkillDice + atkSpent);
    const defPool = Math.max(1, defSkillDice + defSpent);

    // The dice come first: a cancelled typed roll must not have degraded anything.
    const physical = SR3EActor.physicalMode(shiftKey);
    const atkRoll  = await SR3EActor.firstDice(atkActor, atkPool, atkTN, { physical, label: `💻 ${atkActor.name} attacks` });
    if (!atkRoll) return false;
    const defRoll  = await SR3EActor.firstDice(defActor, defPool, defTN, { physical, label: `💻 ${defActor.name} defends` });
    if (!defRoll) return false;

    // Program degradation — attacker's program (may be on operator's deck if agent)
    if (ctx.attackerProgramId) {
      const progOwner = ctx.attackerOperatorActorId
        ? actorFrom(ctx.attackerOperatorActorId)
        : atkActor;
      const prog = progOwner?.items.get(ctx.attackerProgramId);
      if (prog?.system?.degradable) {
        const effR     = (prog.system.currentRating ?? 0) > 0 ? prog.system.currentRating : prog.system.rating;
        const progName = prog.name;
        if (effR <= 1) {
          await prog.delete();
          await ChatMessage.create({
            content: `
              <div class="sr-roll-card">
                <div class="sr-roll-header" style="color:var(--sr-red)">💻 Program Crash — ${progName}</div>
                <div class="sr-roll-result">${progName} (Rating ${effR}) degraded to 0 — crashed and removed from ${progOwner.name}'s deck.</div>
              </div>`,
            style: CONST.CHAT_MESSAGE_STYLES.OTHER,
          });
        } else {
          await prog.update({ 'system.currentRating': effR - 1 });
          await ChatMessage.create({
            content: `
              <div class="sr-roll-card">
                <div class="sr-roll-header" style="color:var(--sr-amber)">💻 Program Degraded — ${progName}</div>
                <div class="sr-roll-result">${progName} degraded: Rating ${effR} → ${effR - 1} (on ${progOwner.name}'s deck)</div>
              </div>`,
            style: CONST.CHAT_MESSAGE_STYLES.OTHER,
          });
        }
      }
    }

    const { dice: atkDice, ones: atkOnes, glitch: atkGlitch } = atkRoll;
    const { dice: defDice, ones: defOnes, glitch: defGlitch } = defRoll;

    const ccCtx = {
      ...ctx,
      atkPool, atkTN, defPool, defTN,
      atkDamageCode: atkDmgCode, atkDamageBase: atkDmgBase,
      defDamageCode: defDmgCode, defDamageBase: defDmgBase,
    };
    // F4 — at TN 7+ (a System Rating of 7 is ordinary) the result waits for the explosions.
    const opposed = await SR3EActor._openOpposed('cybercombat', ccCtx, atkDice, defDice,
      { atkName: atkActor.name, defName: defActor.name, physicalDice: physical });

    // Post wave cards for both sides
    await atkActor._postWaveCard({
      actorId: ctx.attackerActorId,
      label:   `💻 ${atkActor.name} attacks`,
      tn: atkTN, pool: atkPool, wave: 0, physicalDice: physical,
      dice: atkDice,
      physicalSuccesses: physical ? atkRoll.successes : undefined, ones: atkOnes, glitch: atkGlitch,
      isWeaponRoll: false, isMeleeAtk: true, meleeCtx: null,
      opposed: opposed?.atk ?? null,
    });
    await defActor._postWaveCard({
      actorId: ctx.defenderActorId,
      label:   `💻 ${defActor.name} defends`,
      tn: defTN, pool: defPool, wave: 0, physicalDice: physical,
      dice: defDice,
      physicalSuccesses: physical ? defRoll.successes : undefined, ones: defOnes, glitch: defGlitch,
      isWeaponRoll: false, isMeleeDef: true, meleeCtx: null,
      opposed: opposed?.def ?? null,
    });

    // Post result — now only if nothing explodes; otherwise the ⏳ card posts it (F4).
    if (!opposed) await SR3EActor._postCCResult(ccCtx, atkDice, defDice);
  }

  /**
   * A Biofeedback hit on a decker (MDF p.26, TODO 292): Stun or Physical by user mode (p.27 — Tortoise and AR immune),
   * resisted with **Willpower, no armour** (the maintainer, 2026-11-30, as dumpshock, TODO 201). Biofeedback Filtering
   * mitigates it (p.26) — named for the GM, never applied. Offered, never applied: the standard soak card.
   */
  static _biofeedbackSoakHtml(loser, winner, staged, track, rawDamage) {
    if (track === 'immune') {
      return `<div class="sr-staging-result">🛡 ${loser?.name ?? 'The user'} is in ${loser?.system?.matrixUserMode || 'a meat-world mode'}: immune to Biofeedback (MDF p.27).</div>`;
    }
    const soakCtx = JSON.stringify({
      attackerActorId: actorRef(winner) ?? null,
      targetActorId:   actorRef(loser),
      isMelee:         false,
      stagedPower:     staged.power,
      stagedLevel:     staged.level,
      isStun:          track === 'stun',
      rawDamage,
      resistAttr:      'willpower',
      noArmor:         true,
      noArmorNote:     'Biofeedback: no armour applies (MDF p.26); Biofeedback Filtering mitigates it',
      noKnockdown:     true,
    }).replace(/'/g, '&#39;');
    return `
      <div class="sr-soak-action">
        <button class="sr-soak-btn" data-payload='${soakCtx}'>🛡 ${loser.name}: Resist Biofeedback (Willpower)</button>
      </div>`;
  }

  /** Biofeedback bypasses the icon to hurt its user (MDF p.30); IC and agents have none, and no rule says what else happens. */
  static _biofeedbackNoUserHtml(icon) {
    return `<div class="sr-staging-result">⚠ Biofeedback damages the user, not the icon (MDF p.30): ${icon?.name ?? 'the IC'} has no user, so there is nothing to resist. GM's call.</div>`;
  }

  static async _postCCResult(ctx, atkDice, defDice) {
    const atkHits = atkDice.filter(d => d.success).length;
    const defHits = defDice.filter(d => d.success).length;
    const net     = Math.abs(atkHits - defHits);

    const atkActor = actorFrom(ctx.attackerActorId);
    const defActor = actorFrom(ctx.defenderActorId);

    let resultHtml;

    if (atkHits === defHits) {
      resultHtml = `
        <div class="sr-melee-result sr-melee-tie">
          🤝 Tie! ${atkHits} vs ${defHits} — no damage dealt.
        </div>`;
    } else {
      const atkWins = atkHits > defHits;
      const winner  = atkWins ? atkActor : defActor;
      const loser   = atkWins ? defActor : atkActor;

      const winnerDmgBase = atkWins ? ctx.atkDamageBase : ctx.defDamageBase;
      const winnerDmgCode = atkWins ? ctx.atkDamageCode : ctx.defDamageCode;
      const loserFirewall = atkWins ? (ctx.defFirewall ?? 0) : (ctx.atkFirewall ?? 0);
      const loserSoakPool = atkWins ? (ctx.defSoakPool ?? 1) : (ctx.atkSoakPool ?? 1);

      const staged     = SR3EItem.stageDamage(winnerDmgBase, net);
      const isVRHot    = (loser?.system?.matrixUserMode ?? '') === 'VR-Hot';
      const isStun     = staged.isStun && !isVRHot;
      // Cybercombat's Attack deals Overload (MDF p.26) — the Matrix Condition Monitor, not Stun or Physical. Only a
      // Biofeedback attack (Ripper, Sparky) reaches the user's own track, by user mode (TODO 292).
      const isBio      = !!(atkWins ? ctx.atkBiofeedback : ctx.defBiofeedback);
      const bioTrack   = isBio && !['ic', 'agent'].includes(loser?.type) ? IcDamage.biofeedbackTrack(loser?.system?.matrixUserMode) : null;   // an IC or agent has no user to hurt (MDF p.30)
      const trackLabel = isBio ? (bioTrack === 'physical' ? 'Physical Biofeedback' : bioTrack === 'stun' ? 'Stun Biofeedback' : 'Biofeedback')
        : 'Overload';

      const stagingHtml = `
        <div class="sr-staging-result">
          💻 ${atkWins ? '⚔ Attacker' : '🛡 Defender'} wins! ${atkHits} vs ${defHits} (net ${net}):
          ${winnerDmgCode} → <strong>${staged.power}${staged.level} ${trackLabel}</strong>
          ${isBio && isVRHot ? '<span style="color:var(--sr-red);font-size:11px"> (VR-Hot: Physical)</span>' : ''}
        </div>`;

      const loserIsIC = loser?.type === 'ic' || loser?.type === 'agent';
      let soakBtn;
      if (isBio && loserIsIC) {
        soakBtn = SR3EActor._biofeedbackNoUserHtml(loser);
      } else if (isBio) {
        soakBtn = SR3EActor._biofeedbackSoakHtml(loser, winner, staged, bioTrack, winnerDmgCode);
      } else if (loserIsIC) {
        const resistCtx = JSON.stringify({
          icActorId:      actorRef(loser),
          stagedPower:    staged.power,
          stagedLevel:    staged.level,
          isStun:         staged.isStun,
          rawDamage:      winnerDmgCode,
          firewallRating: loserFirewall,
        }).replace(/'/g, '&#39;');
        soakBtn = `
          <div class="sr-soak-action">
            <button class="sr-matrix-ic-resist-btn" data-payload='${resistCtx}'>
              💻 ${loser.name}: Resist Matrix Damage (Rating ${loserSoakPool})
            </button>
          </div>`;
      } else {
        const resistCtx = JSON.stringify({
          deckerActorId:  actorRef(loser),
          icActorId:      actorRef(winner) ?? '',
          stagedPower:    staged.power,
          stagedLevel:    staged.level,
          isStun,
          rawDamage:      winnerDmgCode,
          deckerMPCP:     loserSoakPool,
          firewallRating: loserFirewall,
        }).replace(/'/g, '&#39;');
        soakBtn = `
          <div class="sr-soak-action">
            <button class="sr-matrix-decker-resist-btn" data-payload='${resistCtx}'>
              🛡 ${loser.name}: Resist Matrix Damage (MPCP ${loserSoakPool})
            </button>
          </div>`;
      }

      resultHtml = stagingHtml + soakBtn;
    }

    await ChatMessage.create({
      speaker: { alias: 'Matrix Combat' },
      content: `
        <div class="sr-roll-card">
          <div class="sr-roll-header">💻 Cybercombat Result — ${atkActor?.name ?? 'Attacker'} vs ${defActor?.name ?? 'Defender'}</div>
          ${resultHtml}
        </div>`,
      style: CONST.CHAT_MESSAGE_STYLES.ROLL,
    });
  }

  /* ------------------------------------------------------------------ */
  /*  Matrix combat — Roll a program from the matrix tab                 */
  /* ------------------------------------------------------------------ */

  async rollProgram(item, options = {}) {
    const sys = this.system;
    const d   = sys.derived ?? {};

    const ccSkill       = this.items.find(i => i.type === 'skill' && i.name.toLowerCase().includes('cybercombat'));
    const isDefaulting  = !ccSkill;
    const mcmPenalty    = this._matrixTNPenalty();

    // SR3 Default Table — choose how to default before building the dialog.
    let ccRating, availHackPool, defTnMod = 0, ccNote = '';
    if (isDefaulting) {
      const def = await game.sr3e.SR3EItem.promptDefaultChoice(this, {
        linkedAttr: 'intelligence',
        title:      `Defaulting — ${this.name}`,
        message:    `${this.name} has no <strong>Cybercombat</strong> skill — choose how to default:`,
      });
      if (!def) return;   // cancelled
      ccRating      = def.pool;
      defTnMod      = def.tnMod;
      availHackPool = Math.min(d.availableHackingPool ?? d.hackingPool ?? 0, def.poolCap);
      ccNote        = ` <span style="color:var(--sr-amber)">(${def.label})</span>`;
    } else {
      ccRating      = ccSkill.system.rating ?? 0;
      availHackPool = d.availableHackingPool ?? d.hackingPool ?? 0;
    }

    const category    = (item.system.category ?? '').toLowerCase();
    // Only an Attack utility attacks (MDF pp.29-30): Browse, Exploit and the other Offensive programs lower target numbers.
    const utility     = AttackUtility.read(item);
    const isOffensive = !!utility;
    const askLevel    = !!utility && !utility.stated;
    const utilRating  = Math.max(1, AttackUtility.rating(item.system));
    let level         = utility?.level ?? null;

    const _combatIds = game.combat?.combatants.size
      ? new Set(game.combat.combatants.contents.map(c => c.actorId).filter(Boolean))
      : null;
    const icActors   = isOffensive ? game.actors.filter(a => a.type === 'ic' && game.sr3e.isLiveActor(a) && (!_combatIds || _combatIds.has(a.id))) : [];
    const hostActors = game.actors.filter(a => a.type === 'host' && game.sr3e.isLiveActor(a));

    // An attack is cybercombat: base TN 4 (MDF p.26), and an Alert raises only tests on the Hacking skill (MDF p.25).
    const firstAlertPenalty = !utility && hostActors.length ? (hostActors[0]?.system?.derived?.alertTNPenalty ?? 0) : 0;
    const defaultTN = AttackUtility.baseTN(utility) + mcmPenalty + firstAlertPenalty + defTnMod;   // defaulting TN modifier baked in
    const tnLabel   = isOffensive ? 'cybercombat, base 4' : 'System Rating / Threshold';

    const icOptions = isOffensive && icActors.length
      ? icActors.map(a => `<option value="${a.id}">${a.name} (Rating ${a.system.rating ?? 1}, Sys ${a.system.systemRating ?? 6})</option>`).join('')
      : '';
    const hostOptions = hostActors.length
      ? `<option value="">— none —</option>` + hostActors.map(a => {
          const ap = a.system?.derived?.alertTNPenalty ?? 0;
          return `<option value="${a.id}">${a.name} (Tier: ${a.system.securityTierName ?? '?'}, Threshold: ${a.system.securityTierThreshold ?? 0}${ap > 0 ? `, Alert +${ap}TN` : ''})</option>`;
        }).join('')
      : null;
    const mcmNote = mcmPenalty > 0
      ? `<p style="margin:0 0 8px;font-size:11px;color:var(--sr-red)">⚠ ${this._matrixPenaltyLabel()} TN included in default TN</p>`
      : '';
    const alertNote = firstAlertPenalty > 0
      ? `<p style="margin:0 0 8px;font-size:11px;color:var(--sr-amber)">⚠ Host alert: +${firstAlertPenalty} TN included in default TN</p>`
      : '';

    let hackPoolDice = 0;
    let tn           = defaultTN;
    let targetId     = null;
    let hostActorId  = null;
    let confirmed    = false;

    await foundry.applications.api.DialogV2.wait({
      window: { title: `${item.name}: Roll Program` },
      content: `
        <div style="padding:8px 0">
          ${mcmNote}${alertNote}
          <p style="margin:0 0 8px;font-size:12px;color:var(--color-text-dark-secondary)">
            ${item.name} [${item.system.category || item.system.type || '?'}] Rating ${item.system.rating ?? 0}
          </p>
          <p style="margin:0 0 8px;font-size:12px;color:var(--color-text-dark-secondary)">
            Cybercombat: <strong>${ccRating}</strong>${ccNote} &nbsp;|&nbsp; Hacking Pool: <strong>${availHackPool}</strong>
          </p>
          ${isOffensive && icOptions ? `
          <label style="display:block;margin-bottom:8px">
            Target IC:
            <select id="prog-target" style="width:100%;margin-top:4px">${icOptions}</select>
          </label>` : ''}
          ${utility ? `<p style="margin:0 0 8px;font-size:12px">Attack utility: <strong>${utilRating}${askLevel ? '' : utility.level} ${utility.biofeedback ? 'Biofeedback' : 'Overload'}</strong></p>` : ''}
          ${askLevel ? `<div style="margin-bottom:8px">${AttackUtility.levelSelectHtml('prog-level', item.name)}</div>` : ''}
          <label style="display:block;margin-bottom:8px">
            Allocate Hacking Pool (0–${availHackPool}):
            <input type="number" id="prog-pool" value="0" min="0" max="${availHackPool}" style="width:60px;margin-left:4px">
          </label>
          <label style="display:block;margin-bottom:8px">
            TN (${tnLabel}):
            <input type="number" id="prog-tn" value="${defaultTN}" min="2" style="width:60px;margin-left:4px">
          </label>
          ${hostOptions ? `
          <label style="display:block">
            Host (for Overwatch tracking):
            <select id="prog-host" style="width:100%;margin-top:4px">${hostOptions}</select>
          </label>` : ''}
        </div>`,
      buttons: [
        {
          label: 'Roll',
          action: 'confirm',
          default: true,
          callback: (_e, _b, dlg) => {
            hackPoolDice = Math.min(availHackPool, parseInt(dlg.element.querySelector('#prog-pool')?.value) || 0);
            tn           = parseInt(dlg.element.querySelector('#prog-tn')?.value) || defaultTN;
            targetId     = dlg.element.querySelector('#prog-target')?.value || null;
            level        = dlg.element.querySelector('#prog-level')?.value || level;
            hostActorId  = dlg.element.querySelector('#prog-host')?.value   || null;
            confirmed    = true;
          },
        },
        { label: 'Cancel', action: 'cancel' },
      ],
    });
    if (!confirmed) return;

    // Roll what the pool granted — spendHackingPool clamps, and discarding its return
    // rolled dice that were never paid for. See handleMeleeRoll.
    const ccSpent = hackPoolDice > 0 ? await this.spendHackingPool(hackPoolDice) : 0;
    if (ccSpent !== hackPoolDice) {
      ui.notifications.warn(`${this.name}: only ${ccSpent} of ${hackPoolDice} Hacking Pool dice were available.`);
    }
    const pool = ccRating + ccSpent;
    if (pool < 1) { ui.notifications.warn(`${item.name}: roll pool is 0.`); return; }

    const hostActor       = hostActorId ? actorFrom(hostActorId) : null;
    const securityThreshold = hostActor?.system?.securityTierThreshold ?? 0;

    // An Attack utility: Power = its rating, at the level it was bought at. No other program has a Damage Code.
    const damageCode = utility ? `${utilRating}${level}` : '';
    const damageBase = utility ? SR3EItem.parseDamageCode(damageCode) : null;

    const label = `${this.name}: ${item.name} (Rating ${item.system.rating ?? 0})`;
    await this.rollPool(pool, tn, label, {
      isProgramRoll:  true,
      programContext: {
        actorId:           actorRef(this),
        itemId:            item.id,
        category,
        isOffensive,
        tn,
        targetActorId:     isOffensive ? (targetId ?? null) : null,
        hostActorId:       hostActorId ?? null,
        securityThreshold,
        damageCode,
        damageBase,
        biofeedback:       !!utility?.biofeedback,
      },
      ...(options.physicalDice ? { physicalDice: true } : {}),
    });
  }

  /* ------------------------------------------------------------------ */
  /*  Matrix — General hacking action (3-step threshold check)           */
  /* ------------------------------------------------------------------ */

  async rollHackingAction() {
    game.sr3e.SR3EActionLedger?.begin(this);
    const sys = this.system;
    const d   = sys.derived ?? {};

    const hackSkill = this.items.find(i => i.type === 'skill' && /hacking/i.test(i.name));   // Computer only by default (MDF p.11)
    const isDefaulting   = !hackSkill;
    const mcmPenalty     = this._matrixTNPenalty();
    const mcmNote        = mcmPenalty > 0
      ? `<p style="margin:0 0 8px;font-size:11px;color:var(--sr-red)">⚠ ${this._matrixPenaltyLabel()} TN included in default TN</p>`
      : '';

    const hostActors = game.actors.filter(a => a.type === 'host' && game.sr3e.isLiveActor(a));

    // If actor is already connected to a host, use it without prompting for selection
    const activeHostId   = sys.activeHostId ?? '';
    const connectedHost  = activeHostId ? actorFrom(activeHostId) : null;
    const isConnected    = !!connectedHost;

    if (!isConnected && !hostActors.length) {
      ui.notifications.warn('No host actors found. Create a host actor first.');
      return;
    }

    // SR3 Default Table — choose how to default before building the dialog.
    let hackRating, availHackPool, defTnMod = 0, hackNote = '';
    if (isDefaulting) {
      const def = await game.sr3e.SR3EItem.promptDefaultChoice(this, {
        linkedAttr: 'intelligence',
        title:      `Defaulting — ${this.name}`,
        message:    `${this.name} has no <strong>Hacking</strong> skill (it defaults to Computer) — choose how to default:`,
      });
      if (!def) return false;   // cancelled
      hackRating    = def.pool;
      defTnMod      = def.tnMod;
      availHackPool = Math.min(d.availableHackingPool ?? d.hackingPool ?? 0, def.poolCap);
      hackNote      = ` <span style="color:var(--sr-amber)">(${def.label})</span>`;
    } else {
      hackRating    = hackSkill.system.rating ?? 0;
      availHackPool = d.availableHackingPool ?? d.hackingPool ?? 0;
    }

    const primaryHost      = connectedHost ?? hostActors[0];
    const alertPenalty     = primaryHost?.system?.derived?.alertTNPenalty ?? 0;
    const defaultTN        = (primaryHost?.system.systemRating ?? 6) + mcmPenalty + alertPenalty + defTnMod;   // defaulting TN modifier baked in
    const defaultThresh    = primaryHost?.system.securityTierThreshold ?? 1;
    const alertNote        = alertPenalty > 0
      ? `<p style="margin:0 0 8px;font-size:11px;color:var(--sr-amber)">⚠ Host alert: +${alertPenalty} TN included in default TN</p>`
      : '';

    // Node context for label
    const currentNodeId  = sys.currentMatrixNode ?? '';
    const currentNode    = primaryHost?.system?.nodes?.find(n => n.id === currentNodeId);
    const nodeTag        = currentNode ? ` [${currentNode.abbreviation ?? currentNode.name}]` : '';

    const hostOptions = hostActors.map(a => {
      const ap = a.system?.derived?.alertTNPenalty ?? 0;
      const alertTag = ap > 0 ? ` ⚠+${ap}TN` : '';
      return `<option value="${a.id}" ${a.id === activeHostId ? 'selected' : ''}>${a.name} (Sys ${a.system.systemRating ?? 6}, Threshold ${a.system.securityTierThreshold ?? 1}${alertTag})</option>`;
    }).join('');

    const hostRow = isConnected
      ? `<p style="margin:0 0 8px;font-size:12px;color:var(--color-text-dark-secondary)">
           Host: <strong>${primaryHost.name}</strong>${nodeTag ? `&nbsp;|&nbsp; Node: <strong>${currentNode.abbreviation ?? currentNode.name}</strong>` : ''}
         </p>`
      : `<label style="display:block;margin-bottom:8px">Host:
           <select id="ha-host" style="width:100%;margin-top:4px">${hostOptions}</select>
         </label>`;

    let confirmed         = false;
    let hostActorId       = primaryHost?.id ?? null;
    let actionName        = 'Hacking Action';
    let tn                = defaultTN;
    let securityThreshold = defaultThresh;
    let hackPoolDice      = 0;
    let overwatchOnFail   = true;

    await foundry.applications.api.DialogV2.wait({
      window: { title: `${this.name}: Hacking Action` },
      content: `
        <div style="padding:8px 0">
          ${mcmNote}${alertNote}
          <p style="margin:0 0 8px;font-size:12px;color:var(--color-text-dark-secondary)">
            Hacking: <strong>${hackRating}</strong>${hackNote} &nbsp;|&nbsp; Hacking Pool: <strong>${availHackPool}</strong>
          </p>
          ${hostRow}
          <label style="display:block;margin-bottom:8px">
            Action name:
            <input type="text" id="ha-name" value="Hacking Action" style="width:100%;margin-top:4px">
          </label>
          <div style="display:flex;gap:12px;margin-bottom:8px">
            <label>TN (System Rating):
              <input type="number" id="ha-tn" value="${defaultTN}" min="2" style="width:60px;margin-left:4px">
            </label>
            <label>Security Threshold:
              <input type="number" id="ha-threshold" value="${defaultThresh}" min="0" style="width:60px;margin-left:4px">
            </label>
          </div>
          <label style="display:block;margin-bottom:8px">
            Allocate Hacking Pool (0–${availHackPool}):
            <input type="number" id="ha-pool" value="0" min="0" max="${availHackPool}" style="width:60px;margin-left:4px">
          </label>
          <label style="display:flex;align-items:center;gap:6px">
            <input type="checkbox" id="ha-overwatch" checked>
            Increment Overwatch if threshold missed
          </label>
        </div>`,
      buttons: [
        {
          label: 'Roll',
          action: 'confirm',
          default: true,
          callback: (_e, _b, dlg) => {
            confirmed         = true;
            if (!isConnected) hostActorId = dlg.element.querySelector('#ha-host')?.value || null;
            actionName        = dlg.element.querySelector('#ha-name')?.value?.trim() || 'Hacking Action';
            tn                = Math.max(2, parseInt(dlg.element.querySelector('#ha-tn')?.value) || defaultTN);
            securityThreshold = parseInt(dlg.element.querySelector('#ha-threshold')?.value) || 0;
            hackPoolDice      = Math.min(availHackPool, parseInt(dlg.element.querySelector('#ha-pool')?.value) || 0);
            overwatchOnFail   = dlg.element.querySelector('#ha-overwatch')?.checked ?? true;
          },
        },
        { label: 'Cancel', action: 'cancel' },
      ],
    });

    if (!confirmed || !hostActorId) return false;
    game.sr3e.SR3EActionLedger?.charge(this, 'matrixAction', 'Hacking action');   // All Matrix actions are Complex — MDF p.8 (warn only)

    const hackSpent = hackPoolDice > 0 ? await this.spendHackingPool(hackPoolDice) : 0;
    if (hackSpent !== hackPoolDice) {
      ui.notifications.warn(`${this.name}: only ${hackSpent} of ${hackPoolDice} Hacking Pool dice were available.`);
    }
    // ⚖ Codeslinger / Cracker +1, Codeblock / Choker −1 on the operation they name (SRComp p.28, TODO 434).
    const efMatrix = game.sr3e.SR3EEdgesFlaws.matrixFor(this, { operation: actionName });
    const pool = Math.max(hackRating + hackSpent > 0 ? 1 : 0, hackRating + hackSpent + efMatrix.dice);
    if (pool < 1) { ui.notifications.warn('Hacking pool is 0.'); return; }

    await this.rollPool(pool, tn, `${this.name}: ${actionName}${nodeTag}${efMatrix.note ? ` (${efMatrix.note})` : ''}`, {
      isHackingActionRoll:  true,
      hackingActionContext: {
        attackerActorId: actorRef(this),
        hostActorId,
        securityThreshold,
        overwatchOnFail,
        actionName,
      },
    });
  }

  /* ------------------------------------------------------------------ */
  /*  Matrix — Roll a specific node prompt                               */
  /* ------------------------------------------------------------------ */

  async rollNodePrompt(promptData, nodeId) {
    game.sr3e.SR3EActionLedger?.begin(this);
    const sys = this.system;
    const d   = sys.derived ?? {};

    const isHacking    = MdfRules.isHackingPrompt(promptData);
    const grantsAccess = promptData.grantsAccess ?? false;
    const promptName   = promptData.name ?? 'Node Action';
    const requiresMark = promptData.requiresMark ?? false;

    const marks = Array.isArray(sys.matrixMarks) ? sys.matrixMarks : [];
    if (requiresMark && nodeId && !marks.includes(nodeId)) {
      const proceed = await foundry.applications.api.DialogV2.confirm({
        window: { title: promptName },
        content: `<p style="padding:8px 0">This action requires a mark on this node. Proceed anyway?</p>`,
      });
      if (!proceed) return false;
    }

    const skill         = isHacking ? this.items.find(i => i.type === 'skill' && /hacking/i.test(i.name))
      : WeaponSkill.computer(this.items);   // never Computer B/R
    const isDefaulting  = !skill;
    const skillLabel    = isHacking ? 'Hacking' : 'Computer';
    const mcmPenalty    = this._matrixTNPenalty?.() ?? 0;

    // SR3 Default Table — choose how to default before building the dialog.
    let skillRating, availHackPool, defTnMod = 0, skillNote = '';
    if (isDefaulting) {
      const def = await game.sr3e.SR3EItem.promptDefaultChoice(this, {
        linkedAttr: 'intelligence',
        title:      `Defaulting — ${this.name}`,
        message:    `${this.name} has no <strong>${skillLabel}</strong> skill — choose how to default:`,
      });
      if (!def) return false;   // cancelled
      skillRating   = def.pool;
      defTnMod      = def.tnMod;
      availHackPool = Math.min(d.availableHackingPool ?? d.hackingPool ?? 0, def.poolCap);
      skillNote     = ` <span style="color:var(--sr-amber)">(${def.label})</span>`;
    } else {
      skillRating   = (skill.system.rating ?? 0) + SR3EItem._skillBonusDice(this, skill);
      availHackPool = d.availableHackingPool ?? d.hackingPool ?? 0;
    }

    const hostId     = sys.activeHostId ?? '';
    const hostActor  = hostId ? actorFrom(hostId) : null;
    const alertPenalty = isHacking ? (hostActor?.system?.derived?.alertTNPenalty ?? 0) : 0;   // MDF p.25: Hacking tests
    const defaultTN  = (hostActor?.system?.systemRating ?? 6) + mcmPenalty + alertPenalty + defTnMod;   // defaulting TN modifier baked in
    const threshold  = isHacking ? (hostActor?.system?.securityTierThreshold ?? 0) : 0;

    const mcmNote   = mcmPenalty > 0 ? `<p style="margin:0 0 6px;font-size:11px;color:var(--sr-red)">⚠ ${this._matrixPenaltyLabel()} TN</p>` : '';
    const alertNote = alertPenalty > 0 ? `<p style="margin:0 0 6px;font-size:11px;color:var(--sr-amber)">⚠ Host alert: +${alertPenalty} TN</p>` : '';

    let hackPoolDice = 0;
    let tn           = defaultTN;
    let confirmed    = false;

    await foundry.applications.api.DialogV2.wait({
      window: { title: `${this.name}: ${promptName}` },
      content: `
        <div style="padding:8px 0">
          ${mcmNote}${alertNote}
          ${promptData.description ? `<p style="margin:0 0 8px;font-size:12px;color:var(--color-text-dark-secondary)">${promptData.description}</p>` : ''}
          <p style="margin:0 0 8px;font-size:12px;color:var(--color-text-dark-secondary)">
            ${skillLabel}: <strong>${skillRating}</strong>${skillNote}
            &nbsp;|&nbsp; Hacking Pool: <strong>${availHackPool}</strong>
          </p>
          <p style="margin:0 0 8px;font-size:12px;color:var(--color-text-dark-secondary)">
            Test: <em>${promptData.test ?? 'vs System Rating'}</em>
            ${isHacking && threshold > 0 ? `&nbsp;|&nbsp; Threshold: <strong>${threshold}</strong>` : ''}
          </p>
          <label style="display:block;margin-bottom:8px">
            Allocate Hacking Pool (0–${availHackPool}):
            <input type="number" id="np-pool" value="0" min="0" max="${availHackPool}" style="width:60px;margin-left:4px">
          </label>
          <label style="display:block">
            TN:
            <input type="number" id="np-tn" value="${defaultTN}" min="2" style="width:60px;margin-left:4px">
          </label>
        </div>`,
      buttons: [
        {
          label: 'Roll',
          action: 'confirm',
          default: true,
          callback: (_e, _b, dlg) => {
            hackPoolDice = Math.min(availHackPool, parseInt(dlg.element.querySelector('#np-pool')?.value) || 0);
            tn           = Math.max(2, parseInt(dlg.element.querySelector('#np-tn')?.value) || defaultTN);
            confirmed    = true;
          },
        },
        { label: 'Cancel', action: 'cancel' },
      ],
    });
    if (!confirmed) return false;
    game.sr3e.SR3EActionLedger?.charge(this, 'matrixAction', promptData?.name ?? 'Prompt');   // All Matrix actions are Complex — MDF p.8 (warn only)

    const npSpent = hackPoolDice > 0 ? await this.spendHackingPool(hackPoolDice) : 0;
    if (npSpent !== hackPoolDice) {
      ui.notifications.warn(`${this.name}: only ${npSpent} of ${hackPoolDice} Hacking Pool dice were available.`);
    }
    const pool = skillRating + npSpent;
    if (pool < 1) { ui.notifications.warn(`${promptName}: roll pool is 0.`); return; }

    const label = `${this.name}: ${promptName}`;

    if (isHacking) {
      await this.rollPool(pool, tn, label, {
        isHackingActionRoll:  true,
        hackingActionContext: {
          attackerActorId:   actorRef(this),
          hostActorId:       hostId,
          securityThreshold: threshold,
          overwatchOnFail:   true,
          actionName:        promptName,
          grantsAccess,
          nodeId,
        },
      });
    } else {
      await this.rollPool(pool, tn, label);
    }
  }

  /* ------------------------------------------------------------------ */
  /*  Dumpshock — manual trigger for GM                                   */
  /* ------------------------------------------------------------------ */

  async rollDumpshock() {
    const isVRHot = (this.system.matrixUserMode ?? '') === 'VR-Hot';
    const isStun  = !isVRHot;
    const inVR    = ['VR-Hot', 'VR-Cold'].includes(this.system.matrixUserMode ?? '');

    // Who is being dumped. A rigger's dump shock is its own rule (SR3 p.156, TODO 198): pick the
    // likely case from what the sheet knows — jacked into a VCR vehicle, else an RC deck on file.
    const veh = game.actors.find(a => a.type === 'vehicle' && a.system?.driverActorId === this.id
      && a.system?.controlMode === 'vcr');
    const rcDeck   = this.system.ew?.deckRating ?? 0;
    // SR3 core (Orthodox) Matrix: dump shock is Stun, Power = the host's Security Value, level by its
    // Security Code (p.226-227) — not the Defragged rule below (0.6.3 rules check).
    const ortho    = (() => { try { return game.settings.get('The2ndChumming3e', 'matrixRuleset') === 'orthodox'; } catch { return false; } })();
    const oHost    = ortho ? actorFrom(this.system.orthodoxRunState?.currentHostId ?? '') : null;
    const oCode    = oHost?.system?.orthodoxSecurityCode ?? 'Green';
    const oValue   = oHost?.system?.orthodoxSecurityValue ?? 6;
    const kindInit = (inVR || oHost) ? 'matrix' : veh ? 'vehicle' : rcDeck > 0 ? 'network' : 'matrix';

    const hostActors = game.actors.filter(a => a.type === 'host' && game.sr3e.isLiveActor(a));
    const hostOptions = hostActors.length
      ? hostActors.map(a => `<option value="${a.system.systemRating ?? 6}">${a.name} (Sys ${a.system.systemRating ?? 6})</option>`).join('')
      : `<option value="6">Manual (default 6)</option>`;

    let result = null;
    const sel = k => kindInit === k ? 'selected' : '';
    const wireDumpshock = (_app, html) => {
      const kind = html.querySelector('#ds-kind');
      const show = () => html.querySelectorAll('[data-ds-kind]').forEach(el => {
        el.style.display = el.dataset.dsKind === kind.value ? '' : 'none';
      });
      kind?.addEventListener('change', show);
      // Picking a host fills the Power box; the box is what is read, so a typed Power still wins.
      html.querySelector('#ds-host')?.addEventListener('change', e => {
        const p = html.querySelector('#ds-power');
        if (p) p.value = e.target.value;
      });
      show();
    };

    await foundry.applications.api.DialogV2.wait({
      window: { title: `${this.name}: Dumpshock` },
      content: `
        <div style="padding:8px 0">
          <label style="display:block;margin-bottom:8px">Dumped from:
            <select id="ds-kind" style="width:100%;margin-top:4px">
              <option value="matrix"  ${sel('matrix')}>The Matrix (decker)</option>
              <option value="network" ${sel('network')}>A remote-control network (rigger)</option>
              <option value="vehicle" ${sel('vehicle')}>A vehicle, jacked out involuntarily (rigger)</option>
            </select>
          </label>
          ${ortho ? `<div data-ds-kind="matrix">
            <label style="display:block;margin-bottom:8px">Host Security Code${oHost ? ` (${oHost.name})` : ''}:
              <select id="ds-code" style="width:100%;margin-top:4px">
                ${['Blue', 'Green', 'Orange', 'Red'].map(c => `<option value="${c}" ${c === oCode ? 'selected' : ''}>${c}</option>`).join('')}
              </select>
            </label>
            <label>Security Value (Power):
              <input type="number" id="ds-secval" value="${oValue}" min="1" style="width:60px;margin-left:4px">
            </label>
            <p style="margin:6px 0 0;font-size:11px;color:var(--sr-muted)">Stun; Blue L, Green M, Orange S, Red D — SR3 p.226-227.</p>
          </div>` : `<div data-ds-kind="matrix">
            <p style="margin:0 0 8px">
              Mode: <strong>${this.system.matrixUserMode || 'Unknown'}</strong> → damage type: <strong>${DumpShock.defragged(this.system.matrixUserMode, 6).track ?? 'none, immune (MDF p.27)'}</strong>
            </p>
            ${hostActors.length ? `<label style="display:block;margin-bottom:8px">
              Host (sets Power):
              <select id="ds-host" style="width:100%;margin-top:4px">${hostOptions}</select>
            </label>` : ''}
            <label>Dumpshock Power (System Rating):
              <input type="number" id="ds-power" value="${hostActors[0]?.system.systemRating ?? 6}" min="1" style="width:60px;margin-left:4px">
            </label>
          </div>`}
          <div data-ds-kind="network">
            <label>RC deck Rating:
              <input type="number" id="ds-deck" value="${rcDeck}" min="0" style="width:60px;margin-left:4px">
            </label>
            <p style="margin:6px 0 0;font-size:11px;color:var(--sr-muted)">(Rating + 4)S Stun, resisted with Willpower — SR3 p.156.</p>
          </div>
          <div data-ds-kind="vehicle">
            <p style="margin:0;font-size:11px;color:var(--sr-muted)">5S Stun, resisted with Willpower — SR3 p.156.
              A vehicle's <em>destruction</em> is rigger damage instead (6S Physical, p.145).</p>
          </div>
        </div>`,
      buttons: [
        {
          label: 'Apply Dumpshock',
          action: 'confirm',
          default: true,
          callback: (_e, _b, dlg) => {
            const el   = dlg.element;
            const kind = el.querySelector('#ds-kind')?.value ?? 'matrix';
            const n    = (id, d) => { const v = parseInt(el.querySelector(id)?.value); return Number.isNaN(v) ? d : v; };
            result = { kind, power: Math.max(1, n('#ds-power', 6)), deck: Math.max(0, n('#ds-deck', rcDeck)),
              code: el.querySelector('#ds-code')?.value ?? oCode, secValue: Math.max(1, n('#ds-secval', oValue)) };
          },
        },
        { label: 'Cancel', action: 'cancel' },
      ],
      render: (_event, dialog) => wireDumpshock(dialog, dialog.element),
    });

    if (!result) return;
    if (result.kind !== 'matrix') return this._postRiggerDumpshock(result.kind, result.deck);
    if (ortho) return this._postOrthoDumpshock(result.code, result.secValue);
    return this._postDefraggedDumpshock(result.power);
  }

  /**
   * A Defragged persona's Dumpshock — MDF p.27 (rules in `data/dump-shock.mjs`). Serious, Power = the System Rating of the
   * grid or host that dumped the user, resisted with Willpower and no armour (the maintainer's rulings, TODO 201). Tortoise and
   * AR users are IMMUNE to the damage (the card says so and offers no roll); VR-Cold takes it on Stun, VR-Hot on Physical; and
   * every user takes +2 to all target numbers for ten minutes. Offered, never applied.
   * @param {number} systemRating  Power — the System Rating of the host that dumped them.
   * @param {{headline?: string, why?: string}} [opts]
   */
  async _postDefraggedDumpshock(systemRating, { headline = '⚡ Dumpshock', why = '' } = {}) {
    const mode = this.system.matrixUserMode ?? '';
    const ds = DumpShock.defragged(mode, systemRating);
    const soakCtx = JSON.stringify({
      attackerActorId: null,
      targetActorId:   actorRef(this),
      isMelee:         false,
      stagedPower:     ds.power,
      stagedLevel:     ds.level,
      isStun:          ds.isStun,
      rawDamage:       `${ds.power}${ds.level}`,
      resistAttr:      'willpower',   // the maintainer's ruling, 2026-09-27 (TODO 201)
      noArmor:         true,          // no armour against dump shock — the maintainer's ruling, 2026-09-28
      noArmorNote:     'Dump shock — no armour applies',
    }).replace(/'/g, '&#39;');
    const body = ds.immune
      ? `<div class="sr-staging-result">${ds.note}</div>`
      : `<div class="sr-staging-result">Dumpshock (${mode || 'no mode set — read as VR-Cold'} → ${ds.track}): <strong>${ds.power}S ${ds.track}</strong></div>
         <div class="sr-soak-action"><button class="sr-soak-btn" data-payload='${soakCtx}'>🛡 ${this.name}: Resist Dumpshock (Willpower)</button></div>`;
    await ChatMessage.create({
      speaker: ChatMessage.getSpeaker({ actor: this }),
      content: `
        <div class="sr-roll-card">
          <div class="sr-roll-header" style="color:var(--sr-red)">${headline} — ${this.name}</div>
          ${why ? `<div class="sr-roll-meta">${why}</div>` : ''}
          ${body}
          <div class="sr-roll-meta">+${DumpShock.TN_PENALTY} to all target numbers for the next ${DumpShock.TN_MINUTES} minutes (MDF p.27).</div>
        </div>`,
      style: CONST.CHAT_MESSAGE_STYLES.ROLL,
    });
  }

  /**
   * An SR3 core (Orthodox) decker's dump shock, fired by hand — SR3 p.226-227 (0.6.3 rules check).
   * Stun, Power = the host's Security Value, level by its Security Code (`orthoDumpShock`), resisted
   * with Willpower and no armour (the maintainer's rulings). The automatic crash card uses the same rule.
   */
  async _postOrthoDumpshock(code, value) {
    const ds = SR3EActor.orthoDumpShock(code, value);
    const immune = OrthodoxMode.isShockImmune(this.system.matrixUserMode);
    const soakCtx = JSON.stringify({
      attackerActorId: null,
      targetActorId:   actorRef(this),
      isMelee:         false,
      stagedPower:     ds.power,
      stagedLevel:     ds.level,
      isStun:          true,
      rawDamage:       `${ds.power}${ds.level}`,
      resistAttr:      'willpower',   // the maintainer's ruling, 2026-09-27 (TODO 201)
      noArmor:         true,          // no armour against dump shock — the maintainer's ruling, 2026-09-28
      noArmorNote:     'Dump shock — no armour applies',
    }).replace(/'/g, '&#39;');
    await ChatMessage.create({
      speaker: ChatMessage.getSpeaker({ actor: this }),
      content: `
        <div class="sr-roll-card">
          <div class="sr-roll-header" style="color:var(--sr-red)">⚡ Dumpshock — ${this.name}</div>
          ${immune ? `<div class="sr-staging-result">${OrthodoxMode.IMMUNE_NOTE}</div>` : `<div class="sr-staging-result">
            Dump shock (${code} host): <strong>${ds.power}${ds.level} Stun</strong> (SR3 p.226-227)
          </div>
          <div class="sr-soak-action">
            <button class="sr-soak-btn" data-payload='${soakCtx}'>🛡 ${this.name}: Resist Dumpshock (Willpower)</button>
          </div>`}
        </div>`,
      style: CONST.CHAT_MESSAGE_STYLES.ROLL,
    });
  }

  /**
   * A rigger's dump shock — SR3 p.156, TODO 198. Always Stun, resisted with Willpower, no armour:
   * (RC deck Rating + 4)S from a remote-control network, 5S jacked out of a vehicle. Plus +2 to every
   * Success Test for ten Combat Turns, which a Willpower (TN 4) Test shortens. Offered, never applied.
   *
   * @param {'network'|'vehicle'} kind
   * @param {number} [deckRating]
   */
  async _postRiggerDumpshock(kind, deckRating = 0) {
    const d = RiggerShock.dumpShock(kind, deckRating);
    if (!d) return;
    const soakCtx = JSON.stringify({
      attackerActorId: null,
      targetActorId:   actorRef(this),
      isMelee:         false,
      stagedPower:     d.power,
      stagedLevel:     d.level,
      isStun:          true,
      rawDamage:       `${d.power}${d.level}`,
      resistAttr:      d.resistAttr,
      noArmor:         true,
      noArmorNote:     'Neural biofeedback — no armour applies',
      noKnockdown:     true,
    }).replace(/'/g, '&#39;');
    const disorientCtx = JSON.stringify({ actorId: actorRef(this) }).replace(/'/g, '&#39;');
    const from = kind === 'network' ? `the remote-control network (RC deck ${deckRating} + 4)` : 'the vehicle';

    await ChatMessage.create({
      speaker: ChatMessage.getSpeaker({ actor: this }),
      content: `
        <div class="sr-roll-card">
          <div class="sr-roll-header" style="color:var(--sr-red)">⚡ Rigger Dump Shock — ${this.name}</div>
          <div class="sr-staging-result">
            Dumped from ${from}: <strong>${d.power}${d.level} Stun</strong>, resisted with Willpower (${d.page})
          </div>
          <div class="sr-roll-meta" style="font-size:11px">
            Disoriented: <strong>+${DISORIENT_MOD}</strong> to all Success Tests for ${DISORIENT_TURNS} Combat Turns.
            A Willpower Test (TN ${DISORIENT_TN}) shortens it: 30 ÷ successes (round up) seconds, ÷ 3 (round up) Combat Turns.
          </div>
          <div class="sr-soak-action">
            <button class="sr-soak-btn" data-payload='${soakCtx}'>🛡 ${this.name}: Resist Dump Shock (Willpower)</button>
          </div>
          <div class="sr-soak-action">
            <button class="sr-rigger-disorient-btn" data-payload='${disorientCtx}'>🎲 ${this.name}: Willpower Test (TN ${DISORIENT_TN}) — shorten disorientation</button>
          </div>
        </div>`,
      style: CONST.CHAT_MESSAGE_STYLES.ROLL,
    });
  }

  /**
   * Rigger damage — SR3 p.145, TODO 199. A VCR-rigged vehicle just reached Serious (6M) or was
   * destroyed (6S): the jacked-in rigger resists Physical damage with Willpower, no Combat or Control
   * Pool, no armour. Posted by the client that damaged the vehicle (the `preUpdateActor` hook in
   * sr3e.js); the rigger's soak and 🩸 Assign are theirs to click.
   *
   * @param {Actor} vehicle
   * @param {'serious'|'destroyed'} stage
   */
  static async postRiggerFeedbackCard(vehicle, stage) {
    const f      = RiggerShock.feedback(stage);
    const rigger = actorFrom(vehicle?.system?.driverActorId ?? '');
    if (!f || !rigger) return;
    const soakCtx = JSON.stringify({
      attackerActorId: null,
      // ⚠ No vehicleActorId: `_payloadActorId` resolves it before targetActorId, and the button is the rigger's.
      targetActorId:   actorRef(rigger),
      isMelee:         false,
      stagedPower:     f.power,
      stagedLevel:     f.level,
      isStun:          false,
      rawDamage:       `${f.power}${f.level}`,
      resistAttr:      f.resistAttr,
      noPools:         true,
      noArmor:         true,
      noArmorNote:     'Neural feedback through the rig — no armour applies',
      noKnockdown:     true,
    }).replace(/'/g, '&#39;');
    const what = stage === 'destroyed' ? 'was destroyed' : 'took Serious damage';

    await ChatMessage.create({
      speaker: ChatMessage.getSpeaker({ actor: rigger }),
      content: `
        <div class="sr-roll-card">
          <div class="sr-roll-header" style="color:var(--sr-red)">🚗 Rigger Damage — ${rigger.name}</div>
          <div class="sr-staging-result">
            ${vehicle.name} ${what}: <strong>${f.power}${f.level} Physical</strong>, resisted with Willpower —
            no Combat or Control Pool (${f.page})
          </div>
          <div class="sr-roll-meta" style="font-size:11px">
            Include any dump shock effects (p.156). Collision damage to the rigger as a passenger is separate.
          </div>
          <div class="sr-soak-action">
            <button class="sr-soak-btn" data-payload='${soakCtx}'>🛡 ${rigger.name}: Resist Rigger Damage (Willpower)</button>
          </div>
        </div>`,
      style: CONST.CHAT_MESSAGE_STYLES.OTHER,
    });
  }

  /** The disorientation Willpower Test (SR3 p.156) — its result card states how long it lasts. */
  static async handleRiggerDisorientClick(btn) {
    const p     = JSON.parse(btn.dataset.payload ?? '{}');
    const actor = actorFrom(p.actorId);
    if (!actor) return;
    const wp = actor.system.attributes?.willpower;
    const pool = Math.max(1, wp?.value ?? wp?.base ?? 1);
    await SR3EActor.rollThen(actor, pool, DISORIENT_TN, {
      label:    `${actor.name}: Willpower — dump shock disorientation`,
      followUp: { kind: 'riggerDisorient', ctx: { actorId: actorRef(actor) } },
    });
  }

  /** `rollThen` follow-up: post how long the disorientation lasts. */
  static async _riggerDisorientOutcome(ctx, res) {
    const actor = actorFrom(ctx.actorId);
    const { seconds, turns } = RiggerShock.disorientation(res.successes);
    await ChatMessage.create({
      speaker: actor ? ChatMessage.getSpeaker({ actor }) : undefined,
      content: `<div class="sr-roll-card">
        <div class="sr-roll-header">🌀 ${actor?.name ?? 'Rigger'} — Disorientation</div>
        <div class="sr-staging-result">${res.successes} success${res.successes === 1 ? '' : 'es'} →
          <strong>+${DISORIENT_MOD}</strong> to all Success Tests for <strong>${turns} Combat Turn${turns === 1 ? '' : 's'}</strong>
          (${seconds} seconds; SR3 p.156)</div>
        <div class="sr-roll-meta" style="font-size:11px">Willpower vs TN ${DISORIENT_TN}: ${(res.dice ?? []).filter(d => !d.typed).map(d => d.total).join(', ') || 'typed dice'}</div>
      </div>`,
      style: CONST.CHAT_MESSAGE_STYLES.OTHER,
    });
  }

  /* ------------------------------------------------------------------ */
  /*  Shock weapons — the stun · SR3 p.124-125                            */
  /* ------------------------------------------------------------------ */

  /**
   * The target's Body or Willpower Test (whichever is greater) against TN 4 — the click on a soak card's ⚡ button.
   * Goes through `rollPool`, so the wound modifier and any standing penalty (an already-stunned target) apply like
   * any other test, and 💥 explosions finish before the follow-up (`shockStun`) states the duration.
   */
  static async handleShockStunClick(btn) {
    const p     = JSON.parse(btn.dataset.payload ?? '{}');
    const actor = actorFrom(p.actorId);
    if (!actor) return;
    actor.prepareDerivedData();
    const val = k => Math.max(actor.system.attributes?.[k]?.value ?? 0, actor.system.attributes?.[k]?.base ?? 0);
    const { dice, attr } = ShockStun.resistDice(val('body'), val('willpower'));
    await actor.rollPool(Math.max(1, dice), STUN_TN, `${actor.name}: ${attr === 'body' ? 'Body' : 'Willpower'} — resist the stun`, {
      followUp: { kind: 'shockStun', ctx: { actorId: actorRef(actor), power: p.power, impact: p.impact, code: p.code } },
    });
  }

  /**
   * `rollThen`/`rollPool` follow-up: state how long the stun lasts and offer to mark it. Nothing is applied here —
   * the click on ⚡ Mark stunned does that. 0 Combat Turns = not stunned.
   */
  static async _shockStunOutcome(ctx, res) {
    const actor = actorFrom(ctx.actorId);
    const turns = ShockStun.duration({ power: ctx.power, impact: ctx.impact, successes: res.successes });
    const half  = ShockStun.halfImpact(ctx.impact);
    const sum   = `Power ${ctx.power} − ½ Impact ${half} − ${res.successes} success${res.successes === 1 ? '' : 'es'}`;
    const markPayload = JSON.stringify({ actorId: ctx.actorId, targetActorId: ctx.actorId, turns }).replace(/'/g, '&#39;');
    await ChatMessage.create({
      speaker: actor ? ChatMessage.getSpeaker({ actor }) : undefined,
      content: `<div class="sr-roll-card">
        <div class="sr-roll-header">⚡ ${actor?.name ?? 'Target'} — Shock stun</div>
        <div class="sr-staging-result">${turns > 0
          ? `Stunned for <strong>${turns} Combat Turn${turns === 1 ? '' : 's'}</strong>: ${sum}. <strong>+2</strong> to all tests while it lasts (${STUN_PAGE}).`
          : `<strong>Not stunned</strong>: ${sum} = 0 Combat Turns.`}</div>
        ${turns > 0 ? `<div class="sr-soak-action">
          <button class="sr-shock-stun-mark-btn" data-payload='${markPayload}'>⚡ Mark stunned (${turns} Combat Turn${turns === 1 ? '' : 's'})</button>
        </div>` : ''}
        <div class="sr-roll-meta" style="font-size:11px">The stun itself deals no damage. It counts down each Combat Turn in combat; outside combat the GM tracks it, and may remove the Stunned status by hand.</div>
      </div>`,
      style: CONST.CHAT_MESSAGE_STYLES.OTHER,
    });
  }

  /** ⚡ Mark stunned (clicked by the target's owner or the GM). */
  static async handleShockStunMarkClick(btn) {
    const p     = JSON.parse(btn.dataset.payload ?? '{}');
    const actor = actorFrom(p.actorId);
    if (!actor) return;
    await actor.markStunned(p.turns);
    ui.notifications.info(`${actor.name} is stunned for ${p.turns} Combat Turn${p.turns === 1 ? '' : 's'} (+2 to all tests).`);
  }

  /**
   * Stun this actor for `turns` Combat Turns (SR3 p.124-125): the count in a flag, the `sr3e-stunned` status on
   * the token. A second stun does not stack — the longer of the two stands.
   */
  async markStunned(turns) {
    const n = Math.max(0, Math.trunc(Number(turns) || 0));
    if (!n) return;
    await this.setFlag('The2ndChumming3e', 'stunTurns', Math.max(n, SR3EActor.stunTurns(this)));
    if (!this.statuses?.has(STUN_STATUS)) await this.toggleStatusEffect(STUN_STATUS, { active: true });
  }

  /** End the stun: the count and the status. Safe when not stunned. */
  async clearStunned() {
    if (SR3EActor.stunTurns(this) > 0) await this.unsetFlag('The2ndChumming3e', 'stunTurns');
    if (this.statuses?.has(STUN_STATUS)) await this.toggleStatusEffect(STUN_STATUS, { active: false });
  }

  /* ------------------------------------------------------------------ */
  /*  Overwatch / Convergence helpers                                     */
  /* ------------------------------------------------------------------ */

  static async _incrementOverwatch(hostActorId, attackerActorId, reason = 'Hack attempt failed Security Threshold check.') {
    const hostActor = actorFrom(hostActorId);
    if (!hostActor) return;
    const current = hostActor.system.overwatchCurrent ?? 0;
    const newOW   = Math.min(10, current + 1);
    await game.sr3e.SR3EQuery.setActor(hostActor, { 'system.overwatchCurrent': newOW });

    await ChatMessage.create({
      content: `
        <div class="sr-roll-card">
          <div class="sr-roll-header" style="color:var(--sr-amber)">⚠ Overwatch: ${newOW}/10 — ${hostActor.name}</div>
          <div style="font-size:12px;color:var(--sr-text);margin-top:4px">${reason}</div>
        </div>`,
      style: CONST.CHAT_MESSAGE_STYLES.OTHER,
    });

    await SR3EActor._postSheafPrompt(hostActor, newOW);

    if (newOW >= 10) {
      await SR3EActor._postConvergenceCard(hostActor, attackerActorId);
    }
  }

  static async _postSheafPrompt(hostActor, owCount) {
    const steps = hostActor.system.triggerSteps ?? [];
    if (!steps.length) return;

    // Match by stored step number first, then fall back to 1-indexed position
    let stepIdx = steps.findIndex(s => (s.step ?? 0) === owCount);
    if (stepIdx === -1) stepIdx = owCount - 1;
    const step = steps[stepIdx];
    if (!step || step.triggered) return;

    const icList = (step.ic ?? []).map(r => r.name ?? 'IC').join(', ') || 'None';
    const desc   = step.description
      ? `<div style="font-size:11px;color:var(--sr-muted);font-style:italic;margin:3px 0">${step.description}</div>`
      : '';

    // MDF p.23-24 — the −10 per elapsed phase, and the Memory / grading limits: reported, never enforced (TODO 128).
    const { SheafRules } = await import('./../data/sheaf-rules.mjs');
    const _pass = game.combat?.flags?.The2ndChumming3e?.queue?.[game.combat?.flags?.The2ndChumming3e?.queueIndex ?? 0]?.pass;
    const _pen = SheafRules.initiativePenalty(_pass);
    const _icActors = (step.ic ?? []).map(r => actorFrom(r.actorId)).filter(Boolean);
    const _rep = SheafRules.stockingReport({
      memoryTotal: hostActor.system.memoryTotal, mainframeSupport: hostActor.system.mainframeSupport,
      ic: _icActors.map(i => ({ name: i.name, grading: i.system.grading, memoryRequired: i.system.memoryRequired })) });
    const _notes = [];
    if (_pen) _notes.push(`Triggered IC enter ${-_pen} below their rolled Initiative (${_pass - 1} phase${_pass - 1 === 1 ? '' : 's'} already past, MDF p.23).`);
    if (_rep.over) _notes.push(`Stocked IC need ${_rep.used} Mp; the host has ${_rep.total} Mp (MDF p.24).`);
    if (_rep.graded.length) _notes.push(`${_rep.graded.join(', ')}: Gray/Black IC need the Mainframe Support module (MDF p.24).`);
    const noteHtml = _notes.map(n => `<div style="font-size:11px;color:var(--sr-amber);margin:3px 0">⚠ ${n}</div>`).join('');
    await game.sr3e.SR3EQuery.whisperGM({
      content: `
        <div class="sr-roll-card">
          <div class="sr-roll-header" style="color:var(--sr-red)">⚠ Security Sheaf — Level ${owCount}</div>
          ${noteHtml}
          ${desc}
          <div style="font-size:11px;color:var(--sr-text);margin:3px 0">IC: <strong>${icList}</strong></div>
          <label style="display:block;font-size:11px;margin-top:4px" title="MDF p.23: -10 from the IC's Initiative for each phase already past. Offered; edit it before activating.">
            Initiative offset for the triggered IC:
            <input type="number" class="sheaf-ic-offset" value="${_pen}" step="1" style="width:60px;margin-left:4px"/>
          </label>
          <div style="display:flex;gap:6px;margin-top:8px">
            <button class="sheaf-activate-btn" data-choice="public"
                    data-host-id="${hostActor.id}" data-step-index="${stepIdx}">📢 Public</button>
            <button class="sheaf-activate-btn" data-choice="silent"
                    data-host-id="${hostActor.id}" data-step-index="${stepIdx}">🔇 Silent</button>
            <button class="sheaf-activate-btn" data-choice="no"
                    data-host-id="${hostActor.id}" data-step-index="${stepIdx}">✗ No</button>
          </div>
        </div>`,
      style: CONST.CHAT_MESSAGE_STYLES.OTHER,
    });
  }

  static async _addMatrixMark(actorId, nodeId, hostActorId) {
    const actor = actorFrom(actorId);
    if (!actor || !nodeId) return;
    const marks = [...new Set([...(actor.system.matrixMarks ?? []), nodeId])];
    await actor.update({ 'system.matrixMarks': marks });

    const host = hostActorId ? actorFrom(hostActorId) : null;
    if (host) {
      const activeUsers = foundry.utils.deepClone(host.system.activeUsers ?? []);
      const userEntry   = activeUsers.find(u => u.actorId === actorId);
      if (userEntry) {
        userEntry.marks = [...new Set([...(userEntry.marks ?? []), nodeId])];
        await game.sr3e.SR3EQuery.setActor(host, { 'system.activeUsers': activeUsers });
      }
    }

    const nodeName = host?.system?.nodes?.find(n => n.id === nodeId)?.abbreviation ?? 'node';
    await ChatMessage.create({
      content: `
        <div class="sr-roll-card">
          <div class="sr-roll-header" style="color:var(--sr-green)">✓ Mark Granted — ${actor.name}</div>
          <div style="font-size:12px;color:var(--sr-text);margin-top:4px">Access mark added for <strong>${nodeName}</strong>.</div>
        </div>`,
      style: CONST.CHAT_MESSAGE_STYLES.OTHER,
    });
  }

  /**
   * Convergence — Overwatch has filled all ten boxes (MDF p.24): "the decker may experience any or all of the following at the
   * discretion of the offended system". The first of those is the one with a roll, so it is offered here straight away (the
   * Defragged Dumpshock card, Power = this host's System Rating); the rest are for the GM to decide and are listed, not applied.
   */
  static async _postConvergenceCard(hostActor, attackerActorId) {
    const attacker = actorFrom(attackerActorId);
    const rating   = hostActor.system.systemRating ?? 6;

    await game.sr3e.SR3EQuery.whisperGM({
      content: `
        <div class="sr-roll-card">
          <div class="sr-roll-header" style="color:var(--sr-red)">⚠ CONVERGENCE — ${hostActor.name}</div>
          <div class="sr-roll-result" style="color:var(--sr-red)">Overwatch reached 10: ${attacker?.name ?? 'the decker'}'s signal is traced to their jackpoint (MDF p.24).</div>
          <div style="font-size:11px;color:var(--sr-text);margin:4px 0">At the host's discretion, any or all of:</div>
          <ul style="font-size:11px;margin:2px 0 4px 16px">
            <li>the user is dumped from the Matrix and takes Dumpshock (offered on the next card);</li>
            <li>the Grid Overwatch Division receives their icon type, persona street name, a render of the icon, a profile of the deck (mode, MPCP, memory, active utilities), their GPS or I/O address and a summary of the session;</li>
            <li>a security team is sent to the coordinates.</li>
          </ul>
        </div>`,
      style: CONST.CHAT_MESSAGE_STYLES.OTHER,
    });
    if (attacker) {
      await attacker._postDefraggedDumpshock(rating, {
        headline: '⚡ Convergence Dumpshock',
        why: `${hostActor.name} dumped the user — Power is its System Rating (${rating}).`,
      });
    }
  }

  /* ------------------------------------------------------------------ */
  /*  Matrix combat — IC/Agent initiates cybercombat against a decker   */
  /* ------------------------------------------------------------------ */

  /** `bio`: open on the Biofeedback attack (the host run card's own button for it). */
  async rollICAttack({ bio = false } = {}) {
    const targets = SR3EActor._getMatrixCombatTargets(this.id);
    if (!targets.length) {
      const hostId = this.system.activeHostId ?? '';
      if (!hostId) {
        ui.notifications.warn('Not deployed to a host. Deploy this IC from a host sheet first.');
      } else {
        ui.notifications.warn('No valid matrix targets on this host. Deckers must be connected to the same host.');
      }
      return;
    }

    let atk = await SR3EActor._buildCCParticipant(this, { attacking: true });
    if (!atk) return false;   // defaulting cancelled
    const askLevel = atk.utility && !atk.utility.stated;
    let level = null;

    const targetOptions = targets.map(a => {
      const typeTag = a.type === 'agent' ? 'Agent' : a.type === 'ic' ? 'IC' : a.type.toUpperCase();
      const rtgTag  = (a.type === 'ic' || a.type === 'agent') ? ` (Rating ${a.system.rating ?? 1})` : '';
      const vrTag   = a.system.matrixUserMode ? ` [${a.system.matrixUserMode}]` : '';
      return `<option value="${a.id}">${a.name} [${typeTag}]${rtgTag}${vrTag}</option>`;
    }).join('');

    let targetId  = null;
    let confirmed = false;
    // A second, Biofeedback attack — Ripper's Nosebleed, Sparky's Killjoy (MDF pp.43-44, TODO 292).
    const bioCode = (this.system.biofeedbackDamage ?? '').trim();
    const bioName = IcDamage.forType(this.system.icType, this.system.rating)?.bioName || 'Biofeedback';
    let useBio = false;

    await foundry.applications.api.DialogV2.wait({
      window: { title: `${this.name}: Attack` },
      content: `
        <div style="padding:8px 0">
          <p style="margin:0 0 8px;font-size:12px;color:var(--color-text-dark-secondary)">
            ${atk.label}: <strong>${atk.skillName}</strong> &nbsp;|&nbsp; Damage: <strong>${atk.damageCode} ${atk.biofeedback ? 'Biofeedback' : 'Overload'}</strong>
          </p>
          <label style="display:block">
            Target:
            <select id="ic-target" style="width:100%;margin-top:4px">${targetOptions}</select>
          </label>
          ${askLevel ? AttackUtility.levelSelectHtml('ic-level', atk.utility.name) : ''}
          ${bioCode ? `<label style="display:block;margin-top:8px">Attack (MDF p.26):
            <select id="ic-attack-kind" style="width:100%;margin-top:4px">
              <option value="overload">Attack — ${atk.damageCode} Overload (Matrix Condition Monitor)</option>
              <option value="bio"${bio ? ' selected' : ''}>Attack: ${bioName} — ${bioCode} Biofeedback (the user's own track)</option>
            </select></label>` : ''}
        </div>`,
      buttons: [
        {
          label: 'Attack',
          action: 'confirm',
          default: true,
          callback: (_e, _b, dlg) => {
            targetId  = dlg.element.querySelector('#ic-target')?.value ?? null;
            useBio    = !!bioCode && dlg.element.querySelector('#ic-attack-kind')?.value === 'bio';
            level     = dlg.element.querySelector('#ic-level')?.value ?? null;
            confirmed = true;
          },
        },
        { label: 'Cancel', action: 'cancel' },
      ],
    });
    if (!confirmed || !targetId) return false;

    const defActor = actorFrom(targetId);
    if (!defActor) return;

    const def = await SR3EActor._buildCCParticipant(defActor);
    if (!def) return false;   // defaulting cancelled
    atk = SR3EActor._applyUtilityLevel(atk, level);

    await SR3EActor.postCybercombatCard({
      attackerActorId:  actorRef(this),
      defenderActorId:  targetId,

      atkLabel:         atk.label,
      atkSkillName:     atk.skillName,
      atkSkillDice:     atk.skillDice,
      atkHackPoolAvail: atk.hackPoolAvail,
      atkTN:            atk.tn,
      atkDamageCode:    useBio ? bioCode : atk.damageCode,
      atkDamageBase:    useBio ? SR3EItem.parseDamageCode(bioCode) : atk.damageBase,
      atkBiofeedback:   useBio || !!atk.biofeedback,   // TODO 292 — the hit lands on the user's own track, resisted with Willpower
      atkFirewall:      atk.firewall,
      atkSoakPool:      atk.soakPool,
      atkUserMode:      atk.userMode,

      defLabel:         def.label,
      defSkillName:     def.skillName,
      defSkillDice:     def.skillDice,
      defHackPoolAvail: def.hackPoolAvail,
      defTN:            def.tn,
      defDamageCode:    def.damageCode,
      defDamageBase:    def.damageBase,
      defFirewall:      def.firewall,
      defSoakPool:      def.soakPool,
      defUserMode:      def.userMode,
      defBiofeedback:   !!def.biofeedback,
      defLevelAssumed:  !!def.utility && !def.utility.stated,

      attackerProgramId:       atk.programId,
      attackerOperatorActorId: atk.operatorActorId,
    });
  }

  /* ------------------------------------------------------------------ */
  /*  Matrix combat — IC resist card and roll handler                     */
  /* ------------------------------------------------------------------ */

  async _postICResistCard(payload) {
    const { stagedPower, stagedLevel, isStun, rawDamage, firewallRating = 0 } = payload;
    const sys        = this.system;
    const ownRating  = sys.rating ?? 1;
    const trackLabel = isStun ? 'Stun' : 'Physical';
    const soakTN     = Math.max(2, stagedPower - firewallRating);

    const resistPayload = JSON.stringify({
      icActorId:   actorRef(this),
      stagedPower,
      stagedLevel,
      isStun,
      rawDamage,
    }).replace(/'/g, '&#39;');

    await ChatMessage.create({
      speaker: ChatMessage.getSpeaker({ actor: this }),
      content: `
        <div class="sr-soak-card">
          <div class="sr-soak-header">💻 ${this.name}: Resist Matrix Damage</div>
          <div class="sr-soak-incoming">
            Incoming: <strong>${stagedPower}${stagedLevel} ${trackLabel}</strong>
            <span style="color:var(--sr-muted);font-size:11px"> (${rawDamage})</span>
          </div>
          <div class="sr-soak-pool-row">
            <label>Pool (Rating):
              <input type="number" class="sr-matrix-resist-pool" value="${ownRating}" min="1" max="20">
            </label>
            <label style="margin-left:12px">TN (Power − Firewall):
              <input type="number" class="sr-matrix-resist-tn" value="${soakTN}" min="2">
            </label>
          </div>
          <div class="sr-soak-pool-row" style="margin-top:6px">
            <button class="sr-matrix-ic-resist-roll-btn" data-payload='${resistPayload}'>
              🎲 Roll to Resist
            </button>
          </div>
        </div>`,
      style: CONST.CHAT_MESSAGE_STYLES.OTHER,
    });
  }

  async _postDeckerMatrixSoakCard(payload) {
    const { stagedPower, stagedLevel, isStun, rawDamage, icActorId, deckerMPCP, firewallRating = 0 } = payload;
    const trackLabel = isStun ? 'Stun' : 'Physical';
    const soakTN     = Math.max(2, stagedPower - firewallRating);
    const icName     = actorFrom(icActorId)?.name ?? 'IC';

    const rollPayload = JSON.stringify({
      deckerActorId: actorRef(this),
      stagedPower,
      stagedLevel,
      isStun,
      rawDamage,
      icActorId,
    }).replace(/'/g, '&#39;');

    await ChatMessage.create({
      speaker: ChatMessage.getSpeaker({ actor: this }),
      content: `
        <div class="sr-soak-card">
          <div class="sr-soak-header">💻 ${this.name}: Resist Matrix Damage (MPCP)</div>
          <div class="sr-soak-incoming">
            Incoming from ${icName}: <strong>${stagedPower}${stagedLevel} ${trackLabel}</strong>
            <span style="color:var(--sr-muted);font-size:11px"> (${rawDamage})</span>
          </div>
          <div class="sr-soak-pool-row">
            <label>Pool (MPCP):
              <input type="number" class="sr-matrix-decker-resist-pool" value="${deckerMPCP}" min="1" max="20">
            </label>
            <label style="margin-left:12px">TN (Power − Firewall):
              <input type="number" class="sr-matrix-decker-resist-tn" value="${soakTN}" min="2">
            </label>
          </div>
          <div class="sr-soak-pool-row" style="margin-top:6px">
            <button class="sr-matrix-decker-resist-roll-btn" data-payload='${rollPayload}'>
              🎲 Roll to Resist (MPCP)
            </button>
          </div>
        </div>`,
      style: CONST.CHAT_MESSAGE_STYLES.OTHER,
    });
  }

  /**
   * The GM says an icon crashed — MDF p.22: crashing it "without Suppressing it" is the second Overwatch
   * trigger; p.26: a decker running Suppression "may degrade 1 point of the utility's rating" to avoid it.
   * Offered, never automatic (TODO 128): the GM names the host and decker and picks; nothing is applied
   * until the dialog is confirmed.
   */
  static async handleIconCrashClick(btn) {
    const { OverwatchCrash } = await import('./../data/overwatch-crash.mjs');
    const live = a => game.sr3e.isLiveActor(a);
    const hosts   = game.sr3e.sceneFirst(game.actors.filter(a => a.type === 'host' && live(a)));
    const deckers = game.sr3e.sceneFirst(game.actors.filter(a => (a.type === 'character' || a.type === 'npc') && live(a)));
    if (!hosts.length) { ui.notifications.warn('No host to carry the Overwatch.'); return; }
    const opts = list => list.map(a => `<option value="${a.id}">${a.name}</option>`).join('');
    let pick = null;
    await foundry.applications.api.DialogV2.wait({
      window: { title: 'Icon crashed' },
      content: `<div class="form-group"><label>Host</label><select id="crash-host">${opts(hosts)}</select></div>
        <div class="form-group"><label>Decker who crashed it</label><select id="crash-decker"><option value="">—</option>${opts(deckers)}</select></div>
        <label><input type="checkbox" id="crash-suppress"> Suppress it (degrade Suppression by 1)</label>`,
      buttons: [
        { label: 'Confirm', action: 'confirm', default: true,
          callback: (_e, _b, d) => { const el = d.element; pick = {
            hostId: el.querySelector('#crash-host')?.value, deckerId: el.querySelector('#crash-decker')?.value,
            suppress: !!el.querySelector('#crash-suppress')?.checked }; } },
        { label: 'Cancel', action: 'cancel' },
      ],
    });
    if (!pick?.hostId) return false;
    const decker = pick.deckerId ? actorFrom(pick.deckerId) : null;
    const prog = decker ? OverwatchCrash.findSuppression(decker.items) : null;
    const res = OverwatchCrash.resolve({
      suppressionRating: prog ? OverwatchCrash.effectiveRating(prog.system) : 0, suppress: pick.suppress });
    if (pick.suppress && !res.suppressed) ui.notifications.warn('No usable Suppression program — the crash counts toward Overwatch.');
    if (res.suppressed) {
      await prog.update({ 'system.currentRating': res.newRating });
      await ChatMessage.create({
        content: `<div class="sr-roll-card"><div class="sr-roll-header" style="color:var(--sr-green)">💻 Crash suppressed — ${decker.name}</div>
          <div class="sr-roll-result">${prog.name} degraded to ${res.newRating}; no Overwatch (MDF p.26).</div></div>`,
        style: CONST.CHAT_MESSAGE_STYLES.OTHER,
      });
      return;
    }
    await SR3EActor._incrementOverwatch(pick.hostId, pick.deckerId || null, 'An icon crashed without Suppression (MDF p.22).');
  }

  /**
   * Triggered sheaf IC roll into initiative with the book's penalty — MDF p.23: "-10 from an ICs Initiative for
   * each phase that has already transpired" (maintainer ruling 2026-11-07: added on the GM's click, the
   * per-phase figure editable). The GM confirms or edits the figure; nothing happens on Cancel but the IC
   * still joins the tracker unrolled.
   */
  static async rollTriggeredICInitiative(combat, combatants, offsetFromCard = null) {
    if (!combat || !combatants?.length) return;
    // TODO 128: the Sheaf card offers the offset (−10 × phases past, MDF p.23) in an editable field — use it as given.
    if (offsetFromCard !== null && !Number.isNaN(Number(offsetFromCard))) {
      return SR3EActor._rollICInitiativeWith(combat, combatants, Number(offsetFromCard));
    }
    const { SheafRules } = await import('./../data/sheaf-rules.mjs');
    const flags = combat.flags?.The2ndChumming3e ?? {};
    const pass = flags.queue?.[flags.queueIndex ?? 0]?.pass ?? 1;
    const elapsed = Math.max(0, pass - 1);
    let perPhase = null;
    await foundry.applications.api.DialogV2.wait({
      window: { title: 'Triggered IC — initiative' },
      content: `<p>${elapsed} phase${elapsed === 1 ? '' : 's'} already past (MDF p.23). Initiative penalty per phase:</p>
        <input type="number" id="ic-pen" value="${SheafRules.initiativePenalty(2)}" step="1" style="width:80px"/>`,
      buttons: [
        { label: 'Roll', action: 'roll', default: true,
          callback: (_e, _b, d) => { perPhase = parseInt(d.element.querySelector('#ic-pen')?.value); } },
        { label: 'Skip', action: 'skip' },
      ],
    });
    if (perPhase == null || Number.isNaN(perPhase)) return;
    return SR3EActor._rollICInitiativeWith(combat, combatants, perPhase * elapsed);
  }

  /** Roll each triggered IC's Initiative, add `offset` (never below 1), and rebuild the queue. */
  static async _rollICInitiativeWith(combat, combatants, offset) {
    const cf = combat.flags?.The2ndChumming3e ?? {};
    const fromPass = { round: combat.round, pass: cf.queue?.[cf.queueIndex ?? 0]?.pass ?? 1 };
    for (const c of combatants) {
      if (!c.actor) continue;
      const rolled = await c.actor.rollInitiative();
      const score = Math.max(1, rolled + offset);
      await c.update({ initiative: score, flags: { The2ndChumming3e: { baseInitiative: score, currentInitiative: score, fromPass,
        passesRemaining: Math.ceil(score / 10) } } });
    }
    await combat.rebuildQueue();
  }

  static async handleMatrixICResistClick(btn) {
    const payload = JSON.parse(btn.dataset.payload);
    const actor   = actorFrom(payload.icActorId);
    if (!actor) return;
    await actor._postICResistCard(payload);
  }

  static async handleMatrixICResistRollClick(btn) {
    const payload = JSON.parse(btn.dataset.payload);
    const card    = btn.closest('.sr-soak-card');
    const pool    = parseInt(card.querySelector('.sr-matrix-resist-pool')?.value) || 1;
    const tn      = parseInt(card.querySelector('.sr-matrix-resist-tn')?.value)   || 2;
    const actor   = actorFrom(payload.icActorId);
    if (!actor) return;

    btn.disabled    = true;
    btn.textContent = '⏳ Rolling…';

    const label = `${actor.name}: Resist Matrix Damage`;
    await actor.rollPool(pool, tn, label, {
      isMatrixSoakRoll:  true,
      matrixSoakContext: {
        icActorId:   payload.icActorId,
        stagedPower: payload.stagedPower,
        stagedLevel: payload.stagedLevel,
        isStun:      payload.isStun,
        rawDamage:   payload.rawDamage,
      },
    });
  }

  static async handleDeckerMatrixResistClick(btn) {
    const payload = JSON.parse(btn.dataset.payload);
    const actor   = actorFrom(payload.deckerActorId);
    if (!actor) return;
    await actor._postDeckerMatrixSoakCard(payload);
  }

  static async handleDeckerMatrixResistRollClick(btn) {
    const payload = JSON.parse(btn.dataset.payload);
    const card    = btn.closest('.sr-soak-card');
    const pool    = parseInt(card.querySelector('.sr-matrix-decker-resist-pool')?.value) || 1;
    const tn      = parseInt(card.querySelector('.sr-matrix-decker-resist-tn')?.value)   || 2;
    const actor   = actorFrom(payload.deckerActorId);
    if (!actor) return;

    btn.disabled    = true;
    btn.textContent = '⏳ Rolling…';

    const label = `${actor.name}: Resist Matrix Damage (MPCP)`;
    await actor.rollPool(pool, tn, label, {
      isDeckerMatrixSoakRoll:  true,
      deckerMatrixSoakContext: {
        deckerActorId: payload.deckerActorId,
        icActorId:     payload.icActorId,
        stagedPower:   payload.stagedPower,
        stagedLevel:   payload.stagedLevel,
        isStun:        payload.isStun,
        rawDamage:     payload.rawDamage,
      },
    });
  }

  /**
 * Ensure all attributes have a numeric value property
 * @protected
 */
_ensureAttributeValues(attr) {
  if (!attr) {
    this.system.attributes = {};
    return;
  }
  
  const defaults = {
    body: 3, quickness: 3, strength: 3, charisma: 3,
    intelligence: 3, willpower: 3, essence: 6, magic: 0
  };
  
  for (const [key, defaultVal] of Object.entries(defaults)) {
    if (!attr[key]) {
      attr[key] = { base: defaultVal, value: defaultVal };
    } else {
      // Ensure base exists
      if (attr[key].base === undefined || attr[key].base === null) {
        attr[key].base = defaultVal;
      }
      // Ensure value exists and is a number
      if (attr[key].value === undefined || attr[key].value === null) {
        attr[key].value = attr[key].base;
      }
      // Convert to numbers
      attr[key].base = Number(attr[key].base);
      attr[key].value = Number(attr[key].value);
    }
  }
  
  // Special handling for reaction
  if (!attr.reaction) {
    const quick = attr.quickness?.base ?? 3;
    const intel = attr.intelligence?.base ?? 3;
    const reactionBase = Math.max(1, Math.floor((quick + intel) / 2));
    attr.reaction = {
      base: reactionBase,
      value: reactionBase,
      bonus: 0,
      override: false
    };
  } else {
    if (attr.reaction.base === undefined) {
      const quick = attr.quickness?.base ?? 3;
      const intel = attr.intelligence?.base ?? 3;
      attr.reaction.base = Math.max(1, Math.floor((quick + intel) / 2));
    }
    if (attr.reaction.value === undefined) {
      attr.reaction.value = attr.reaction.base + (attr.reaction.bonus ?? 0);
    }
    if (attr.reaction.bonus === undefined) attr.reaction.bonus = 0;
    if (attr.reaction.override === undefined) attr.reaction.override = false;
    
    // Convert to numbers
    attr.reaction.base = Number(attr.reaction.base);
    attr.reaction.value = Number(attr.reaction.value);
    attr.reaction.bonus = Number(attr.reaction.bonus);
  }
}

_prepareVehicle(sys, attr) {
  if (!sys.derived) sys.derived = {};
  if (!sys.damage)  sys.damage  = { value: 0 };
  sys.derived.damageMax = VehicleDamage.BOXES;   // ten boxes, whatever the Body · SR3 p.145
  // What the mods change (TODO 265, `vehicle-mods.mjs`): the effective figures, never saved — the typed `base` stays the
  // vehicle's own. `attributes.X.value` is bound by no input; ECM / ECCM go to `derived.ew` (their inputs bind `ew.X`).
  const mods = VehicleMods.effective(this, this.items ?? []);
  if (!sys.derived.ew) sys.derived.ew = {};
  for (const [stat, r] of Object.entries(mods.stats)) {
    if (stat === 'ecm' || stat === 'eccm') { sys.derived.ew[stat] = r.value; continue; }
    if (!attr[stat]) attr[stat] = { base: r.own };
    attr[stat].value = r.value;
  }
  sys.derived.vehicleMods = mods;
}

_prepareCharacter(sys, attr) {
  let wm        = sys.woundMod ?? 0;
  // ⚖ Edges and Flaws (SRComp pp.15-31, TODO 432) — summed once; what each hook reads is `sys.derived.edgeFlaw`.
  const edgeFlaw = EdgesFlaws.summarize(EdgesFlaws.rows(this.items));
  const isAdept = (sys.magicType ?? '') === 'Adept';

  /**
   * Bonus dice granted to a NAMED skill, summed across every source: `{ skillName → dice }`.
   *
   * Deliberately source-agnostic. Adept Improved Ability populates it today; cyberware and
   * bioware that boost a specific skill are meant to feed the same map, so that consumers —
   * the roll paths and the sheet's bonus column — never need to know where a die came from.
   *
   * Gate contributions HERE, at the point of derivation, not at the point of use. A reader
   * that re-checks `isAdept` can only produce one outcome: a value present in the map that
   * is silently dropped on the way to the dice. Consumers must trust this map.
   */
  const skillBonusDice = {};
  // ⚠ The same dice, keyed the same way, but remembering WHO GAVE THEM. `skillBonusDice` is a
  // flat total, so by the time anything renders "+6 augmentation" there is no way to say which
  // items made the 6 — asked in play 2026-08-21 and unanswerable without this. Consumers that
  // only need the number keep using the flat map; anything explaining itself reads this.
  const skillBonusSources = {};
  const _addSkillDice = (name, dice, label, meta = {}) => {
    const key = (name ?? '').trim();
    if (!key || !dice) return;
    skillBonusDice[key] = (skillBonusDice[key] ?? 0) + dice;
    // ⚠ `note` and `kind` are structured, not baked into the label. An earlier version
    // appended "(capped at 4 — p.169)" to the label string, which reads fine in one place and
    // is unusable everywhere else — the card wants the note on its own line, the ⓘ dialog
    // wants it in its own column, and neither can get it back out of a sentence.
    (skillBonusSources[key] ??= []).push({
      label: label ?? 'augmentation', dice,
      kind: meta.kind ?? 'augmentation',   // 'adept' | 'cyber' | 'bio' | 'augmentation'
      note: meta.note ?? null,             // why this number is what it is
    });
  };

  // Category-wide bonuses are a SEPARATE list, not entries in the map above. The map is
  // applied automatically everywhere; these are offered as a checkbox on the Roll Skill
  // dialog, because the rule they exist for (Enhanced Articulation, M&M p.66) has a clause
  // — "physical use of Vehicle Skills" — that no amount of sheet data can settle.
  // See SR3EActor.skillCategoryBonus.
  const skillCategoryBonuses = [];
  const _addSkillCategory = (label, raw, dice) => {
    const categories = SR3EActor.parseSkillCategories(raw);
    if (!categories.length || !dice) return;
    skillCategoryBonuses.push({ label, dice, categories });
  };

  /* ⚠ Declared ABOVE the cyber/bio loop, not with the adept block that first used them.
   * Since TODO 30 the cyber/bio loop feeds these too, and leaving them below it is a
   * temporal-dead-zone error the moment anything there touches one. */
  /**
   * Bonuses scoped to a SITUATION rather than to a skill or a category — TODO 70.
   *
   * `{ label, situation, dice, tn, pool }`. The third and last bonus channel: `skillBonusDice`
   * promises "always applies" and `skillCategoryBonuses` is opt-in per roll, and neither can
   * say *"these dice can only be used for counterattacks"* (MITS p.149) or *"these dice do not
   * apply to any other type of Reaction Test"* (p.151). A flow that knows its situation claims
   * the matching bonuses; everything else offers them as a checkbox.
   */
  const situationalBonuses = [];
  // ⚖ Resistance to Pathogens / Weak Immune System (SRComp p.21, TODO 434): a Body die for or against DISEASE, offered (unticked) on the Body roll.
  { const dz = EdgesFlaws.diseaseBonus(edgeFlaw); if (dz) situationalBonuses.push(dz); }
  /** Triggered cyber/bioware — every one the actor owns, active or not (TODO 30). */
  const triggeredAugs = [];
  /** Adept powers whose rule the system states but cannot resolve — surfaced on the sheet. */
  const adeptNotes = [];

  /* Where every attribute modifier comes from · TODO 100 (requested in play). The sheet shows
   * the sums; hovering one names what made it. Recorded as each bonus is applied, so the
   * explanation cannot drift from the arithmetic. `kind` groups them for the sheet's chips. */
  const attributeSources = { body: [], quickness: [], strength: [], charisma: [], intelligence: [],
                             willpower: [], reaction: [], magic: [], initiativeDice: [] };
  const _SRC_KEY = { bod: 'body', qui: 'quickness', str: 'strength', cha: 'charisma', int: 'intelligence',
                     wil: 'willpower', rea: 'reaction', mag: 'magic' };
  const _source = (short, amount, label, kind, note = '') => {
    const key = _SRC_KEY[short] ?? short;
    if (amount && attributeSources[key]) attributeSources[key].push({ label, amount, kind, note });
  };
  const _BONUS_FIELDS = [['bod', 'bonusBod'], ['qui', 'bonusQui'], ['str', 'bonusStr'], ['cha', 'bonusCha'],
                         ['int', 'bonusInt'], ['wil', 'bonusWil']];
  /** Reaction bonuses by package — only the one `reflexBonus` keeps is credited (p.169). */
  const reactionFrom = { cyber: [], adept: [], quiExcluded: [], initCyber: [], initAdept: [] };

  // Cyber/bio augmentation bonuses — summed from all cyberware and bioware items
  const cyberBonus = { bod: 0, qui: 0, str: 0, cha: 0, int: 0, wil: 0, rea: 0, initDice: 0,
                       reaNotRigDeck: 0, quiNotForReaction: 0 };
  const _sr3e = globalThis.game?.sr3e?.SR3E ?? null;
  /** Items that forbid other Reaction/Initiative enhancement, and the ones that conflict. */
  const reactionExclusiveItems = [];
  const otherReactionEnhancers = [];
  // Built-in implants too — a Strength Enhancement inside a cyberarm still raises Strength (TODO 276, `CyberCapacity.flatten`).
  for (const item of CyberCapacity.fitted(this.items ?? [])) {   // never one in Storage
    if (item.type !== 'cyberware' && item.type !== 'bioware') continue;
    const s = item.system;
    cyberBonus.bod      += s.bonusBod      ?? 0;
    cyberBonus.qui      += s.bonusQui      ?? 0;
    cyberBonus.str      += s.bonusStr      ?? 0;
    cyberBonus.cha      += s.bonusCha      ?? 0;
    cyberBonus.int      += s.bonusInt      ?? 0;
    cyberBonus.wil      += s.bonusWil      ?? 0;
    cyberBonus.rea      += s.bonusRea      ?? 0;
    for (const [k, f] of _BONUS_FIELDS) _source(k, s[f] ?? 0, item.name, item.type === 'bioware' ? 'bio' : 'cyber');
    if ((s.bonusRea ?? 0) !== 0) reactionFrom.cyber.push({ label: item.name, amount: s.bonusRea, kind: item.type === 'bioware' ? 'bio' : 'cyber' });
    if ((s.bonusInitDice ?? 0) !== 0) reactionFrom.initCyber.push({ label: item.name, amount: s.bonusInitDice, kind: item.type === 'bioware' ? 'bio' : 'cyber' });
    // ⚠ Enhanced Articulation's +1 Reaction does not apply to rigging or decking (M&M p.66),
    // so the portion of `rea` that comes from such items is tracked SEPARATELY rather than
    // subtracted later by name — by the time initiative is rolled the items are long gone.
    if ((s.bonusRea ?? 0) !== 0
      && (globalThis.game?.sr3e?.SR3E?.reactionNotForRigOrDeck ?? [])
        .some(re => re.test(item.name ?? ''))) {
      cyberBonus.reaNotRigDeck += s.bonusRea ?? 0;
    }

    /* ── Move-by-Wire · M&M p.60 (TODO 4) ─────────────────────────────────────────────
     *
     * "The Quickness bonus does not count when calculating the character's Reaction
     * Attribute." Move-by-wire is a passive implant, so unlike the Adrenal Pump this cannot be
     * fixed by applying it later — the excluded portion is tracked and subtracted below.
     */
    if ((s.bonusQui ?? 0) !== 0
      && (_sr3e?.quicknessNotForReaction ?? []).some(re => re.test(item.name ?? ''))) {
      cyberBonus.quiNotForReaction += s.bonusQui ?? 0;
      reactionFrom.quiExcluded.push(`${item.name} +${s.bonusQui}`);
    }
    // "not compatible with any other Reaction- or Initiative-enhancing cyber- or bioware"
    if ((_sr3e?.reactionExclusive ?? []).some(re => re.test(item.name ?? ''))) {
      reactionExclusiveItems.push(item.name);
    } else if ((s.bonusRea ?? 0) !== 0 || (s.bonusInitDice ?? 0) !== 0) {
      otherReactionEnhancers.push(item.name);
    }
    // Named-skill dice, e.g. move-by-wire's "+N dice for Athletics and Stealth Tests".
    for (const e of (_sr3e?.augmentationSkillDice ?? [])) {
      if (!e.match.test(item.name ?? '')) continue;
      const rating = itemRating(item) || 1;
      for (const skill of e.skills) {
        _addSkillDice(skill, (e.perRating ?? 1) * rating, item.name,
          { kind: item.type === 'bioware' ? 'bio' : 'cyber' });
      }
    }
    cyberBonus.initDice += s.bonusInitDice ?? 0;
    // Skill-specific augmentation dice. No item populates `improvedSkillName` yet — the
    // bonus fields are still being imported — but the channel is open, so an entry that
    // gains one starts working with no change to any roll path or to the sheet.
    _addSkillDice(s.improvedSkillName, s.improvedSkillDice ?? 0, item.name,
      { kind: item.type === 'bioware' ? 'bio' : 'cyber' });
    _addSkillCategory(item.name, s.improvedSkillCategory, s.improvedSkillDice ?? 0);

    /* ── Cyber/bioware that is switched on, or scoped to a situation · TODO 30 ──────── */
    const _cfg = globalThis.game?.sr3e?.SR3E ?? {};
    // Situational: the same channel the adept powers use. Nothing new was needed.
    for (const e of (_cfg.augmentationEffects ?? [])) {
      if (!e.match.test(item.name ?? '')) continue;
      if (e.note) adeptNotes.push({ label: item.name, note: e.note });
      if (e.situation && (e.dice || e.tn)) {
        situationalBonuses.push({ label: item.name, situation: e.situation,
          dice: e.dice ?? 0, tn: e.tn ?? 0, pool: 0 });
      }
    }
    // Triggered: collected whether active or not, so the sheet can offer the control.
    for (const t of (_cfg.triggeredAugmentations ?? [])) {
      if (!t.match.test(item.name ?? '')) continue;
      // Level: the stored rating, else the bracketed number the packs use — "Adrenal Pump [2](trig)".
      const lvl   = itemRating(item) || 1;
      const state = sys.augmentations?.[item.id] ?? {};
      const on    = t.kind === 'toggle' ? state.active === true : (state.turns ?? 0) > 0;
      triggeredAugs.push({ id: item.id, name: item.name, cfg: t, level: lvl,
                           active: on, turns: state.turns ?? 0 });
      if (t.note) adeptNotes.push({ label: item.name, note: t.note });
    }
  }

  // Adept power bonuses — summed from all adeptpower items
  const adeptBonus    = { bod: 0, qui: 0, str: 0, cha: 0, int: 0, wil: 0, mag: 0, rea: 0, initDice: 0 };
  // Improved Ability is resolved LATER, not here: its cap is against effective Magic
  // (p.169), and Magic is not derived until Essence and Bio Index are known, well below.
  // Collect the raw claims now; a second pass past the Magic derivation applies the cap.
  const pendingImprovedAbility = [];
  /** Powers whose level exceeds Magic (p.168). Reported on the sheet, never clamped. */
  const overLevelled = [];
  // ⚠ The BASE Magic, deliberately. This cap is about what the character may have BOUGHT,
  // which does not shrink when Essence or a bio index temporarily suppresses effective Magic
  // — that is Magic loss, and the book handles it by making the adept give powers up, not by
  // retroactively invalidating the sheet.
  // ⚠ Kept geasa count, broken ones don't: breaking one lowers Magic, so non-geased powers may be over (MitS p.33).
  const magicForCaps = attr.magic?.base ?? 0;
  const capWithGeasa = magicForCaps + Geasa.magicBonus(sys.geasa, magicForCaps)
    + AdeptGeasa.magicBonus(sys.powerGeasa, magicForCaps);
  /** Attribute Boosts whose power is shut off by its geas (MitS p.33). */
  const boostsOff = new Set();
  const boostsOn  = new Set();
  /** Extra COMBAT POOL dice (Combat Sense, p.169) — not skill dice, so not the map above. */
  let adeptCombatPool = 0;
  /** Pain Resistance levels (p.170) — offsets the wound modifier, resolved further down. */
  let painResistance = 0;
  /** Mystic Armor levels (p.170) — Impact armour, cumulative with worn. */
  let mysticArmor = 0;
  /** Killing Hands: the purchased Damage Level, or null. Declared per attack (p.170). */
  let killingHands = null;
  let missileParry = false;
  /** Penetrating Strike levels (SOTA2 p.67) — reduces the TARGET's Impact armour. */
  let penetratingStrike = 0;
  if (isAdept) {
    // ⚠ `globalThis.game`, not bare `game` — an undeclared identifier is a ReferenceError,
    // which optional chaining does NOT rescue. The unit tests call this with no Foundry
    // globals at all, and `game?.x` throws there just as loudly as `game.x`.
    const kindOf = globalThis.game?.sr3e?.SR3E?.adeptPowerKind;
    for (const item of (this.items ?? [])) {
      if (item.type !== 'adeptpower') continue;
      const s    = item.system;
      const lvl  = s.hasLevels ? (s.level ?? 1) : 1;
      const kind = kindOf ? kindOf(item.name) : 'other';

      // SR3 p.168: "An adept cannot have more levels in a power than the adept's Magic Attribute." Read from
      // wherever the level is stored (`AdeptLevels.levelOf`: `system.level` for a levelled power, the NAME for
      // a fixed-level one such as Imp. Reflexes Level 3). ⚠ Checked BEFORE the Attribute Boost `continue` below,
      // and for every kind: the first cut checked only `hasLevels` powers after that `continue`, so a fixed-level
      // power or an Attribute Boost above Magic raised no warning. Warn only — the sheet never clamps.
      const capLevel = AdeptLevels.levelOf(item.name, s);
      if (capLevel > capWithGeasa) overLevelled.push({ name: item.name, level: capLevel });

      // A broken geas shuts off the powers under it, and only those · MitS p.33 (TODO 380).
      const off = AdeptGeasa.powerOff(s, sys.powerGeasa);
      if (kind === 'attributeBoost') {
        const target = globalThis.game?.sr3e?.SR3E?.attributeBoostTarget?.(item.name);
        if (target) (off ? boostsOff : boostsOn).add(target);
      }
      if (off) {
        const mageWarn = /^magical\s*power/i.test(item.name) ? ' No Magical Skill may be used while it is (MitS p.24).' : '';
        adeptNotes.push({ label: item.name, note: `Geas broken — this power does not function (MitS p.33).${mageWarn}` });
        continue;
      }

      // ⚠ **A levelled power's bonus is PER LEVEL** — *"Each level of this power increases
      // the Attribute by 1"* (p.169), and the upstream `Mods` string stores `+1STR` for a
      // power with `hasLevels: true`. Multiplying was missing until 2026-08-29, so Improved
      // Physical Attribute 3 would have granted +1 rather than +3 the moment the pack data
      // landed. Powers with fixed levels (Improved Reflexes 1/2/3) ship as separate items
      // with `hasLevels: false` and absolute values, so `lvl` is 1 and they are unaffected.
      const mul = n => (n ?? 0) * lvl;

      if (kind === 'attributeBoost') {
        // ⚠ **Attribute Boost contributes NOTHING passively, by design** — TODO 63.
        //
        // It is activated with a Magic Test, lasts a number of Combat Turns equal to the
        // successes, and costs Drain when it lapses (p.168-169). Letting it through this
        // branch would make it permanent, always-on, untested and undrained, AND would stack
        // with the cyberware the power is expressly incompatible with. The live boost is
        // applied from `system.attributeBoost` further down.
        //
        // The shipped packs carry no `Mods` for these, so today this guard changes nothing.
        // It exists so that an upstream edit, or a GM filling the bonus boxes by hand, cannot
        // quietly turn the power into a permanent buff.
        continue;
      }

      adeptBonus.bod      += mul(s.bonusBod);
      adeptBonus.qui      += mul(s.bonusQui);
      adeptBonus.str      += mul(s.bonusStr);
      adeptBonus.cha      += mul(s.bonusCha);
      adeptBonus.int      += mul(s.bonusInt);
      adeptBonus.wil      += mul(s.bonusWil);
      adeptBonus.mag      += mul(s.bonusMag);
      adeptBonus.rea      += mul(s.bonusRea);
      adeptBonus.initDice += mul(s.bonusInitDice);
      {
        const label = s.hasLevels ? `${item.name} ${lvl}` : item.name;
        for (const [k, f] of [..._BONUS_FIELDS, ['mag', 'bonusMag']]) _source(k, mul(s[f]), label, 'adept');
        if (mul(s.bonusRea)) reactionFrom.adept.push({ label, amount: mul(s.bonusRea), kind: 'adept' });
        if (mul(s.bonusInitDice)) reactionFrom.initAdept.push({ label, amount: mul(s.bonusInitDice), kind: 'adept' });
      }

      // Improved Ability: a levelled power grants dice equal to its level, otherwise 1.
      // The label carries the level too — a bare "Improved Ability" beside 6 dice explains
      // nothing. Deferred so the p.169 cap can see Magic; see `pendingImprovedAbility`.
      if (s.improvedSkillName) {
        // ⚠ **Every adept power that names a skill is capped**, not only the ones whose name
        // the classifier recognises. `improvedSkillName` on an adept power IS Improved
        // Ability — no other adept power grants dice to a *named skill*; the rest grant them
        // to a KIND of test (TODO 70), which this field cannot express.
        //
        // Gating the cap on `adeptPowerKind` was the first cut, and it would have made a
        // rules limit depend on name-matching against four packs that spell the power four
        // ways. A rename upstream would then un-cap it silently — failing in the direction
        // that hands out dice the rules forbid, which is the defect this whole item exists
        // to remove.
        //
        // ⚠ Cyber/bioware use the same field and are NOT capped: p.169 is an adept rule.
        // That branch is above and untouched.
        pendingImprovedAbility.push({
          skill: s.improvedSkillName,
          level: lvl,
          label: s.hasLevels ? `${item.name} ${lvl}` : item.name,
        });
      }
      /* ⚠ **Improved Ability may NOT use the category channel** · SR3 p.169 (TODO 62)
       *
       * The power applies to *"a specific Active Skill"*. The pack names invite the opposite
       * reading — `Imp Abl Combat Skl*->` looks like a scope — but the book's **Improved
       * Ability Costs Table** uses the category only to set the COST PER DIE (Physical .25,
       * Combat .5), and the trailing `->` is the upstream generator's marker for "name the
       * skill here". Left open, `Imp Abl Combat Skl` with category `Combat skills` buys dice
       * across every combat skill for half a Power Point.
       *
       * The channel itself stays — it is right for genuinely category-wide powers — so this
       * excludes one kind of power rather than removing the feature.
       */
      if (kind !== 'improvedAbility') {
        _addSkillCategory(item.name, s.improvedSkillCategory, lvl);
      }

      /* ── What the power actually DOES · TODO 66-70 ──────────────────────────────
       *
       * ⚠ `effectLvl` is NOT `lvl`. Nineteen shipped powers carry their level in the NAME
       * with `hasLevels: false` and `level: 1` — Combat Sense +3, Kinesics Level 3,
       * Penetrating Strike Level 2 — so reading `system.level` makes every one of them
       * level 1. `lvl` stays correct for Power Point cost, where a fixed-level item's cost
       * already covers its level; the two must not be conflated.
       */
      const effectLvl = globalThis.game?.sr3e?.SR3E?.adeptPowerLevel?.(item.name, s) ?? lvl;
      const eff = globalThis.game?.sr3e?.SR3E?.adeptPowerEffect?.(item.name, effectLvl) ?? null;
      if (eff) {
        if (eff.note) adeptNotes.push({ label: item.name, note: eff.note });
        adeptCombatPool += eff.situation ? 0 : (eff.pool ?? 0);
        if (eff.situation && (eff.dice || eff.tn || eff.pool)) {
          situationalBonuses.push({
            label: item.name, situation: eff.situation,
            dice: eff.dice ?? 0, tn: eff.tn ?? 0, pool: eff.pool ?? 0,
            // Enhanced Perception is capped at min(Intelligence, Magic) exactly as Improved
            // Ability is capped (p.169). Resolved with the others, once Magic is known.
            capBy: eff.capBy ?? null,
          });
        }
      }

      // Direct effects — each changes a specific derived number rather than granting dice.
      switch (kind === 'other' ? SR3EActor._directPowerKind(item.name) : null) {
        case 'painResistance':    painResistance    += effectLvl; break;
        case 'mysticArmor':       mysticArmor       += effectLvl; break;
        case 'penetratingStrike': penetratingStrike += effectLvl; break;
        case 'killingHands':      killingHands = SR3EActor.killingHandsLevel(item.name) ?? killingHands; break;
        // Cost 1, no levels — a capability, not a quantity (p.170).
        case 'missileParry':      missileParry = true; break;
        default: break;
      }
    }
  }

  /* ── Pain Resistance · SR3 p.170 (TODO 69) ────────────────────────────────────────
   *
   * > "Subtract your level of Pain Resistance from your current damage before determining
   * > your injury modifiers."
   *
   * ⚠ Recomputed HERE rather than in `prepareDerivedData`, because the level is not known
   * until the adept items have been walked. `wm` is captured at the top of this method and
   * feeds Initiative and the pools below, so it is reassigned too — leaving it stale would
   * apply the power to the sheet's wound display and to nothing that rolls.
   * ⚠ The wound TRACK is untouched. The power changes the effect of damage, not the damage.
   */
  /* ── Damage Compensators · M&M p.71 (TODO 116) — the same subtraction, from bioware:
   * > "Subtract the user's level in damage boxes from his current damage before determining
   * > injury modifiers. Compensators work equally on Physical and Stun Condition Monitors."
   * They did NOTHING until 0.5.2 — no code read them (reported in play).
   * ⚠ The LARGER of the two, never the sum: M&M p.78 makes Pain Resistance *"incompatible with
   * pain editors or damage compensators"*. Reported, not enforced — the better one applies. */
  const damageCompensators = SR3EActor.damageCompensatorLevel(this.items);
  /* Drugs · M&M pp.105-123 (TODO 124) — everything the substance records add up to, resolved once.
   * Two of them land on this lookup: a drug's pain resistance ("equivalent to N levels of the adept
   * power" — the larger of it and the power, never the sum), and Stun that lasts only while it runs —
   * forced withdrawal's "persistent Moderate mental wound" (p.110), Cram's crash (p.122) — added to
   * the Stun boxes the LOOKUP reads. The track itself is never touched. */
  const drugs = DrugRules.totals(sys.substances);
  // High Pain Tolerance (SRComp p.20) is the Pain Resistance power by another name: the larger one counts, never the sum.
  const woundOffset = Math.max(painResistance, drugs.painResistance, damageCompensators, edgeFlaw.painBoxes);
  if (woundOffset > 0 || drugs.stunBoxes > 0) {
    const stunBoxes = SR3EActor.painAdjustedBoxes((sys.wounds?.stun?.value ?? 0) + drugs.stunBoxes, woundOffset);
    const physBoxes = SR3EActor.painAdjustedBoxes(sys.wounds?.physical?.value ?? 0, woundOffset);
    const raw = -(SR3EActor._trackMod(stunBoxes) + SR3EActor._trackMod(physBoxes));
    sys.rawWoundMod = raw;
    sys.woundMod    = Math.min(0, raw + (sys.stimBonus ?? 0));
    wm = sys.woundMod;
  }
  // Low Pain Tolerance (SRComp p.20): wounds count one level higher for the wound modifier — each track separately.
  if (edgeFlaw.woundLevel > 0) {
    const stunBoxes = SR3EActor.painAdjustedBoxes((sys.wounds?.stun?.value ?? 0) + (drugs.stunBoxes ?? 0), woundOffset);
    const physBoxes = SR3EActor.painAdjustedBoxes(sys.wounds?.physical?.value ?? 0, woundOffset);
    const bump = m => EdgesFlaws.bumpWoundMod(m, edgeFlaw);
    const raw = -(bump(SR3EActor._trackMod(stunBoxes)) + bump(SR3EActor._trackMod(physBoxes)));
    sys.rawWoundMod = raw;
    sys.woundMod    = Math.min(0, raw + (sys.stimBonus ?? 0));
    wm = sys.woundMod;
  }

  /* Natural dermal armor · SR3 p.56 — an augmentation of Body, like Dermal Plating, but kept
   * apart from `cyberBonus` because Attribute Boost reads that for TECHNOLOGICAL increases it
   * cannot combine with (p.169). See `SR3E.racialDermalArmor`. */
  const racialBonus = { bod: SR3EActor.racialDermalArmor(sys.metatype) };
  _source('bod', racialBonus.bod, 'Troll dermal armor', 'racial', 'SR3 p.56');

  /* A dwarf's +2 Body against disease and toxins (p.56) — a SITUATIONAL bonus, beside
   * Nephritic Screen, not an attribute change. See `SR3E.racialSituational` · TODO 98. */
  for (const b of SR3EActor.racialSituational(sys.metatype)) situationalBonuses.push(b);

  // Apply cyber/bio + adept power + racial dermal bonuses to core attributes — derivations below use .value
  const _cyberKey = { body: 'bod', quickness: 'qui', strength: 'str', charisma: 'cha', intelligence: 'int', willpower: 'wil' };
  for (const key of ['body', 'quickness', 'strength', 'charisma', 'intelligence', 'willpower']) {
    if (attr[key]) {
      attr[key].value = (attr[key].base ?? 0)
        + (cyberBonus[_cyberKey[key]] ?? 0)
        + (adeptBonus[_cyberKey[key]] ?? 0)
        + (racialBonus[_cyberKey[key]] ?? 0);
    }
  }

  /* ── Attribute Boost — the live, expiring boost · SR3 p.168-169 (TODO 63) ──────────
   *
   * Applied HERE, after the passive bonuses and before Reaction, Combat Pool and armour
   * encumbrance, so a boosted Quickness flows through all three exactly as a bought point
   * would. That is RAW for the neighbouring power — *"Improving Quickness improves Reaction
   * and Combat Pool normally"* (p.169) — and there is no reason a temporary point behaves
   * differently from a permanent one.
   *
   * ⚠ The boost is read off `system.attributeBoost`, NOT off the item. See the guard in the
   * adept loop above for why.
   * ⚠ Ceiling is 2× the Racial Modified Limit (p.169). Clamped rather than refused: the
   * activation dialog already prevents overshoot, and a GM who edits an attribute upward
   * afterwards should not silently lose the boost entirely.
   */
  const boostState = sys.attributeBoost ?? {};
  const boostActive = {};
  for (const key of ['body', 'quickness', 'strength']) {
    const b = boostState[key];
    if (!attr[key] || !b || (b.turns ?? 0) <= 0 || (b.level ?? 0) <= 0) continue;
    if (boostsOff.has(key) && !boostsOn.has(key)) continue;   // the power's geas is broken
    const limit  = EdgesFlaws.attributeLimits(key, SR3EActor.racialLimit(sys.metatype, key), edgeFlaw).limit;   // Exceptional Attribute / Infirm (SRComp pp.17, 20)
    const capped = Math.min(attr[key].value + b.level, SR3EActor.attributeBoostCap(limit));
    boostActive[key] = {
      level:   b.level,
      turns:   b.turns,
      applied: capped - attr[key].value,   // may be less than `level` at the ceiling
      limit,
      // The Drain this boost will cost when it lapses, computed from the value it actually
      // reached. Shown on the sheet so the adept can see the bill before it arrives.
      drainLevel: SR3EActor.attributeBoostDrainLevel({ boosted: capped, limit }),
      drainTN:    SR3EActor.attributeBoostDrainTN(capped),
      // ⚠ p.169: *"not compatible with any artificial (cyberware) enhancements, nor
      // spell-based increases"*. Reported, not enforced — the system cannot see a
      // sustained spell, so refusing on the half it CAN see would be arbitrary.
      cyberConflict: (cyberBonus[_cyberKey[key]] ?? 0) > 0,
    };
    _source(key, capped - attr[key].value, `Attribute Boost — ${b.turns} Combat Turn${b.turns === 1 ? '' : 's'} left`,
      'boost', capped - attr[key].value < b.level ? `SR3 p.168, capped at ${SR3EActor.attributeBoostCap(limit)}` : 'SR3 p.168');
    attr[key].value = capped;
  }

  /* ── Drugs running, and drugs crashing · M&M pp.117-123 (TODO 124) ─────────────────
   *
   * Applied HERE, with the other live boosts and before Reaction and the pools, because the book
   * says they reach both — Kamikaze's *"these bonuses may also increase calculated reaction and
   * Dice Pools"* (p.119), Jazz's Quickness *"which can increase Reaction"*. The crash's own
   * figures land the same way (Jazz −1 Quickness). Floored at 1, like every attribute here.
   * ⚠ Novacoke's crash is not a delta — *"Charisma is reduced to 1 and his Willpower is reduced by
   * half (round down)"* — so it is applied after the sums. */
  const _drugAttr = { bod: 'body', qui: 'quickness', str: 'strength', cha: 'charisma', int: 'intelligence', wil: 'willpower' };
  for (const src of drugs.sources) {
    const key = _drugAttr[src.key];
    if (!key || !attr[key]) continue;
    attr[key].value = Math.max(1, (attr[key].value ?? 0) + src.amount);
    _source(src.key, src.amount, src.label, 'drug', 'M&M');
  }
  if (drugs.chaTo !== null && attr.charisma && attr.charisma.value > drugs.chaTo) {
    _source('cha', drugs.chaTo - attr.charisma.value, 'Novacoke crash — reduced to 1', 'drug', 'M&M p.122');
    attr.charisma.value = drugs.chaTo;
  }
  if (drugs.wilHalf && attr.willpower) {
    const half = Math.max(1, Math.floor(attr.willpower.value / 2));
    _source('wil', half - attr.willpower.value, 'Novacoke crash — halved', 'drug', 'M&M p.122');
    attr.willpower.value = half;
  }

  /* Armour burden · SR3 p.285 — TODO 112. `layeredArmor` holds both rules: Combat Pool dice
   * lost to the full ratings worn, and the Quickness TN penalty when layering.
   * ⚠ Quickness itself is NOT lowered. It used to be (−1 per 2 points over), which also cut
   * Reaction, the Combat Pool by half as much, and every Quickness roll — none of it the book's
   * rule, which takes Combat Pool dice. Implant armour is excluded, as before (M&M p.35). */
  // Gel-packed armour counts 50% higher for the Combat Pool only (CC p.54, TODO 276): `pool*`.
  const armorBurden = SR3EActor.layeredArmor(
    SR3EActor.wornArmorItems(this).map(i => ({
      name: i.name, ...ArmorMods.ratings(i), outfit: ArmorOutfits.lineOf(i),
      poolBallistic: ArmorMods.poolRatings(i).ballistic, poolImpact: ArmorMods.poolRatings(i).impact,
      accessory: SR3EActor.isArmorAccessory(i),
    })),
    attr.quickness?.value ?? 0);
  const armorPoolPenalty   = armorBurden.combatPoolPenalty;
  const armorQuicknessTN   = armorBurden.quicknessTN;

  // Improved Reflexes does not stack with wired reflexes · SR3 p.169 — TODO 64.
  // ⚠ One resolution, read by BOTH Reaction and the Initiative dice below. Deriving it twice
  // is how the two could disagree — a character with the adept package for Reaction and the
  // cyber package for dice, which is neither of the two things the rule allows.
  const reflex = SR3EActor.reflexBonus({
    adeptRea:  adeptBonus.rea,  adeptInit: adeptBonus.initDice,
    cyberRea:  cyberBonus.rea,  cyberInit: cyberBonus.initDice,
  });

  // The Reaction package that counts, and the one p.169 drops (TODO 100 names both on the sheet).
  for (const r of (reflex.source === 'adept' ? reactionFrom.adept : reflex.source === 'cyber' ? reactionFrom.cyber : [])) {
    attributeSources.reaction.push(r);
  }
  for (const r of (reflex.source === 'adept' ? reactionFrom.initAdept : reflex.source === 'cyber' ? reactionFrom.initCyber : [])) {
    attributeSources.initiativeDice.push(r);
  }
  if (reflex.dropped) {
    const why = r => ({ ...r, amount: 0, note: `+${r.amount} not applied — does not stack with ${reflex.source === 'adept' ? 'Improved Reflexes' : 'the cyberware'} (SR3 p.169)` });
    for (const r of (reflex.source === 'adept' ? reactionFrom.cyber : reactionFrom.adept)) attributeSources.reaction.push(why(r));
    for (const r of (reflex.source === 'adept' ? reactionFrom.initCyber : reactionFrom.initAdept)) attributeSources.initiativeDice.push(why(r));
  }
  if (cyberBonus.quiNotForReaction) {
    attributeSources.reaction.push({ label: reactionFrom.quiExcluded.join(', '), amount: 0,
      kind: 'note', note: 'Quickness that does not count toward Reaction (M&M p.60)' });
  }

  // Reaction — derived from force-enhanced QUI + INT per RAW, minimum 1
  let reactionInputs = null;
  if (attr.reaction) {
    /* ⚠ Move-by-wire's Quickness is excluded here and ONLY here · M&M p.60 — "The Quickness
     * bonus does not count when calculating the character's Reaction Attribute." It still
     * reaches the Combat Pool below, which the book does not exclude, and it is still the
     * character's real Quickness everywhere else. */
    const quiForReaction = Math.max(0, (attr.quickness?.value ?? 0) - (cyberBonus.quiNotForReaction ?? 0));
    const baseReaction = Math.max(1, Math.floor(
      (quiForReaction + (attr.intelligence?.value ?? 0)) / 2
    ));
    attr.reaction.base = baseReaction;
    // The numbers actually used, for the sheet's hover (TODO 100). They are NOT the attributes'
    // final values: move-by-wire's Quickness is excluded above, and a running Adrenal Pump or Pain
    // Editor lands after this line — the sheet printed the final values and did not add up.
    reactionInputs = { quickness: quiForReaction, intelligence: attr.intelligence?.value ?? 0 };

    if (!attr.reaction.override) {
      // A drug's Reaction (Cram +1, Zen −2 — M&M p.122) is chemical, so p.169's bar on combining
      // technological and magical increases does not decide it; it adds to whichever package won.
      attr.reaction.value = Math.max(1, baseReaction
        + (attr.reaction.reactionBonus ?? 0) + (attr.reaction.bonus ?? 0)
        + reflex.rea + drugs.rea);
      for (const s of drugs.sources) if (s.key === 'rea') attributeSources.reaction.push({ label: s.label, amount: s.amount, kind: 'drug', note: 'M&M' });
    }
  }
  for (const s of drugs.sources) if (s.key === 'initDice') attributeSources.initiativeDice.push({ label: s.label, amount: s.amount, kind: 'drug', note: 'M&M' });

  // Essence — reduced by cyberware only (M&M rules: bioware uses Bio Index, not Essence)
  if (attr.essence) {
    // ⚠ Essence loss is PERMANENT — M&M p.147: "Cyberware that is removed does not
    // restore the character's lost Essence." (Core never states the removal case; it
    // only says the cost applies "when the cyberware is installed", p.60.)
    //
    // Deriving it from currently-held cyberware refunded
    // it the moment an item was deleted, and two things hang off Essence — Bio Index
    // capacity (essence + 3) and effective Magic (essence − bioIndex/2) — so a refund
    // silently inflated a character's Magic and their bioware headroom.
    //
    // `essence.lost` is the persisted high-water mark. Taking the max against the live
    // cyberware sum means an actor created before this field existed still reads
    // correctly with `lost: 0`, so no migration script is needed — and installing
    // cyberware shows immediately, before the ratchet hook has written anything.
    attr.essence.value = SR3EActor.essenceValue({
      base: attr.essence.base ?? 6,
      lost: attr.essence.lost ?? null,
      installed: SR3EActor.installedEssenceCost(this.items),
      // A cyberzombie may sit at or below 0 — cybermancy is the exception (M&M pp.50-54, TODO 111).
      cybermancy: !!this.system?.cybermancy?.is,
    });
  }

  // Bio Index (M&M p.XX): capacity = Essence + 3; effective magic = Essence − (totalBioIndex ÷ 2)
  let totalBioIndex = 0;
  for (const item of (this.items ?? [])) {
    if (item.type === 'bioware') {
      totalBioIndex += parseFloat(item.system?.bioIndex ?? 0);
    }
  }
  totalBioIndex = Math.round(totalBioIndex * 1000) / 1000;
  const bioIndexCapacity = Math.round(((attr.essence?.value ?? 6) + 3) * 100) / 100;
  const bioIndexOver     = totalBioIndex > bioIndexCapacity;

  // Magic — capped by effective magic (Essence − bioIndex÷2, plus a point per initiate grade, MitS p.58), then adept force
  const magicBase     = attr.magic?.base ?? 0;
  const essenceVal    = attr.essence?.value ?? 6;
  const essenceMagic  = Math.max(0, essenceVal - (totalBioIndex / 2));
  const magicGrades   = Math.max(0, sys.initiateGrade ?? 0);
  const effectiveMagic = essenceMagic + magicGrades;
  if (attr.magic && magicBase > 0) {
    attr.magic.value = Initiation.magicFromEssence(magicBase, essenceMagic, magicGrades)
      + adeptBonus.mag
      + Geasa.magicBonus(this.system.geasa, magicBase)    // kept geasa put the lost points back — MitS p.33 (TODO 228)
      + AdeptGeasa.magicBonus(this.system.powerGeasa, magicBase);   // an adept's, on powers (TODO 380)
  }
  const magicSuppressed = magicBase > 0 && effectiveMagic < magicBase;
  /* A magician adept's Magic for Sorcery and Conjuring is the LEVEL of Magical Power (+ a power focus) — not the adept's
   * own Magic (MitS pp.22, 24, TODO 397). `skillValue` is read by `skillMagic`; the adept powers keep `value`. */
  if (attr.magic && (sys.magicType ?? '') === 'Adept') {
    const mp = MagicalPower.find(this.items);
    if (mp || sys.magicalPowerLost) {
      attr.magic.skillValue = MagicalPower.skillMagic({
        level: MagicalPower.level(mp), off: !!mp && AdeptGeasa.powerOff(mp.system, sys.powerGeasa),
        lost: !!sys.magicalPowerLost && !mp, focus: Foci.powerFocusFor(sys.powerFocusMagic, game.sr3e?.SR3EFoci?.list(this)) });   // typed number wins; else bonded power foci (TODO 418)
    }
  }
  SR3EActor.applyTempMagicLoss(attr.magic, SR3EActor.tempMagicLoss(this));

  /* ── Improved Ability, capped · SR3 p.169 (TODO 60) ───────────────────────────────
   *
   * > "You cannot have more additional dice than your base skill rating or your Magic
   * > Attribute, whichever is less."
   *
   * Deferred to here because the cap needs **effective** Magic, which is not known until
   * Essence and Bio Index are. `SR3EActor.improvedAbilityDice` holds the rule.
   *
   * ⚠ A capped power still reports its FULL level in the label, with the cap noted, so the
   * breakdown explains a number that is smaller than the sheet's power level. Silently
   * showing the capped figure is how someone concludes their power is broken.
   */
  /* ── Enhanced Perception is capped too · SR3 p.169 ────────────────────────────────
   *
   * > "You cannot have more Enhanced Perception dice than your Intelligence or Magic
   * > Attribute, whichever is less."
   *
   * The same shape as Improved Ability's cap and resolved in the same place for the same
   * reason — it needs effective Magic. `capBy` names the OTHER attribute, so one line covers
   * any future power the book caps this way rather than hard-coding Intelligence.
   */
  for (const b of situationalBonuses) {
    if (!b.capBy) continue;
    const other  = attr[b.capBy]?.value ?? 0;
    const capped = SR3EActor.improvedAbilityDice({
      level: b.dice, skillRating: other, magic: attr.magic?.value ?? 0 });
    if (capped !== b.dice) b.cappedFrom = b.dice;
    b.dice = capped;
  }

  for (const claim of pendingImprovedAbility) {
    const skillItem = (this.items ?? []).find(
      i => i.type === 'skill' && i.name === claim.skill);
    const rating = skillItem?.system?.rating ?? 0;
    const dice   = SR3EActor.improvedAbilityDice({
      level: claim.level, skillRating: rating, magic: attr.magic?.value ?? 0 });
    // ⚠ The FULL level is still reported, with the cap as a note. Showing only the capped
    // number is how someone concludes their power is broken — the sheet says level 6 and the
    // card silently rolls 4.
    const note = dice < claim.level
      ? `level ${claim.level}, capped at ${dice} by the lower of your skill rating (${rating}) `
        + `and Magic (${attr.magic?.value ?? 0}) — SR3 p.169`
      : null;
    _addSkillDice(claim.skill, dice, claim.label, { kind: 'adept', note });
  }

  /* ── Triggered augmentations · M&M p.63, p.71 (TODO 30) ───────────────────────────
   *
   * ⚠ **Applied HERE, between the Reaction derivation and the pools, and the position is the
   * rule.** M&M p.63 on the adrenal pump: *"The Quickness bonus does not affect Reaction, nor
   * does the Reaction bonus affect the Control Pool. However, the Quickness and Willpower
   * bonuses affect the Combat Pool."*
   *
   * Reaction is already computed above, so the Quickness bonus cannot reach it. Combat Pool is
   * computed below, so Quickness and Willpower do. Control Pool reads `reaction.base` (SR3 p.44,
   * `Rigging.controlPool`), which no bonus reaches, so that clause needs nothing. Moving this
   * block either way silently breaks one of the three.
   */
  const activeAugs = [];
  for (const a of triggeredAugs) {
    if (!a.active) continue;
    const per = a.cfg.perLevel ?? null;
    const flat = a.cfg.bonuses ?? null;
    const add = per
      ? Object.fromEntries(Object.entries(per).map(([k, v]) => [k, v * a.level]))
      : (flat ?? {});
    for (const [k, v] of Object.entries(add)) {
      _source(k, v, a.cfg.kind === 'duration' ? `${a.name} — ${a.turns} Combat Turn${a.turns === 1 ? '' : 's'} left` : a.name,
        'triggered', a.cfg.kind === 'duration' ? 'M&M p.63' : 'M&M p.71');
      if (k === 'rea') { if (attr.reaction) attr.reaction.value = Math.max(1, attr.reaction.value + v); continue; }
      const key = { qui: 'quickness', str: 'strength', wil: 'willpower', int: 'intelligence',
                    bod: 'body', cha: 'charisma' }[k];
      if (key && attr[key]) attr[key].value = Math.max(1, (attr[key].value ?? 0) + v);
    }
    activeAugs.push({ id: a.id, name: a.name, level: a.level, turns: a.turns,
                      kind: a.cfg.kind, applied: add });

    /* Pain Editor: "the character ignores all Initiative and target number penalties from Stun
     * damage. Penalties from Physical damage are applied" (M&M p.71).
     * ⚠ Recomputed from the PHYSICAL track alone — not zeroed. A character with a physical
     * wound still suffers for it; only the Stun contribution goes. */
    if (a.cfg.ignoresStunWoundMod) {
      const physBoxes = SR3EActor.painAdjustedBoxes(sys.wounds?.physical?.value ?? 0, woundOffset);
      const raw = -SR3EActor._trackMod(physBoxes);
      sys.rawWoundMod = raw;
      sys.woundMod    = Math.min(0, raw + (sys.stimBonus ?? 0));
      wm = sys.woundMod;
    }
  }

  // Derived pools — all use .value so adept force benefits every relevant pool
  const combatPoolBase = Math.max(0, Math.floor(
    ((attr.quickness?.value    ?? 0) +
     (attr.intelligence?.value ?? 0) +
     (attr.willpower?.value    ?? 0)) / 2
  ));
  // ⚠ Combat Sense grants Combat Pool dice, not skill dice (p.169) — a separate channel from
  // `skillBonusDice`, and the reason `adeptCombatPool` is summed apart from everything else.
  // ⚠ Armour takes Combat Pool dice (p.285) — floored at 0, never negative.
  // ⚠ A worn gyro harness "only allow[s] him to use half his Combat Pool dice" (p.282, TODO 18) —
  // halved after everything else, rounded down.
  const gyroItem            = SR3EActor.gyroMount(this);
  const gyroWorn            = !!gyroItem;
  // TODO 213: the figure comes from the pure module, which also explains it (shown on the sheet).
  // A Paraplegic's Combat Pool is halved (SRComp p.21) — once, even under a gyro harness that halves it as well.
  const paraHalf = edgeFlaw.halveCombatPool;
  const { full: combatPoolFull, total: combatPool } = CombatPool.figure({
    base: combatPoolBase, mod: sys.combatPoolMod ?? 0, sense: adeptCombatPool, armour: armorPoolPenalty, gyro: gyroWorn || paraHalf });
  const combatPoolSpent     = sys.combatPoolSpent ?? 0;
  const combatPoolBreakdown = CombatPool.breakdown({
    base: combatPoolBase, mod: sys.combatPoolMod ?? 0, sense: adeptCombatPool, armour: armorPoolPenalty,
    gyro: gyroWorn || paraHalf, gyroName: gyroItem?.name ?? '', paraplegic: paraHalf, spent: combatPoolSpent,
    parts: `QUI ${attr.quickness?.value ?? 0} + INT ${attr.intelligence?.value ?? 0} + WIL ${attr.willpower?.value ?? 0}` });
  const availableCombatPool = Math.max(0, combatPool - combatPoolSpent);

  const spellPoolBase = SR3EActor.spellPoolFor(attr);
  const spellPool          = spellPoolBase !== null ? spellPoolBase + (sys.spellPoolMod ?? 0) : null;
  const spellPoolSpent     = magicBase > 0 ? (sys.spellPoolSpent ?? 0) : 0;
  const availableSpellPool = spellPool !== null ? Math.max(0, spellPool - spellPoolSpent) : null;

  const deckItem        = sys.equippedCyberdeck ? this.items?.get(sys.equippedCyberdeck) : null;
  const mpcp            = deckItem?.system?.attributes?.mpcp?.base ?? null;
  // TODO 275: ONE Hacking Pool, by the world's Matrix ruleset — Orthodox ⌊(INT + MPCP) ÷ 3⌋ (SR3 p.207),
  // Defragged INT + ⌊MPCP ÷ 3⌋ (MDF p.11). The equipped deck's MPCP feeds it; an Orthodox decker with no
  // deck item falls back to the deck stats kept on the actor (`system.orthodoxDeck.mccp`).
  const matrixRuleset = (() => { try { return game.settings.get('The2ndChumming3e', 'matrixRuleset'); } catch { return 'defragged'; } })();
  // A running reality filter takes 1 off the effective MPCP (Matrix p.20), Orthodox only.
  const filterOn = matrixRuleset === 'orthodox' && OrthodoxAsist.inVR(sys.matrixUserMode) && OrthodoxAsist.flags(sys, Array.from(this.items ?? [], i => i.name)).realityFilter;
  const poolMpcp = OrthodoxAsist.effectiveMpcp(mpcp, filterOn);
  const poolMccp = OrthodoxAsist.effectiveMpcp(sys.orthodoxDeck?.mccp, filterOn);
  const hackingPoolBase = HackingPool.figure(matrixRuleset, attr.intelligence?.value ?? 0, poolMpcp, poolMccp, sys.matrixUserMode);

  const astralPoolBase = magicBase > 0
    ? Math.max(0, Math.floor(
        ((attr.intelligence?.value ?? 0) +
         (attr.charisma?.value    ?? 0) +
         (attr.willpower?.value   ?? 0)) / 2
      ))
    : null;
  const astralPool          = astralPoolBase !== null ? astralPoolBase + (sys.astralPoolMod ?? 0) : null;
  const astralPoolSpent     = magicBase > 0 ? (sys.astralPoolSpent ?? 0) : 0;
  const availableAstralPool = astralPool !== null ? Math.max(0, astralPool - astralPoolSpent) : null;
  // The INITIATE Astral Pool (MitS p.58) — grade dice, null for a non-initiate. Not the Astral Combat Pool above.
  const initiateGrade         = InitiateAstral.grade(sys.initiateGrade);
  const initiatePool          = InitiateAstral.pool(initiateGrade, sys.initiatePoolMod ?? 0);
  const availableInitiatePool = InitiateAstral.available(initiatePool, sys.initiatePoolSpent ?? 0);

  const vcrItem   = sys.activeVCRItemId ? this.items?.get(sys.activeVCRItemId) : null;
  // ⚠ Through `vcrLevel`: the shipped rigs store `rating: 0` with the level in the NAME.
  const vcrRating = vcrLevelOf(vcrItem);

  sys.derived = {
    edgeFlaw,   // ⚖ TODO 432 — what Edges and Flaws change (EdgesFlaws.summarize)
    initiative:         (attr.reaction?.value ?? 0) + wm,
    /* Reaction with the bonuses that do not apply to rigging or decking removed · M&M p.66.
     *
     * ⚠ Subtracted only when the CYBER package actually landed. `reflexBonus` (TODO 64) picks
     * one package or the other, so when the adept's Improved Reflexes won, `cyberBonus.rea`
     * was never applied and subtracting its exempt portion would take away a bonus nobody
     * received.
     * ⚠ Most initiative paths already read `reaction.base` and never see any cyber bonus —
     * jumped-in VCR, VR-Hot and Orthodox Matrix. The two that read `.value` are remote-control
     * rigging and TRM/AR/VR-Cold decking, and those are the ones that need this. */
    reactionNoRigDeck:  Math.max(1, (attr.reaction?.value ?? 0)
                          - (reflex.source === 'adept' ? 0 : (cyberBonus.reaNotRigDeck ?? 0))),
    initiativeDice:     1 + (sys.initiativeDiceBonus ?? 0) + (attr.reaction?.diceBonus ?? 0) + reflex.initDice + drugs.initDice,
    /* Drugs · M&M p.110, p.122 (TODO 124) — the standing TN (withdrawal, Bliss) that `standingTN`
     * adds to every test, what concentration costs on top, and every drug figure by source. */
    // Gyro stabilization (p.113, p.282 — TODO 18): its rating, and the pool it halved (0 = none worn).
    gyroRating:         SR3EActor.gyroRating(this),
    combatPoolBeforeGyro: gyroWorn ? combatPoolFull : null,
    combatPoolBreakdown,   // TODO 213 — why Combat Pool is the figure it is (data/combat-pool.mjs)
    drugTN:             drugs.tn,
    drugConcentrationTN: drugs.concentration,
    drugSources:        drugs.sources,
    cyberBonus,
    adeptBonus,
    racialBonus,
    // Every attribute modifier by source — the sheet's hover explanations (TODO 100).
    attributeSources,
    reactionInputs,
    /* Powers whose level exceeds the adept's Magic · SR3 p.168 (TODO 65).
     *
     * > "An adept cannot have more levels in a power than the adept's Magic Attribute."
     *
     * ⚠ Reported, never enforced — the same treatment as the Power Point budget beside it,
     * which has flagged an overspend in red since it was written. Clamping would silently
     * change a character sheet the GM built, and the ethos is that every stat stays
     * hand-editable. The sheet renders this as a warning.
     */
    overLevelledPowers: overLevelled,
    /* Move-by-wire forbids other Reaction/Initiative enhancement (M&M p.60). Reported, not
     * enforced: both sides are cyberware the character paid Essence for, and a GM who
     * allowed the combination should not have it silently undone. */
    reactionExclusiveConflict: (reactionExclusiveItems.length && otherReactionEnhancers.length)
      ? { exclusive: reactionExclusiveItems, others: otherReactionEnhancers } : null,
    // Triggered cyber/bioware the actor owns, and which of them are running (TODO 30).
    triggeredAugmentations: triggeredAugs.map(a => ({
      id: a.id, name: a.name, kind: a.cfg.kind, level: a.level,
      active: a.active, turns: a.turns, label: a.cfg.label ?? a.name })),
    activeAugmentations: activeAugs,
    // Bonuses scoped to a SITUATION — read with SR3EActor.situationalBonus (TODO 70).
    situationalBonuses,
    // Powers whose rule the system states but cannot resolve; rendered on the Magic tab.
    adeptNotes,
    // Combat Pool dice from Combat Sense (p.169), already folded into `combatPool` above.
    adeptCombatPool,
    // Pain Resistance level (p.170) — already folded into `woundMod`.
    painResistance,
    // Damage Compensators level (M&M p.71) — folded into `woundMod` the same way (the larger of
    // the two); also what lets `painEditorHidesWounds` conceal this character's tracks.
    damageCompensators,
    // Mystic Armor level (p.170) — Impact armour, cumulative with worn, and it works in
    // astral combat. Applied at soak time, not here, because the soak card is where armour
    // is chosen and shown.
    mysticArmor,
    // Killing Hands Damage Level (p.170), or null. DECLARED per attack — the power lets you
    // do "normal stun damage, or physical damage as purchased", so it is never automatic.
    killingHands,
    /* Missile Parry · SR3 p.170 — a capability flag, not a bonus. Read by the defence
     * declaration to decide whether to offer the option at all. */
    missileParry,
    // Penetrating Strike (SOTA2 p.67) — reduces the TARGET's Impact armour, for damage only.
    penetratingStrike,
    // Live Attribute Boosts, keyed by attribute — `{level, turns, applied, limit,
    // drainLevel, drainTN, cyberConflict}`. Empty when nothing is boosted.
    attributeBoost: boostActive,
    // Which Reaction/Initiative package survived the p.169 non-stacking rule, and what was
    // dropped. `conflict` is true only when BOTH sources were present.
    reflex,
    skillBonusDice,
    // Who contributed each of those dice — for anything that has to explain itself.
    skillBonusSources,
    // Opt-in, offered per roll — NOT auto-applied like skillBonusDice above.
    skillCategoryBonuses,
    // Legacy alias. `improvedAbility` named an adept-only map; the same data is now fed by
    // cyberware and bioware too, so `skillBonusDice` is the name to read. Same object, not
    // a copy — kept so any world macro still referencing the old key keeps working.
    improvedAbility: skillBonusDice,
    combatPoolBase,
    combatPool,
    availableCombatPool,
    karmaPool:          Math.max(0, sys.karmaPool ?? 0),
    // What is left of it since the GM's last refresh (SR3 p.246) — spending raises karmaPoolSpent.
    availableKarmaPool: KarmaPool.available(sys),
    spellPoolBase,
    spellPool,
    availableSpellPool,
    astralPoolBase,
    astralPool,
    availableAstralPool,
    initiatePoolBase: InitiateAstral.poolBase(initiateGrade),
    initiatePool,
    availableInitiatePool,
    hackingPoolBase,
    hackingPoolBlocked:   HackingPool.blockedBy(matrixRuleset, sys.matrixUserMode),
    hackingPoolNote:      hackingPoolBase !== null
      ? HackingPool.explain(matrixRuleset, attr.intelligence?.value ?? 0, HackingPool.mpcpFor(matrixRuleset, poolMpcp, poolMccp)) : '',
    hackingPool:         hackingPoolBase !== null ? Math.max(0, hackingPoolBase) : null,
    availableHackingPool: hackingPoolBase !== null ? Math.max(0, hackingPoolBase - (sys.hackingPoolSpent ?? 0)) : null,
    vcrRating,
    vcrActive:          vcrRating > 0,
    /* SR3 p.44: Reaction (unaugmented) + 2 × VCR; 0 without a rig. The per-test cap is the skill. */
    controlPool:        Rigging.controlPool(attr.reaction?.base ?? 0, vcrRating),
    // What is left this Combat Turn — dodging, soaking, gunnery and driving all spend it (TODO 373).
    availableControlPool: Rigging.availableControlPool(Rigging.controlPool(attr.reaction?.base ?? 0, vcrRating), sys.controlPoolSpent),
    totalBioIndex,
    bioIndexCapacity,
    bioIndexOver,
    effectiveMagic:     Math.round(effectiveMagic * 100) / 100,
    magicSuppressed,
    // Armour burden (p.285, TODO 112). `armorEncPenalty` is kept as the Combat Pool dice lost,
    // under its old name, for anything reading it; it no longer lowers Quickness.
    armorPoolPenalty,
    armorEncPenalty:    armorPoolPenalty,
    armorQuicknessTN,
    armorSumBallistic:  armorBurden.sumBallistic,
    armorSumImpact:     armorBurden.sumImpact,
  };
}

  // ---------------------------------------------------------------------------
  // ROLLING — Interactive Rule of Six
  //
  // Each die is tracked as a state object throughout the explosion chain:
  //   { index, total, faces, isOne, needsExplosion, done, success }
  //
  // Wave 0  — initial roll of the full pool, one face per die.
  // Wave N  — roll only dice whose last face was 6 AND whose running total
  //           is still below TN. A die that rolls 6 but is already >= TN
  //           is a success and stops immediately.
  //
  // Between waves the player clicks "Roll explosions" in the chat card.
  // All state is serialised into a data attribute on the button so no
  // server-side storage is needed.
  // ---------------------------------------------------------------------------

  /**
   * Entry point for all skill/weapon/attribute rolls.
   */
  async rollPool(pool, tn = 4, label = 'Roll', options = {}) {
    pool = parseInt(pool) || 0;
    if (pool < 1) {
      ui.notifications.warn(`${this.name}: dice pool is 0.`);
      return null;
    }

    // Simsense degradation on a VCR-jacked rigger applies to ALL their actions (wound-like).
    const signalMod    = options.skipSignalMod ? 0 : SR3EActor._jackedSignalMod(this);
    // Sustained spells — +2 each, "applied to all tests" (SR3 p.178). ⚠ Its own opt-out, not
    // `skipWoundMod`: the healing tables price the wound in but not the spells, while a dialog that
    // pre-applies both passes both. Damage Resistance never comes through here.
    // Drugs ride with it — withdrawal's "+2 to all his target numbers" (M&M p.110) has the same
    // scope — so it is `standingTN`, and a dialog that pre-applied that passes `skipSustainMod`.
    const sustainMod   = options.skipSustainMod ? 0 : SR3EActor.standingTN(this);
    if (sustainMod) label = `${label} (${SR3EActor.standingNote(this)})`;
    // A broken geas: +1 per geas on every MAGICAL SKILL test (MitS p.33). Spells and conjuring are Magical Skills;
    // `rollSkill` flags the rest. Never astral combat or assensing.
    const geasMod = (options.isSpellRoll || options.isConjuringRoll || options.magicalSkill) ? Geasa.skillTN(this.system.geasa) : 0;
    if (geasMod) label = `${label} (${Geasa.note(this.system.geasa)})`;
    // ⚖ Edges and Flaws (SRComp pp.15-31, TODO 432): Aptitude, Bad Reputation, Perceptive and the rest that move a TN. Their own
    // opt-out; never on a Damage Resistance or Spell Resistance Test, which the book's modifiers do not touch.
    let edgeMod = 0;
    if (!options.skipEdgeFlaw && !options.isSoakRoll && !options.isVehicleSoakRoll && !options.isMatrixSoakRoll
        && !options.isDeckerMatrixSoakRoll && !options.isSpellResist && !options.isWardSoakRoll && !options.isAstralSoakRoll) {
      const o = !options.skillName && options.weaponItemId
        ? { ...options, skillName: this.items.get(options.weaponItemId)?._getWeaponSkill?.() ?? '' } : options;
      const ef = game.sr3e?.SR3EEdgesFlaws?.tnFor(this, o) ?? { value: 0, note: '' };
      edgeMod = ef.value;
      if (ef.note) label = `${label} (${ef.note})`;
    }
    // 🧱 A target that cannot step back (a wall) fights at +2 until it moves (SR3 p.124) — set by the GM's/owner's click on the push's card.
    if (!options.isSoakRoll && !options.isVehicleSoakRoll && !options.isMatrixSoakRoll && !options.isDeckerMatrixSoakRoll && !options.isSpellResist && !options.isWardSoakRoll && !options.isAstralSoakRoll) {
      const cm = TokenNudge.corneredMod(this.getFlag?.('The2ndChumming3e', TokenNudge.CORNERED_FLAG));
      if (cm) { edgeMod += cm; label = `${label} (cornered +${cm}, SR3 p.124)`; }
    }
    // A magician adept whose Magical Power is geased-and-broken, or lost, may use no Magical Skill (MitS pp.22, 24):
    // said on the roll, never refused.
    if (options.isSpellRoll || options.isConjuringRoll || options.magicalSkill) {
      const mp = this.system.magicType === 'Adept' ? MagicalPower.find(this.items) : null;
      const bar = MagicalPower.barredWhy({ off: !!mp && AdeptGeasa.powerOff(mp.system, this.system.powerGeasa),
        lost: !!this.system.magicalPowerLost && !mp });
      if (bar) { label = `${label} ⚠ ${bar}`; globalThis.ui?.notifications?.warn(`${this.name}: ${bar}`); }
    }
    let effectiveTN    = options.skipWoundMod
      ? Math.max(2, tn + signalMod + sustainMod + geasMod + edgeMod)
      : Math.max(2, tn - (this.system.woundMod ?? 0) + signalMod + sustainMod + geasMod + edgeMod);
    const woundDisplay = (options.skipWoundMod ? 0 : -(this.system.woundMod ?? 0)) + signalMod + sustainMod + geasMod + edgeMod;

    /* Typed or rolled (TODO 439). Typed dice can be CANCELLED, so what this roll costs is charged only once the
     * successes are in; rolled dice charge as they always have. */
    const physical = SR3EActor.physicalMode(options.physicalDice);
    const owed     = [];
    const charge   = async cost => { if (physical) owed.push(cost); else await cost(); };

    /* 🍀 Karma Pool before the roll (p.246, p.248), from the roll dialog's row. Charged here, once,
     * whichever dialog asked — the dialogs only collect the numbers. */
    if (SR3EActor.hasKarmaPool(this)) {
      const k = Math.max(0, parseInt(options.karmaDice) || 0);
      if (k > 0) {
        // "up to … however many skill, Attribute or rating dice he is currently using (not including
        // dice from other pools)" — the flow's own count when it has one, else the pool as given.
        const cap = KarmaPool.extraDiceCap(options.karmaDiceCap ?? pool);
        if (k > cap) ui.notifications.warn(`${this.name}: ${k} Karma dice is more than the ${cap} base dice allow (SR3 p.246) — rolled anyway.`);
        const extraReason = `${k} extra ${k === 1 ? 'die' : 'dice'} — ${label}`;
        await charge(() => this.spendKarmaPool(KarmaPool.extraDiceCost(k), extraReason));
        pool  += k;
        label  = `${label} (+${k} 🍀)`;
      }
      const hn = Math.max(0, parseInt(options.hooperNelson) || 0);
      if (hn > 0) {
        const r = KarmaPool.hooperNelson(effectiveTN, hn);
        if (!r.recommended) ui.notifications.warn(`Hooper-Nelson is meant for TN 12 or higher (SR3 p.248); this TN is ${effectiveTN}.`);
        if (r.burned > 0) {
          const hnReason = `Hooper-Nelson: TN ${effectiveTN} → ${r.tn} — ${label}`;
          await charge(() => this.burnKarmaPool(r.burned, hnReason));
          label = `${label} (🍀 TN ${effectiveTN} → ${r.tn})`;
          effectiveTN = r.tn;
        }
      }
    }
    const karmaHold = !!(options.karmaHold ?? options.karmaReroll) && KarmaPool.available(this.system) > 0;

    /* The Initiate Astral Pool (MitS p.58) — dice from the roll dialog's row, charged here once, whichever dialog
     * asked. Added AFTER the Karma dice so the Karma cap ("not including dice from other pools", p.246) still counts
     * only the base. What is rolled is what the pool GRANTED (`spendInitiatePool` clamps on the GM), never the
     * request. */
    {
      const want = Math.max(0, parseInt(options.initiatePoolDice) || 0);
      if (want > 0) {
        // Typed dice plan on what is there and pay once the successes are in.
        const got = physical
          ? Math.min(want, Math.max(0, this.system.derived?.availableInitiatePool ?? 0))
          : await this.spendInitiatePool(want);
        if (got < want) ui.notifications.warn(`${this.name}: only ${got} of ${want} Initiate Astral Pool dice were available.`);
        if (got > 0) { pool += got; label = `${label} (+${got} Initiate Astral Pool)`; }
        if (physical && got > 0) owed.push(() => this.spendInitiatePool(got));
      }
    }

    if (physical) {
      const successes = await SR3EActor._promptPhysicalSuccesses(pool, effectiveTN, label, tn, woundDisplay);
      if (successes === null) return null;
      for (const cost of owed) await cost();
      await options.beforePost?.();
      await this._postWaveCard({
        actorId:             actorRef(this),
        label,
        tn:                  effectiveTN,
        pool,
        wave:                0,
        dice:                SR3EActor._buildPhysicalDice(pool, successes),
        ones:                0,
        glitch:              false,
        physicalDice:        true,
        physicalSuccesses:   successes,
        isWeaponRoll:        options.isWeaponRoll       ?? false,
        isMelee:             options.isMelee            ?? false,
        isAoE:               options.isAoE              ?? false,
        aoeCenter:           options.aoeCenter          ?? null,
        aoeRadius:           options.aoeRadius          ?? null,
        aoeThrowerCenter:    options.aoeThrowerCenter   ?? null,
        aoeChunky:           options.aoeChunky          ?? false,
        aoeBlast:            options.aoeBlast           ?? '',
        aoeWarhead: options.aoeWarhead ?? '',
        aoeIntelligence: options.aoeIntelligence ?? 0,
        aoeScatterBonus: options.aoeScatterBonus ?? 0, aoeScatterDice: options.aoeScatterDice ?? 0, calledWeapon: options.calledWeapon ?? false,
        aoeRocketNotes: options.aoeRocketNotes ?? [],
        aoeImpact: options.aoeImpact ?? false,
        aoeLauncher: options.aoeLauncher ?? false,
        aoeSafetyOff: options.aoeSafetyOff ?? false,
        aoeEffect:           options.aoeEffect          ?? null,
        rawDamage:           options.rawDamage          ?? '',
        damageBase:          options.damageBase         ?? null,
        weaponItemId:        options.weaponItemId       ?? null,
        ammoType:            options.ammoType           ?? null,
        burstRounds:         options.burstRounds        ?? 0,
        shotgunSpread:       options.shotgunSpread      ?? 0,
        attackerActorId:     actorRef(this),
        targetActorId:       options.targetActorId      ?? null,
        committedDodgeDice:  options.committedDodgeDice ?? 0,
        isSpellRoll:         options.isSpellRoll        ?? false,
        spellContext:        options.spellContext        ?? null,
        isSpellResist:       options.isSpellResist      ?? false,
        spellResistContext:  options.spellResistContext  ?? null,
        isDispelRoll:        options.isDispelRoll       ?? false,
        dispelContext:       options.dispelContext       ?? null,
        isConjuringRoll:     options.isConjuringRoll    ?? false,
        conjuringContext:    options.conjuringContext    ?? null,
        centeringBonus:      options.centeringBonus      ?? 0,
        isAttributeBoostRoll: options.isAttributeBoostRoll ?? false,
        attributeBoostContext: options.attributeBoostContext ?? null,
        isSpellDefenseRoll: options.isSpellDefenseRoll ?? false,
        spellDefenseContext: options.spellDefenseContext ?? null,
        isBanishingRoll:     options.isBanishingRoll    ?? false,
        banishContext:       options.banishContext       ?? null,
        isWardCastRoll:      options.isWardCastRoll     ?? false,
        wardCastContext:     options.wardCastContext     ?? null,
        isWardAttackRoll:    options.isWardAttackRoll   ?? false,
        wardAttackContext:   options.wardAttackContext   ?? null,
        isWardSoakRoll:      options.isWardSoakRoll     ?? false,
        wardSoakContext:     options.wardSoakContext     ?? null,
        isAssensingRoll:     options.isAssensingRoll    ?? false,
        isAuraReadingRoll:   options.isAuraReadingRoll  ?? false,
        auraReadingContext:  options.auraReadingContext  ?? null,
        isRammingRoll:       options.isRammingRoll      ?? false,
        followUp:            options.followUp           ?? null,   // a single roll, then FOLLOW_UPS[kind] (TODO 189's Braking Test)
        rammingContext:      options.rammingContext      ?? null,
        isCrashRoll:         options.isCrashRoll         ?? false,
        crashContext:        options.crashContext         ?? null,
        isSoakRoll:          options.isSoakRoll         ?? false,
        soakPayload:         options.soakPayload        ?? null,
        isVehicleSoakRoll:     options.isVehicleSoakRoll    ?? false,
        vehicleSoakContext:    options.vehicleSoakContext    ?? null,
        isMatrixSoakRoll:        options.isMatrixSoakRoll        ?? false,
        matrixSoakContext:       options.matrixSoakContext       ?? null,
        isDeckerMatrixSoakRoll:  options.isDeckerMatrixSoakRoll  ?? false,
        deckerMatrixSoakContext: options.deckerMatrixSoakContext ?? null,
        isProgramRoll:           options.isProgramRoll           ?? false,
        programContext:          options.programContext          ?? null,
        isHackingActionRoll:     options.isHackingActionRoll     ?? false,
        hackingActionContext:    options.hackingActionContext    ?? null,
        barrierContext:          options.barrierContext          ?? null,
        fallingContext:          options.fallingContext          ?? null,
        escapeContext:           options.escapeContext           ?? null,
        healingContext:          options.healingContext          ?? null,
        drugContext:             options.drugContext             ?? null,
        grenadeType:             options.grenadeType             ?? 'standard',
        footerNote:              options.footerNote              ?? null,
        crashOnFailVehicleId:    options.crashOnFailVehicleId    ?? null,
      });
      return successes;
    }

    await options.beforePost?.();
    const dice = this._rollWave(pool, effectiveTN, /* isFirstWave */ true);
    const ones   = dice.filter(d => d.isOne).length;
    const glitch = SR3EActor.isRuleOfOne(ones, pool);

    await this._postWaveCard({
      actorId:         actorRef(this),
      label,
      tn:              effectiveTN,
      pool,
      wave:            0,
      dice,
      ones,
      glitch,
      karmaHold,
      isWeaponRoll:          options.isWeaponRoll          ?? false,
      isMelee:               options.isMelee               ?? false,
      isAoE:                 options.isAoE                 ?? false,
      aoeCenter:             options.aoeCenter             ?? null,
      aoeRadius:             options.aoeRadius             ?? null,
      aoeThrowerCenter:      options.aoeThrowerCenter      ?? null,
      aoeChunky:             options.aoeChunky             ?? false,
      aoeBlast:              options.aoeBlast              ?? '',
      aoeWarhead: options.aoeWarhead ?? '',
      aoeIntelligence: options.aoeIntelligence ?? 0,
      aoeScatterBonus: options.aoeScatterBonus ?? 0, aoeScatterDice: options.aoeScatterDice ?? 0, calledWeapon: options.calledWeapon ?? false,
      aoeRocketNotes: options.aoeRocketNotes ?? [],
      aoeImpact: options.aoeImpact ?? false,
      aoeLauncher: options.aoeLauncher ?? false,
      aoeSafetyOff: options.aoeSafetyOff ?? false,
      aoeEffect:             options.aoeEffect             ?? null,
      rawDamage:             options.rawDamage             ?? '',
      damageBase:            options.damageBase            ?? null,
      weaponItemId:          options.weaponItemId          ?? null,
      ammoType:              options.ammoType              ?? null,
      burstRounds:           options.burstRounds           ?? 0,
      shotgunSpread:         options.shotgunSpread         ?? 0,
      attackerActorId:       actorRef(this),
      targetActorId:         options.targetActorId         ?? null,
      committedDodgeDice:    options.committedDodgeDice    ?? 0,
      isSpellRoll:           options.isSpellRoll           ?? false,
      spellContext:          options.spellContext          ?? null,
      isSpellResist:         options.isSpellResist         ?? false,
      spellResistContext:    options.spellResistContext    ?? null,
      isDispelRoll:          options.isDispelRoll          ?? false,
      dispelContext:         options.dispelContext         ?? null,
      isConjuringRoll:       options.isConjuringRoll       ?? false,
      conjuringContext:      options.conjuringContext      ?? null,
      centeringBonus:        options.centeringBonus        ?? 0,
      isAttributeBoostRoll:  options.isAttributeBoostRoll  ?? false,
      attributeBoostContext: options.attributeBoostContext ?? null,
      isSpellDefenseRoll: options.isSpellDefenseRoll ?? false,
      spellDefenseContext: options.spellDefenseContext ?? null,
      isBanishingRoll:       options.isBanishingRoll       ?? false,
      banishContext:         options.banishContext         ?? null,
      isWardCastRoll:        options.isWardCastRoll        ?? false,
      wardCastContext:       options.wardCastContext       ?? null,
      isWardAttackRoll:      options.isWardAttackRoll      ?? false,
      wardAttackContext:     options.wardAttackContext     ?? null,
      isWardSoakRoll:        options.isWardSoakRoll        ?? false,
      wardSoakContext:       options.wardSoakContext       ?? null,
      isAssensingRoll:       options.isAssensingRoll       ?? false,
      isAuraReadingRoll:     options.isAuraReadingRoll     ?? false,
      auraReadingContext:    options.auraReadingContext     ?? null,
      isRammingRoll:         options.isRammingRoll         ?? false,
      followUp:              options.followUp              ?? null,
      rammingContext:        options.rammingContext        ?? null,
      isCrashRoll:           options.isCrashRoll           ?? false,
      crashContext:          options.crashContext           ?? null,
      isSoakRoll:            options.isSoakRoll            ?? false,
      soakPayload:           options.soakPayload           ?? null,
      isVehicleSoakRoll:     options.isVehicleSoakRoll     ?? false,
      vehicleSoakContext:    options.vehicleSoakContext    ?? null,
      isMatrixSoakRoll:        options.isMatrixSoakRoll        ?? false,
      matrixSoakContext:       options.matrixSoakContext       ?? null,
      isDeckerMatrixSoakRoll:  options.isDeckerMatrixSoakRoll  ?? false,
      deckerMatrixSoakContext: options.deckerMatrixSoakContext ?? null,
      isProgramRoll:           options.isProgramRoll           ?? false,
      programContext:          options.programContext          ?? null,
      isHackingActionRoll:     options.isHackingActionRoll     ?? false,
      hackingActionContext:    options.hackingActionContext    ?? null,
      barrierContext:          options.barrierContext          ?? null,
      fallingContext:          options.fallingContext          ?? null,
      escapeContext:           options.escapeContext           ?? null,
      healingContext:          options.healingContext          ?? null,
      drugContext:             options.drugContext             ?? null,
      grenadeType:           options.grenadeType           ?? 'standard',
      footerNote:            options.footerNote            ?? null,
      crashOnFailVehicleId:  options.crashOnFailVehicleId  ?? null,
    });
  }

  /**
   * The caster's Magic ATTRIBUTE — the effective rating, not the starting one · F5.
   *
   * > "If the Force of the spell is greater than the caster's Magic Attribute, the Drain causes
   * > physical damage." — *SR3 p.183*
   *
   * and Essence loss lowers that attribute itself (*"a magician with an Essence Rating of 4.5 has a
   * Magic Rating of 4"*), which is what `magic.value` holds. Casting read `value`; dispelling, the
   * Drain card's warning and banishing read `magic.base`, so the same caster at the same Force took
   * Physical Drain in one flow and Stun in another. Falls back to `base` for an actor not yet derived.
   */
  static magicAttribute(attr) {
    return attr?.magic?.value ?? attr?.magic?.base ?? 0;
  }

  /**
   * The Magic ATTRIBUTE for the Magical Skills — Sorcery and Conjuring: Spell Pool, the Drain test's Physical line,
   * conjuring's Force limit, banishing, spell defence. For a magician adept that is Magical Power's level (plus a power
   * focus), not the adept's own Magic (MitS pp.22, 24, TODO 397); for everyone else it is `magicAttribute`.
   */
  static skillMagic(attr) {
    // Points a spirit, a ward or a focus took off it are already out of both numbers: `applyTempMagicLoss`.
    return attr?.magic?.skillValue ?? SR3EActor.magicAttribute(attr);
  }

  /**
   * Is a spell's Drain Physical? · SR3 p.183, both sentences of the rule:
   *
   * > "If the Force of the spell is greater than the caster's Magic Attribute, the Drain causes
   * > physical damage. All spells cast while astrally projecting cause physical damage,
   * > regardless of Force."
   *
   * The astral half was never implemented. `astral` is for CASTING only — the sentence is about
   * spells cast; dispelling and conjuring have their own Force-vs-Magic lines and pass false.
   */
  static drainIsPhysical(force, attr, { astral = false, focusMagic = 0 } = {}) {
    // A power focus's Force counts as Magic for this test (SR3 p.190, TODO 369).
    return !!astral || (Number(force) || 0) > SR3EActor.skillMagic(attr) + Math.max(0, Number(focusMagic) || 0);
  }

  /**
   * The attribute that resists Drain — Willpower for spells (p.183: *"the caster's Willpower
   * dice"*), Charisma for conjuring — at its EFFECTIVE rating. The Drain card read `base` first,
   * so a Pain Editor's or an Adrenal Pump's +1 Willpower (M&M p.73, p.63) never reached the test.
   */
  static drainResistRating(attr, key = 'willpower') {
    return attr?.[key]?.value ?? attr?.[key]?.base ?? 1;
  }

  /**
   * What a fighter's own wounds add to their melee or astral target number · F3.
   *
   * The Melee Modifiers Table (SR3 p.123) has the row *"Character is wounded — Damage Modifier
   * (see p. 126)"*, and astral combat *"uses the same rules as Melee Combat"* (p.174). `rollPool`
   * folds `woundMod` into a TN, but both boxing cards roll through `_rollWave`, which takes the TN
   * as given — so a Serious wound never touched a melee TN. `woundMod` is NEGATIVE (−3 at Serious);
   * this returns the positive TN increase. Never below 0.
   */
  static woundTN(actor) {
    return Math.max(0, -Math.min(0, Number(actor?.system?.woundMod) || 0));
  }

  /**
   * What sustaining spells adds to every test this actor makes — +2 per spell held by
   * concentration (SR3 p.178; a focus-held spell costs nothing). `scripts/data/sustaining.mjs` holds
   * the rule. Every TN that takes `woundTN` takes this too, and so does Drain Resistance, which
   * takes no wound modifier; the Damage Resistance soak and the Spell Resistance Test take neither.
   */
  static sustainingTN(actor) {
    return Sustaining.sustainingTN(actor?.system?.sustainedSpells, EdgesFlaws.sustainPerSpell(actor?.system?.derived?.edgeFlaw));   // Focused Concentration: +1 each (SRComp p.28)
  }

  /** The Hardening a decker has: the cyberdeck's plus Natural Hardening, which stacks with it (SRComp p.29, TODO 432). */
  static hardeningOf(decker) {
    return (decker?.system?.orthodoxDeck?.hardening ?? 0) + (decker?.system?.derived?.edgeFlaw?.hardening ?? 0);
  }

  /** Sustained or Permanent — a spell that can be held (p.178). */
  static isSustainable(duration) {
    return Sustaining.isSustainable(duration);
  }

  /** "Sustaining 2 spells +4", or '' — for a TN breakdown. */
  static sustainingNote(actor) {
    return Sustaining.sustainingNote(actor?.system?.sustainedSpells, EdgesFlaws.sustainPerSpell(actor?.system?.derived?.edgeFlaw));
  }

  /**
   * What drugs add to every target number · M&M pp.110, 122 (TODO 124) — withdrawal +2, forced
   * withdrawal +3, recovery +1, and a drug that says so (Bliss +1). Derived in `_prepareCharacter`
   * from `system.substances`. ⚠ The same scope as sustaining (all tests but Damage Resistance):
   * p.110's *"all his target numbers"* sits beside a wound modifier, which p.125 keeps off the soak.
   */
  static drugTN(actor) {
    return Math.max(0, Math.trunc(Number(actor?.system?.derived?.drugTN) || 0));
  }

  /** "Drugs +2 (Cram — withdrawal)", or '' — for a TN breakdown. */
  static drugNote(actor) {
    const tn = SR3EActor.drugTN(actor);
    if (!tn) return '';
    const why = (actor?.system?.derived?.drugSources ?? []).filter(s => s.key === 'tn').map(s => s.label);
    return `Drugs +${tn}${why.length ? ` (${why.join(', ')})` : ''}`;
  }

  /**
   * The standing TN penalties that ride on every test but Damage Resistance: sustained spells
   * (p.178) and drugs (M&M p.110). Every site that used to add `sustainingTN` adds this —
   * `sustainingTN` stays the sustain rule alone, for the Drain Power it also sets (p.180).
   */
  static standingTN(actor) {
    return SR3EActor.sustainingTN(actor) + SR3EActor.drugTN(actor) + SR3EActor.stunnedTN(actor);
  }

  /** Both notes, joined — the breakdown line for `standingTN`. */
  static standingNote(actor) {
    return [SR3EActor.sustainingNote(actor), SR3EActor.drugNote(actor), SR3EActor.stunnedNote(actor)].filter(Boolean).join(' · ');
  }

  /**
   * Combat Turns of shock-weapon stun left · SR3 p.124-125. Stored as a flag (0 = none counted); the
   * `sr3e-stunned` status effect is the condition itself, so a GM who ticks it on a token by hand stuns that
   * actor with no count (the GM tracks the duration) and one who removes it ends the stun (sr3e.js clears the count).
   */
  static stunTurns(actor) {
    const f = typeof actor?.getFlag === 'function' ? actor.getFlag('The2ndChumming3e', 'stunTurns') : actor?.flags?.The2ndChumming3e?.stunTurns;
    return Math.max(0, Math.trunc(Number(f) || 0));
  }

  /** Is the actor stunned by a shock weapon? The count, or the status icon alone. */
  static isStunned(actor) {
    return SR3EActor.stunTurns(actor) > 0 || actor?.statuses?.has?.(STUN_STATUS) === true;
  }

  /** +2 to every test while stunned (p.125: "an additional +2 target modifier to all tests"). */
  static stunnedTN(actor) {
    return ShockStun.tnMod(SR3EActor.isStunned(actor));
  }

  /** "Stunned +2 (3 Combat Turns)", or '' — for a TN breakdown. */
  static stunnedNote(actor) {
    return SR3EActor.isStunned(actor) ? ShockStun.note(SR3EActor.stunTurns(actor)) : '';
  }

  /** Start sustaining a spell (p.178). Returns the new entry's id. */
  async sustainSpell(entry) {
    const id   = foundry.utils.randomID();
    const next = Sustaining.addSustained(this.system.sustainedSpells, entry, id);
    await this.update({ 'system.sustainedSpells': next });
    if (Sustaining.overLimit(next, SR3EActor.sustainLimit(this))) {
      ui.notifications.warn(`${this.name} is sustaining more spells than ${SR3EActor.sustainLimitSaid(this)} — the GM's call.`);
    }
    return id;
  }

  /** Stop sustaining — a Free Action, any time (p.178). */
  async dropSustained(id) {
    await this.update({ 'system.sustainedSpells': Sustaining.dropSustained(this.system.sustainedSpells, id) });
  }

  /** Mark a spell as held by a sustaining focus (no TN cost) or back by concentration. */
  async setSustainedFocus(id, focus) {
    await this.update({ 'system.sustainedSpells': Sustaining.setSustainedFocus(this.system.sustainedSpells, id, focus) });
  }

  /**
   * How many spells the character may sustain: the Sorcery rating (SR3 p.178) — or Intelligence + 1 with Focused Concentration
   * (SRComp p.28, TODO 434). Shown and warned, never enforced.
   */
  static sustainLimit(actor) {
    const int = actor?.system?.attributes?.intelligence;
    return EdgesFlaws.sustainLimit(SR3EActor.sorceryRating(actor), Math.max(int?.value ?? 0, int?.base ?? 0), actor?.system?.derived?.edgeFlaw);
  }

  /** The limit in words for a warning or the sheet line: "their Sorcery rating (p.178)" or "Intelligence + 1 (Focused Concentration, SRComp p.28)". */
  static sustainLimitSaid(actor) {
    return actor?.system?.derived?.edgeFlaw?.sustainLimitPlus != null
      ? 'Intelligence + 1 (Focused Concentration, SRComp p.28)' : 'their Sorcery rating (p.178)';
  }

  /** The Sorcery skill rating, 0 without one — the sustaining limit (p.178). */
  static sorceryRating(actor) {
    const sk = actor?.items?.find?.(i => i.type === 'skill' && /^sorcery$/i.test((i.system?.skillName || i.name || '').trim()));
    return Number(sk?.system?.rating) || 0;
  }

  /** The 🔒 Sustain offer on a cast card. */
  static sustainButton(actorId, entry) {
    const payload = JSON.stringify({ actorId, ...entry }).replace(/'/g, '&#39;');
    return `<div class="sr-soak-action">
      <button class="sr-sustain-btn" data-payload='${payload}'>🔒 Sustain ${entry.name ?? 'spell'} [F${entry.force}]</button>
    </div>`;
  }

  /** The 🔒 Sustain offer for a cast that took effect, or '' for a spell that cannot be held. */
  static sustainOffer(sc) {
    if (!Sustaining.isSustainable(sc.duration)) return '';
    // A detection spell is held on the SUBJECT who has the sense (p.191), not on what it finds.
    let html = SR3EActor.sustainButton(sc.attackerActorId, {
      name: sc.spellName, force: sc.force, spellItemId: sc.spellId, target: sc.subjectName ?? sc.targetNames ?? '',
      castCentering: sc.centeringDrain ?? 0,   // for quickening's second Drain test (MitS p.78, TODO 394)
      focus: !!sc.anchor,                      // an anchor holds it: no TN for the owner (MitS p.71, TODO 392)
    });
    // What holding it means, in plain words — Permanent is NOT a one-shot (played 2026-11-22, SR3 p.178).
    const why = Sustaining.SpellDuration.durationExplain(sc.duration, { drain: sc.drainStr, name: sc.spellName });
    if (why) html += `<div class="sr-roll-meta sr-spell-duration-note" style="font-size:11px;color:var(--sr-amber)">${why}</div>`;
    return html;
  }

  /** What `rollPool` adds to a spell's TN: wounds, simsense, sustaining/drugs, broken geasa. */
  static spellTNShift(actor) {
    return -(actor.system.woundMod ?? 0) + SR3EActor._jackedSignalMod(actor)
      + SR3EActor.standingTN(actor) + Geasa.skillTN(actor.system.geasa);
  }

  /**
   * Took damage while sustaining — p.178: *"A caster who takes damage while sustaining a spell must
   * make a Sorcery Test against the Force of the spell (plus any injury modifiers) to continue
   * sustaining the spell."* One button per spell held by concentration; a failed test is dropped
   * by hand (✕ on the Magic tab) — the card says so, and nothing drops by itself.
   */
  static async postSustainCheckCard(actor) {
    const held = Sustaining.concentrating(actor?.system?.sustainedSpells);
    if (!held.length) return;
    const unconscious = actor.statuses?.has?.('unconscious');
    const buttons = held.map(e => {
      const payload = JSON.stringify({ actorId: actorRef(actor), sustainId: e.id, name: e.name, force: e.force }).replace(/'/g, '&#39;');
      return `<div class="sr-soak-action"><button class="sr-sustain-check-btn" data-payload='${payload}'>
        🎲 Keep ${e.name} — Sorcery vs ${e.force}</button></div>`;
    }).join('');
    await ChatMessage.create({
      speaker: ChatMessage.getSpeaker({ actor }),
      content: `<div class="sr-roll-card">
        <div class="sr-roll-header">🔒 ${actor.name} took damage while sustaining</div>
        ${unconscious
          ? `<div class="sr-staging-result" style="color:var(--sr-red)">Unconscious — no spell can be sustained (p.178). Drop them on the Magic tab.</div>`
          : `<div style="font-size:11px;color:var(--sr-muted)">Sorcery Test against each spell's Force, plus injury modifiers (p.178). No successes → the spell ends: drop it on the Magic tab.</div>
             ${buttons}`}
      </div>`,
      style: CONST.CHAT_MESSAGE_STYLES.OTHER,
    });
  }

  /** 🎲 Keep — the Sorcery Test. `rollPool` adds the injury modifiers and the sustaining ones. */
  static async rollSustainCheck(payload) {
    const actor = actorFrom(payload.actorId);
    if (!actor) return;
    const sorcery = SR3EActor.sorceryRating(actor);
    if (sorcery < 1) { ui.notifications.warn(`${actor.name} has no Sorcery skill to roll.`); return; }
    await actor.rollPool(sorcery, Math.max(2, Number(payload.force) || 2),
      `🔒 ${actor.name} keeps ${payload.name} sustained — Sorcery vs Force ${payload.force}`,
      { edgeSkill: 'Sorcery', footerNote: '{successes} successes — none means the spell ends (✕ on the Magic tab).' });
  }

  /** Magic points a banishing or an astral object has taken for now (SR3 pp.176, 189): regained at 1 an hour, never by the fight ending. */
  static tempMagicLoss(actor) {
    return Math.max(0, Math.floor(Number(actor?.flags?.The2ndChumming3e?.tempMagicLoss) || 0));
  }

  /** "Temporarily reduce the … Magic Attribute" (SR3 p.189): the attribute itself, so the Spell Pool, Drain and the adept caps follow. In place; never under 0. */
  static applyTempMagicLoss(magic, loss) {
    if (!magic || !(loss > 0)) return magic;
    for (const k of ['value', 'skillValue']) if (magic[k] != null) magic[k] = Math.max(0, magic[k] - loss);
    return magic;
  }

  /**
   * Spell Pool before `spellPoolMod` — ⌊(INT + WIL + Magic) ÷ 3⌋, off the EFFECTIVE values · SR3 p.43.
   * The one formula: the derivation, `spendSpellPool` and `rollDispel` each had their own, and the
   * two recomputations read `base`, so a caster whose Magic had dropped could spend Spell Pool dice
   * the sheet did not show (F5). null for someone not Awakened.
   */
  static spellPoolFor(attr) {
    if (!((attr?.magic?.base ?? 0) > 0)) return null;
    const v = k => attr?.[k]?.value ?? attr?.[k]?.base ?? 0;
    return Math.max(0, Math.floor((v('intelligence') + v('willpower') + SR3EActor.skillMagic(attr)) / 3));
  }

  /**
   * SR3's Rule of One (p.38) — true only when EVERY die rolled comes up 1:
   *
   *   "If ALL the dice rolled for a test come up 1s, it means that the character
   *    has made a disastrous mistake. The result may be humorous, embarrassing,
   *    or deadly. The gamemaster determines whatever tone is appropriate…"
   *
   * The consequence is GM adjudication, not a mechanical penalty, and there is no
   * second "critical" tier — a two-tier rule triggered by more than half the pool
   * showing 1s is SR4's glitch, not anything in SR3.
   *
   * Only the first wave is ever counted, which needs no special handling: a die
   * showing 1 does not explode, so no later wave can change the tally.
   *
   * Kept as one pure function because the same test is made from five separate
   * roll paths, and five copies of a rule is five chances to get it wrong.
   */
  static isRuleOfOne(ones, pool) {
    return pool > 0 && ones === pool;
  }

  /**
   * Roll one wave of dice.
   *
   * Wave 0: builds a fresh array of `count` dice, each rolled once.
   * Wave N: clones prevDice, advances only the indices listed in explodeIdx.
   *
   * Stopping rule: a die stops exploding when either
   *   (a) its running total >= TN  (success, done), or
   *   (b) its latest face != 6     (failure or success without explosion).
   */
  _rollWave(count, tn, isFirstWave = false, prevDice = [], explodeIdx = []) {
    if (isFirstWave) {
      const dice = [];
      for (let i = 0; i < count; i++) {
        const face    = Math.floor(Math.random() * 6) + 1;
        const total   = face;
        const success = total >= tn;
        // A 6 that already meets TN is a success — no explosion.
        const needsExplosion = face === 6 && !success;
        dice.push({
          index: i,
          total,
          faces: [face],
          isOne: face === 1,
          needsExplosion,
          done:    !needsExplosion,
          success,
        });
      }
      return dice;
    }

    // Clone previous state and advance only the exploding dice.
    const dice = prevDice.map(d => ({ ...d, faces: [...d.faces] }));
    for (const idx of explodeIdx) {
      const d    = dice[idx];
      const face = Math.floor(Math.random() * 6) + 1;
      d.faces.push(face);
      d.total  += face;
      d.success = d.total >= tn;

      if (d.success) {
        // Hit or exceeded TN — done regardless of face.
        d.needsExplosion = false;
        d.done           = true;
      } else if (face === 6) {
        // Still below TN and another 6 — keep going.
        d.needsExplosion = true;
        d.done           = false;
      } else {
        // Below TN, no 6 — final failure.
        d.needsExplosion = false;
        d.done           = true;
      }
    }
    return dice;
  }

  /**
   * Typed or rolled? The player's `physicalDice` client setting, swapped by a Shift-click (TODO 439). `shift` is what a
   * caller read off its own event; the click listener in sr3e.js covers the controls that pass nothing.
   */
  static physicalMode(shift = false) {
    let setting = false;
    try { setting = !!game.settings.get('The2ndChumming3e', 'physicalDice'); } catch { /* not registered */ }
    return usesTypedDice(setting, shift || RollClicks.shiftHeld());
  }

  /**
   * The ONE place a roll's first dice come from: typed into a window, or rolled. Returns
   * `{ dice, ones, glitch, physical, successes }`, or **null when the window is cancelled** — the caller stops.
   * Pass `physical` when one click rolls several sides, so they all use one mode.
   */
  static async firstDice(actor, pool, tn, { label = 'Roll', shift = false, physical } = {}) {
    physical ??= SR3EActor.physicalMode(shift);
    let dice;
    if (physical) {
      const typed = await SR3EActor._promptPhysicalSuccesses(pool, tn, label);
      if (typed === null) return null;
      dice = SR3EActor._buildPhysicalDice(pool, typed);
    } else {
      dice = actor._rollWave(pool, tn, true);
    }
    const ones = dice.filter(d => d.isOne).length;
    return {
      dice, ones, physical,
      glitch:    !physical && SR3EActor.isRuleOfOne(ones, pool),
      successes: dice.filter(d => d.success).length,
    };
  }

  /**
   * A typed-dice window was cancelled: nothing is rolled. Pool dice spent by this click go back, and a chat button
   * it claimed is released (with its ⏳ step) so it can be pressed again.
   */
  static async rollCancelled() {
    const { claim, spends } = RollClicks.cancel();
    for (const { actor, pool, n } of spends) await actor.refundPool(pool, n);
    if (claim) await game.sr3e?.releaseClaim?.(claim);
  }

  static async _promptPhysicalSuccesses(pool, tn, label, baseTN = tn, woundPenalty = 0) {
    const woundNote = woundPenalty > 0
      ? `<div style="font-size:11px;color:var(--sr-amber);margin-bottom:8px">⚡ TN modifiers: Wound +${woundPenalty} (base ${baseTN} → ${tn})</div>`
      : '';
    let successes = null;
    await foundry.applications.api.DialogV2.wait({
      window: { title: `${label} — Physical Dice` },
      content: `
        <div style="padding:8px 0">
          <p>TN: <strong>${tn}</strong> &nbsp;—&nbsp; Pool: <strong>${pool}</strong> dice</p>
          ${woundNote}
          <p style="font-size:11px;color:var(--sr-muted)">Cancel: nothing is rolled and pool dice are handed back.
            Ammunition or an action already recorded stays — fix it on the sheet.</p>
          <label style="display:flex;align-items:center;gap:8px">
            Successes:
            <input type="number" id="phys-successes" value="0" min="0" max="${pool * 5}"
                   style="width:60px" autofocus/>
          </label>
        </div>`,
      buttons: [
        {
          label: 'Confirm',
          action: 'confirm',
          default: true,
          callback: (_e, _b, dlg) => {
            successes = parseInt(dlg.element.querySelector('#phys-successes')?.value) || 0;
          },
        },
        { label: 'Cancel', action: 'cancel' },
      ],
    });
    if (successes === null) await SR3EActor.rollCancelled();
    return successes;
  }

  // SR3 wound modifier per track: Light (1+ boxes) = 1, Moderate (3+) = 2, Serious (6+) = 3
  static _trackMod(boxes) { return boxes >= 6 ? 3 : boxes >= 3 ? 2 : boxes >= 1 ? 1 : 0; }

  // Signal-monitor degradation → TN penalty (+N). 0 boxes or full (10, channel lost) → 0;
  // 1-3 → +1, 4-6 → +2, 7-9 → +3 (from SR3E.electronicWarfare.degradationTiers).
  static _signalTierMod(boxes) {
    const tiers = game.sr3e?.SR3E?.electronicWarfare?.degradationTiers ?? [];
    const t = tiers.find(t => boxes >= t.min && boxes <= t.max);
    return (t && t.mod) ? t.mod : 0;   // mod === null (channel lost) → no TN penalty (other effect)
  }

  // A vehicle's Simsense-channel degradation penalty (+N TN).
  static _vehicleSimsenseMod(vehicle) {
    return SR3EActor._signalTierMod(vehicle?.system?.signalMonitor?.simsense ?? 0);
  }

  /** A rigger's VCR level: the active rig if one is chosen, else any VCR cyberware; 0 without one.
   *  ⚠ `vcrLevelOf`, not `system.rating`: the shipped rigs store 0 with the level in the name. */
  static riggerVcrLevel(rigger) {
    if (!rigger?.items) return 0;
    const activeVCRId = rigger.system?.activeVCRItemId ?? '';
    const level = activeVCRId ? vcrLevelOf(rigger.items.get(activeVCRId)) : 0;
    return level || vcrLevelOf(CyberCapacity.findVcr(rigger.items));   // a built-in rig too (TODO 276)
  }

  // For a rigger jumped into a VCR drone, the Simsense degradation acts exactly like a wound
  // modifier (R3 pp.37-38): +N to ALL their target numbers and −N to initiative. Returns +N (0 if
  // not jacked in or no degradation). The VCR is exclusive, so at most one drone applies.
  static _jackedSignalMod(actor) {
    if (!actor || (actor.type !== 'character' && actor.type !== 'npc')) return 0;
    const veh = game.actors?.find(a =>
      a.type === 'vehicle' &&
      a.system?.driverActorId === actor.id &&
      a.system?.controlMode === 'vcr'
    );
    return veh ? SR3EActor._vehicleSimsenseMod(veh) : 0;
  }

  static _buildPhysicalDice(pool, successes) {
    return typedDice(pool, successes);
  }

  /**
   * Draw a circular blast/area marker visible to all players. Prefers a Region document
   * (v14-native, synced, warning-free to delete); falls back to a local PIXI circle if the
   * caller lacks Region-create permission. `radiusM` is in scene metres.
   * Returns { regionId, markerId } — feed both to the chat 🧹 Clear button (sr3e.js handles each).
   */
  static async _drawBlastArea(center, radiusM, { name = 'Blast', color = '#cc3300', expiresRound = null, kind = '', baseName = null, clipToWalls = false } = {}) {
    const out = { regionId: null, markerId: null, clipped: false };
    if (!canvas?.ready || !center) return out;
    const pxPerM   = canvas.dimensions.size / canvas.dimensions.distance;
    const radiusPx = Math.max(1, radiusM * pxPerM);
    const hex      = Number(`0x${color.replace('#', '')}`);
    /* A cloud does not pass a wall (TODO 164): clip the circle to what the blast point reaches in a straight
     * line without crossing a movement wall (`AreaShape.clipCircle`; open doors are no wall). No wall in the
     * way → the plain circle, as before. */
    const clip = clipToWalls ? AreaShape.clipCircle(center, radiusPx, SR3EActor._wallSegments(center, radiusPx)) : null;
    out.clipped = !!clip;
    // The look (TODO 164, item 2): a pattern-filled Drawing under the Region — Regions carry no texture.
    const look = AreaEffect.look(kind);
    let decorId = null;
    if (look) {
      try {
        const pts = clip ?? AreaShape.circlePoints(center, radiusPx);
        const box = AreaShape.relativeBox(pts);
        const [drawing] = await canvas.scene.createEmbeddedDocuments('Drawing', [{
          x: box.x, y: box.y,
          shape: { type: 'p', width: Math.ceil(box.width), height: Math.ceil(box.height), points: box.points },
          fillType: CONST.DRAWING_FILL_TYPES?.PATTERN ?? 2,
          fillColor: look.color, fillAlpha: look.fillAlpha,
          texture: look.texture,
          strokeWidth: 0, strokeAlpha: 0,
          locked: true,
          flags: { 'The2ndChumming3e': { blastDecor: true, areaKind: kind } },
        }]);
        decorId = drawing?.id ?? null;
      } catch (err) { console.warn('SR3E | could not lay the cloud texture (the Region still marks it)', err); }
    }
    try {
      const [region] = await canvas.scene.createEmbeddedDocuments('Region', [{
        name,
        color,
        visibility: CONST.REGION_VISIBILITY?.ALWAYS ?? 2,
        shapes: [clip
          ? { type: 'polygon', points: clip, hole: false }
          : { type: 'circle', x: center.x, y: center.y, radius: radiusPx, hole: false }],
        flags: { 'The2ndChumming3e': {
          blastResult: true,
          ...(Number.isFinite(expiresRound) ? { expiresRound, combatId: game.combat?.id ?? null } : {}),
          ...(kind ? { areaKind: kind, baseName: baseName ?? name } : {}),
          ...(decorId ? { decorDrawingId: decorId } : {}),
        } },
      }]);
      out.regionId = region?.id ?? null;
    } catch {
      // No create permission — local PIXI circle so the caster at least sees it. (No Region to carry the
      // texture, so the Drawing laid for it goes too.)
      if (decorId) canvas.scene.deleteEmbeddedDocuments('Drawing', [decorId]).catch(() => {});
      try {
        const layer = canvas.interface ?? canvas.primary ?? canvas.stage;
        const g = new PIXI.Graphics();
        g.beginFill(hex, 0.20);
        g.lineStyle(2, hex, 0.9);
        g.drawCircle(center.x, center.y, radiusPx);
        g.endFill();
        layer.addChild(g);
        out.markerId = foundry.utils.randomID();
        (game.sr3e._blastMarkers ??= new Map()).set(out.markerId, g);
      } catch (err) { console.error('SR3E | could not draw blast marker', err); }
    }
    return out;
  }

  /**
   * Remove the area markers whose effect has run out (TODO 155): a smoke or gas cloud lasts its Combat Turns,
   * and the marker was laid with the round it ends on. GM client only; a marker with no expiry stays until
   * someone clears it with the 🧹 button.
   */
  static async expireAreaMarkers(round) {
    const doomed = (canvas?.scene?.regions ?? [])
      .filter(r => AreaEffect.hasExpired(r.getFlag('The2ndChumming3e', 'expiresRound'), round))
      .map(r => r.id);
    if (doomed.length) await canvas.scene.deleteEmbeddedDocuments('Region', doomed);
    return doomed.length;
  }

  /**
   * 🔫 The GM's offer on a card where a weapon may have been damaged (TODO 367): a called shot at it, a blast around it.
   * `targets` lists who was hit and with what Power; or `targetRef` + `power` for one. The dialog is the GM's — nothing here is applied.
   */
  static _weaponDamageOffer({ cause, power = 0, targetRef = null, targets = null }) {
    const list = targets ?? (targetRef ? [{ actorId: targetRef, name: actorFrom(targetRef)?.name ?? 'Target', power }] : []);
    const json = JSON.stringify({ cause, power, targets: list }).replace(/'/g, '&#39;');
    return `<div class="sr-soak-action"><button class="sr-weapon-damage-btn" data-payload='${json}'
      data-tooltip="The book has no rule for damage to a weapon; this treats it as a small barrier (SR3 p.114, p.119, p.125). The GM reads it and records.">🔫 GM: damage a weapon…</button></div>`;
  }

  /** Markup for the chat 🧹 Clear-blast-marker button from a { regionId, markerId } pair. */
  static _clearBlastButton({ regionId, markerId } = {}) {
    if (!regionId && !markerId) return '';
    const attrs = regionId
      ? `data-region-id="${regionId}" data-scene-id="${canvas.scene?.id ?? ''}"`
      : `data-marker-id="${markerId}"`;
    return `<div style="margin-top:5px"><button type="button" class="sr-clear-blast-btn" ${attrs}>🧹 Clear blast marker</button></div>`;
  }

  /** Damage-level letter → wound name (L→Light, M→Moderate, S→Serious, D→Deadly).
   *  Used on "Assign … Wound" buttons — the Power number is dropped (it doesn't change the
   *  wound severity; only the level does), and "Wound" is used in place of "damage". */
  static _woundName(level) {
    return ({ L: 'Light', M: 'Moderate', S: 'Serious', D: 'Deadly' })[String(level).toUpperCase()] ?? String(level);
  }

  /** One die's glyph on a wave card (and a grenade's NPC batch card) — exploding dice show their running total. */
  static _dieHtml(d) {
    const cls = ['sr-die'];
    if (d.done && d.success)  cls.push('sr-hit');
    else if (d.done)          cls.push('sr-miss');
    else                      cls.push('sr-exploding');
    if (d.isOne)              cls.push('sr-one');

    // 🍀 A success bought with Karma Pool (p.246) — a die with no faces that always hits.
    if (d.karma) return `<span class="${cls.join(' ')}" title="Bought with Karma Pool">🍀</span>`;
    const title = d.faces.length > 1 ? `${d.faces.join(' + ')} = ${d.total}` : `${d.total}`;
    return `<span class="${cls.join(' ')}" title="${title}${d.karmaRerolled ? ' (Karma re-roll)' : ''}">${d.total}</span>`;
  }

  /**
   * Post a wave result as a chat card.
   *
   * All roll state is embedded as JSON in the explosion button's data-payload
   * attribute so the click handler can resume without any server storage.
   */
  async _postWaveCard(state) {
    RollClicks.rolled();   // the roll is made: nothing before it is handed back by a later cancel
    const { actorId, label, tn, pool, wave, dice, ones, glitch } = state;
    const successes     = state.physicalDice ? (state.physicalSuccesses ?? 0) : dice.filter(d => d.success).length;
    const explodingDice = state.physicalDice ? [] : dice.filter(d => d.needsExplosion);
    const allDone       = state.physicalDice || explodingDice.length === 0;
    const centerBonus   = allDone && successes > 0 ? (state.centeringBonus ?? 0) : 0;   // MitS p.73
    // Steps that must land BELOW this wave card (a second roller's own wave card) — run after it posts.
    const afterCard     = [];
    // Flags for this card — a grenade card names its blast and who it caught (TODO 250).
    let cardFlags       = null;

    // Build dice display — exploding dice get a pending style (no glyph, just the running total).
    const diceHtml = state.physicalDice
      ? `<span class="sr-phys-summary">📋 ${successes} success${successes !== 1 ? 'es' : ''} entered</span>`
      : dice.map(d => SR3EActor._dieHtml(d)).join('');

    /* 🍀 Held for Karma (p.246): the roller ticked "Hold the roll for Karma", so the finished dice
     * stop HERE, before anything resolves, and wait on the 🍀 card. ✔ Done comes back through this
     * function with `karmaHold: false`. Physical dice are typed in, not rolled, so they never hold. */
    if (allDone && state.karmaHold && !state.physicalDice) {
      return SR3EActor._postKarmaHoldCard(this, state, successes, diceHtml);
    }

    // Result block — only shown when all dice are resolved.
    let resultHtml = '';
    if (allDone) {
      // Rule of One (p.38). One tier, not two: all dice showing 1s is already an
      // automatic zero-success failure, so the old "critical" tier could never be
      // anything but a second label on the same event.
      const glitchHtml = glitch
        ? '<div class="sr-rule-of-one">⚠ RULE OF ONE — every die came up 1. '
          + 'A disastrous mistake; the GM decides what it costs.</div>'
        : '';

      // Weapon roll result — dodge was pre-declared, so we resolve immediately
      let stagingHtml = '';
      let postRollHtml = '';

      if (state.isWeaponRoll && (state.damageBase || state.aoeEffect)) {
        if (state.isAoE && state.aoeCenter) {
          // Grenade: ALWAYS detonates. Successes only reduce scatter (RAW). Scatter relocates
          // the blast; we re-detect who's caught (incl. the thrower) and apply power − distance.
          const SR3E   = game.sr3e.SR3E;
          const gType  = state.grenadeType ?? 'standard';
          const gCfg   = SR3E.grenadeTypes?.[gType] ?? { scatterDice: 1, scatterReduction: 2 };
          const dirRoll   = Math.ceil(Math.random() * 6);
          const distRolls = Array.from({ length: (gCfg.scatterDice ?? 1) + Math.max(0, Number(state.aoeScatterDice) || 0) }, () =>   /* + the Sling Launcher's anchors, CC p.13 (TODO 413) */ Math.ceil(Math.random() * 6));
          const rawDist   = Rocket.scatterDistance(distRolls, state.aoeScatterBonus);   // 2D6 + 2 for the Arbelast and the LAW (CC p.28)
          const reduction = Rocket.scatterReduction(successes, gCfg.scatterReduction ?? 2, state.aoeIntelligence);
          const scatterDist = Math.max(0, rawDist - reduction);
          const DIRS = ['', 'overthrown (long)', 'long & right', 'short & right', 'short', 'short & left', 'long & left'];

          const basePower = state.damageBase?.power ?? 0;   // no damage code: an area effect grenade (TODO 155)
          const level     = state.damageBase?.level ?? 'L';
          const isStun    = state.damageBase?.isStun ?? false;

          /* ⚠ Walls (TODO 149). A grenade cannot pass a wall: thrown at a point behind one, it stops at
           * the wall; scattering into one, it stops there too — just short of it, so the blast point is
           * on the thrower's side. Foundry's movement walls decide (an open door is not a wall). */
          const pxPerM0 = canvas?.dimensions ? canvas.dimensions.size / canvas.dimensions.distance : 1;
          const WALL_BACK = 0.25 * pxPerM0;
          let wallNote = '';
          let aimed = { ...state.aoeCenter };
          if (state.aoeThrowerCenter) {
            const hit = SR3EActor._wallBetween(state.aoeThrowerCenter, aimed);
            if (hit) {
              aimed = Blast.stopShort(state.aoeThrowerCenter, hit, WALL_BACK);
              wallNote = ' 🧱 It hit a wall on the way and dropped there.';
            }
          }

          // Relocate the epicentre along the throw axis (1 = overthrow, 4 = short).
          let center = { ...aimed };
          let scatterDesc;
          if (scatterDist <= 0) {
            scatterDesc = `🎯 Direct hit (scatter ${rawDist}m − ${reduction}m = 0).${wallNote}`;
          } else {
            const thr = state.aoeThrowerCenter;
            let ax = thr ? state.aoeCenter.x - thr.x : 0;
            let ay = thr ? state.aoeCenter.y - thr.y : -1;
            const al = Math.hypot(ax, ay) || 1; ax /= al; ay /= al;
            const ang = (dirRoll - 1) * Math.PI / 3;
            const cos = Math.cos(ang), sin = Math.sin(ang);
            const dx = ax * cos - ay * sin, dy = ax * sin + ay * cos;
            const pxPerM = canvas?.dimensions ? canvas.dimensions.size / canvas.dimensions.distance : 1;
            center = { x: aimed.x + dx * scatterDist * pxPerM, y: aimed.y + dy * scatterDist * pxPerM };
            const bounced = SR3EActor._wallBetween(aimed, center);
            if (bounced) {
              center = Blast.stopShort(aimed, bounced, WALL_BACK);
              wallNote += ' 🧱 Its scatter stopped at a wall.';
            }
            const diceStr = distRolls.length > 1 ? `[${distRolls.join('+')}]${state.aoeScatterBonus > 0 ? ` + ${state.aoeScatterBonus}` : ''}=${rawDist}` : `${rawDist}`;
            scatterDesc = `💨 Scattered <strong>${scatterDist}m ${DIRS[dirRoll]}</strong> (${diceStr}m − ${reduction}m).${wallNote}`;
          }

          // Show where it actually went off, visible to ALL players (Region, with a local
          // PIXI fallback if the thrower lacks Region-create permission).
          const blastDrawn = await SR3EActor._drawBlastArea(center, state.aoeRadius, state.aoeEffect
              ? { name: `${state.aoeEffect.name}${state.aoeEffect.turns ? ` (${state.aoeEffect.turns} Combat Turns)` : ''}`,
                  color: AreaEffect.color(state.aoeEffect.name),
                  expiresRound: AreaEffect.expiresRound(game.combat?.started ? game.combat.round : NaN, state.aoeEffect.turns),
                  // The cloud's kind picks its look and its smoke row; its shape stops at the walls (TODO 164).
                  kind: AreaEffect.kind(state.aoeEffect.name), baseName: state.aoeEffect.name, clipToWalls: true }
              : { name: state.aoeWarhead || state.grenadeType === 'rocket' ? 'Rocket Blast' : 'Grenade Blast' });
          const { regionId: resultRegionId, markerId: resultMarkerId } = blastDrawn;

          /* When it goes off (SR3 p.118, TODO 373): a mini-grenade under five metres does not arm; in a fight a
           * grenade waits for the thrower's next Combat Phase (rockets and missiles do not). Either way the blast is
           * resolved later by the GM's button, and who is caught is read THEN — people move in between. */
          const blastInfo = {
            attackerActorId: state.attackerActorId, weaponItemId: state.weaponItemId, ammoType: state.ammoType ?? null,
            grenadeType: state.grenadeType ?? 'standard', aoeRadius: state.aoeRadius, aoeChunky: state.aoeChunky === true,
            aoeBlast: state.aoeBlast, aoeEffect: state.aoeEffect, aoeWarhead: state.aoeWarhead,
            aoeIntelligence: state.aoeIntelligence ?? 0, aoeRocketNotes: state.aoeRocketNotes ?? [],   // the card's missile name, exhaust, designator and spent lines
            damageBase: state.damageBase ?? null, center, successes, scatterDesc,
            regionId: resultRegionId ?? null, markerId: resultMarkerId ?? null, clipped: blastDrawn.clipped === true,
          };
          let metres = null;
          if (state.aoeThrowerCenter) {
            try { metres = canvas.grid.measurePath([state.aoeThrowerCenter, center])?.distance ?? null; } catch { metres = null; }
          }
          const armed  = GrenadeTiming.armed({ launcher: state.aoeLauncher === true, safetyOff: state.aoeSafetyOff === true, metres });
          const timing = state.grenadeType === 'rocket' ? { hold: false, text: '' }
            : SR3EActor._grenadeTiming(state.attackerActorId, state.aoeImpact === true);
          if (!armed || timing.hold) {
            const word = !armed
              ? `⚠ It did not arm: it landed ${Math.round(metres)} m from the launcher, under ${MiniGrenade.ARMS_AT} m (SR3 p.118). No blast.`
              : `⏳ ${timing.text}`;
            stagingHtml = `<div class="sr-staging-result">💣 ${state.damageBase ? `${state.damageBase.power}${state.damageBase.level} ` : ''}grenade — ${successes} hit${successes !== 1 ? 's' : ''}`
              + `<div style="margin-top:3px">${scatterDesc}</div><div style="margin-top:4px;color:var(--sr-amber)">${word}</div>`
              + `${SR3EActor._clearBlastButton(blastInfo)}</div>`;
            const json = JSON.stringify(blastInfo).replace(/'/g, '&#39;');
            postRollHtml += `<div class="sr-soak-action"><button class="sr-detonate-btn" data-payload='${json}'>`
              + `💥 GM: ${!armed ? 'detonate anyway' : 'it goes off now'}</button></div>`;
          } else {
            const r = await SR3EActor._resolveBlast(blastInfo);
            stagingHtml = r.stagingHtml;
            postRollHtml += r.postRollHtml;
            if (r.cardFlags) cardFlags = r.cardFlags;
            afterCard.push(...r.afterCard);
            if (timing.text) stagingHtml += `<div class="sr-staging-result" style="font-size:11px">${timing.text}</div>`;
          }
        } else if (successes === 0) {
          stagingHtml = '<div class="sr-staging-result">0 hits — no damage</div>';
          // SR3 p.116: "Explosive rounds will misfire whenever all the dice rolled for the attack test come up 1."
          // The shooter is attacked with the weapon's normal damage, resisted without Combat Pool, and the shot misses.
          // Offered, never applied: the shooter (or GM) clicks.
          if (Misfire.applies({ ammoType: state.ammoType, glitch, isMelee: state.isMelee })) {
            const shooter = actorFrom(state.attackerActorId);
            const weapon  = shooter?.items.get(state.weaponItemId);
            const code    = String(weapon?.system?.damage ?? '').trim();
            const parsed  = code ? SR3EItem.parseDamageCode(code, shooter) : null;
            const mp      = Misfire.payload({ shooterId: state.attackerActorId, weaponItemId: state.weaponItemId, parsed, code });
            if (mp) {
              const json = JSON.stringify(mp).replace(/'/g, '&#39;');
              stagingHtml += `<div class="sr-staging-result sr-warn">💥 The ${state.ammoType === 'exExplosive' ? 'EX explosive' : 'explosive'} round MISFIRES (p.116): the shot misses, and ${shooter?.name ?? 'the shooter'} takes the weapon's normal damage (${code}).</div>`;
              postRollHtml += `<div class="sr-soak-action"><button class="sr-soak-btn" data-payload='${json}'>🛡 ${shooter?.name ?? 'Shooter'}: Resist the misfire (${code}, no Combat Pool)</button></div>`;
            }
          }
        } else {
          const staged     = SR3EItem.stageDamage(state.damageBase, successes);
          const trackLabel = staged.isStun ? 'Stun' : 'Physical';
          // A called shot at the target's weapon (SR3 p.114, TODO 367): the GM may rule it hit the weapon instead.
          const weaponShot = state.calledWeapon === true ? SR3EActor._weaponDamageOffer({
            cause: 'calledShot', power: state.damageBase.power, targetRef: state.targetActorId }) : '';
          const stagedStr  = `${staged.power}${staged.level}`;
          stagingHtml = `
            <div class="sr-staging-result">
              📊 ${state.rawDamage} + ${successes} hits → <strong>${stagedStr} ${trackLabel}</strong>
              <span style="font-size:11px;color:var(--sr-muted)"> if unresisted — the target's successes are netted against these (p.113)</span>
            </div>`;

          const targetActor  = actorFrom(state.targetActorId);
          const targetName   = targetActor?.name ?? 'Target';
          const attackerName = actorFrom(state.attackerActorId)?.name ?? 'Attacker';

          // SR3 ranged sequence, core rulebook: "3. Make Attacker's Success Test …
          // 4. Resolve Dodge Test — if the target wishes to attempt to dodge …
          // 5. Resolve Target's Damage Resistance Test." The defender decides AFTER
          // seeing the attack roll, and the real choice is dodge-vs-soak: pool spent
          // dodging is gone from the Damage Resistance Test. The old flow asked them
          // to commit before the roll, so they were guessing blind.
          // A vehicle dodges only for a jumped-in rigger with Control Pool left (SR3 p.149, TODO 373).
          const rigger   = targetActor?.type === 'vehicle' ? SR3EActor.vehicleRigger(targetActor) : null;
          const canDodge = targetActor && !state.isMelee && (targetActor.type !== 'vehicle' || rigger?.cap > 0);

          if (canDodge) {
            const dodgeContext = JSON.stringify({
              // The rigger decides and rolls a vehicle's dodge — `actorId` is what the button gate reads.
              actorId:         rigger ? actorRef(rigger.driver) : undefined,
              attackerActorId: state.attackerActorId,
              targetActorId:   state.targetActorId,
              weaponItemId:    state.weaponItemId,
              ammoType:        state.ammoType ?? null,
              burstRounds:     state.burstRounds ?? 0,
              shotgunSpread:   state.shotgunSpread ?? 0,
              // Missile Parry (p.170): what kind of weapon, and from which range band.
              weaponType:      state.weaponType ?? null,
              rangeBandIdx:    state.rangeBandIdx ?? null,
              isMelee:         state.isMelee,
              attackSuccesses: successes,
              attackerName,
              stagedPower:     staged.power,
              stagedLevel:     staged.level,
              isStun:          staged.isStun,
              rawDamage:       state.rawDamage,
              // Hardened armour (worn — CC p.51, TODO 276) compares the Power without burst / full-auto.
              hardenedPower:   state.damageBase?.hardenedPower,
              // The soak compares these successes with the target's total (p.113) — TODO 165.
              net:             { attackHits: successes, basePower: state.damageBase.power, baseLevel: state.damageBase.level },
            }).replace(/'/g, '&#39;');

            postRollHtml = `
              <div class="sr-soak-action">
                <button class="sr-dodge-declare-btn" data-payload='${dodgeContext}'>
                  🎯 ${targetName} — ${successes} hit${successes === 1 ? '' : 's'} incoming. Dodge or take it?
                </button>
              </div>`;
          } else {
            // No dodge — show resist button
            const soakContext = JSON.stringify({
              attackerActorId: state.attackerActorId,
              targetActorId:   state.targetActorId,
              weaponItemId:    state.weaponItemId,
              ammoType:        state.ammoType ?? null,
              isMelee:         state.isMelee,
              stagedPower:     staged.power,
              stagedLevel:     staged.level,
              isStun:          staged.isStun,
              rawDamage:       state.rawDamage,
              // Hardened armour compares the Power without burst / full-auto (SR3 p.132; worn hardened armour, CC p.51).
              hardenedPower:   state.damageBase?.hardenedPower,
              // A vehicle: "Standard staging rules apply" (p.149) — the net comparison. TODO 165.
              net:             { attackHits: successes, basePower: state.damageBase.power, baseLevel: state.damageBase.level },
            }).replace(/'/g, '&#39;');

            postRollHtml = `
              <div class="sr-soak-action">
                <button class="sr-soak-btn" data-payload='${soakContext}'>
                  🛡 ${targetName}: Resist Damage
                </button>
              </div>`;
          }
          postRollHtml += weaponShot;
        }
      } else if (state.isWeaponRoll && !state.damageBase && !state.aoeEffect) {
        stagingHtml = '<div class="sr-staging-result sr-warn">⚠ No damage code set on this weapon</div>';

      } else if (state.isSpellRoll && state.spellContext) {
        const sc = state.spellContext;
        /* Several targets: one roll, "Successes are counted separately for each target" (p.182).
         * The dice rolled at the hardest TN (`castTN`); each target's hits are the same dice counted
         * against its own. `tn` here carries rollPool's wound/sustain modifiers, so the same delta is
         * added to each target's number. Physical dice (typed-in totals) have no faces to recount. */
        const tnDelta     = tn - (sc.castTN ?? tn);
        const hitsByTarget = {};
        for (const id of (sc.targetActorIds ?? [])) {
          hitsByTarget[id] = (state.physicalDice || !sc.targetTNs?.[id])
            ? successes
            : SR3EActor.hitsAgainst(dice, sc.targetTNs[id] + tnDelta);
        }
        // Centering for success (MitS p.73): each 2 give 1, added to every target the Sorcery Test reached.
        for (const id of Object.keys(hitsByTarget)) if (hitsByTarget[id] > 0) hitsByTarget[id] += centerBonus;
        const bestHits = Math.max(successes + centerBonus, ...Object.values(hitsByTarget));
        sc.hitsByTarget = hitsByTarget;
        sc.castSuccesses = bestHits;

        // Where the TN came from — said on a failed cast too, where the caster most wants to know.
        const tnWhy = sc.tnSource ? ` <span style="color:var(--sr-muted)">(${sc.tnSource})</span>` : '';
        // What changes the Drain is owed on a failed cast as well (SR3 p.183), so both cards say it.
        const amber = n => `<span style="color:var(--sr-amber);font-size:11px">${n}</span><br>`;
        const drainWhy = [sc.limitDrainNote, sc.senseNote, sc.multiDrain ? `Several spells: Drain TN +${sc.multiDrain} (p.181)` : ''].filter(Boolean);
        if (bestHits === 0) {
          stagingHtml = `<div class="sr-staging-result">0 successes vs TN ${tn}${tnWhy} — spell fails (targets resist automatically), no effect${drainWhy.length ? `<br>${drainWhy.map(amber).join('')}` : ''}</div>`;
        } else {
          // SR3 opposed test: caster's successes are carried to each target's resistance
          // roll (Willpower/Body vs Force). Net successes there stage the base damage — no
          // pre-staging here, no soak afterwards. Preview the staging from the cast hits.
          const withCentering = successes + centerBonus;
          const previewStaged = SR3EItem.stageDamage(sc.damageBase, withCentering);
          const stagedStr     = `${previewStaged.power}${previewStaged.level}`;
          const stages        = Math.floor(withCentering / 2);
          const hitsTxt       = `${withCentering} hit${withCentering !== 1 ? 's' : ''}`;
          const stageLine     = sc.noDamage ? '' : stages > 0
            ? `${hitsTxt} stages up ×${stages}. <strong>${sc.rawDamage} → ${stagedStr}</strong>`
            : `${hitsTxt} — no stage up. <strong>${sc.rawDamage}</strong>`;
          stagingHtml = `
            <div class="sr-staging-result">
              🔮 ${sc.spellName ?? 'Spell'}${sc.noDamage ? '' : ` (${sc.rawDamage})`} cast — <strong>${successes} success${successes !== 1 ? 'es' : ''}</strong> vs TN ${tn}${tnWhy}<br>
              ${[...drainWhy, ...(sc.areaNotes ?? []), ...(sc.limitWarnings ?? [])].filter(Boolean).map(amber).join('')}
              ${sc.isDetection
                ? `The sense of <strong>${sc.subjectName}</strong> reaches <strong>${sc.senseRange} m</strong> (p.191). Each target
                   not voluntarily detected resists with Willpower; the net successes set the result (p.192).
                   While it is sustained, newcomers in range are compared against these same dice.`
                  + ((sc.targetActorIds ?? []).length ? '' : `<br><strong>${DetectionSpells.resultText(successes)}</strong>`)
                : stageLine}
            </div>`;

          /* Elemental Manipulation (p.183, p.196): a ranged attack, not a spell resistance. Say so, and
           * state the secondary effects — p.196 hands them to the GM ("selective … judgment calls"),
           * so they are a line on the card and nothing more. */
          /* Fling (p.197): "Treat the Sorcery Test as a normal Ranged Combat Test" — an attack, dodged, then a
           * Damage Resistance Test against the object. The object's damage is a thrown weapon's own code at
           * Strength = Force, otherwise the GM's call. */
          if (sc.isFling) {
            stagingHtml += `
              <div class="sr-roll-meta" style="font-size:11px">
                🪨 Fling is a ranged attack (p.197): each target may <strong>dodge</strong> (p.113), then resists the
                object's damage with <strong>Body + Combat Pool</strong> — no Spell Resistance Test.
                ${sc.flingNote ?? ''}
              </div>`;
          }
          if (sc.isClout) {
            stagingHtml += `
              <div class="sr-roll-meta" style="font-size:11px">
                👊 Clout is a ranged attack (p.197): each target may <strong>dodge</strong> (p.113), then resists the
                <strong>Stun</strong> damage with <strong>Body + Combat Pool</strong> against Impact armour — no Spell Resistance Test.
              </div>`;
          }
          if (sc.isElemental) {
            const objMod = SR3EItem.elementalSecondaryResistance(sc.damageBase?.level);
            stagingHtml += `
              <div class="sr-roll-meta" style="font-size:11px">
                🔥 Elemental: each target may <strong>dodge</strong> (p.183), then resists with
                <strong>Body + Combat Pool</strong> against Impact armour at half (p.196).
                A vehicle takes it as a weapon: Power halved, Level down one, full Armor (p.150).
                Secondary effects: ${objMod === null
                  ? 'none — a Light elemental spell has no secondary effects'
                  : `roll 2D6 ≥ the Object Resistance${objMod ? ` +${objMod}` : ''} of anything left vulnerable`} (p.196).
              </div>`;
          }

          // Counterspelling (Spell Defense) reduces the caster's successes first, if anyone has it.
          const spellDefenders = SR3EActor._spellDefenders(sc);
          if (spellDefenders.length > 0) {
            state._pendingDefenseCard = { currentSuccesses: bestHits, sc, force: sc.force };
          } else {
            if (Object.keys(hitsByTarget).length > 1 && new Set(Object.values(hitsByTarget)).size > 1) {
              stagingHtml += `<div class="sr-roll-meta" style="font-size:11px">🎯 Hits against each target's own TN (p.182): ${
                (sc.targetActorIds ?? []).map(id => `${actorFrom(id)?.name ?? '?'} ${hitsByTarget[id]} (TN ${sc.targetTNs[id] + tnDelta})`).join(' · ')}</div>`;
            }
            // A Permanent spell first offers to set successes aside for time (p.178, TODO 382): the Resist
            // buttons follow that choice, so they carry what is left for the effect.
            if (SR3EActor._offersSetAside(sc, bestHits)) {
              postRollHtml += SR3EActor._setAsideButton(sc, bestHits, sc.force);
            } else {
              for (const targetId of (sc.targetActorIds ?? [])) {
                // A target the dice did not reach against its own TN is unaffected.
                if (hitsByTarget[targetId] > 0) postRollHtml += SR3EActor._spellResistButton(sc, targetId, hitsByTarget[targetId]);
              }
            }
          }
        }

        // AoE area marker — Clear button (the marker was drawn at cast time).
        if (sc.isAoE && (sc.aoeRegionId || sc.aoeMarkerId)) {
          stagingHtml += SR3EActor._clearBlastButton({ regionId: sc.aoeRegionId, markerId: sc.aoeMarkerId });
        }

        // Drain button always — caster pays drain regardless of hit/miss
        const drainPayload = SR3EActor._spellDrainPayload(sc, {
          // ⚠ SR3 p.182: "If the results are all ones (see Rule Of One, p. 38), the spell fails and
          //   the target number for the Drain Resistance Test is increased by +2." The glitch was
          //   already computed for the dice card and simply never reached the drain.
          castGlitch: !!glitch,
        });
        const casterName = actorFrom(sc.attackerActorId)?.name ?? 'Caster';
        if (!sc.reflected) postRollHtml += `
          <div class="sr-soak-action">
            <button class="sr-drain-btn" data-payload='${drainPayload}'>
              ⚡ ${casterName}: Resist Drain
            </button>
          </div>`;
        // A Sustained or Permanent spell that took effect can be held (p.178) — OFFERED, never
        // automatic: sustaining costs +2 on every test, so it is the caster's choice.
        if (!sc.reflected && bestHits > 0 && Sustaining.isSustainable(sc.duration)) {
          postRollHtml += SR3EActor.sustainOffer(sc);
          // Permanent · SR3 p.178 (TODO 229): the base time to hold it, by Drain Level — a note, never applied.
          if (PermanentSpell.isPermanent(sc.duration)) {
            const lvl = PermanentSpell.levelOf(sc.drainStr, sc.drainLevel);
            postRollHtml += `<div class="sr-soak-action" style="font-size:11px;color:var(--sr-muted)">⏳ ${PermanentSpell.note(lvl, { treat: PermanentSpell.isTreat(sc.spellName) })}</div>`;
          }
        }

      } else if (state.isDispelRoll && state.dispelContext) {
        const dc = state.dispelContext;
        const dispellerName = actorFrom(dc.actorId)?.name ?? 'Dispeller';
        const dispelled    = Math.min(successes, dc.originalSuccesses);
        const remaining    = dc.originalSuccesses - dispelled;
        stagingHtml = `
          <div class="sr-staging-result">
            ✦ ${dispellerName}: ${successes} dispel hit${successes !== 1 ? 's' : ''}
            — ${dispelled} of ${dc.originalSuccesses} successes dispelled,
            <strong>${remaining}</strong> remain${remaining !== 1 ? '' : 's'}
          </div>`;

        // Drain button — dispeller always resists drain
        const drainPayload = JSON.stringify({
          actorId:         dc.actorId,
          drainStr:        dc.drainCode,
          force:           dc.force,
          sorceryRating:   dc.sorceryRating,
          drainIsPhysical: dc.drainIsPhysical,
          spellName:       `Dispel [F${dc.force}]`,
          spellPoolForDrain: dc.spellPoolForDrain ?? 0,
        }).replace(/'/g, '&#39;');
        postRollHtml += `
          <div class="sr-soak-action">
            <button class="sr-drain-btn" data-payload='${drainPayload}'>
              ⚡ ${dispellerName}: Resist Drain
            </button>
          </div>`;

      } else if (state.isAttributeBoostRoll && state.attributeBoostContext) {
        /* Attribute Boost · SR3 p.168-169 (TODO 63)
         *
         * > "If there are no successes, the Attribute is not boosted. Otherwise, the
         * > Attribute is boosted by the level of the power. The boost lasts for a number of
         * > Combat Turns equal to the number of successes."
         *
         * ⚠ **No successes means no Drain.** Drain is owed *"when the boost runs out"*, and
         * a boost that never started never runs out. This is the opposite of Conjuring,
         * whose Drain applies even on a failed test — the two branches sit next to each
         * other and the asymmetry is deliberate, not an oversight.
         */
        const ab = state.attributeBoostContext;
        if (successes === 0) {
          stagingHtml = `<div class="sr-staging-result">
            💪 Boost failed — ${ab.attrLabel} is not boosted. <em>No Drain.</em>
          </div>`;
        } else {
          const capped  = Math.min(ab.current + ab.level, ab.cap);
          const applied = capped - ab.current;
          stagingHtml = `
            <div class="sr-staging-result">
              💪 <strong>${successes} success${successes !== 1 ? 'es' : ''}</strong> →
              ${ab.attrLabel} <strong>${ab.current} → ${capped}</strong>
              for <strong>${successes} Combat Turn${successes !== 1 ? 's' : ''}</strong>.
              ${applied < ab.level
                ? `<div class="sr-bd-note">Clipped by the ceiling of 2× Racial Modified Limit (${ab.cap}) — p.169.</div>`
                : ''}
              <div class="sr-bd-note">Drain when it lapses:
                ${SR3EActor.attributeBoostDrainTN(capped)}${SR3EActor.attributeBoostDrainLevel({ boosted: capped, limit: ab.limit })}
                Stun.</div>
            </div>`;
          await SR3EActor._commitAttributeBoost({
            actorId: ab.actorId, attribute: ab.attribute, level: ab.level, turns: successes,
          });
        }

      } else if (state.isConjuringRoll && state.conjuringContext) {
        const cc       = state.conjuringContext;
        const conjurer = actorFrom(cc.conjurerActorId);
        const conjName = conjurer?.name ?? 'Conjurer';

        const bound = successes + centerBonus;
        if (successes === 0) {
          stagingHtml = '<div class="sr-staging-result">🌀 Conjuring failed — no spirit appears. (Drain still applies.)</div>';
        } else {
          // SR3: straight Conjuring Test — each success = one service the spirit owes (no spirit resist).
          stagingHtml = `
            <div class="sr-staging-result">
              🌀 <strong>${bound} success${bound !== 1 ? 'es' : ''}</strong> → ${cc.spiritLabel} [F${cc.force}] is bound for <strong>${bound} service${bound !== 1 ? 's' : ''}</strong>.
            </div>`;
          const confirmPayload = JSON.stringify({
            conjurerActorId: cc.conjurerActorId,
            spiritTypeKey:   cc.spiritTypeKey,
            force:           cc.force,
            services:        bound,
            ...(cc.insectForm === 'flesh' ? { insectForm: 'flesh', hostRef: cc.hostRef ?? null, queenHelped: !!cc.queenHelped } : {}),
            ...(cc.insectSkill ? { insectSkill: cc.insectSkill } : {}),
          }).replace(/'/g, '&#39;');
          postRollHtml += `
            <div class="sr-soak-action">
              <button class="sr-summon-confirm-btn" data-payload='${confirmPayload}'>
                🌀 Confirm Summoning (${bound} service${bound !== 1 ? 's' : ''})
              </button>
            </div>`;
          // Invoking (MitS p.75): the great form is a second test after an ordinary summoning.
          postRollHtml += game.sr3e.SR3EMetamagic?.invokeButton(conjurer, cc) ?? '';
        }

        // Drain — always, even on failure. Level from the Force-vs-Charisma table (computed at
        // cast); TN = Force; resisted with Charisma + any dice held back from the Conjuring Test.
        const drainPayload = game.sr3e.SR3ESpiritSummoning.conjuringDrainPayload(cc);
        postRollHtml += `
          <div class="sr-soak-action">
            <button class="sr-drain-btn" data-payload='${drainPayload}'>
              ⚡ ${conjName}: Resist Drain
            </button>
          </div>`;

      } else if (state.isBanishingRoll && state.banishContext) {
        const bc      = { ...state.banishContext, banisherHits: successes };
        const spirit  = actorFrom(bc.spiritActorId);
        const roller  = spirit ?? this;
        // The spirit resists: Force dice vs TN = the banisher's effective Magic. At Magic 7+ its 6s
        // explode — rolled on its own wave card, and the outcome waits for them.
        const spiritRoll = SR3EActor._firstWave(roller, bc.spiritForce, bc.effectiveMagic);
        if (SR3EActor.opposedNeedsExplosion(spiritRoll.dice)) {
          const spiritName = spirit?.name ?? bc.spiritLabel;
          stagingHtml = `<div class="sr-staging-result">🌀 ${successes} hit${successes !== 1 ? 's' : ''} —
            ${spiritName} resists below; the outcome posts when its 💥 explosions are rolled.</div>`;
          afterCard.push(() => SR3EActor._postSideWave(roller, spiritRoll, `🌀 ${spiritName} resists banishing`,
            { followUp: { kind: 'banish', ctx: bc } }));
        } else {
          stagingHtml = await SR3EActor._banishOutcomeHtml(bc, SR3EActor.diceResult(spiritRoll.dice));
        }
      } else if (state.isWardCastRoll && state.wardCastContext) {
        // Magic Attribute Test vs TN = desired Force. Successes = weeks the ward lasts
        // (0 successes = it fails to form). Drain is always (Force)L Stun, win or lose.
        const wc = state.wardCastContext;

        if (successes === 0) {
          stagingHtml = '<div class="sr-staging-result sr-soak-blocked">🛡 Ward fails to form — no successes. (Drain still applies.)</div>';
        } else {
          const durationNote = wc.isPermanent
            ? 'Permanent (GM: deduct Force Karma to finalize)'
            : `${successes} week${successes !== 1 ? 's' : ''}`;
          stagingHtml = `
            <div class="sr-staging-result">
              🛡 <strong>${successes} success${successes !== 1 ? 'es' : ''}</strong> — ward (Force ${wc.force}) holds for <strong>${durationNote}</strong>.
            </div>`;
          const placePayload = JSON.stringify({ ...wc, weeks: successes }).replace(/'/g, '&#39;');
          postRollHtml += `
            <div class="sr-soak-action">
              <button class="sr3e-place-ward-btn" data-payload='${placePayload}'>🛡 Place Ward on Canvas</button>
            </div>`;
        }

        const wardDrainPayload = JSON.stringify({
          actorId:         wc.casterActorId,
          drainTNOverride: wc.force,
          drainLevel:      'L',
          drainIsPhysical: false,
          resistAttr:      'willpower',
          resistName:      'Willpower',
          drainStr:        '(Force)L',
          spellName:       'Ward',
        }).replace(/'/g, '&#39;');
        postRollHtml += `
          <div class="sr-soak-action">
            <button class="sr-drain-btn" data-payload='${wardDrainPayload}'>
              ⚡ Resist Ward Drain
            </button>
          </div>`;

      } else if (state.isWardAttackRoll && state.wardAttackContext) {
        // Step 1 (SR3 Core p.174): attacker's success test vs TN = ward's current Force.
        // Every 2 net successes stages the attacker's base damage code up.
        const wac    = state.wardAttackContext;
        const ward   = actorFrom(wac.wardActorId);
        const staged = SR3EItem.stageDamage(wac.damageBase, successes);

        if (!ward) {
          stagingHtml = '<div class="sr-staging-result sr-soak-blocked">🛡 Ward not found — it may have been destroyed.</div>';
        } else if (successes === 0) {
          stagingHtml = '<div class="sr-staging-result sr-soak-blocked">🛡 Attack fails to connect with the ward.</div>';
        } else {
          stagingHtml = `
            <div class="sr-staging-result">
              ⚔ ${successes} success${successes !== 1 ? 'es' : ''} — staged to
              <strong>${staged.power}${staged.level}${staged.isStun ? ' Stun' : ''}</strong>.
            </div>`;
          const resistPayload = JSON.stringify({
            wardActorId:     wac.wardActorId,
            attackerActorId: wac.attackerActorId,
            stagedPower:     staged.power,
            stagedLevel:     staged.level,
          }).replace(/'/g, '&#39;');
          postRollHtml += `
            <div class="sr-soak-action">
              <button class="sr3e-ward-resist-btn" data-payload='${resistPayload}'>
                🛡 ${ward.name} Resists
              </button>
            </div>`;
        }

      } else if (state.isWardSoakRoll && state.wardSoakContext) {
        // Step 2/3 (SR3 Core p.174): ward rolls Force dice vs TN = attacker's Magic/Force.
        // Every 2 soak successes stages the damage down; staged-to-nothing = attacker bounced
        // back. Surviving Level converts to condition-monitor boxes (same L/M/S/D table used
        // everywhere else in this system) and reduces the ward's Force by that many boxes.
        const wsc     = state.wardSoakContext;
        // A spell cast at a bonded FOCUS (p.176, TODO 423) rides this path: the focus's own Force and name, never the bonder's.
        const focusCtx = wsc.focus ?? null;
        const ward    = focusCtx ? { name: focusCtx.name, system: { force: focusCtx.force } } : actorFrom(wsc.wardActorId);
        const STAGES  = ['L', 'M', 'S', 'D'];
        let idx       = STAGES.indexOf(wsc.stagedLevel);
        let remaining = successes;
        while (remaining >= 2 && idx >= 0) { remaining -= 2; idx--; }

        if (idx < 0) {
          stagingHtml = wsc.astralSpell
            ? `<div class="sr-staging-result sr-soak-blocked">🛡 ${AstralObject.note(null, ward?.system?.force, ward?.name ?? 'Ward')}</div>`
            : '<div class="sr-staging-result sr-soak-blocked">🛡 Ward holds — attacker bounced back! (Must win another contest to try again.)</div>';
        } else {
          const finalLevel = STAGES[idx];
          // A SPELL at an astral object (p.176): Deadly destroys it, L/M/S take one Force — not the L/M/S/D box table.
          const wardOut    = wsc.astralSpell ? AstralObject.outcome(finalLevel, ward?.system?.force) : null;
          const wardBoxes  = wardOut ? wardOut.forceLoss : (({ L: 1, M: 3, S: 6, D: 10 })[finalLevel] ?? 1);
          const wardName   = ward?.name ?? 'Ward';
          stagingHtml = `
            <div class="sr-staging-result">
              🛡 ${successes} soak hit${successes !== 1 ? 's' : ''} — damage staged down to <strong>${wsc.stagedPower}${finalLevel}</strong>.
              ${wardOut ? `<br>${AstralObject.note(finalLevel, ward?.system?.force, wardName)}` : ''}
            </div>`;
          if (focusCtx) {
            // Force damage on a focus is the GM's or its bonder's to apply, by hand — never automatic (the ethos; p.176).
            const strikePayload = JSON.stringify({ ownerRef: focusCtx.ownerRef, itemId: focusCtx.itemId, level: finalLevel }).replace(/'/g, '&#39;');
            postRollHtml += `
            <div class="sr-soak-action">
              <button class="sr3e-focus-strike-btn" data-payload='${strikePayload}'>
                🔮 ${finalLevel === 'D' ? `Destroy ${wardName}'s enchantment` : `Take 1 Force off ${wardName}`}
              </button>
            </div>`;
          } else {
          const assignPayload = JSON.stringify({ wardActorId: wsc.wardActorId, boxes: wardBoxes }).replace(/'/g, '&#39;');
          postRollHtml += `
            <div class="sr-soak-action">
              <button class="sr-assign-damage-btn" data-payload='${assignPayload}'>
                🩸 Assign ${SR3EActor._woundName(finalLevel)} Damage to ${wardName}
              </button>
            </div>`;
          }
        }

      } else if (state.isSpellDefenseRoll && state.spellDefenseContext) {
        // Spell Defense wave resolved — reduce the carried success count
        const sdc          = state.spellDefenseContext;
        const defender     = actorFrom(sdc.defenderActorId);
        const defenderName = defender?.name ?? 'Defender';
        const spell        = sdc.spellContext;
        const targets      = spell.targetActorIds ?? [];
        // The bonder of a focus the spell was cast at always covers it, wherever they are (p.176, TODO 423).
        const coversFocus = spell.focusTarget && defender && ActorRef.same(defender, spell.focusTarget.ownerRef);
        spell.defenseReductions = SpellDefense.reduce(spell.defenseReductions,
          { subjects: coversFocus ? [...(defender?.system?.spellDefenseSubjects ?? []), ...targets] : defender?.system?.spellDefenseSubjects, targetIds: targets, successes });
        // The most successes any target still faces — the number the next card carries.
        const newSuccesses = targets.length
          ? Math.max(...targets.map(id => SpellDefense.left(spell.hitsByTarget?.[id] ?? spell.castSuccesses, spell.defenseReductions, id)))
          : Math.max(0, sdc.currentSuccesses - successes);

        stagingHtml = `
          <div class="sr-staging-result">
            ${sdc.reflect ? '🪞' : '🛡'} ${defenderName}: ${successes} ${sdc.reflect ? 'reflecting' : 'defense'} hit${successes !== 1 ? 's' : ''}
            — caster successes ${sdc.currentSuccesses} → <strong>${newSuccesses}</strong>
          </div>`;

        // Reflecting (MitS p.78): beat the caster's successes and the spell comes back — offered to the reflector.
        const back = sdc.reflect ? Reflecting.outcome(successes, sdc.currentSuccesses) : null;
        if (back?.rebound) {
          const reboundPayload = JSON.stringify({ reflectorActorId: actorRef(defender), net: back.net, sc: spell }).replace(/'/g, '&#39;');
          stagingHtml += `<div class="sr-soak-action"><button class="sr-rebound-btn" data-payload='${reboundPayload}'>
            🪞 ${defenderName}: throw ${spell.spellName} back — ${back.net} ${back.net === 1 ? 'die' : 'dice'} vs ${actorFrom(spell.attackerActorId)?.name ?? 'the caster'}</button></div>`;
        }

        if (newSuccesses === 0) {
          stagingHtml += `<div class="sr-staging-result sr-soak-blocked">✨ Spell completely defended!</div>`;
          // Only drain remains
          state._pendingDefenseCard = { currentSuccesses: 0, sc: sdc.spellContext, force: sdc.force };
        } else {
          state._pendingDefenseCard = { currentSuccesses: newSuccesses, sc: sdc.spellContext, force: sdc.force };
        }
      } else if (state.isRammingRoll && state.rammingContext) {
        stagingHtml = SR3EActor._buildRamDamageHtml(successes, state.rammingContext);
      } else if (state.isCrashRoll && state.crashContext) {
        if (successes === 0) {
          stagingHtml = SR3EActor._buildCrashDamageHtml(state.crashContext);
        } else {
          stagingHtml = `<div class="sr-staging-result" style="color:#4caf50;">✅ ${successes} success${successes !== 1 ? 'es' : ''} — vehicle remains under control.</div>`;
        }
      } else if (state.isProgramRoll && state.programContext) {
        const pc = state.programContext;

        // Overwatch check
        if (!pc.isOffensive && pc.hostActorId && (pc.securityThreshold ?? 0) > 0 && successes < pc.securityThreshold) {
          await SR3EActor._incrementOverwatch(pc.hostActorId, pc.actorId);
        }

        if (pc.isOffensive && pc.targetActorId) {
          // Auto-roll IC defense (program offensive roll vs IC)
          const targetIC = actorFrom(pc.targetActorId);
          const icRating = targetIC?.system?.rating ?? 1;
          const icName   = targetIC?.name ?? 'IC';

          const icTN = SR3EActor.matrixIsOrthodox() ? state.tn : MdfRules.iconTN(targetIC?.system?.woundValue);
          const { faces: icFaces, hits: icHits } = MdfRules.iconDefence(icRating, icTN, () => Math.floor(Math.random() * 6) + 1);
          const netHits = Math.max(0, successes - icHits);
          stagingHtml = `
            <div class="sr-staging-result" style="color:var(--sr-muted)">
              💻 ${icName} defends: ${icRating}d6 vs TN ${icTN} → [${icFaces.join(', ')}] = <strong>${icHits}</strong> hit${icHits !== 1 ? 's' : ''}
            </div>`;

          if (netHits <= 0) {
            stagingHtml += icHits > successes
              ? `<div class="sr-staging-result">⚠ ${icName} wins the exchange: its attack lands on you (MDF p.26). The GM resolves it.</div>`
              : '<div class="sr-staging-result sr-soak-blocked">✅ IC blocks all hits — no effect!</div>';
          } else {
            const staged = SR3EItem.stageDamage(pc.damageBase, netHits);
            const trackLabel = pc.biofeedback ? 'Biofeedback' : 'Overload';
            stagingHtml += `
              <div class="sr-staging-result">
                💻 Net ${netHits} hit${netHits !== 1 ? 's' : ''}: ${pc.damageCode} → <strong>${staged.power}${staged.level} ${trackLabel}</strong>
              </div>`;
            const resistCtx = JSON.stringify({
              icActorId:   pc.targetActorId,
              stagedPower: staged.power,
              stagedLevel: staged.level,
              isStun:      staged.isStun,
              rawDamage:   pc.damageCode,
            }).replace(/'/g, '&#39;');
            postRollHtml = pc.biofeedback ? SR3EActor._biofeedbackNoUserHtml(targetIC ?? { name: icName }) : `
              <div class="sr-soak-action">
                <button class="sr-matrix-ic-resist-btn" data-payload='${resistCtx}'>
                  💻 ${icName}: Resist Matrix Damage
                </button>
              </div>`;
          }
        } else {
          // Utility/defensive program — show successes, GM resolves effect
          stagingHtml = `
            <div class="sr-staging-result">
              💻 ${successes} success${successes !== 1 ? 'es' : ''} — apply program effect as appropriate${pc.damageCode ? ` (Attack utility: ${pc.damageCode} ${pc.biofeedback ? 'Biofeedback, to the user' : 'Overload'})` : ''}
            </div>`;
        }

      } else if (state.isMatrixSoakRoll && state.matrixSoakContext) {
        // IC soaking damage — same staging logic as normal soak
        const msc     = state.matrixSoakContext;
        const STAGES  = ['L', 'M', 'S', 'D'];
        let idx       = STAGES.indexOf(msc.stagedLevel);
        let remaining = successes;
        const origIdx = idx;
        while (remaining >= 2 && idx >= 0) { remaining -= 2; idx--; }

        if (idx < 0) {
          stagingHtml = '<div class="sr-staging-result sr-soak-blocked">💻 Matrix damage fully resisted!</div>';
        } else {
          const finalLevel = STAGES[idx];
          const unchanged  = idx === origIdx;
          const resultLine = unchanged
            ? `${successes} resist hit${successes !== 1 ? 's' : ''} — damage unchanged: <strong>${msc.stagedPower}${finalLevel} Matrix</strong>`
            : `${successes} resist hit${successes !== 1 ? 's' : ''} — <strong>${msc.stagedPower}${msc.stagedLevel}</strong> staged down to <strong>${msc.stagedPower}${finalLevel} Matrix</strong>`;
          const icBoxes = ({ L: 1, M: 3, S: 6, D: 10 })[finalLevel] ?? 1;
          const icName  = actorFrom(msc.icActorId)?.name ?? 'IC';
          const icAssignPayload = JSON.stringify({ icActorId: msc.icActorId, boxes: icBoxes }).replace(/'/g, '&#39;');
          stagingHtml = `
            <div class="sr-staging-result">💻 ${resultLine}</div>
            <div class="sr-soak-action">
              <button class="sr-assign-damage-btn" data-payload='${icAssignPayload}'>
                💉 Assign ${SR3EActor._woundName(finalLevel)} Matrix Wound to ${icName}
              </button>
              <button class="sr-icon-crash-btn" data-payload='${JSON.stringify({ icActorId: msc.icActorId }).replace(/'/g, '&#39;')}'>
                💥 ${icName} crashed (MDF p.22)
              </button>
            </div>`;
        }

      } else if (state.isDeckerMatrixSoakRoll && state.deckerMatrixSoakContext) {
        // Decker soaking matrix damage with MPCP
        const dsc    = state.deckerMatrixSoakContext;
        const STAGES = ['L', 'M', 'S', 'D'];
        let idx      = STAGES.indexOf(dsc.stagedLevel);
        let remaining = successes;
        const origIdx = idx;
        while (remaining >= 2 && idx >= 0) { remaining -= 2; idx--; }

        if (idx < 0) {
          stagingHtml = '<div class="sr-staging-result sr-soak-blocked">💻 Matrix damage fully resisted!</div>';
        } else {
          const finalLevel = STAGES[idx];
          const unchanged  = idx === origIdx;
          const resultLine = unchanged
            ? `${successes} resist hit${successes !== 1 ? 's' : ''} — damage unchanged: <strong>${dsc.stagedPower}${finalLevel} Matrix</strong>`
            : `${successes} resist hit${successes !== 1 ? 's' : ''} — <strong>${dsc.stagedPower}${dsc.stagedLevel}</strong> staged down to <strong>${dsc.stagedPower}${finalLevel} Matrix</strong>`;
          stagingHtml = `<div class="sr-staging-result">💻 ${resultLine}</div>`;
        }
      }

      const footerNoteHtml = state.footerNote
        ? `<div class="sr-roll-note">${state.footerNote.replace('{successes}', successes)}</div>`
        : '';
      // A failed Driving Test → the Crash dialog (TODO 74). Offered, never automatic: SR3
      // p.147 lists when a Crash Test is required, and that is the GM's reading of the scene.
      const crashOfferHtml = (state.crashOnFailVehicleId && successes === 0)
        ? `<div class="sr-soak-action">
             <button class="sr-crash-open-btn" data-vehicle-id="${state.crashOnFailVehicleId}">
               💥 Crash — resolve for the vehicle and everyone aboard
             </button>
           </div>`
        : '';

      resultHtml = `
        <div class="sr-roll-stats">
          <span class="sr-stat">🎲 Successes: ${successes}</span>
          ${state.physicalDice ? '' : `<span class="sr-stat">⚠️ 1s: ${ones}</span>`}
        </div>
        <div class="sr-roll-result">
          <strong>${successes}</strong> success${successes !== 1 ? 'es' : ''}
        </div>
        ${stagingHtml}
        ${glitchHtml}
        ${postRollHtml}
        ${footerNoteHtml}
        ${crashOfferHtml}
      `;
    } else {
      resultHtml = `
        <div class="sr-roll-stats">
          <span class="sr-stat">🎲 Successes so far: ${successes}</span>
          <span class="sr-stat">💥 Exploding: ${explodingDice.length}</span>
        </div>
      `;
    }

    // Explosion button with full state payload.
    let explodeBtn = '';
    if (!allDone) {
      const payload = JSON.stringify({
        actorId, label, tn, pool, wave: wave + 1, dice, ones, glitch,
        explodeIdx: explodingDice.map(d => d.index),
        isWeaponRoll:       state.isWeaponRoll       ?? false,
        isMelee:            state.isMelee            ?? false,
        isAoE:              state.isAoE              ?? false,
        aoeCenter:          state.aoeCenter          ?? null,
        aoeRadius:          state.aoeRadius          ?? null,
        aoeThrowerCenter:   state.aoeThrowerCenter   ?? null,
        aoeChunky:          state.aoeChunky          ?? false,
        aoeBlast:           state.aoeBlast           ?? '',
        aoeWarhead: state.aoeWarhead ?? '',
        aoeIntelligence: state.aoeIntelligence ?? 0,
        aoeScatterBonus: state.aoeScatterBonus ?? 0, aoeScatterDice: state.aoeScatterDice ?? 0, calledWeapon: state.calledWeapon ?? false,
        aoeRocketNotes: state.aoeRocketNotes ?? [],
        aoeImpact: state.aoeImpact ?? false,
        aoeLauncher: state.aoeLauncher ?? false,
        aoeSafetyOff: state.aoeSafetyOff ?? false,
        aoeEffect:          state.aoeEffect          ?? null,
        rawDamage:          state.rawDamage          ?? '',
        damageBase:         state.damageBase         ?? null,
        weaponItemId:       state.weaponItemId       ?? null,
        // ⚠ These are the fields an AUDIT found missing while they were being read on the
        // final wave. Every one of them is only reachable at TN ≥ 7, because `_rollWave` sets
        // `needsExplosion = face === 6 && !success` — a 6 at TN 6 or lower is already a
        // success and never explodes. That is why they survived so long, and why the audit
        // rather than play found them.
        ammoType:           state.ammoType           ?? null,
        // Dodge: without these the final wave builds no result AND no soak button, so the
        // attack simply stops — no Damage Resistance Test, no damage, no error. Unreachable
        // until the p.113 modifiers landed and a dodge TN could exceed 6.
        isChargeRecovery:   state.isChargeRecovery   ?? false,
        chargeContext:      state.chargeContext      ?? null,
        isKnockdownRoll:    state.isKnockdownRoll    ?? false,
        knockdownContext:   state.knockdownContext   ?? null,
        isFullDefenseDodge: state.isFullDefenseDodge ?? false,
        fullDefenseContext: state.fullDefenseContext ?? null,
        isDodgeRoll:        state.isDodgeRoll        ?? false,
        dodgePayload:       state.dodgePayload       ?? null,
        // Spell Defense: TN is the spell's Force, so Force 7+ reaches this. Losing it drops
        // the reduction of the caster's successes and never sets `_pendingDefenseCard`, so
        // the resist and drain cards never post either.
        isSpellDefenseRoll: state.isSpellDefenseRoll ?? false,
        spellDefenseContext: state.spellDefenseContext ?? null,
        // Escape Artist: TN is the restraint rating. Falling: TN is the distance in METRES,
        // so a 7-metre fall already explodes. Both lose their entire result card.
        escapeContext:      state.escapeContext      ?? null,
        fallingContext:     state.fallingContext     ?? null,
        // Healing (TODO 115): the Healing Table's Deadly stage is TN 10 — explodes routinely.
        healingContext:     state.healingContext     ?? null,
        drugContext:        state.drugContext        ?? null,
        burstRounds:        state.burstRounds        ?? 0,
        shotgunSpread:      state.shotgunSpread      ?? 0,
        // Missile Parry's two inputs (p.170). Dropped, the defender is never offered the
        // power on an exploded attack roll — silently, since a missing option looks like a
        // defender who simply does not have it.
        weaponType:         state.weaponType         ?? null,
        rangeBandIdx:       state.rangeBandIdx       ?? null,
        attackerActorId:    state.attackerActorId    ?? null,
        targetActorId:      state.targetActorId      ?? null,
        committedDodgeDice: state.committedDodgeDice ?? 0,
        isSoakRoll:         state.isSoakRoll         ?? false,
        soakPayload:        state.soakPayload        ?? null,
        isSpellRoll:        state.isSpellRoll        ?? false,
        spellContext:       state.spellContext        ?? null,
        isSpellResist:      state.isSpellResist       ?? false,
        spellResistContext: state.spellResistContext  ?? null,
        isDrainRoll:        state.isDrainRoll         ?? false,
        drainPayload:       state.drainPayload        ?? null,
        isDispelRoll:       state.isDispelRoll        ?? false,
        dispelContext:      state.dispelContext       ?? null,
        isConjuringRoll:    state.isConjuringRoll     ?? false,
        conjuringContext:   state.conjuringContext    ?? null,
        centeringBonus:     state.centeringBonus      ?? 0,
        isAttributeBoostRoll:  state.isAttributeBoostRoll  ?? false,
        attributeBoostContext: state.attributeBoostContext ?? null,
        isBanishingRoll:    state.isBanishingRoll     ?? false,
        banishContext:      state.banishContext       ?? null,
        isWardCastRoll:     state.isWardCastRoll      ?? false,
        wardCastContext:    state.wardCastContext     ?? null,
        isWardAttackRoll:   state.isWardAttackRoll    ?? false,
        wardAttackContext:  state.wardAttackContext   ?? null,
        isWardSoakRoll:     state.isWardSoakRoll      ?? false,
        wardSoakContext:    state.wardSoakContext     ?? null,
        isAssensingRoll:    state.isAssensingRoll     ?? false,
        isAuraReadingRoll:  state.isAuraReadingRoll   ?? false,
        auraReadingContext: state.auraReadingContext   ?? null,
        isRammingRoll:      state.isRammingRoll       ?? false,
        rammingContext:     state.rammingContext       ?? null,
        isCrashRoll:        state.isCrashRoll          ?? false,
        crashContext:       state.crashContext          ?? null,
        isVehicleSoakRoll:    state.isVehicleSoakRoll    ?? false,
        vehicleSoakContext:   state.vehicleSoakContext   ?? null,
        isMatrixSoakRoll:          state.isMatrixSoakRoll          ?? false,
        matrixSoakContext:         state.matrixSoakContext         ?? null,
        isDeckerMatrixSoakRoll:    state.isDeckerMatrixSoakRoll    ?? false,
        deckerMatrixSoakContext:   state.deckerMatrixSoakContext   ?? null,
        isProgramRoll:             state.isProgramRoll             ?? false,
        programContext:            state.programContext            ?? null,
        isHackingActionRoll:       state.isHackingActionRoll       ?? false,
        hackingActionContext:      state.hackingActionContext      ?? null,
        barrierContext:            state.barrierContext            ?? null,
        grenadeType:               state.grenadeType               ?? 'standard',
        footerNote:                state.footerNote                ?? null,
        crashOnFailVehicleId:      state.crashOnFailVehicleId      ?? null,
        // F4 — which opposed roll this side belongs to. Dropped, the side's explosions would
        // roll and the ⏳ card would wait for ever.
        opposed:                   state.opposed                   ?? null,
        // A single roller's next step (`rollThen`) — dropped, the dialog or result never comes.
        followUp:                  state.followUp                  ?? null,
        // 🍀 Karma Pool (p.246). Dropped, a held roll whose dice explode would resolve without its
        // 🍀 card, and a re-roll's count (which prices the next one) would reset to free.
        karmaHold:                 state.karmaHold                 ?? false,
        karmaRerolls:              state.karmaRerolls              ?? 0,
        karmaDisasterAverted:      state.karmaDisasterAverted      ?? false,
      }).replace(/'/g, '&#39;');
      explodeBtn = `
        <div class="sr-explode-action">
          <button class="sr-explode-btn" data-payload='${payload}'>
            💥 Roll explosions (${explodingDice.length} ${explodingDice.length === 1 ? 'die' : 'dice'})
          </button>
        </div>
      `;
    }

    // ── Full Defense dodge (p.124) — NOT the same arithmetic as an ordinary dodge ──
    let fdDodgeHtml = '';
    if (allDone && state.isFullDefenseDodge && state.fullDefenseContext) {
      const fc  = state.fullDefenseContext;
      const dfn = actorFrom(fc.defenderActorId);
      // ⚠ Successes come OFF the attacker's net before staging — an ordinary dodge instead
      // adds them to the Damage Resistance Test and never touches staging. See
      // fullDefenseOutcome for the two quotations that differ.
      const fd = SR3EActor.fullDefenseOutcome({
        attackHits: fc.net, skillHits: 0, dodgeHits: successes,
      });

      if (fd.cleanMiss) {
        fdDodgeHtml = `
          <div class="sr-dodge-result sr-dodge-success">
            ✅ Clean miss — ${successes} dodge hit${successes !== 1 ? 's' : ''}
            exceeded the attacker's ${fc.net} net. No damage.
          </div>${fc.charging ? SR3EActor._chargeFailedHtml(actorFrom(fc.attackerActorId), fc.attackerActorId, false) : ''}`;
      } else {
        const base = fc.atkDamageBase
          ? { ...fc.atkDamageBase, power: fc.atkDamageBase.power + SR3EActor.chargingPowerBonus(fc.charging) } : null;
        let html = `
          <div class="sr-dodge-result sr-dodge-fail">
            ❌ ${successes} dodge hit${successes !== 1 ? 's' : ''} vs ${fc.net} net —
            <strong>${fd.remaining}</strong> success${fd.remaining !== 1 ? 'es' : ''} remain to stage with.
          </div>`;
        if (base) {
          const st = game.sr3e.SR3EItem.stageDamage(base, fd.remaining, { meleeRules: true });
          const soakPayload = JSON.stringify({
            attackerActorId: fc.attackerActorId,
            targetActorId:   fc.defenderActorId,
            weaponItemId:    fc.atkWeaponId || undefined,
            isMelee:         true,
            stagedPower:     st.power,
            stagedLevel:     st.level,
            isStun:          st.isStun,
            rawDamage:       fc.atkRawDamage,
          }).replace(/'/g, '&#39;');
          html += `
            <div class="sr-staging-result">📊 ${fc.atkRawDamage}${fc.charging ? ' + 🏃 charge (+1 Power, CC p.86)' : ''} + ${fd.remaining} → <strong>${st.power}${st.level} ${st.isStun ? 'Stun' : 'Physical'}</strong></div>
            <div class="sr-soak-action">
              <button class="sr-soak-btn" data-payload='${soakPayload}'>
                🛡 ${dfn?.name ?? 'Defender'}: Resist Damage
              </button>
            </div>`;
        }
        fdDodgeHtml = html;
      }
    }

    // A failed charge's Quickness test (CC p.86): any success keeps them upright.
    if (allDone && state.isChargeRecovery && state.chargeContext) {
      const ca = actorFrom(state.chargeContext.actorId);
      if (ca) {
        const proneP = JSON.stringify({ actorId: actorRef(ca) }).replace(/'/g, '&#39;');
        await ChatMessage.create({
          content: successes > 0
            ? `<div class="sr-roll-card"><div class="sr-dodge-result sr-dodge-success">
                 ✅ ${ca.name} keeps their feet after the failed charge.</div></div>`
            : `<div class="sr-roll-card"><div class="sr-melee-result sr-melee-win">
                 🏃 No successes — <strong>${ca.name} falls prone.</strong></div>
                 <div class="sr-soak-action">
                   <button class="sr-prone-btn" data-payload='${proneP}'>🔻 Mark ${ca.name} prone</button>
                 </div></div>`,
          style: CONST.CHAT_MESSAGE_STYLES.OTHER,
        });
      }
    }

    // Knockdown Test resolved (p.124). Posts its own result card rather than inlining,
    // because the prone toggle belongs with the announcement.
    if (allDone && state.isKnockdownRoll && state.knockdownContext) {
      const kc  = state.knockdownContext;
      const tgt = actorFrom(kc.targetActorId ?? kc.actorId);
      if (tgt) {
        // `needed` was settled on the dialog — it is editable, because which wound level
        // drives the threshold is ambiguous in the book. See knockdownOutcome.
        const out = SR3EActor.knockdownOutcome({ level: kc.level, successes });
        const eff = { ...out };
        if (!out.automatic && Number.isFinite(kc.needed)) {
          eff.knockedDown = successes === 0;
          eff.staggered   = successes > 0 && successes < kc.needed;
          eff.standing    = successes >= kc.needed;
        }
        await SR3EActor._postKnockdownResult(tgt, eff, { attackerRef: kc.attackerActorId ?? null });
      }
    }

    // Dodge result announcement — shown when dodge wave fully resolves
    let dodgeResultHtml = '';
    if (allDone && state.isDodgeRoll && state.dodgePayload) {
      const dp          = state.dodgePayload;
      const dodgerName  = actorFrom(dp.targetActorId)?.name   ?? 'Defender';
      const attackerName = actorFrom(dp.attackerActorId)?.name ?? 'Attacker';
      const atkHits = dp.attackSuccesses ?? 0;

      /* ⚠ Two different rules, and the payload flag is what keeps them apart. A Missile
       * Parry (p.170) is a Reaction Test whose failed successes carry NOTHING; a Dodge Test
       * (p.113) is pool dice whose failed successes are added to the Damage Resistance
       * Test. Both are strict on ties. See `missileParryOutcome` for why they are not one
       * function. */
      const isParry = dp.isMissileParry === true;
      const { cleanMiss, carried } = isParry
        ? { cleanMiss: SR3EActor.missileParryOutcome(successes, atkHits).caught, carried: 0 }
        : SR3EActor.dodgeOutcome(successes, atkHits);

      const verb = isParry ? 'parry' : 'dodge';

      if (cleanMiss) {
        dodgeResultHtml = `
          <div class="sr-dodge-result sr-dodge-success">
            ${isParry ? '🖐 Caught it!' : '✅ Dodge Successful!'} ${successes} ${verb} hit${successes !== 1 ? 's' : ''}
            beat ${atkHits} attack hit${atkHits !== 1 ? 's' : ''} — no damage taken.
            ${isParry ? `<div style="font-size:11px;color:var(--sr-muted);margin-top:3px">
              ${dodgerName} plucks it out of the air. Missile Parry is a Free Action, so
              ${dodgerName} has not spent an action doing it.</div>` : ''}
          </div>`;
      } else {
        // A failed dodge is NOT a wasted dodge: "Even if you don't dodge completely,
        // the successes still count and are added to the Damage Resistance
        // Successes." They carry to the soak, where they join the target's total that the
        // attacker's successes are compared with (p.113, `netStagedDamage`, TODO 165).
        const trackLabel = dp.isStun ? 'Stun' : 'Physical';
        const soakBtn    = SR3EActor._soakButtonHtml({ ...dp, carriedSuccesses: carried });
        const tieNote = (successes === atkHits && atkHits > 0)
          ? ' <span style="color:var(--sr-muted);font-size:11px">(a tie goes to the attacker)</span>'
          : '';
        dodgeResultHtml = `
          <div class="sr-dodge-result sr-dodge-fail">
            ${isParry ? '❌ Missile Parry Failed!' : '❌ Dodge Failed!'} ${successes} ${verb} hit${successes !== 1 ? 's' : ''}
            vs ${atkHits} attack hit${atkHits !== 1 ? 's' : ''}${tieNote}.
            Incoming: <strong>${dp.stagedPower}${dp.stagedLevel} ${trackLabel}</strong>
          </div>
          ${carried > 0
            ? `<div class="sr-staging-result" style="color:var(--sr-green)">
                 ➕ ${carried} dodge hit${carried !== 1 ? 's' : ''} carried into the Damage Resistance Test.
               </div>`
            : ''}
          ${soakBtn}`;
      }
    }

    // Drain roll result — shown when drain resist wave fully resolves
    let drainResultHtml = '';
    if (allDone && state.isDrainRoll && state.drainPayload) {
      const dp     = state.drainPayload;
      const STAGES = ['L', 'M', 'S', 'D'];
      let idx      = STAGES.indexOf(dp.drainLevel);
      const origIdx = idx;
      const centered = Centering.drainBonus(dp.centeringDrain, successes);
      let remaining = successes + centered;
      while (remaining >= 2 && idx >= 0) { remaining -= 2; idx--; }
      const trackLabel = dp.drainIsPhysical ? 'Physical' : 'Stun';
      if (idx < 0) {
        drainResultHtml = '<div class="sr-soak-result sr-soak-blocked">⚡ Drain completely resisted!</div>';
      } else {
        const finalLevel = STAGES[idx];
        const unchanged  = idx === origIdx;
        if (centered) drainResultHtml = `<div class="sr-roll-meta">🧘 +${centered} from Centering</div>`;
        const resultLine = unchanged
          ? `${successes} hit${successes !== 1 ? 's' : ''} — drain unchanged: <strong>${finalLevel} ${trackLabel}</strong>`
          : `${successes} hit${successes !== 1 ? 's' : ''} — <strong>${dp.drainLevel} ${trackLabel}</strong> staged down to <strong>${finalLevel} ${trackLabel}</strong>`;
        const drainBoxes   = ({ L: 1, M: 3, S: 6, D: 10 })[finalLevel] ?? 1;
        const drainTrack   = dp.drainIsPhysical ? 'physical' : 'stun';
        const drainActorName = actorFrom(dp.actorId)?.name ?? 'Caster';
        const drainAssignPayload = JSON.stringify({ actorId: dp.actorId, track: drainTrack, boxes: drainBoxes }).replace(/'/g, '&#39;');
        drainResultHtml += `
          <div class="sr-soak-result">⚡ ${resultLine}</div>
          <div class="sr-soak-action">
            <button class="sr-assign-damage-btn" data-payload='${drainAssignPayload}'>
              ⚡ Assign ${SR3EActor._woundName(finalLevel)} ${trackLabel} Wound to ${drainActorName}
            </button>
          </div>
        `;
      }
    }

    // Soak result announcement — shown when soak wave fully resolves
    const soakResultHtml = (allDone && state.isSoakRoll && state.soakPayload)
      ? SR3EActor._soakResultHtml(state.soakPayload, successes) : '';
    // TODO 250: this is the FINAL wave of a blast soak (every 💥 rolled) — the marker waits for this card.
    if (allDone && state.isSoakRoll && state.soakPayload?.blastKey) {
      cardFlags = { blast: { key: state.soakPayload.blastKey, role: 'soakResult', actorId: state.soakPayload.actorId } };
    }

    let vehicleSoakResultHtml = '';
    if (allDone && state.isVehicleSoakRoll && state.vehicleSoakContext) {
      vehicleSoakResultHtml = SR3EActor._buildVehicleSoakResultHtml(successes, state.vehicleSoakContext);
    }

    // Spell resistance result — net (caster − resister) successes stage the base damage.
    // No further soak: the resistance test IS the defence.
    let spellResistResultHtml = '';
    if (allDone && state.isSpellResist && state.spellResistContext) {
      const rc    = state.spellResistContext;
      const net   = Math.max(0, (rc.attackSuccesses ?? 0) - successes);
      const tName = actorFrom(rc.targetActorId)?.name ?? 'Target';
      if (rc.detection) {
        // A detection spell does no damage: the net successes are read off the Results table (p.192).
        spellResistResultHtml = SR3EActor._detectionLine(tName, net);
      } else if (rc.noDamage) {
        // No damage to stage: the card states the result and applies nothing (p.183, TODO 384).
        spellResistResultHtml = SpellResult.html({ targetName: tName, spellName: rc.spellName, bookPage: rc.bookPage,
          net, threshold: SR3EActor._spellThreshold(rc.spellName, rc.category, actorFrom(rc.targetActorId)) });
      } else if (net <= 0) {
        spellResistResultHtml = `<div class="sr-soak-result sr-soak-blocked">✨ Spell resisted — ${successes} resistance hit${successes !== 1 ? 's' : ''} ≥ ${rc.attackSuccesses ?? 0} casting hit${(rc.attackSuccesses ?? 0) !== 1 ? 's' : ''}. No effect.</div>`;
      } else {
        const staged     = SR3EItem.stageDamage(rc.baseDamage, net);
        const trackLabel = staged.isStun ? 'Stun' : 'Physical';
        const boxes      = ({ L: 1, M: 3, S: 6, D: 10 })[staged.level] ?? 1;
        const track      = staged.isStun ? 'stun' : 'physical';
        const payload    = JSON.stringify({ actorId: rc.targetActorId, track, boxes }).replace(/'/g, '&#39;');
        // A mana spell can reach a projector's astral form; Deadly Stun disrupts it (SR3 p.176, TODO 424).
        const tgt        = actorFrom(rc.targetActorId);
        const disruption = MagicLoss.disruptionOffer({ astral: tgt?.system?.astralMode === 'astral', isStun: staged.isStun,
          level: staged.level, magicBase: tgt?.system?.attributes?.magic?.value ?? tgt?.system?.attributes?.magic?.base, ref: rc.targetActorId, name: tName });
        spellResistResultHtml = `
          <div class="sr-soak-result">🔮 net <strong>${net}</strong> success${net !== 1 ? 'es' : ''} → <strong>${staged.power}${staged.level} ${trackLabel}</strong></div>
          <div class="sr-soak-action">
            <button class="sr-assign-damage-btn" data-payload='${payload}'>
              🩸 Assign ${SR3EActor._woundName(staged.level)} ${trackLabel} Wound to ${tName}
            </button>
          </div>${disruption}`;
      }
    }

    const waveMeta = wave === 0
      ? `${pool} dice vs TN ${tn}`
      : `Wave ${wave} — ${explodingDice.length} dice exploding`;

    await ChatMessage.create({
      speaker: ChatMessage.getSpeaker({ actor: this }),
      ...(cardFlags ? { flags: { 'The2ndChumming3e': cardFlags } } : {}),
      content: `
        <div class="sr-roll-card">
          <div class="sr-roll-header">${label}</div>
          <div class="sr-roll-meta">${waveMeta}</div>
          <div class="sr-roll-dice">${diceHtml}</div>
          ${resultHtml}
          ${centerBonus && !state.isSpellRoll && !state.isConjuringRoll ? `<div class="sr-staging-result">🧘 +${centerBonus} from Centering → <strong>${successes + centerBonus}</strong> successes (MitS p.73)</div>` : ''}
          ${fdDodgeHtml}
        ${dodgeResultHtml}
          ${soakResultHtml}
          ${spellResistResultHtml}
          ${vehicleSoakResultHtml}
          ${drainResultHtml}
          ${explodeBtn}
        </div>
      `,
      style: CONST.CHAT_MESSAGE_STYLES.ROLL,
    });

    // ── F4: an opposed side's explosions are done — report its final dice ─────────
    // AFTER this wave card is posted, so the result it may trigger lands below the dice that
    // decided it (settling first put the result above the wave — seen in the live check).
    // Wave 0 is already on the ⏳ card; only a side that exploded has anything new.
    if (allDone && state.opposed && (state.wave ?? 0) > 0) {
      await SR3EActor._settleOpposedSide(state.opposed, dice);
    }
    // A single roller's explosions are done — the step that waited for them (`rollThen`).
    if (allDone && state.followUp) {
      await SR3EActor.runFollowUp(state.followUp, dice);
    }
    for (const step of afterCard) await step();

    // Post the Spell Defense phase card after the wave card so messages are in order
    if (state._pendingDefenseCard) {
      await SR3EActor.postSpellDefenseCard(state._pendingDefenseCard);
    }

    // Post assensing result after all explosions resolve
    if (allDone && state.isAssensingRoll) {
      const actorName = actorFrom(state.actorId)?.name ?? 'Unknown';
      await SR3EActor._postAssensingResult(successes, state.tn, actorName, { actorId: state.actorId });
    }

    // Post updated assensing result after Aura Reading complementary roll resolves
    if (allDone && state.isAuraReadingRoll && state.auraReadingContext) {
      const arc      = state.auraReadingContext;
      const bonus    = Math.floor(successes / 2);
      const newTotal = arc.originalSuccesses + bonus;
      await SR3EActor._postAssensingResult(newTotal, state.tn, arc.actorName ?? actorFrom(arc.actorId)?.name ?? 'Unknown', {
        actorId:       arc.actorId,
        auraBonus:     bonus,
        auraSuccesses: successes,
      });
    }

    // Demolitions barrier damage — apply successes to Power and post result
    if (allDone && state.barrierContext) {
      const { basePower, currentBR, material, door, originalBR } = state.barrierContext;   // + `wall` (TODO 209), read below
      const effectivePower = basePower + successes;
      const effect = Barrier.effect(effectivePower, currentBR, 'demolitions');
      await SR3EActor._postBarrierDamageCard(effect, material, currentBR, effectivePower, successes,
        { attack: 'demolitions', door, originalBR, wall: state.barrierContext.wall ?? null });
    }

    // Escape Artist — post success (with time) or failure (with retry time)
    if (allDone && state.escapeContext) {
      const { restraintName, baseTime, actorId } = state.escapeContext;
      const actor = actorFrom(actorId);
      if (actor) {
        if (successes > 0) {
          const time = Math.ceil(baseTime / successes);
          await ChatMessage.create({
            content: `
              <div class="sr-roll-card">
                <div class="sr-roll-header" style="color:var(--sr-green)">🔓 ${actor.name} — Escaped (${restraintName})</div>
                <div class="sr-roll-result">${successes} success${successes !== 1 ? 'es' : ''} — escaped in <strong>${time} minute${time !== 1 ? 's' : ''}</strong>.</div>
              </div>`,
            style: CONST.CHAT_MESSAGE_STYLES.OTHER,
          });
        } else {
          await ChatMessage.create({
            content: `
              <div class="sr-roll-card">
                <div class="sr-roll-header" style="color:var(--sr-red)">🔒 ${actor.name} — Escape Failed (${restraintName})</div>
                <div class="sr-roll-result">Cannot try again for <strong>${baseTime} minute${baseTime !== 1 ? 's' : ''}</strong>.</div>
              </div>`,
            style: CONST.CHAT_MESSAGE_STYLES.OTHER,
          });
        }
      }
    }

    // Falling damage — subtract Athletics successes from power, then post soak card
    if (allDone && state.fallingContext) {
      const { netPower, level, actorId } = state.fallingContext;
      const finalPower = Math.max(0, netPower - successes);
      const actor = actorFrom(actorId);
      if (actor) {
        if (finalPower <= 0) {
          await ChatMessage.create({
            content: `
              <div class="sr-roll-card">
                <div class="sr-roll-header">🪂 Falling — ${actor.name}</div>
                <div class="sr-roll-result" style="color:var(--sr-green)">Athletics negates all damage — ${successes} success${successes !== 1 ? 'es' : ''} reduces Power to 0.</div>
              </div>`,
            style: CONST.CHAT_MESSAGE_STYLES.OTHER,
          });
        } else {
          await actor._postSoakCard({
            stagedPower: finalPower, stagedLevel: level, isStun: false, isMelee: true,
            rawDamage: `${finalPower}${level}`, attackerActorId: null, targetActorId: actorId,
          });
        }
      }
    }

    // Healing (TODO 115) — the step's result card: next step, time, the bill. Nothing is applied here.
    if (allDone && state.healingContext) {
      await game.sr3e.SR3EHealing.onRolled(state.healingContext, successes);
    }

    // Drugs (TODO 124) — an addiction, tolerance, fix, monthly or kicking test's result card. Like
    // healing, nothing is applied here: the card offers the consequence as a button.
    if (allDone && state.drugContext) {
      await game.sr3e.SR3EDrugs.onRolled(state.drugContext, successes);
    }

    // Hacking action threshold check — increment Overwatch if below Security Threshold
    if (allDone && state.isHackingActionRoll && state.hackingActionContext) {
      const hac = state.hackingActionContext;
      if (successes < hac.securityThreshold) {
        if (hac.overwatchOnFail && hac.hostActorId) {
          await SR3EActor._incrementOverwatch(hac.hostActorId, hac.attackerActorId);
        } else {
          await ChatMessage.create({
            content: `
              <div class="sr-roll-card">
                <div class="sr-roll-header" style="color:var(--sr-amber)">⚠ Threshold Missed — ${hac.actionName}</div>
                <div class="sr-roll-result">${successes} hit${successes !== 1 ? 's' : ''} — need ${hac.securityThreshold}. Action failed.</div>
              </div>`,
            style: CONST.CHAT_MESSAGE_STYLES.OTHER,
          });
        }
      } else {
        await ChatMessage.create({
          content: `
            <div class="sr-roll-card">
              <div class="sr-roll-header" style="color:var(--sr-green)">✅ Threshold Met — ${hac.actionName}</div>
              <div class="sr-roll-result">${successes} hit${successes !== 1 ? 's' : ''} vs threshold ${hac.securityThreshold} — proceed with action.</div>
            </div>`,
          style: CONST.CHAT_MESSAGE_STYLES.OTHER,
        });
        if (hac.grantsAccess && hac.nodeId) {
          await SR3EActor._addMatrixMark(hac.attackerActorId, hac.nodeId, hac.hostActorId);
        }
      }
    }
  }

  // ── Barrier damage ─────────────────────────────────────────────────────────

  /** The Barrier Effect Table (SR3 p.124) — `Barrier.effect`, kept here for older callers. */
  static computeBarrierEffect(power, currentBR, attackType = 'blast') {
    return Barrier.effect(power, currentBR, attackType);
  }

  /**
   * `opts.attack` names the attack kind (`Barrier.ATTACKS`) for the multiplier note; `opts.door` /
   * `opts.originalBR` add whether the door now stands open (SR3 p.125). The GM still writes the new rating down.
   */
  static async _postBarrierDamageCard(effect, material, currentBR, power, demSuccesses = 0, opts = {}) {
    const { result, effectiveBR, brReduction, holes, remainingPower } = effect;
    const newBR = Math.max(0, currentBR - brReduction);
    const attack = opts.attack ?? (demSuccesses > 0 ? 'demolitions' : 'blast');
    const door   = opts.door ?? '';
    const opens  = Barrier.doorOpens(door, opts.originalBR ?? currentBR, newBR);

    let headerBg, headerColor, resultHtml;
    if (result === 'no_effect') {
      headerBg = '#1a1a2a'; headerColor = '#8888cc';
      resultHtml = `<div style="font-size:13px;color:var(--sr-muted);">Barrier holds — no structural damage. Minor cosmetic damage only.</div>`;
    } else if (result === 'damage') {
      headerBg = '#2a1a0a'; headerColor = '#c8a040';
      resultHtml = `<div style="font-size:13px;">Barrier damaged — reduce BR by 1 <span style="color:var(--sr-muted)">(${currentBR} → ${newBR})</span>.</div>`;
    } else {
      headerBg = '#5a1010'; headerColor = '#ff8060';
      if (newBR <= 0) {
        resultHtml = `
          <div style="font-size:13px;"><strong>Barrier destroyed.</strong></div>
          ${remainingPower > 0 ? `<div style="font-size:12px;margin-top:4px;color:var(--sr-amber);">Blast continues through — remaining Power <strong>${Math.round(remainingPower)}</strong>.</div>` : ''}`;
      } else {
        const holeStr = holes === 0.5 ? '0.5m hole' : `${holes}m of holes`;
        resultHtml = `
          <div style="font-size:13px;"><strong>${holeStr} opened.</strong> BR reduced by ${brReduction} <span style="color:var(--sr-muted)">(${currentBR} → ${newBR})</span>.</div>
          ${remainingPower > 0 ? `<div style="font-size:12px;margin-top:4px;color:var(--sr-amber);">Blast continues through — remaining Power <strong>${Math.round(remainingPower)}</strong>.</div>` : ''}`;
      }
    }

    const kind    = Barrier.ATTACKS[attack];
    const modNote = effectiveBR !== currentBR
      ? `<span style="color:var(--sr-muted)"> (${currentBR} × ${Barrier.multiplier(attack)} against ${(kind?.label ?? attack).toLowerCase()}, SR3 ${kind?.page ?? 'p.124'})</span>` : '';
    const demNote = demSuccesses > 0
      ? `<div style="font-size:11px;color:var(--sr-muted);">Demolitions: ${demSuccesses} success${demSuccesses !== 1 ? 'es' : ''} added → Power ${power}</div>` : '';
    const doorAt   = Barrier.doorOpensAt(door, opts.originalBR ?? currentBR);
    const doorHtml = opens === null ? ''
      : opens
        ? `<div style="font-size:13px;margin-top:6px;color:var(--sr-green);"><strong>🚪 The door breaks open.</strong></div>`
        : `<div style="font-size:12px;margin-top:6px;color:var(--sr-muted);">🚪 The door holds — it breaks open at BR ${doorAt} or less (SR3 p.125).</div>`;

    const ammoHtml = opts.ammoNote ? `<div style="font-size:11px;margin-top:4px;color:var(--sr-gold);">${opts.ammoNote}.</div>` : '';
    const th = opts.through;
    const throughHtml = th ? `<div style="font-size:11px;margin-top:6px;color:var(--sr-muted);">Firing at someone behind it (SR3 p.124): ${th.blindFire ? `+${th.blindFire} Blind Fire target number` : 'no Blind Fire modifier (transparent)'}${th.tn ? `; the attack's target number is ${th.tn} (explosive rounds, p.116)` : ''}. ${th.stopped ? `<strong>The adjusted rating ${th.ammo.adjusted} exceeds the Power — the barrier stops the attack cold</strong>, though it may still be damaged.` : `Power reaching them: <strong>${th.powerThrough}</strong> (Power − armour − adjusted rating ${th.ammo.adjusted}).`}</div>` : '';
    // The map wall this was read from: offer, never apply — the GM's button writes it (TODO 209).
    const wallHtml = opts.wall
      ? SR3EWallBarrier.offerHtml({ wall: opts.wall, power, attack, ammoType: opts.ammoType ?? '', rating: currentBR }) : '';
    await ChatMessage.create({
      speaker: { alias: 'GM' },
      content: `
        <div class="sr-roll-card">
          <div class="sr-roll-header" style="background:${headerBg};color:${headerColor};">🧱 Barrier Damage — ${material}</div>
          <div class="sr-roll-body" style="padding:8px">
            <div style="font-size:11px;color:var(--sr-muted);margin-bottom:6px;">
              Current BR <strong>${currentBR}</strong> · effective BR <strong>${effectiveBR}</strong>${modNote} · Power <strong>${power}</strong>
              ${demNote}
            </div>
            ${resultHtml}
            ${ammoHtml}${doorHtml}${throughHtml}
            ${wallHtml}
          </div>
        </div>`,
      style: CONST.CHAT_MESSAGE_STYLES.OTHER,
    });
  }

  /**
   * A Damage Resistance Test's result: the staged wound (netted against the attacker's successes when the
   * payload carries them, SR3 p.113/p.119 — `netStagedDamage`), and the 🩸 Assign the wound and 💥 Knockdown
   * buttons. Offered, never applied. Read by the soak roll's wave card and by each row of a grenade's NPC
   * batch card (TODO 249), so a batched NPC is staged exactly as one rolled on its own card.
   * @param {object} sp         the Roll-to-Resist payload (`_soakRollPayload`)
   * @param {number} successes  the soak roll's successes
   */
  static _soakResultHtml(sp, successes) {
    let soakResultHtml = '';
    const STAGES  = ['L', 'M', 'S', 'D'];
    let idx       = STAGES.indexOf(sp.stagedLevel);
    let power     = sp.stagedPower;
    const origIdx = idx;

    // SR3: "Even if you don't dodge completely, the successes still count and are
    // added to the Damage Resistance Successes to determine the final outcome."
    const carried    = Math.max(0, sp.carriedSuccesses ?? 0);
    const totalSoak  = successes + carried;
    let   remaining  = totalSoak;
    let   netLine    = '';

    if (sp.net) {
      // SR3 p.113: the NET of the attacker's successes and the target's total — TODO 165.
      const r = SR3EActor.netStagedDamage(
        { power: sp.net.basePower ?? power, level: sp.net.baseLevel ?? sp.stagedLevel, isStun: sp.isStun },
        sp.net.attackHits, totalSoak);
      idx   = r.soaked ? -1 : STAGES.indexOf(r.level);
      power = r.power;
      netLine = `<div class="sr-roll-meta" style="font-size:11px">${sp.net.attackHits} attack vs ${totalSoak} `
              + `— net ${r.net > 0 ? '+' : ''}${r.net} from base <strong>${sp.net.basePower}${sp.net.baseLevel}</strong> (SR3 p.113)</div>`;
    } else {
      while (remaining >= 2 && idx >= 0) {
        remaining -= 2;
        idx--;
      }
    }

    if (idx < 0) {
      soakResultHtml = `<div class="sr-soak-result sr-soak-blocked">🛡 Damage completely soaked!</div>${netLine}`;
    } else {
      const finalLevel = STAGES[idx];
      const trackLabel = sp.isStun ? 'Stun' : 'Physical';
      const unchanged  = idx === origIdx && power === sp.stagedPower;
      // Show the sum AND its parts, so a player can see the dodge was credited
      // rather than silently folded in.
      const hitsLabel  = carried > 0
        ? `${totalSoak} hit${totalSoak !== 1 ? 's' : ''} (${successes} soak + ${carried} dodge)`
        : `${successes} soak hit${successes !== 1 ? 's' : ''}`;
      const resultLine = unchanged
        ? `${hitsLabel} — damage unchanged: <strong>${power}${finalLevel} ${trackLabel}</strong>`
        : `${hitsLabel} — <strong>${sp.stagedPower}${sp.stagedLevel}</strong> staged down to <strong>${power}${finalLevel} ${trackLabel}</strong>`;
      const soakBoxes      = ({ L: 1, M: 3, S: 6, D: 10 })[finalLevel] ?? 1;
      const soakTrack      = sp.isStun ? 'stun' : 'physical';
      const soakTargetName = actorFrom(sp.actorId)?.name ?? 'Target';
      // ⚠ A vehicle or drone (a grenade's blast reaches it through this card too) has ONE Condition Monitor,
      // `system.damage` — `vehicleActorId` routes the boxes there; `track` on a vehicle wrote nowhere.
      const soakAssignPayload = JSON.stringify(sp.isVehicle
        ? { vehicleActorId: sp.actorId, boxes: soakBoxes }
        : { actorId: sp.actorId, track: soakTrack, boxes: soakBoxes }).replace(/'/g, '&#39;');
      // Knockdown (p.124) is a THIRD stage, after damage resolves. Offered only when a
      // wound actually lands — fully soaked means there is no wound level to test against.
      const kdPayload = JSON.stringify({
        actorId:         sp.actorId,
        targetActorId:   sp.actorId,
        attackerActorId: sp.attackerActorId ?? null,
        level:           finalLevel,
        power:           sp.stagedPower,
        isMelee:         sp.isMelee ?? false,
        ammoType:        sp.ammoType ?? null,
      }).replace(/'/g, '&#39;');

      // Deadly Stun to an astral form disrupts it: offer the Magic Loss check on this card (SR3 p.176, TODO 424).
      const disruption = MagicLoss.disruptionOffer({ astral: sp.astral, isStun: sp.isStun, level: finalLevel,
        magicBase: actorFrom(sp.actorId)?.system?.attributes?.magic?.value ?? actorFrom(sp.actorId)?.system?.attributes?.magic?.base, ref: sp.actorId, name: soakTargetName });
      soakResultHtml = `
        <div class="sr-soak-result">🛡 ${resultLine}</div>${netLine}
        <div class="sr-soak-action">
          <button class="sr-assign-damage-btn" data-payload='${soakAssignPayload}'>
            🩸 Assign ${SR3EActor._woundName(finalLevel)} ${trackLabel} Wound to ${soakTargetName}
          </button>
        </div>
        ${disruption}
        ${sp.noKnockdown || sp.isVehicle ? '' : `<div class="sr-soak-action">
          <button class="sr-knockdown-btn" data-payload='${kdPayload}'>
            ${finalLevel === 'D'
              ? `💥 ${soakTargetName} — Deadly wound: knocked down automatically (p.124)`
              : `💥 ${soakTargetName} — Knockdown Test`}
          </button>
        </div>`}
      `;
    }
    return soakResultHtml;
  }
  /**
   * Handle a click on "Roll explosions".
   * Registered as a static handler in sr3e.js via a delegated click listener
   * on the chat log. Deserialises state from the button payload and fires the
   * next wave.
   *
   * @param {string} payloadJson
   */
  static async handleExplosionClick(payloadJson) {
    const state = JSON.parse(payloadJson);
    const actor = actorFrom(state.actorId);
    if (!actor) return;

    const newDice = SR3EActor._nextWave(actor, state.dice, state.tn, state.explodeIdx);

    await actor._postWaveCard({
      ...state,
      dice: newDice,
      wave: state.wave,
    });
  }

  /* ------------------------------------------------------------------ */
  /*  A grenade's NPCs, resisted in one go — TODO 249                     */
  /* ------------------------------------------------------------------ */

  /*
   * The maintainer, in play 2026-10-23: "dealing with all the npcs in a grenade blast is annoying it should be
   * all done at once for NPCs only". The grenade card offers the GM ONE button for every caught NPC
   * (`BlastBatch.split` — player characters and vehicles keep their own soak cards). It opens a dialog with a
   * row per NPC, pre-filled exactly as that NPC's soak card would be (`_soakSetup`): Body dice, Combat Pool,
   * armour, TN — all editable, and a tick to send an NPC to a card of its own instead. Confirm rolls every
   * ticked row and posts ONE summary card; each row's result is staged by the same code as a soak card's
   * (`_soakResultHtml` → `netStagedDamage` with the throw's successes) and offers the same 🩸 Assign the wound
   * and 💥 Knockdown buttons. ⚠ Nothing is applied.
   *
   * ⚠ **Combat Pool defaults to 0.** Spending an NPC's pool is a tactical choice and the batch is the quick
   * path; the field is there (capped at what is left, charged after the roll as the soak card does) for the
   * GM who wants it.
   * ⚠ **Explosions are still clicks** — one 💥 on the summary card rolls the next wave for every NPC that has
   * one (`_nextWave`), and the card is updated in place. Results show once nothing is left to explode.
   */

  /** The incoming payload one batched NPC would have carried on its own soak button. */
  static _blastBatchIncoming(p, t) {
    return {
      attackerActorId: p.attackerActorId,
      targetActorId:   t.actorId,
      weaponItemId:    p.weaponItemId,
      isMelee:         false,
      ammoType:        t.ammoType ?? p.ammoType ?? null,
      stagedPower:     t.power,
      stagedLevel:     t.level,
      isStun:          p.isStun === true,
      rawDamage:       `${t.power}${t.level}`,
      net:             { attackHits: p.attackHits ?? 0, basePower: t.power, baseLevel: t.baseLevel ?? t.level },
      blastKey:        p.blastKey ?? null,
      areaBlast:       true,
    };
  }

  /**
   * What a grenade's blast does, once it goes off: who is caught, the Power at each, the soak cards, gas and flash
   * buttons. Called straight from the throw, or later from the GM's Detonate button (SR3 p.118, TODO 373).
   * @param {object} info  `_postWaveCard`'s serialisable record of the throw — never the roll state itself
   * @returns {Promise<{stagingHtml:string, postRollHtml:string, cardFlags:object|null, afterCard:Function[]}>}
   */
  static async _resolveBlast(info) {
    const state = info;
    const SR3EItem = game.sr3e.SR3EItem;
    const { center, scatterDesc } = info;
    const basePower = state.damageBase?.power ?? 0;
    const level     = state.damageBase?.level ?? 'L';
    const isStun    = state.damageBase?.isStun ?? false;
    const resultRegionId = info.regionId, resultMarkerId = info.markerId;
    const blastDrawn = { clipped: info.clipped === true };
    let stagingHtml = '';
    let postRollHtml = '';
    let cardFlags = null;
    const afterCard = [];

    // The optional rule (SR3 p.119): half the Power in dice against 4 stages the level, not the throw.
    let successes = info.successes;
    let optionalNote = '';
    if (!state.aoeEffect && basePower > 0 && game.settings.get('The2ndChumming3e', 'optionalGrenadeDamage')) {
      const n = GrenadeTiming.optionalDice(basePower);
      const roller = actorFrom(state.attackerActorId);
      // No thrower to roll for (deleted since the throw): plain dice. TN 4 needs no 💥 — a 6 already hits.
      let dice = roller?._rollWave(n, GrenadeTiming.OPTIONAL_TN, true);
      dice ??= Array.from({ length: n }, () => ({ success: Math.ceil(Math.random() * 6) >= GrenadeTiming.OPTIONAL_TN }));
      const hits = dice.filter(d => d.success).length;
      successes = GrenadeTiming.stagingHits(info.successes, hits);
      optionalNote = `<div style="font-size:11px;margin-top:3px;color:var(--sr-gold)">🎲 Optional rule (SR3 p.119): ${n} dice against ${GrenadeTiming.OPTIONAL_TN} → ${hits} hits, in place of the throw’s ${info.successes}.</div>`;
    }

    // Re-detect everyone caught in the (scattered) blast — the thrower can be hit.
    // ⚠ A token with a wall between it and the blast point is NOT caught (TODO 149): the blast
    //   hits the barrier first (SR3 p.119, "Blast against Barriers"). Whether the wall falls is the
    //   GM's call — a map wall has no Barrier Rating — so they are listed, with a GM button below.
    const hits = [];
    const shielded = [];
    for (const tok of (canvas?.tokens?.placeables ?? [])) {
      if (!tok.actor) continue;
      let dM; try { dM = canvas.grid.measurePath([center, tok.center])?.distance ?? Infinity; } catch { dM = Infinity; }
      if (dM > state.aoeRadius) continue;
      if (SR3EActor._wallBetween(center, tok.center)) shielded.push({ actor: tok.actor, dist: Math.round(dM), at: tok.center });
      else hits.push({ actor: tok.actor, dist: Math.round(dM), at: tok.center });
    }

    // Per-target codes: Chunky Salsa GUI (confined) or open-air power − distance.
    let codes;
    if (state.aoeEffect) {
      codes = [];   // nothing to resist: an area effect deals no damage (TODO 155)
    } else if (state.aoeChunky && game.sr3e.openChunkySalsa && hits.length) {
      codes = (await game.sr3e.openChunkySalsa({
        power: basePower, level, actorIds: hits.map(h => h.actor.id), returnOnly: true,
        falloff: Blast.rate(state.aoeBlast),   // its own falloff (#159)
        // TODO 204: where the grenade landed, who stands where, and the scene's walls — the tool reads the map instead of asking.
        scene: { centre: { x: center.x, y: center.y }, pxPerMetre: SR3EWallBarrier.pxPerMetre(),
          targets: hits.map(h => ({ ref: actorRef(h.actor), at: h.at })) },
      })) ?? [];
    } else {
      const perM = Blast.rate(state.aoeBlast);   // its own falloff, p.119 (TODO 150)
      codes = hits.map(h => ({ actorId: actorRef(h.actor), name: h.actor.name, power: Blast.power(basePower, h.dist, perM), level, dist: h.dist }))
                  .filter(t => t.power > 0);
    }

    /* ⚠ **The throw's successes STAGE THE DAMAGE LEVEL** · SR3 p.119:
     *   "Compare the target's successes against those from the attacker's Success Test. If
     *    the attacker rolled more successes, the Damage Level of the blast increases one
     *    level for every two successes over the target's success total. If the target rolls
     *    more successes, the Damage Level of the blast is reduced one level for every two
     *    successes over the attacker's success total."
     *
     * Only HALF of that was implemented: the soak card already stages DOWN on the target's
     * Body successes, but the thrower's successes did nothing except tighten the scatter, so
     * a perfectly-placed grenade hit no harder than a fumbled one. The level staged up here
     * is only the card's preview: each target's soak carries the thrower's successes and the
     * unstaged code (`net`) and stages by the difference (`netStagedDamage`, TODO 165) —
     * staging up here and down there separately is floor(A/2) − floor(D/2), not the book's.
     *
     * ⚠ **POWER is not staged — only the LEVEL.** Power is "the adjusted Power of the
     *   grenade's blast" (base minus distance) and is also the Damage Resistance TN; staging
     *   it would make the blast both likelier to wound and harder to soak, twice over.
     * ⚠ p.119 also offers an OPTIONAL rule where the GM instead rolls half the grenade's
     *   Power against TN 4 to stage up. That is a different rule and is not implemented;
     *   this is the standard one. */
    /* Any blast against a vehicle — grenade, mini-grenade, rocket — is halved and a Level down unless
     * anti-vehicle (SR3 p.149-150, TODO 233 and 364). A code left at Light cannot touch it: named, not dropped. */
    const asBlastTarget = (t, actor) => ({ ...t, ...Rocket.targetCode(t,
      { isVehicle: actor?.type === 'vehicle', warhead: state.aoeWarhead, ammoType: t.ammoType ?? state.ammoType ?? null },
      (d, o) => SR3EItem.vehicleTargetDamage(d, o)) });
    const reduced = codes.map(t => asBlastTarget(t, actorFrom(t.actorId)));
    const unharmed = reduced.filter(t => t.noEffect);
    codes = reduced.filter(t => !t.noEffect);

    {
      const staged = codes.map(t => {
        // ⚠ stageDamage takes a PARSED code ({power, level, isStun}), not a string — a string
        //   destructures to undefined and stages from nothing. Caught by the test, not by play.
        const up = SR3EItem.stageDamage({ power: t.power, level: t.level, isStun }, successes);
        return { ...t, baseLevel: t.level, level: up.level, staged: up.level !== t.level };
      });
      codes.length = 0;
      codes.push(...staged);
    }

    let hitLines = codes.length
      ? codes.map(t => `<div style="font-size:11px;margin-top:2px"><strong>${t.name}</strong>: ${t.power}${t.level}${t.dist != null ? ` <span style="color:var(--sr-muted)">(${t.dist}m)</span>` : ''}${t.staged ? ` <span style="color:var(--sr-gold)">(staged up by ${successes} hit${successes !== 1 ? 's' : ''}, p.119)</span>` : ''}${t.waves?.length > 1 ? ` <span style="color:var(--sr-muted)">(${t.waves.map(w => w.power).join(' + ')}: ${t.waves.length} waves, p.119)</span>` : ''}</div>`).join('')
      : unharmed.length ? '' : '<div style="font-size:11px;color:var(--sr-muted)">No one caught in the blast.</div>';
    hitLines += unharmed.map(t => `<div style="font-size:11px;margin-top:2px;color:var(--sr-muted)"><strong>${t.name}</strong>: no effect — Light damage cannot affect a vehicle (SR3 p.149)</div>`).join('');
    // Behind a wall (TODO 149): Power as it reaches the wall, and the GM's button for a wall that falls.
    if (shielded.length && !state.aoeEffect) {
      const perM = Blast.rate(state.aoeBlast);
      // Carried UNREDUCED: the wall comes off before a vehicle halves it (TODO 412).
      const reaching = shielded
        .map(s => ({ actor: s.actor, t: { actorId: actorRef(s.actor), name: s.actor.name, dist: s.dist, power: Blast.power(basePower, s.dist, perM), level } }))
        .filter(({ actor, t }) => t.power > 0 && !asBlastTarget(t, actor).noEffect);
      const behind = reaching.map(r => r.t);
      if (behind.length) {
        hitLines += `<div style="font-size:11px;margin-top:4px;color:var(--sr-amber)">🧱 Behind a wall — not caught unless it falls (SR3 p.119): `
          + behind.map(s => `<strong>${s.name}</strong> (Power ${s.power} at ${s.dist}m)`).join(', ')
          + (reaching.some(r => r.actor.type === 'vehicle') ? ' — a vehicle halves what gets past the wall' : '') + '</div>';
        // The map wall that stopped it (TODO 209): its rating is read into the dialog, and the blast's Power AT the wall is what the
        // Barrier Effect Table is compared with (SR3 p.119, p.124). The first shielded token's line decides which wall.
        const wallHit = SR3EWallBarrier.hitBetween(center, reaching[0]?.actor && shielded.find(s => s.actor === reaching[0].actor)?.at);
        let wallPower = null;
        if (wallHit?.impact) {
          let dW; try { dW = canvas.grid.measurePath([center, wallHit.impact])?.distance ?? 0; } catch { dW = 0; }
          wallPower = Blast.power(basePower, Math.round(dW), perM);
        }
        const wallPayload = JSON.stringify({
          attackerActorId: state.attackerActorId, weaponItemId: state.weaponItemId, ammoType: state.ammoType ?? null,
          isStun, level, attackHits: successes, targets: behind, warhead: state.aoeWarhead ?? '',
          wall: wallHit?.wallId ? { sceneId: wallHit.sceneId, wallId: wallHit.wallId, impact: wallHit.impact } : null, wallPower,
          wallRating: wallHit?.rating?.rating ?? null, wallMaterial: wallHit?.rating?.material ?? '', wallDoor: wallHit?.rating?.door ?? '',
        }).replace(/'/g, '&#39;');
        postRollHtml += `<div class="sr-soak-action"><button class="sr-blast-wall-btn" data-payload='${wallPayload}'
          data-tooltip-html="${SR3EActor.barrierTablesHtml().replace(/"/g, '&quot;')}">🧱 GM: the wall fell — the blast reaches them</button></div>`;
      }
    }
    const clearBtn = SR3EActor._clearBlastButton({ regionId: resultRegionId, markerId: resultMarkerId });
    // Weapons carried by those caught: the book gives a blast Power against a barrier's rating (p.119), nothing for a gun in a
    // hand — the GM may record it (TODO 367). Offered once, listing everyone caught with the Power that reached them.
    if (!state.aoeEffect) {
      const carriers = codes.map(t => ({ ...t, actor: actorFrom(t.actorId) }))
        .filter(t => t.actor && t.actor.type !== 'vehicle' && t.power > 0);
      if (carriers.length) {
        postRollHtml += SR3EActor._weaponDamageOffer({ cause: 'blast', targets: carriers.map(t => ({ actorId: actorRef(t.actor), name: t.name, power: t.power })) });
      }
    }
    if (state.aoeEffect) {
      // A gas / smoke / flash grenade: nothing is rolled against anyone and nothing is applied — the card
      // says what the book says it does, who is inside the marked area, and leaves the rest to the GM.
      const inArea = hits.length
        ? hits.map(h => `${h.actor.name} (${h.dist}m)`).join(', ')
        : 'no one';
      stagingHtml = `<div class="sr-staging-result">💨 <strong>${state.aoeEffect.name}</strong> — ${successes} hit${successes !== 1 ? 's' : ''}`
        + `<div style="margin-top:3px">${scatterDesc}</div>`
        + (state.aoeEffect.text ? `<div style="margin-top:4px">${state.aoeEffect.text}</div>` : '')
        + `<div style="margin-top:4px;font-size:11px"><strong>In the area:</strong> ${inArea}</div>`
        + `<div style="margin-top:3px;font-size:11px;color:var(--sr-muted)">Nothing is applied — the GM decides what it does to whom (SR3 p.283).</div>`
        + (blastDrawn.clipped ? `<div style="margin-top:3px;font-size:11px;color:var(--sr-amber)">🧱 The cloud stops at the walls — the marker is clipped to what the blast point reaches.</div>` : '')
        + `${clearBtn}`
        + (state.aoeEffect.turns ? SR3EActor._windButtons(resultRegionId) : '')
        + `</div>`;

      const cloudKind = AreaEffect.kind(state.aoeEffect.name);
      // ☣ Gas (TODO 164, item 4) — each token inside gets its own resistance card, offered, never applied.
      if (cloudKind === 'gas') {
        const toxin = AreaEffect.gasToxin(state.aoeEffect.name);
        for (const h of hits) afterCard.push(() => SR3EActor.postGasExposureCard(h.actor, toxin, state.aoeEffect.name));
      }
      // ⚡ Flash-Pak (item 5) — the GM ticks who was facing it. The list is every token on the scene, nearest
      // first: the book gives the Flash-Pak no area, only "anyone facing" it.
      if (cloudKind === 'flash') {
        const everyone = (canvas?.tokens?.placeables ?? []).filter(t => t.actor && t.actor.type !== 'vehicle').map(t => {
          let d; try { d = canvas.grid.measurePath([center, t.center])?.distance ?? Infinity; } catch { d = Infinity; }
          return { actorId: actorRef(t.actor), name: t.actor.name, dist: Math.round(d),
                   walled: !!SR3EActor._wallBetween(center, t.center) };
        }).sort((a, b) => a.dist - b.dist);
        const flashPayload = JSON.stringify({ name: state.aoeEffect.name, tokens: everyone }).replace(/'/g, '&#39;');
        postRollHtml += `<div class="sr-soak-action"><button class="sr-flash-btn" data-payload='${flashPayload}'
          title="SR3 p.283: anyone facing a flash-pak">⚡ GM: who was facing the flash?</button></div>`;
      }
    } else {
      const isRocket = state.grenadeType === 'rocket';
      const rocketNotes = isRocket ? [...Rocket.notes(state.aoeWarhead, successes), ...(state.aoeRocketNotes ?? [])]
        .map(n => `<div style="font-size:11px;margin-top:3px;color:var(--sr-amber)">${n}</div>`).join('') : '';
      stagingHtml = `<div class="sr-staging-result">💥 ${basePower}${level}${isStun ? ' Stun' : ''} ${isRocket ? (state.aoeIntelligence > 0 ? 'missile' : 'rocket') : 'grenade'} — ${successes} hit${successes !== 1 ? 's' : ''}<div style="margin-top:3px">${scatterDesc}</div>${hitLines}${rocketNotes}${clearBtn}</div>`;
    }

    /* TODO 249: player characters (and vehicles) resist on their own cards; every caught NPC is rolled by
     * ONE GM click (`sr-blast-npc-btn` → `handleBlastBatch`) onto one summary card. Nothing is applied.
     * TODO 250: the card names its blast and who it caught, so the marker can go once all have resisted. */
    const caught = codes.map(t => ({ ...t, actor: actorFrom(t.actorId) })).filter(t => t.actor);
    const { individual, batch } = state.aoeEffect
      ? { individual: [], batch: [] }
      : BlastBatch.split(caught, a => game.sr3e.SR3EQuery.isPlayerCharacter(a),
          a => (a?.system?.driverActorId ? actorFrom(a.system.driverActorId) ?? null : null));
    const blastKey = state.aoeEffect ? null : BlastBatch.key(resultRegionId, resultMarkerId);
    const individualIds = individual.map(t => t.actorId);
    const batchIds      = batch.map(t => t.actorId);
    if (blastKey && BlastBatch.tracks({ individualIds, batchIds })) {
      cardFlags = { blast: { key: blastKey, role: 'grenade', regionId: resultRegionId ?? null,
        markerId: resultMarkerId ?? null, sceneId: canvas?.scene?.id ?? null, individualIds, batchIds } };
    }
    if (batch.length) {
      const batchPayload = JSON.stringify({
        blastKey,
        attackerActorId: state.attackerActorId,
        weaponItemId:    state.weaponItemId,
        ammoType:        state.ammoType ?? null,
        isStun,
        attackHits:      successes,
        targets:         batch.map(t => ({ actorId: t.actorId, name: t.actor.name, power: t.power,
          level: t.level, baseLevel: t.baseLevel ?? t.level, ammoType: t.ammoType })),
      }).replace(/'/g, '&#39;');
      postRollHtml += `<div class="sr-soak-action"><button class="sr-blast-npc-btn" data-payload='${batchPayload}'
        title="Rolls every GM-side NPC's and drone's Damage Resistance Test at once and lists the results on one card — nothing is applied">💥 GM: Resist for the ${batch.length} NPC${batch.length !== 1 ? 's' : ''}${batch.some(t => BlastBatch.isDrone(t.actor)) ? ' and drones' : ''} in the blast (${batch.map(t => t.actor.name).join(', ')})</button></div>`;
    }

    for (const t of individual) {
      const tActor = t.actor;
      const soakCtx = JSON.stringify({
        attackerActorId: state.attackerActorId,
        targetActorId:   t.actorId,
        weaponItemId:    state.weaponItemId,
        isMelee:         false,
        ammoType:        t.ammoType ?? state.ammoType ?? null,   // flechette rules for an AP grenade (TODO 156); AV vs a vehicle
        stagedPower:     t.power,
        stagedLevel:     t.level,
        isStun,
        rawDamage:       `${t.power}${t.level}`,
        // p.119 compares the thrower's successes with the target's total — TODO 165.
        net:             { attackHits: successes, basePower: t.power, baseLevel: t.baseLevel ?? t.level },
        blastKey,                                 // the soak card names its blast (TODO 250)
        areaBlast:       true,                    // an explosion, not an AV round (CC p.36 does not apply)
      }).replace(/'/g, '&#39;');
      postRollHtml += `<div class="sr-soak-action"><button class="sr-soak-btn" data-payload='${soakCtx}'>🛡 ${tActor.name}: Resist Damage (${t.power}${t.level})</button></div>`;
    }

    stagingHtml += optionalNote;
    return { stagingHtml, postRollHtml, cardFlags, afterCard };
  }

  /** The thrower's place in the fight's queue → when the grenade goes off (`GrenadeTiming.when`). */
  static _grenadeTiming(attackerRef, impact) {
    const actor = actorFrom(attackerRef);
    const combat = game.combat?.started ? game.combat : null;
    const cbt = actor && combat ? combat.combatants.find(c => actor.isToken ? c.tokenId === actor.token?.id : c.actorId === actor.id) : null;
    const flags = combat?.flags?.The2ndChumming3e ?? {};
    return GrenadeTiming.when({ queue: flags.queue ?? [], index: flags.queueIndex ?? 0, thrower: cbt?.id ?? null, impact });
  }

  /** 💥 The GM's Detonate button (TODO 373): resolve the held blast and post it as its own card. */
  static async detonateGrenade(info) {
    const r = await SR3EActor._resolveBlast(info);
    const actor = actorFrom(info.attackerActorId);
    await ChatMessage.create({
      speaker: ChatMessage.getSpeaker({ actor }),
      ...(r.cardFlags ? { flags: { 'The2ndChumming3e': r.cardFlags } } : {}),
      content: `<div class="sr-roll-card"><div class="sr-roll-header">💥 The grenade goes off</div>${r.stagingHtml}${r.postRollHtml}</div>`,
      style: CONST.CHAT_MESSAGE_STYLES.OTHER,
    });
    for (const step of r.afterCard) await step();
  }

  /**
   * 💥 GM: Resist for the NPCs in the blast. Returns false when cancelled (the button is handed back).
   * @param {string} messageId  the grenade card
   * @param {object} p          the button's payload
   */
  static async handleBlastBatch(messageId, p) {
    const stepKey = OpenSteps.key(BATCH_STEP, 0);
    const grenadeMsg = game.messages.get(messageId);
    if (grenadeMsg?.getFlag('The2ndChumming3e', 'acted')?.[stepKey]) {
      ui.notifications.info('These NPCs have already resisted — see the batch card.');
      return true;
    }
    const rows = (p?.targets ?? []).map((t, i) => {
      const actor = actorFrom(t.actorId);
      if (!actor) return null;
      const incoming = SR3EActor._blastBatchIncoming(p, t);
      return { i, t, actor, incoming, s: actor._soakSetup(incoming) };
    }).filter(Boolean);
    if (!rows.length) {
      ui.notifications.warn('None of the NPCs caught in the blast could be found.');
      return false;
    }

    const trackOf = isStun => (isStun ? 'Stun' : 'Physical');
    const rowHtml = r => {
      const { s, t } = r;
      const sel = k => (k === (s.usesImpact ? 'impact' : 'ballistic') ? 'selected' : '');
      return `<tr class="sr-batch-row" data-i="${r.i}" data-power="${t.power}" data-stunned="${s.stunnedNow ? 1 : 0}"
          data-ballistic="${s.ballistic}" data-impact="${s.impact}">
        <td><label style="display:flex;gap:4px;align-items:center" title="Untick to give this NPC a soak card of its own">
          <input type="checkbox" class="sr-batch-in" checked style="appearance:auto;-webkit-appearance:checkbox"/> ${r.actor.name}</label></td>
        <td>${t.power}${s.effStagedLevel} ${trackOf(r.incoming.isStun)}</td>
        <td><input type="number" class="sr-batch-body" value="${s.body}" min="0" max="30" style="width:44px" title="${s.resistName} dice"/></td>
        <td><input type="number" class="sr-batch-cp" value="0" min="0" max="${s.availPool}" style="width:44px"
          ${s.availPool > 0 ? '' : 'disabled'} title="Combat Pool — ${s.availPool} left"/></td>
        <td><select class="sr-batch-armor">
          <option value="ballistic" ${sel('ballistic')}>Ballistic ${s.ballistic}</option>
          <option value="impact" ${sel('impact')}>Impact ${s.impact}</option></select></td>
        <td><input type="number" class="sr-batch-tn" value="${s.soakTN}" min="2" max="30" style="width:44px"/></td>
      </tr>${(s.ammoNote || s.adeptArmorNotes.length)
        ? `<tr><td colspan="6" style="font-size:10px;color:var(--sr-gold)">${[s.ammoNote, ...s.adeptArmorNotes].filter(Boolean).join(' · ')}</td></tr>`
        : ''}`;
    };

    // The armour picked sets the TN (Power − armour, +2 stunned — `ShockStun.soakTN`); the TN stays editable.
    const wireDialog = (_app, html) => {
      html.querySelectorAll('.sr-batch-row').forEach(tr => {
        tr.querySelector('.sr-batch-armor')?.addEventListener('change', ev => {
          const armor = Number(tr.dataset[ev.target.value]) || 0;
          const tnEl = tr.querySelector('.sr-batch-tn');
          if (tnEl) tnEl.value = ShockStun.soakTN(Number(tr.dataset.power) || 0, armor, tr.dataset.stunned === '1');
        });
      });
      html.querySelectorAll('input').forEach(inp => inp.addEventListener('keydown', ev => {
        if (ev.key === 'Enter') ev.preventDefault();
      }));
    };

    let picked = null;
    await foundry.applications.api.DialogV2.wait({
      window: { title: 'GM — Damage Resistance for the NPCs in the blast' },
      position: { width: 620 },
      content: `<p style="font-size:12px;margin:0 0 6px">Every ticked NPC rolls its Damage Resistance Test now; the results go on
        one card and <strong>nothing is applied</strong> — assign each wound from the card. The throw's
        ${p.attackHits ?? 0} success${(p.attackHits ?? 0) !== 1 ? 'es are' : ' is'} netted against each NPC's (SR3 p.119, p.113).
        Untick an NPC to give it a soak card of its own. Combat Pool starts at 0.</p>
        <table style="width:100%;font-size:12px"><thead><tr><th>NPC</th><th>Incoming</th><th>Dice</th><th>Pool</th><th>Armour</th><th>TN</th></tr></thead>
        <tbody>${rows.map(rowHtml).join('')}</tbody></table>`,
      buttons: [
        { label: 'Roll them all', action: 'roll', default: true,
          callback: (_e, _b, dlg) => {
            picked = [...dlg.element.querySelectorAll('.sr-batch-row')].map(tr => ({
              i:      Number(tr.dataset.i),
              roll:   !!tr.querySelector('.sr-batch-in')?.checked,
              body:   Math.max(0, parseInt(tr.querySelector('.sr-batch-body')?.value) || 0),
              cp:     Math.max(0, parseInt(tr.querySelector('.sr-batch-cp')?.value) || 0),
              armor:  tr.querySelector('.sr-batch-armor')?.value === 'impact' ? 'impact' : 'ballistic',
              tn:     Math.max(2, parseInt(tr.querySelector('.sr-batch-tn')?.value) || 2),
            }));
          } },
        { label: 'Cancel', action: 'cancel' },
      ],
      render: (_event, dialog) => wireDialog(dialog, dialog.element),
    });
    if (!picked) return false;

    const byI = new Map(rows.map(r => [r.i, r]));
    const rolled = [];
    const separate = [];
    // Every NPC's dice first — a cancelled typed window cancels the whole batch before anything is charged.
    const physical = SR3EActor.physicalMode();
    const thrown = [];
    for (const choice of picked) {
      const r = byI.get(choice.i);
      if (!r) continue;
      if (!choice.roll) { separate.push(r); continue; }
      const useCP = Math.min(choice.cp, r.s.availPool);
      const pool  = Math.max(1, choice.body + useCP);
      const roll  = await SR3EActor.firstDice(r.actor, pool, choice.tn, { physical, label: `💥 ${r.actor.name} resists` });
      if (!roll) return false;
      thrown.push({ choice, r, useCP, pool, roll });
    }
    RollClicks.rolled();

    for (const { choice, r, useCP, pool, roll: { dice, glitch } } of thrown) {
      const { actor, s, incoming } = r;
      // Charged after the roll, as the soak card does; `spendCombatPool` clamps and says what it took.
      let spent = 0;
      if (useCP > 0) spent = await actor.spendCombatPool(useCP);
      rolled.push({
        actorId:  actorRef(actor),
        name:     actor.name,
        incoming: `${s.stagedPower}${s.effStagedLevel} ${trackOf(incoming.isStun)}`,
        resist:   s.resistName,
        body:     choice.body,
        cp:       useCP,
        cpShort:  useCP > 0 && spent < useCP ? useCP - spent : 0,
        armor:    `${choice.armor === 'impact' ? 'Impact' : 'Ballistic'} ${choice.armor === 'impact' ? s.impact : s.ballistic}`,
        tn:       choice.tn,
        pool,
        dice,
        glitch,
        notes:    [s.ammoNote, ...s.adeptArmorNotes].filter(Boolean),
        sp:       actor._soakRollPayload(incoming, s),
        extraHtml: actor._shockStunHtml(incoming, s),
      });
    }

    const record = { blastKey: p.blastKey ?? null, attackHits: p.attackHits ?? 0, wave: 0, rows: rolled };
    if (rolled.length) {
      await ChatMessage.create({
        content: SR3EActor._blastBatchHtml(record),
        style:   CONST.CHAT_MESSAGE_STYLES.ROLL,
        flags:   { 'The2ndChumming3e': { blastBatch: record,
          ...(record.blastKey ? { blast: { key: record.blastKey, role: 'batch' } } : {}) } },
      });
    }
    // An unticked NPC gets the soak card it would have had (naming the blast, so the marker waits for it).
    for (const r of separate) await r.actor._postSoakCard(r.incoming);

    // ⚠ Recorded HERE, not on click: the dialog can be cancelled, and the record names the NPCs sent to cards
    // of their own (`BlastBatch.resolved` waits for those). Bookkeeping never blocks the action.
    try {
      await game.sr3e.SR3EQuery.asGM('sr3e.card.mark', {
        messageId, role: stepKey, label: `${STEP_BUTTONS[BATCH_STEP].label}`,
        data: { separate: separate.map(r => r.actor.id), rolled: rolled.length },
      });
    } catch (err) { console.warn('SR3E | could not record the NPC batch:', err); }
    return true;
  }

  /** The NPC batch card from its record (the message flag) — rows, dice, and the results once all are rolled. */
  static _blastBatchHtml(record) {
    const rows = record?.rows ?? [];
    const done = BlastBatch.allDone(rows);
    const pending = rows.reduce((n, r) => n + BlastBatch.explodeIdx(r.dice).length, 0);
    const pendingRows = rows.filter(r => BlastBatch.explodeIdx(r.dice).length).length;
    const body = rows.map(r => {
      const hits = BlastBatch.successes(r.dice);
      const exploding = BlastBatch.explodeIdx(r.dice).length;
      const poolLabel = r.cp > 0 ? `${r.body} ${r.resist} + ${r.cp} Combat Pool` : `${r.body} ${r.resist}`;
      return `<div class="sr-blast-batch-row" style="border-top:1px solid var(--sr-border);margin-top:6px;padding-top:4px">
        <div style="font-size:12px"><strong>${r.name}</strong> — incoming <strong>${r.incoming}</strong></div>
        <div class="sr-roll-meta" style="font-size:11px">${poolLabel} vs TN ${r.tn} (${r.armor})${r.cpShort ? ` · ⚠ only ${r.cp - r.cpShort} Combat Pool was left` : ''}</div>
        ${r.notes?.length ? `<div class="sr-roll-meta" style="font-size:10px;color:var(--sr-gold)">🔸 ${r.notes.join(' · ')}</div>` : ''}
        <div class="sr-roll-dice">${(r.dice ?? []).map(d => SR3EActor._dieHtml(d)).join('')}</div>
        ${r.glitch ? '<div class="sr-rule-of-one">⚠ RULE OF ONE — every die came up 1. The GM decides what it costs.</div>' : ''}
        ${done
          ? `${SR3EActor._soakResultHtml(r.sp, hits)}${r.extraHtml ?? ''}`
          : exploding
            ? `<div class="sr-roll-meta" style="font-size:11px;color:var(--sr-gold)">💥 ${exploding} di${exploding !== 1 ? 'ce' : 'e'} still to explode</div>`
            : `<div class="sr-roll-meta" style="font-size:11px">${hits} success${hits !== 1 ? 'es' : ''} — waiting on the others' explosions</div>`}
      </div>`;
    }).join('');
    const explodeBtn = done ? '' : `<div class="sr-soak-action"><button class="sr-blast-batch-explode-btn" data-wave="${record.wave ?? 0}">
        💥 GM: Roll explosions (${pending} di${pending !== 1 ? 'ce' : 'e'}, ${pendingRows} NPC${pendingRows !== 1 ? 's' : ''})</button></div>`;
    return `<div class="sr-roll-card sr-blast-batch-card">
      <div class="sr-roll-header">💥 Grenade — the NPCs resist</div>
      <div class="sr-roll-meta" style="font-size:11px">The GM rolled every NPC caught at once; the throw's ${record.attackHits ?? 0}
        success${(record.attackHits ?? 0) !== 1 ? 'es are' : ' is'} netted against each (SR3 p.119, p.113).
        <strong>Nothing is applied</strong> — assign each wound below.${record.wave ? ` Explosions: wave ${record.wave}.` : ''}</div>
      ${body}
      ${explodeBtn}
    </div>`;
  }

  /** 💥 on the NPC batch card: the next wave for every NPC with dice to explode, the card updated in place. */
  static async handleBlastBatchExplode(messageId) {
    const msg = game.messages.get(messageId);
    const record = foundry.utils.deepClone(msg?.getFlag('The2ndChumming3e', 'blastBatch') ?? null);
    if (!record) return;
    for (const r of record.rows ?? []) {
      const idx = BlastBatch.explodeIdx(r.dice);
      if (!idx.length) continue;
      const actor = actorFrom(r.actorId);
      if (!actor) continue;
      r.dice = SR3EActor._nextWave(actor, r.dice, r.tn, idx);
    }
    record.wave = (record.wave ?? 0) + 1;
    await msg.update({ content: SR3EActor._blastBatchHtml(record), 'flags.The2ndChumming3e.blastBatch': record });
  }

  /* ------------------------------------------------------------------ */
  /*  The blast marker goes once the blast is resolved — TODO 250          */
  /* ------------------------------------------------------------------ */

  /**
   * The maintainer: "the blast marker should go away as soon as everything has been resolved". Called on every
   * client when a blast's card is posted or its acted-ledger / batch record changes (hooks in sr3e.js). If the card belongs to a
   * grenade blast (`flags.blast`) and every target of that blast has resisted (`BlastBatch.resolved`, read from
   * the cards themselves, so it holds after a reload and on every client), the marker goes: the active GM deletes
   * the Region; a client holding the local PIXI fallback destroys its own. 🧹 Clear stays as the manual path.
   *
   * ⚠ Only grenade blasts carry `flags.blast` — smoke, gas and flash clouds (TODO 164) never do, and a spell's
   * area marker (purple) is cleared by hand: a sustained area spell's marker shows where it still holds.
   * @returns {Promise<boolean>} whether the blast was found resolved
   */
  static async autoClearBlast(message) {
    const flag = message?.getFlag?.('The2ndChumming3e', 'blast');
    if (!flag?.key) return false;
    const recent = (game.messages?.contents ?? []).slice(-300);
    const ofBlast = recent.filter(m => m.getFlag?.('The2ndChumming3e', 'blast')?.key === flag.key);
    const grenade = ofBlast.find(m => m.getFlag('The2ndChumming3e', 'blast')?.role === 'grenade');
    if (!grenade) return false;
    const g = grenade.getFlag('The2ndChumming3e', 'blast');
    const roleOf = m => m.getFlag('The2ndChumming3e', 'blast')?.role;
    // A soak card counts only when its roll step was ✕'d; a roll counts only once its FINAL wave is posted.
    const soakCards = ofBlast.filter(m => roleOf(m) === 'soak')
      .map(m => ({ actorId: m.getFlag('The2ndChumming3e', 'blast').actorId,
        dismissed: OpenSteps.isDismissed(m.getFlag('The2ndChumming3e', 'acted') ?? {}, OpenSteps.key('sr-soak-roll-btn', 0)) }));
    const soakResults = ofBlast.filter(m => roleOf(m) === 'soakResult')
      .map(m => m.getFlag('The2ndChumming3e', 'blast').actorId);
    const batchMsg = ofBlast.find(m => roleOf(m) === 'batch');
    const batchRows = batchMsg ? (batchMsg.getFlag('The2ndChumming3e', 'blastBatch')?.rows ?? []) : null;
    const resolved = BlastBatch.resolved({ individualIds: g.individualIds ?? [], batchIds: g.batchIds ?? [],
      acted: grenade.getFlag('The2ndChumming3e', 'acted') ?? {}, soakCards, soakResults, batchRows });
    if (!resolved) return false;

    if (g.regionId && game.user?.id === game.users?.activeGM?.id) {
      const scene  = game.scenes?.get(g.sceneId) ?? canvas?.scene;
      const region = scene?.regions?.get(g.regionId);
      if (region) { try { await region.delete(); } catch { /* already gone */ } }
    }
    if (g.markerId) {
      const marker = game.sr3e?._blastMarkers?.get(g.markerId);
      if (marker) {
        try { marker.destroy(); } catch { /* already gone */ }
        game.sr3e._blastMarkers.delete(g.markerId);
      }
    }
    return true;
  }

  /**
   * Roll the next wave of a roll's exploding dice (the Rule of Six, SR3 p.38). ⚠ The ONLY later-wave roll in
   * the system, and only a 💥 click may reach it: `handleExplosionClick` and a grenade's NPC batch card
   * (`handleBlastBatchExplode`, TODO 249). Never loop it — every wave is a click (the maintainer, 2026-09-14;
   * tests/interactive-explosions.test.mjs).
   */
  static _nextWave(actor, dice, tn, explodeIdx) {
    return actor._rollWave(
      explodeIdx.length,
      tn,
      /* isFirstWave */ false,
      dice,
      explodeIdx,
    );
  }

  /* ------------------------------------------------------------------ */
  /*  Opposed rolls wait for their explosions — F4                        */
  /* ------------------------------------------------------------------ */

  /*
   * An opposed test (melee, astral, contested, cybercombat) compares two rolls. Above TN 6 a 6 is
   * not yet a success and must be rolled again (the Rule of Six, SR3 p.38) — interactively, one 💥
   * click per wave. The result card used to be posted straight after the FIRST wave, so at TN 7+
   * the winner was decided before anyone rolled their explosions, and clicking 💥 changed the dice
   * but never the result (F4). Defaulting (+4) and a called shot (+4) both reach TN 7+.
   *
   * Now, when either side has dice to explode, a ⏳ card holds the two sides' dice as a message
   * FLAG. Each side's explosion payload carries a reference to it, and the side's final wave
   * reports its dice to the GM (`sr3e.opposed.settle`), who serialises the writes and posts the
   * real result once both are in. The sides are usually rolled on DIFFERENT clients — an
   * in-memory map could never see both. ⚔ Resolve (GM) settles with the dice as they stand, the
   * same AFK escape the two-corner cards have. Nothing to explode → the result posts at once,
   * exactly as before.
   */

  /**
   * Every opposed result, by kind → `[class on game.sr3e, method]`. Each poster takes
   * `(ctx, atkDice, defDice)`. Strings rather than functions so SR3EMIJI and SR3EWard need not be
   * imported here (they reach this class through `game.sr3e`), and so the record on the ⏳ card
   * stays plain JSON.
   */
  static OPPOSED_RESULTS = {
    melee:          ['SR3EActor', '_postMeleeResult'],
    astral:         ['SR3EActor', '_postAstralResult'],
    contested:      ['SR3EActor', '_postContestedResult'],
    cybercombat:    ['SR3EActor', '_postCCResult'],
    miji:           ['SR3EMIJI',  '_postMIJIOpposed'],
    'ward-fool':    ['SR3EWard',  '_postFoolResult'],
    masking:        ['SR3EMetamagic', '_postMasking'],   // TODO 379
    quickbarrier:   ['SR3EMetamagic', '_postQuickBarrier'],   // TODO 394 — a quickened spell at an astral barrier, MitS p.83
    'ortho-system': ['SR3EActor', '_postOrthoSystemResult'],
    'ortho-ic':     ['SR3EActor', '_postOrthoICAttackResult'],
    'ortho-tar':    ['SR3ETarIC', 'onOpposed'],   // TODO 372 — Tar Baby / Tar Pit, SR3 p.228
    'ortho-cc':     ['SR3EActor', '_postOrthoCCResult'],
    'ortho-cripple': ['SR3EOrthoIC', 'onCripple'],   // TODO 404 — crippler / ripper Success Contest, SR3 p.227
    'ortho-trace':  ['SR3EOrthoIC', 'onTrace'],       // TODO 404 — trace IC's hunt cycle, Matrix p.104
    'ortho-maneuver': ['SR3EOrthoCyber', 'onManeuver'],   // TODO 405 — Evade Detection / Parry / Position Attack, SR3 pp.224-225
    'ortho-slow':   ['SR3EOrthoCyber', 'onSlow'],         // TODO 405 — the slow utility against proactive IC, SR3 p.224
    purchase:       ['SR3EPurchase', 'onNegotiated'],   // TODO 82 — the haggle, SR3 p.273
    fence:          ['SR3EStreet', 'fenceSettled'],     // TODO 374 — Negotiation with a fence at +2, p.238
    'astral-object': ['SR3EWard', 'objectResult'],      // TODO 428 — attacking a ward or focus in astral combat, SR3 p.176
    'spirit-control': ['SR3EControl', 'resolved'],      // TODO 425 — contesting control of a spirit, SR3 p.189
  };

  /**
   * What happens after a SINGLE roller's final wave, by kind → `[class, method]`. Each takes
   * `(ctx, res)` with `res` the shape the silent resolvers used to return (`diceResult`).
   */
  static FOLLOW_UPS = {
    banish:           ['SR3EActor', '_postBanishFollowUp'],
    centered:          ['SR3EMetamagic', '_centered'],      // TODO 379 — Centering rolled first (MitS p.73)
    quickenHold:       ['SR3EMetamagic', '_holdRolled'],
    maskingWard:       ['SR3EMetamagic', '_maskingWard'],   // TODO 394 — MitS p.89
    anchorLink:        ['SR3EAnchoring', '_linkRolled'],     // TODO 392 — the Linking Test, MitS p.71
    centeredPower:     ['SR3EMetamagic', '_centeredPower'],  // TODO 394 — an adept centers against power Drain, MitS p.74
    tattooAlchemy:     ['SR3EMetamagic', '_tattooAlchemy'],  // TODO 394 — the ink, MitS p.78
    tattooDraw:        ['SR3EMetamagic', '_tattooDrawn'],    // TODO 394 — the Tattooing Test, MitS p.78
    invoke:            ['SR3EMetamagic', '_invoked'],
    maskingAlone:      ['SR3EMetamagic', '_maskingAlone'],
    cleanse:           ['SR3EMetamagic', '_cleansed'],
    'miji.infiltrate': ['SR3EMIJI', '_infiltrationRolled'],
    'miji.detect':     ['SR3EMIJI', '_detectRolled'],
    'miji.ivis':       ['SR3EMIJI', '_ivisRolled'],
    'miji.eccm':       ['SR3EMIJI', '_eccmRolled'],
    'miji.footprint':  ['SR3EMIJI', '_footprintRolled'],
    quickDraw:         ['SR3EItem', '_quickDrawRolled'],   // TODO 47 — Reaction (4), p.107
    astralObjectDestroy: ['SR3EWard', 'destroyRolled'],   // TODO 428 — Charisma vs twice the original Force, SR3 p.176
    riggerProjection:  ['SR3EAstralDomains', 'projectionRolled'],   // TODO 426 — Willpower (10) to project while jacked in, MitS p.31
    simsense:          ['SR3EOrthoCyber', 'simsenseRolled'],   // TODO 403 — Willpower vs overload, SR3 p.227
    standUp:           ['SR3EActor', '_standUpRolled'],   // TODO 373 — Willpower (2), p.106
    sprint:            ['SR3EActor', '_sprintRolled'],    // TODO 390 — Athletics (Running) against 4, p.108
    learnSorcery:      ['SR3ESpellLearning', 'sorceryRolled'],    // TODO 382 — Sorcery Test to learn, p.180
    learnBackground:   ['SR3ESpellLearning', 'backgroundRolled'], // TODO 382 — Magic Background complementary, p.97
    purchaseSourced:   ['SR3EPurchase', 'onSourced'],       // TODO 82 — Etiquette vs Availability, p.272
    astralBarrier:     ['SR3EMagicPlaces', '_barrierOutcome'],   // TODO 433 — Charisma vs the barrier's Force, MitS p.83
    riggerDisorient:   ['SR3EActor', '_riggerDisorientOutcome'], // TODO 198 — Willpower (4), p.156
    shockStun:         ['SR3EActor', '_shockStunOutcome'],       // Body or Willpower (4) vs a shock weapon, p.124-125
    collisionBraking:  ['SR3ECollision', 'brakingRolled'],      // TODO 189 — the Braking Test, p.142
    concealPerception: ['SR3EConcealment', 'perceptionRolled'],
    surpriseRecord:    ['SR3ESurprise', 'rolled'],               // TODO 440 — the Surprise Test's result, SR3 p.109
    visibleThreat:     ['SR3EVisibleThreat', 'rolled'],           // TODO 321 — scan the scene's tokens for visible weapons, p.231-232
    perception:        ['SR3EPerception', 'rolled'],           // TODO 304 — the sheet's 👁 Perception Test, p.231-232  // TODO 195 — Perception vs Concealability, p.231
    wrongParty:        ['SR3EContactRules', 'wrongPartyRolled'],   // TODO 431 — the Wrong Party Test, SRComp p.63
    legwork:           ['SR3ELegwork', 'rolled'],                 // TODO 268 — Etiquette for legwork, p.253-254
    dataSearch:        ['SR3EDataSearch', 'rolled'],            // TODO 441 — the Search Test, Matrix pp.129-131
    training:          ['SR3ETraining', 'rolled'],                // TODO 309 — Train first, SR3 p.245 / Shadowrun Companion p.49
    streetNotice:       ['SR3EStreet', 'noticed'],          // TODO 374 — the officer's Perception before the legality roll, p.273
    streetOfficer:      ['SR3EStreet', 'officerRolled'],    // TODO 374 — officer vs restriction level, p.273
    streetVerifyStick:  ['SR3EStreet', 'stickRolled'],      // TODO 374 — a forged credstick vs the system, p.239
    streetVerifySystem: ['SR3EStreet', 'systemRolled'],
    streetPermit:       ['SR3EStreet', 'permitRolled'],     // TODO 374 — Etiquette vs Availability +2, p.274
    streetFence:        ['SR3EStreet', 'fenceRolled'],      // TODO 374 — finding a fence, pp.237-238
    modRemoval:        ['SR3EItemMods', 'removalRolled'],
    modInstall:        ['SR3EItemMods', 'installRolled'],    // TODO 360 — a gunsmith installs an unlisted modification, CC p.79
    programWritten:    ['SR3EDeckDesigner', 'programWritten'],   // TODO 323 — Programming vs rating, MDF p.37 / Matrix p.79        // TODO 277 — a gunsmith takes a gas vent off, CC p.79-81
    tarPit:            ['SR3ETarIC', 'pitTested'],               // TODO 372 — SR3 p.229-230
    orthoProbe:        ['SR3EOrthoIC', 'onProbe'],               // TODO 404 — the Probe Test, SR3 p.228
    orthoScramble:     ['SR3EOrthoIC', 'onScramble'],            // TODO 404 — the Scramble Test, SR3 p.228
    orthoBomb:         ['SR3EOrthoIC', 'onBomb'],                // TODO 430 — the icon resists a data bomb / Pavlov IC, Matrix pp.103-104
    orthoScout:        ['SR3EOrthoIC', 'onScout'],               // TODO 430 — scout IC's probing Attack Test, Matrix p.104
    orthoPsycho:       ['SR3EOrthoIC', 'onPsycho'],              // TODO 430 — the Willpower Test against psychotropic IC, Matrix p.108
    orthoBrain:        ['SR3EOrthoIC', 'onBrain'],               // TODO 430 — cerebropathic IC's last shot at the brain, Matrix p.107
    orthoJackOut:      ['SR3EOrthoAsist', 'onJackOut'],           // TODO 441 — the jack-out test under black IC, SR3 p.230
    orthoWorm:         ['SR3EOrthoWorms', 'rolled'],              // TODO 441 — planting, infection and worm effects, Matrix pp.92-94
    orthoMpcp:         ['SR3EOrthoIC', 'onMpcp'],                // TODO 404 — ripper / blaster / sparky / black IC against the MPCP, SR3 pp.228-230
    hostRunTest:       ['SR3EHostRun', 'testRolled'],            // TODO 120 — Logon to System / Terminate Session, MDF p.17
    conjUncontrolled:  ['SR3EConjuring', 'uncontrolledRolled'],   // TODO 421 — an uncontrolled elemental's Force (6) Test, SR3 p.186
    ritualStep:        ['SR3ERitual', 'rolled'],
    ritualCentered:    ['SR3ERitual', 'centered'],               // TODO 640 — Centering before a ritual Sorcery Test or a member's Drain, MitS p.36
    ritualNoticed:     ['SR3ERitual', 'noticed'],                // TODO 640 — the target's / an observer's Perception Test, MitS p.37                  // TODO 369 — ritual sorcery's Linking / Sending / Sorcery Tests, MitS pp.36-38
    stimpatchDay:      ['SR3EInitiation', 'stimpatchRolled'],     // TODO 424 — a stimpatch day's Magic Test, MitS p.31
    initiationTest:    ['SR3EInitiationTests', 'rolled'],        // TODO 381 — ordeal and learning tests, MitS pp.58-70
  };

  static _registryFn([cls, fn] = [], what) {
    const owner = cls === 'SR3EActor' ? SR3EActor : game.sr3e?.[cls];
    if (typeof owner?.[fn] !== 'function') throw new Error(`SR3E | unknown ${what}`);
    return owner[fn].bind(owner);
  }

  /** Post an opposed result, by kind. */
  static postOpposedResult(kind, ctx, atkDice, defDice) {
    return SR3EActor._registryFn(SR3EActor.OPPOSED_RESULTS[kind], `opposed kind '${kind}'`)(ctx, atkDice, defDice);
  }

  /** Does this first wave leave dice to explode? Physical dice never do. */
  static opposedNeedsExplosion(dice, physicalDice = false) {
    return !physicalDice && (dice ?? []).some(d => d.needsExplosion);
  }

  /**
   * Record one side's final dice. PURE — the GM handler applies the result to the message.
   * `force` (⚔ Resolve, GM) takes whatever dice each side has as final.
   * @returns {{record: object, complete: boolean, changed: boolean}}
   */
  static settleOpposed(record, side, dice, { force = false } = {}) {
    const r = foundry.utils?.deepClone ? foundry.utils.deepClone(record) : JSON.parse(JSON.stringify(record));
    if (!r || r.resolved) return { record: r, complete: false, changed: false };
    let changed = false;
    if (side === 'atk' || side === 'def') {
      if (!r[side].done) { r[side] = { dice: dice ?? r[side].dice, done: true }; changed = true; }
    }
    const complete = force || (r.atk.done && r.def.done);
    if (complete) { r.resolved = true; changed = true; }
    return { record: r, complete, changed };
  }

  /** The ⏳ card's body, from the record. */
  static _opposedPendingHtml(record) {
    const side = (s, name) => {
      const hits = (record[s].dice ?? []).filter(d => d.success).length;
      return `<div style="font-size:12px">${name}: <strong>${hits}</strong> success${hits !== 1 ? 'es' : ''}
        ${record[s].done ? '✔ final' : '<span style="color:var(--sr-gold)">💥 explosions still to roll</span>'}</div>`;
    };
    if (record.resolved) {
      return `<div class="sr-roll-card"><div class="sr-roll-header">⚔ Opposed roll — resolved</div>
        ${side('atk', record.atkName)}${side('def', record.defName)}</div>`;
    }
    return `<div class="sr-roll-card">
      <div class="sr-roll-header">⏳ Waiting on explosions — the result posts when both sides are final</div>
      ${side('atk', record.atkName)}${side('def', record.defName)}
      <div style="font-size:11px;color:var(--sr-muted);margin-top:4px">At TN 7+ a 6 is not yet a success (SR3 p.38) — roll the 💥 on each card.</div>
      <div class="sr-soak-action"><button class="sr-opposed-resolve-btn">⚔ Resolve with the dice as they stand (GM)</button></div>
    </div>`;
  }

  /**
   * Called by each resolver after rolling the first waves. Returns `null` when nothing
   * explodes (post the result now), else the per-side references to put on the wave cards.
   */
  static async _openOpposed(kind, ctx, atkDice, defDice, { atkName, defName, physicalDice = false } = {}) {
    const atkNeeds = SR3EActor.opposedNeedsExplosion(atkDice, physicalDice);
    const defNeeds = SR3EActor.opposedNeedsExplosion(defDice, physicalDice);
    if (!atkNeeds && !defNeeds) return null;
    const record = {
      kind, ctx, atkName: atkName ?? 'Attacker', defName: defName ?? 'Defender', resolved: false,
      atk: { dice: atkDice, done: !atkNeeds },
      def: { dice: defDice, done: !defNeeds },
    };
    const msg = await ChatMessage.create({
      content: SR3EActor._opposedPendingHtml(record),
      style:   CONST.CHAT_MESSAGE_STYLES.OTHER,
      flags:   { The2ndChumming3e: { opposed: record } },
    });
    return { atk: { messageId: msg.id, side: 'atk' }, def: { messageId: msg.id, side: 'def' } };
  }

  /** A side's last wave landed — report it (through the GM, who owns the write). */
  static async _settleOpposedSide(opposed, dice, { force = false } = {}) {
    if (!opposed?.messageId) return;
    try {
      await game.sr3e.SR3EQuery.asGM('sr3e.opposed.settle',
        { messageId: opposed.messageId, side: opposed.side ?? null, dice, force });
    } catch (err) {
      console.error('SR3E | opposed.settle failed', err);
      ui.notifications?.error('SR3E: could not reach the GM to finish the opposed roll — the GM can use ⚔ Resolve on the ⏳ card.');
    }
  }

  /* ------------------------------------------------------------------ */
  /*  Every explosion is interactive — the resolvers that rolled silently */
  /* ------------------------------------------------------------------ */

  /*
   * MIJI, Orthodox Matrix, fooling a ward and a spirit resisting banishment rolled their explosions
   * in a silent loop (`_resolveRoll`) and went straight on to the next step. The dice were right;
   * nobody got to roll them, and the next dialog or card arrived before anyone saw a 6. The
   * maintainer (2026-09-14): "all explosions should be interactive, we should wait for dice
   * explosions to finish before queing up other things."
   *
   * Two shapes, both built on the F4 machinery above:
   *   · `rollOpposedPair` — two rolls compared. The ⏳ card holds both; the result posts when both
   *     sides' 💥 are done (through the GM, since the sides are rolled on different clients).
   *   · `rollThen` — one roll, then a step (a result card, a dialog). The step runs on the client
   *     that rolls the last wave — the roller's own, since 💥 is gated to the actor's owner.
   * Nothing to explode → exactly the old behaviour, no extra cards. A side with dice to explode
   * gets an ordinary wave card to click.
   */

  /** A finished roll, in the shape the silent resolvers returned. */
  static diceResult(dice) {
    const d = dice ?? [];
    return { successes: d.filter(x => x.success).length, ones: d.filter(x => x.isOne).length, dice: d };
  }

  /** The first wave, with the same clamps `_resolveRoll` applied (1 die, TN 2). */
  static _firstWave(actor, pool, tn) {
    const p = Math.max(1, pool | 0), t = Math.max(2, tn | 0);
    return { pool: p, tn: t, dice: actor._rollWave(p, t, true) };
  }

  /** `_firstWave` for a roll this player makes: typed or rolled. Null when the window is cancelled. */
  static async _firstSide({ actor, pool, tn, label }, physical) {
    const p = Math.max(1, pool | 0), t = Math.max(2, tn | 0);
    const roll = await SR3EActor.firstDice(actor, p, t, { label, physical });
    return roll && { pool: p, tn: t, dice: roll.dice };
  }

  /** A wave card for a first wave that still has dice to explode. */
  static async _postSideWave(actor, roll, label, extra = {}) {
    const ones = roll.dice.filter(d => d.isOne).length;
    await actor._postWaveCard({
      actorId: actorRef(actor), label, tn: roll.tn, pool: roll.pool, wave: 0,
      dice: roll.dice, ones, glitch: SR3EActor.isRuleOfOne(ones, roll.pool),
      isWeaponRoll: false, ...extra,
    });
  }

  /**
   * Two rolls compared. `atk`/`def` = `{ actor, pool, tn, label, name? }`.
   * The result posts now when nothing explodes, else once both sides' explosions are rolled.
   */
  static async rollOpposedPair(kind, ctx, atk, def) {
    const physical = SR3EActor.physicalMode();
    const a = await SR3EActor._firstSide(atk, physical);
    if (!a) return false;
    const d = await SR3EActor._firstSide(def, physical);
    if (!d) return false;
    RollClicks.rolled();
    const opposed = await SR3EActor._openOpposed(kind, ctx, a.dice, d.dice,
      { atkName: atk.name ?? atk.actor.name, defName: def.name ?? def.actor.name, physicalDice: physical });
    if (!opposed) return SR3EActor.postOpposedResult(kind, ctx, a.dice, d.dice);
    // Only a side with dice to explode needs a card to click; the other's dice are on the ⏳ card.
    if (SR3EActor.opposedNeedsExplosion(a.dice)) await SR3EActor._postSideWave(atk.actor, a, atk.label, { opposed: opposed.atk });
    if (SR3EActor.opposedNeedsExplosion(d.dice)) await SR3EActor._postSideWave(def.actor, d, def.label, { opposed: opposed.def });
  }

  /**
   * One roll, then `followUp` = `{ kind, ctx }` (see FOLLOW_UPS) with its result — now when
   * nothing explodes, else after the last 💥 (`_postWaveCard` runs it once the wave card is posted).
   */
  static async rollThen(actor, pool, tn, { label, followUp }) {
    const r = await SR3EActor._firstSide({ actor, pool, tn, label }, SR3EActor.physicalMode());
    if (!r) return false;
    RollClicks.rolled();
    if (!SR3EActor.opposedNeedsExplosion(r.dice)) return SR3EActor.runFollowUp(followUp, r.dice);
    await SR3EActor._postSideWave(actor, r, label, { followUp });
  }

  static runFollowUp(followUp, dice) {
    return SR3EActor._registryFn(SR3EActor.FOLLOW_UPS[followUp?.kind], `follow-up '${followUp?.kind}'`)(
      followUp.ctx, SR3EActor.diceResult(dice));
  }

  /**
   * Change Position · SR3 p.106 (TODO 373): a Simple Action to stand up or lie down. A wounded character
   * standing up makes a Willpower (2) Test with injury modifiers on the TN; the success is offered, not
   * applied. Lying down, or standing unhurt, needs no test.
   */
  static async changePosition(actor) {
    if (!actor) return;
    const down = actor.statuses?.has('prone') === true;
    const change = Movement.positionChange(down, actor.system);
    game.sr3e.SR3EActionLedger?.begin(actor);
    await game.sr3e.SR3EActionLedger?.charge(actor, 'changePosition', change.standing ? 'Stand up' : 'Go prone');
    if (!change.test) {
      await actor.toggleStatusEffect('prone', { active: !change.standing });
      return;
    }
    const tn = change.tn + SR3EActor.woundTN(actor) + SR3EActor.standingTN(actor);
    const will = actor.system.attributes?.willpower?.value ?? actor.system.attributes?.willpower?.base ?? 1;
    await SR3EActor.rollThen(actor, will, tn, {
      label: `🧍 ${actor.name} — Stand up, Willpower (${tn})`,
      followUp: { kind: 'standUp', ctx: { actorId: actorRef(actor), tn } },
    });
  }

  /**
   * Athletics (Running) · SR3 p.108 (TODO 390): a Complex Action (Use Skill); each success against TN 4 adds 1 to the
   * character's effective Quickness for that Combat Phase. The card states the new rates — the declaration and the
   * metres stay the player's; nothing is written. Without the skill the test defaults to Body (+4 TN, p.99).
   */
  static async sprint(actor) {
    if (!actor) return;
    const sk = actor.items.find(i => i.type === 'skill' && /athletics/i.test(i.system?.skillName || i.name));
    const rated = (Number(sk?.system?.rating) || 0) > 0;
    const body = actor.system.attributes?.body?.value ?? actor.system.attributes?.body?.base ?? 1;
    const spec = rated ? SkillRules.specBonus(sk.system, /running/i) : 0;
    const pool = Math.max(1, rated ? sk.system.rating + spec : body);
    const tn = Movement.SPRINT_TN + (rated ? 0 : 4) + SR3EActor.woundTN(actor) + SR3EActor.standingTN(actor);
    game.sr3e.SR3EActionLedger?.begin(actor);
    await game.sr3e.SR3EActionLedger?.charge(actor, 'useSkill', 'Athletics (Running)');
    await SR3EActor.rollThen(actor, pool, tn, {
      label: `🏃 ${actor.name} — Athletics (Running), TN ${tn}${rated ? '' : ' (defaulting to Body)'}`,
      followUp: { kind: 'sprint', ctx: { actorId: actorRef(actor), tn, how: rated ? '' : ' (defaulting to Body)' } },
    });
  }

  static async _sprintRolled(ctx, res) {
    const actor = actorFrom(ctx.actorId);
    if (!actor) return;
    const q = actor.system.attributes?.quickness?.value ?? actor.system.attributes?.quickness?.base ?? 0;
    const passes = Movement.passCount(game.combat?.flags?.The2ndChumming3e?.queue);
    const r = Movement.sprint({ successes: res?.successes ?? 0, quickness: q, metatype: actor.system.metatype ?? actor.system.race, passes });
    await ChatMessage.create({
      speaker: ChatMessage.getSpeaker({ actor }),
      content: `<div class="sr-roll-card">
        <div class="sr-roll-header">🏃 ${actor.name} — Athletics (Running), TN ${ctx.tn}${ctx.how ?? ''}</div>
        <div class="sr-roll-result">${res?.successes ?? 0} success${res?.successes === 1 ? '' : 'es'} vs ${ctx.tn}:
          ${r.boost ? `Quickness +${r.boost} for this Combat Phase (${r.quickness}).` : 'no extra Quickness.'}
          Walk ${r.walk} m, run ${r.run} m a turn${passes > 1 ? ` — ${r.perPassWalk} / ${r.perPassRun} m a pass` : ''} (SR3 p.108).</div>
        <div style="font-size:11px;color:var(--sr-muted)">Stated, not applied — the sheet's rates stay at your own Quickness.</div>
      </div>`,
      style: CONST.CHAT_MESSAGE_STYLES.OTHER,
    });
  }

  /**
   * Interception · SR3 p.108 (TODO 390): this character is opposed by a free melee attack at TN 4 against a passer
   * taken as in Full Defense. Pick the passer; the weapon is the one ready, else bare hands (Unarmed).
   */
  static async intercept(actor) {
    if (!actor) return;
    const SR3EItem = game.sr3e.SR3EItem;
    const weapon = ReadyWeapon.interceptWeapon([...actor.items], actor.system.equippedMelee)
      ?? SR3EItem._getEquippedMelee(actor) ?? SR3EItem._unarmedWeapon(actor);
    await SR3EItem.rollMeleeAttack(actor, weapon, { intercept: true });
  }

  static async _standUpRolled(ctx, res) {
    const actor = actorFrom(ctx.actorId);
    if (!actor) return;
    const ok = (res?.successes ?? 0) > 0;
    const pay = JSON.stringify({ actorId: actorRef(actor) }).replace(/'/g, '&#39;');
    await ChatMessage.create({
      speaker: ChatMessage.getSpeaker({ actor }),
      content: `<div class="sr-roll-card">
        <div class="sr-roll-header">🧍 ${actor.name} — Stand up</div>
        <div class="sr-roll-result" style="color:var(${ok ? '--sr-green' : '--sr-red'})">${res?.successes ?? 0} success${res?.successes === 1 ? '' : 'es'} vs ${ctx.tn} —
          ${ok ? 'on their feet.' : 'still down (SR3 p.106).'}</div>
        ${ok ? `<div class="sr-soak-action"><button type="button" class="sr-stand-btn" data-payload='${pay}'>🧍 Clear Prone</button></div>` : ''}
      </div>`,
      style: CONST.CHAT_MESSAGE_STYLES.OTHER,
    });
  }

  /**
   * Banishing's outcome, once the spirit's resistance is final — the banisher's hits against the
   * spirit's (Force dice vs the banisher's effective Magic). Writes the Force / Magic-loss flag and
   * returns the card body. Inline on the banisher's wave card when nothing exploded.
   */
  static async _banishOutcomeHtml(bc, spiritRes) {
    const banisher     = actorFrom(bc.banisherActorId);
    const spirit       = actorFrom(bc.spiritActorId);
    const banisherName = banisher?.name ?? 'Banisher';
    const spiritName   = spirit?.name   ?? bc.spiritLabel;
    const successes    = bc.banisherHits ?? 0;
    const spiritForce  = bc.spiritForce;
    const spiritHits   = spiritRes.successes;
    const net          = successes - spiritHits;

    let outcomeHtml;
    if (net > 0) {
      // Banisher wins — reduce spirit's Force
      // An insect spirit's Force counts double for banishing only (MitS p.128): its real Force is what is saved, with the odd point kept.
      const { force: newForce, left } = InsectSpirits.banished(spiritForce, net, bc.doubled === true);
      if (spirit) await game.sr3e.SR3EQuery.setActor(spirit, { 'flags.The2ndChumming3e.force': newForce, ...(bc.doubled ? { 'flags.The2ndChumming3e.banishLeft': left } : {}) });
      if (newForce === 0) {
        outcomeHtml = `<div class="sr-staging-result" style="color:var(--sr-green)">
          💀 <strong>${spiritName}</strong> is destroyed — Force reduced to 0.
          Remove it from the tracker when ready.
        </div>`;
      } else {
        outcomeHtml = `<div class="sr-staging-result" style="color:var(--sr-green)">
          🌀 <strong>${banisherName}</strong> wins by ${net} — ${spiritName}'s Force reduced to <strong>${newForce}</strong>.
        </div>
        <div style="font-size:11px;color:var(--sr-muted);margin-top:4px">
          ⚔ Both locked in magical combat until <strong>${banisherName}'s</strong> next Combat Phase.
        </div>`;
      }
    } else if (net < 0) {
      // Spirit wins — temporary Magic loss for banisher
      const magicLost = Math.abs(net);
      const prev      = banisher ? (banisher.getFlag('The2ndChumming3e', 'tempMagicLoss') ?? 0) : 0;
      if (banisher) await game.sr3e.SR3EQuery.setActor(banisher, { 'flags.The2ndChumming3e.tempMagicLoss': prev + magicLost });   // the spirit's side may be the one clicking
      outcomeHtml = `<div class="sr-staging-result" style="color:var(--sr-red)">
        🌀 <strong>${spiritName}</strong> wins by ${magicLost} — ${banisherName}'s Magic is reduced by ${magicLost} (now ${Math.max(0, bc.effectiveMagic - magicLost)}); it comes back at 1 point an hour (SR3 p.189).
        ${Math.max(0, bc.effectiveMagic - magicLost) === 0
          ? `<br><strong>⚠ Magic reached 0 — ${banisherName} takes Deadly Stun damage, passes out. Spirit goes free. Disrupted in astral combat: check for Magic Loss (SR3 p.176).</strong>
             ${banisher ? MagicLoss.buttonHtml('disruption', actorRef(banisher)) : ''}`
          : ''}
      </div>
      <div style="font-size:11px;color:var(--sr-muted);margin-top:4px">
        ⚔ Both locked in magical combat until <strong>${spiritName}'s</strong> next Combat Phase.
      </div>`;
    } else {
      // Tie
      outcomeHtml = `<div class="sr-staging-result" style="color:var(--sr-muted)">
        🌀 Tie — no change. Contest may continue.
      </div>
      <div style="font-size:11px;color:var(--sr-muted);margin-top:4px">
        ⚔ Both locked in magical combat. Winner decides whether to continue.
      </div>`;
    }

    return `
      <div class="sr-staging-result" style="font-size:12px;color:var(--sr-muted);margin-bottom:4px">
        ${banisherName}: <strong>${successes}</strong> hit${successes !== 1 ? 's' : ''} &nbsp;|&nbsp;
        ${spiritName} resists (${spiritForce}d vs TN ${bc.effectiveMagic}): <strong>${spiritHits}</strong> hit${spiritHits !== 1 ? 's' : ''}
      </div>
      ${outcomeHtml}`;
  }

  /** The spirit's resistance exploded — its outcome as a card of its own, below its last wave. */
  static async _postBanishFollowUp(bc, spiritRes) {
    await ChatMessage.create({
      content: `<div class="sr-roll-card"><div class="sr-roll-header">🌀 Banishing — result</div>
        ${await SR3EActor._banishOutcomeHtml(bc, spiritRes)}</div>`,
      style: CONST.CHAT_MESSAGE_STYLES.OTHER,
    });
  }

  /* ------------------------------------------------------------------ */
  /*  Ramming damage resolution                                           */
  /* ------------------------------------------------------------------ */

  /**
   * A ram's collision damage · *SR3 p.143*, worked on p.147 — 0.6.3 rules check.
   *
   * > "To determine the Power of the Damage Code, calculate the difference in speed between the two
   * > vehicles; then divide the result by 10 and round that number up … The attacker reduces the Power
   * > of the collision damage by his vehicle's Body Rating, multiplied by the number of successes on his
   * > test. For the Damage Level, use the level corresponding to the difference in speed"
   *
   * p.147: Rigger X's 5 successes × Body 3 take 15S to "2S" — *"Target numbers cannot be reduced below
   * 2"*. ⚠ The rammer's POWER drops; its LEVEL does not (until 0.6.3 the code staged the level down
   * one per two successes and kept the full Power). ⚠ The target's code is never reduced.
   *
   * @returns {{ power:number, level:'L'|'M'|'S'|'D', rammerPower:number }}
   */
  static ramCollision({ speedDiff = 0, successes = 0, rammerBody = 0 } = {}) {
    // The rule lives in scripts/data/collisions.mjs; the Impact Damage Levels Table stays in
    // `crashDamage` (TODO 189 — this used to carry its own copy of the level bands).
    const r = Collisions.vehicle({ speedDiff: Math.abs(Number(speedDiff) || 0),
      ram: { successes, body: rammerBody }, table: SR3EActor.crashDamage });
    return { power: r.power, level: r.level, rammerPower: r.first.power };
  }

  static _buildRamDamageHtml(successes, ctx) {
    // A person or a barrier, from the 💥 Collision tool or the Chase Scene's Ramming dialog (TODO 189).
    if (ctx.collision) return game.sr3e.SR3ECollision.cardHtml(ctx.collision, { successes });
    // An ACCIDENT between two vehicles: no Ramming Test, so there is nothing to miss, and the caller sets
    // `attackerBody: 0` so nobody's Power is reduced (TODO 189, the maintainer's ruling).
    const accident = ctx.accident === true;
    if (accident) successes = Math.max(1, successes);
    // p.143: "If the test succeeds, the vehicle collides with the target."
    if (!(successes > 0)) {
      return `<div class="sr-staging-result sr-soak-blocked">💨 No successes — the ram misses (SR3 p.143).</div>`;
    }
    // speeds in m/turn; standard SR3 impact table in m/turn
    const speedDiff = ctx.speedDiff ?? Math.abs((ctx.attackerSpeed ?? 0) - (ctx.defenderSpeed ?? 0));
    const { power, level: baseLevel, rammerPower } = SR3EActor.ramCollision({ speedDiff, successes, rammerBody: ctx.attackerBody ?? 0 });

    const _ctx = (soakPool, power, level, isAtk) => JSON.stringify({
      vehicleActorId:    isAtk ? ctx.attackerVehicleActorId : ctx.defenderVehicleActorId,
      vehicleName:       isAtk ? ctx.attackerVehicleName    : ctx.defenderVehicleName,
      driverActorId:     isAtk ? ctx.attackerDriverActorId  : ctx.defenderDriverActorId,
      soakPool,
      power,
      level,
      passengerActorIds: isAtk ? (ctx.attackerPassengerActorIds ?? []) : (ctx.defenderPassengerActorIds ?? []),
      // p.143 / p.147: a vehicle that takes damage in a ram makes a Crash Test — offered on the soak result.
      offerCrash:        true,
    }).replace(/'/g, '&#39;');

    let html = `
      <div class="sr-staging-result">
        💥 Speed difference: ${Math.round(speedDiff * 1.2)} km/h (${speedDiff.toFixed(1)} m/turn) → Base damage: <strong>${power}${baseLevel} Physical</strong>
      </div>
      <div class="sr-staging-result">
        ${accident
          ? `Accident, not a ram: neither vehicle's Power is reduced (the book gives only the ram; the maintainer's ruling)`
          : `Rammer: ${successes} success${successes !== 1 ? 'es' : ''} × Body ${ctx.attackerBody ?? 0} off the Power → <strong>${rammerPower}${baseLevel} Physical</strong> (TN floor 2, SR3 p.143)`}
      </div>`;

    html += `
      <div class="sr-soak-action">
        <button class="sr-ram-vehicle-soak-btn" data-payload='${_ctx(ctx.attackerSoakPool ?? 4, rammerPower, baseLevel, true)}'>
          🚗 ${ctx.attackerVehicleName}: Soak Damage (${rammerPower}${baseLevel}, TN ${Math.max(2, rammerPower)})
        </button>
      </div>`;

    html += `
      <div class="sr-soak-action">
        <button class="sr-ram-vehicle-soak-btn" data-payload='${_ctx(ctx.defenderSoakPool ?? 4, power, baseLevel, false)}'>
          🚗 ${ctx.defenderVehicleName}: Soak Damage (${power}${baseLevel}, TN ${power})
        </button>
      </div>`;

    return html;
  }

  /**
   * Effective armour against flechette rounds · *SR3 p.116*
   *
   * > "Against armored targets, flechette rounds fare less well. For the target's Armor
   * > Rating, use either **double its Impact Armor Rating** or its **normal Ballistic Armor
   * > Rating**, whichever is higher."
   *
   * So it is `max(impact × 2, ballistic)` — the doubling applies to **Impact only**, and
   * Ballistic competes with the result at its normal value.
   *
   * ⚠ **This was `max(ballistic, impact) × 2` until 2026-08-30**, which doubles the wrong
   * number and then doubles it anyway. Against ballistic 8 / impact 2 the book gives
   * `max(4, 8) = 8`; the old reading gave `8 × 2 = 16`, exactly twice the armour, making
   * flechette useless against precisely the armour it is supposed to be merely poor against.
   * The two agree only when Impact is the higher of the two, which is why it survived — that
   * is the common case for the light armour flechette is usually fired at.
   *
   * *"Dermal armor negates the Damage Level increase of flechette ammunition"* is the
   * unarmoured case, so it lives in `flechetteRaisesLevel`, not here.
   */
  static flechetteArmor({ ballistic = 0, impact = 0 } = {}) {
    return Math.max(Math.max(0, impact) * 2, Math.max(0, ballistic));
  }

  /**
   * Armour against an Elemental Manipulation spell · *SR3 p.196*
   *
   * > "Impact Armor protects against damage from elemental manipulations, but at only half its
   * > normal rating (round down)."
   *
   * ⚠ **Impact, not Ballistic** — a Fireball is not a bullet. The ranged soak card defaults to
   *   Ballistic, and elemental spells now reach it through the ranged flow, so this is the rule most
   *   likely to be lost by accident. Mutant: `elemental-halves-ballistic`.
   * ⚠ **Halved, and rounded DOWN** — Impact 5 protects as 2. Mutant: `elemental-full-impact`.
   * ⚠ **Mystic Armor is halved with it** (the maintainer, 2026-09-22): p.170 makes it *"Impact
   *   Armor, cumulative with any worn Impact Armor"*, so the caller passes the combined figure.
   *
   * `ballistic` is taken only so a mutant reading the wrong rating can be expressed and killed.
   */
  static elementalImpact({ ballistic: _ballistic = 0, impact = 0 } = {}) {
    return Math.floor(Math.max(0, Number(impact) || 0) / 2);
  }

  /**
   * VEHICLE DAMAGE MODIFIERS TABLE · *SR3 p.145*
   *
   * | Damage Level | Target Number | Initiative Penalty | Speed Rating Reduction |
   * |---|---|---|---|
   * | Light    | +1 | −1 | No reduction |
   * | Moderate | +2 | −2 | 25 percent |
   * | Serious  | +3 | −3 | 50 percent |
   *
   * > "The damage modifier to the target number applies to ALL TESTS THAT INVOLVE THE VEHICLE.
   * > The Initiative penalty reduces Initiative results generated for the vehicle's driver. The
   * > Speed Rating Reduction reduces the vehicle's Speed Rating."
   *
   * ⚠ **Three rows only.** Destroyed is not a row — a destroyed vehicle is not being driven,
   * and the Impact Damage Levels Table's "Destroyed (D)" is its own outcome rather than a
   * damage level carrying modifiers.
   * ⚠ **The TN modifier applies to every test involving the vehicle**, not only to Driving —
   * Gunnery from a damaged vehicle is affected too. Only the Driving Test consumes it today,
   * so the rest is the GM's to apply; that is why this returns the numbers rather than
   * folding them into a roll.
   * ⚠ **Speed reduction also caps maximum speed**, because *"the vehicle's maximum speed is
   * equal to its Speed Rating multiplied by 1.5"*, and the reduction applies before that.
   *
   * @param {string} level  'L' | 'M' | 'S' (case-insensitive), or a box count via
   *                        `SR3EActor.vehicleDamageLevel`
   * @returns {{tn:number, initiative:number, speedReduction:number}} — `speedReduction` is a
   *          FRACTION (0, 0.25, 0.5), not a percentage.
   */
  static vehicleDamageModifiers(level) {
    const L = String(level ?? '').trim().toUpperCase();
    switch (L) {
      case 'L': return { tn: 1, initiative: -1, speedReduction: 0    };
      case 'M': return { tn: 2, initiative: -2, speedReduction: 0.25 };
      case 'S': return { tn: 3, initiative: -3, speedReduction: 0.5  };
      default:  return { tn: 0, initiative:  0, speedReduction: 0    };
    }
  }

  /** A vehicle's damage level from its filled boxes: ten boxes whatever the Body · SR3 p.145 (`data/vehicle-damage.mjs`). */
  static vehicleDamageLevel(boxes) { return VehicleDamage.level(boxes); }

  /**
   * Crash / impact damage from speed · *SR3 p.145, p.147*
   *
   * > "The Power of a crash is equal to the vehicle's speed divided by 10 and rounded up"
   * > (p.145)
   *
   * **IMPACT DAMAGE LEVELS TABLE** (p.147), in metres per Combat Turn:
   *
   * | Speed | Level |
   * |---|---|
   * | 1–20 | Light |
   * | 21–60 | Moderate |
   * | 61–200 | Serious |
   * | 201+ | Destroyed |
   *
   * ⚠ **The unit is METRES PER COMBAT TURN, not km/h.** Everything in the chase layer stores
   * speed as `km/h ÷ 1.2`, and this reads it directly — so a dialog that collects km/h and
   * passes it through overstates every crash by about 20%. The field is named `speedKmct` for
   * that reason.
   *
   * ⚠ **Power floors at 1.** A vehicle barely moving still hits something; a Power of 0 would
   * make the Damage Resistance Test automatic.
   *
   * ⚠ Pure and separated from the card so it can be tested — it was inline, and the whole
   * crash path had no coverage of any kind. See `tests/tables.test.mjs`.
   */
  static crashDamage(speedMetresPerTurn) {
    const speed = Math.max(0, Number(speedMetresPerTurn) || 0);
    const power = Math.max(1, Math.ceil(speed / 10));
    const level = speed >= 201 ? 'D' : speed >= 61 ? 'S' : speed >= 21 ? 'M' : 'L';
    return { power, level };
  }

  /**
   * The Crash Test's speed modifier · *SR3 p.148, Crash Test Modifiers Table* · TODO 106.
   *
   * | Vehicle Speed | Modifier |
   * |---|---|
   * | Less than driver's Reaction × 20 | 0 |
   * | Less than Reaction × 30 | +1 |
   * | Less than Reaction × 40 | +2 |
   * | More than Reaction × 40 | +4 |
   *
   * Speed in **metres per Combat Turn** (the unit the rest of the vehicle rules use). The table
   * says "more than" ×40 for the last row; exactly ×40 is read with it, since it is not "less than".
   */
  static crashSpeedModifier(speedMetresPerTurn, reaction) {
    const s = Math.max(0, Number(speedMetresPerTurn) || 0);
    const r = Math.max(0, Number(reaction) || 0);
    if (s < r * 20) return 0;
    if (s < r * 30) return 1;
    if (s < r * 40) return 2;
    return 4;
  }

  /**
   * Crash damage from a speed in **km/h** — the unit a GM thinks in (TODO 74).
   *
   * ⚠ The Impact Damage Levels Table (p.147) reads **metres per Combat Turn**, stored across the
   * system as `km/h ÷ 1.2` (a 3-second turn). Feeding km/h straight to `crashDamage` overstates
   * every crash by ~20% and can push it a whole level: 70 km/h is 58 m/turn (Moderate), but
   * read raw it is 70 (Serious).
   * @returns {{ speedKmct: number, power: number, level: string }}
   */
  static crashDamageFromKmh(kmh) {
    const speedKmct = Math.max(0, Number(kmh) || 0) / 1.2;
    return { speedKmct, ...SR3EActor.crashDamage(speedKmct) };
  }

  static _buildCrashDamageHtml(ctx) {
    const speedKmct = ctx.speedKmct ?? 0;
    // The table's answer, unless the GM adjusted it in the standalone crash dialog (TODO 74).
    // Overrides, not a second table: the Chase Scene passes neither and gets the table.
    const table = SR3EActor.crashDamage(speedKmct);
    const power = Number.isFinite(ctx.power) ? ctx.power : table.power;
    const level = ['L', 'M', 'S', 'D'].includes(ctx.level) ? ctx.level : table.level;
    const adjusted = power !== table.power || level !== table.level;
    const soakCtx   = JSON.stringify({
      vehicleActorId:    ctx.vehicleActorId,
      vehicleName:       ctx.vehicleName,
      driverActorId:     ctx.driverActorId,
      soakPool:          ctx.vehicleBody ?? 4,
      power,
      level,
      passengerActorIds: ctx.passengerActorIds ?? [],
    }).replace(/'/g, '&#39;');

    return `
      <div class="sr-staging-result" style="color:#c94040;">
        💥 CRASH! ${ctx.vehicleName} has crashed — speed reduced to 0.
      </div>
      <div class="sr-staging-result">
        Impact at ${Math.round(speedKmct * 1.2)} km/h (${speedKmct.toFixed(1)} m per Combat Turn) → Damage: <strong>${power}${level} Physical</strong>
        ${adjusted ? `<span style="color:var(--sr-muted);font-size:11px"> — set by the GM; the table gives ${table.power}${table.level}</span>` : ''}
      </div>
      <div class="sr-soak-action">
        <button class="sr-ram-vehicle-soak-btn" data-payload='${soakCtx}'>
          🚗 ${ctx.vehicleName}: Soak Impact (${power}${level}, ${ctx.vehicleBody ?? 4} Body, TN ${power})
        </button>
      </div>`;
  }

  static _buildVehicleSoakResultHtml(successes, ctx) {
    const STAGES  = ['L', 'M', 'S', 'D'];
    let idx       = STAGES.indexOf(ctx.level);
    const origIdx = idx;
    let remaining = successes;
    while (remaining >= 2 && idx >= 0) { remaining -= 2; idx--; }

    let html = '';
    if (idx < 0) {
      html += `<div class="sr-soak-result sr-soak-blocked">🛡 ${ctx.vehicleName}: Damage completely soaked!</div>`;
    } else {
      const finalLevel = STAGES[idx];
      const unchanged  = idx === origIdx;
      const resultLine = unchanged
        ? `${successes} soak hit${successes !== 1 ? 's' : ''} — damage unchanged: <strong>${ctx.power}${finalLevel} Physical</strong>`
        : `${successes} soak hit${successes !== 1 ? 's' : ''} — <strong>${ctx.power}${ctx.level}</strong> staged down to <strong>${ctx.power}${finalLevel} Physical</strong>`;
      const vehBoxes = ({ L: 1, M: 3, S: 6, D: 10 })[finalLevel] ?? 1;
      const vehAssignPayload = JSON.stringify({ vehicleActorId: ctx.vehicleActorId, boxes: vehBoxes }).replace(/'/g, '&#39;');
      html += `
        <div class="sr-soak-result">🛡 ${ctx.vehicleName}: ${resultLine}</div>
        <div class="sr-soak-action">
          <button class="sr-assign-damage-btn" data-payload='${vehAssignPayload}'>
            🩸 Assign ${SR3EActor._woundName(finalLevel)} Wound to ${ctx.vehicleName}
          </button>
        </div>`;
    }

    /* Occupants · SR3 p.147 — *"If the vehicle takes damage, the driver and passengers must make
     * the same Damage Resistance Test as the vehicle. Apply all vehicle-related Damage Level
     * reductions before making these tests… the characters resist damage from an attack with a
     * Power equal to what the vehicle faced, but at the level of damage that the vehicle
     * actually took."*
     *
     * ⚠ **Ramming too, not just crashes.** The book's own worked example of this paragraph IS a
     * ramming (Cruiser #2's cops). Ramming used to hand passengers the ORIGINAL level, and still
     * made them roll after the vehicle had soaked the hit to nothing. TODO 74. */
    const resistLevel = idx >= 0 ? STAGES[idx] : null;
    /* A collision that damaged the vehicle calls for a Crash Test · SR3 p.143 (ramming), p.147 (*"Vehicle takes
     * damage during a ramming action"*) — TODO 189. Offered, never rolled for anyone: the GM reads the scene. */
    if (resistLevel && ctx.offerCrash && ctx.vehicleActorId) {
      html += `
        <div class="sr-soak-action">
          <button class="sr-crash-open-btn" data-vehicle-id="${ctx.vehicleActorId}">
            💥 ${ctx.vehicleName}: took damage — Crash Test (SR3 p.147)
          </button>
        </div>`;
    }
    const resistLabel = resistLevel ? `${ctx.power}${resistLevel}` : 'No damage';
    if (!resistLevel && (ctx.driverActorId || (ctx.passengerActorIds ?? []).length)) {
      html += `<div class="sr-soak-result" style="font-size:11px;color:var(--sr-muted)">
          The vehicle took no damage, so no one aboard does either (SR3 p.147).</div>`;
    }

    // Driver resists damage as a passenger would
    const driverActor = actorFrom(ctx.driverActorId);
    if (driverActor && resistLevel) {
      const body = driverActor.system?.attributes?.body?.value ?? driverActor.system?.attributes?.body?.base ?? 3;
      const dCtx = JSON.stringify({ passengerActorId: actorRef(driverActor), passengerName: driverActor.name, power: ctx.power, level: resistLevel, body, breakthrough: ctx.breakthrough === true || undefined }).replace(/'/g, '&#39;');
      html += `
        <div class="sr-soak-action">
          <button class="sr-ram-passenger-resist-btn" data-payload='${dCtx}'>
            🧑 ${driverActor.name} (Driver): Resist Damage (${resistLabel} before belt and armour, ${body} Body)
          </button>
        </div>`;
    }

    for (const pid of (ctx.passengerActorIds ?? [])) {
      const pActor = actorFrom(pid);
      if (!pActor || !resistLevel) continue;
      const body = pActor.system?.attributes?.body?.value ?? pActor.system?.attributes?.body?.base ?? 3;
      const pCtx = JSON.stringify({ passengerActorId: pid, passengerName: pActor.name, power: ctx.power, level: resistLevel, body, breakthrough: ctx.breakthrough === true || undefined }).replace(/'/g, '&#39;');
      html += `
        <div class="sr-soak-action">
          <button class="sr-ram-passenger-resist-btn" data-payload='${pCtx}'>
            🧑 ${pActor.name}: Resist Passenger Damage (${resistLabel} before belt and armour, ${body} Body)
          </button>
        </div>`;
    }

    return html;
  }

  static async handleRamVehicleSoak(btn, physicalDice = false) {
    const ctx       = JSON.parse(btn.dataset.payload);
    btn.disabled    = true;
    btn.textContent = '⏳ Posting…';
    const driverActor = actorFrom(ctx.driverActorId);
    const rollActor   = driverActor ?? actorFrom(ctx.vehicleActorId);
    if (!rollActor) { ui.notifications.warn('No driver/vehicle actor found for soak.'); return; }
    let   pool = ctx.soakPool ?? 4;
    const tn   = Math.max(2, ctx.power ?? 4);
    // Dice over the vehicle's Body are a rigger's Control Pool (p.149): spent, and cut to what is left (TODO 373).
    const body  = actorFrom(ctx.vehicleActorId)?.system?.attributes?.body?.base ?? 4;
    const extra = Math.max(0, pool - body);
    if (extra > 0 && (driverActor?.system?.derived?.controlPool ?? 0) > 0) {
      const spent = await driverActor.spendControlPool(extra);
      if (spent < extra) {
        pool -= extra - spent;
        ui.notifications.warn(`${driverActor.name}: only ${spent} of ${extra} Control Pool dice were left — rolling ${pool}.`);
      }
    }
    await rollActor.rollPool(pool, tn, `🛡 ${ctx.vehicleName}: Vehicle Soak`, {
      isVehicleSoakRoll:  true,
      vehicleSoakContext: ctx,
      physicalDice,
    });
  }

  /**
   * An occupant's damage in a collision, before their Body roll · SR3 p.147 · TODO 74.
   *
   * > *"If a character is wearing a seat belt or other safety restraint during the collision,
   * > stage down the damage by an additional level."*
   * > *"Only impact armor protects against crash damage."*
   *
   * The book's cops: 15S → belted 15M → armour vests (4/3, so Impact 3) → **12M**, resisted with
   * Body against **TN 12**. So a seat belt drops the LEVEL and impact armour drops the POWER —
   * two different axes, and Ballistic armour counts for nothing here.
   *
   * ⚠ A belt on Light damage stages it off the bottom: **no damage** (`level: null`), not Light.
   * ⚠ Power floors at 0 and the TN at 2 — *"Target numbers cannot be reduced below 2"*.
   * @returns {{ power: number, level: string|null, tn: number }}
   */
  static collisionPassengerDamage({ power = 0, level = 'L', impact = 0, belted = false, breakthrough = false } = {}) {
    const STAGES = ['L', 'M', 'S', 'D'];
    const p   = Math.max(0, Math.trunc(Number(power) || 0) - Math.max(0, Math.trunc(Number(impact) || 0)));
    /* Through a barrier · SR3 p.148 (TODO 189): *"passengers do not take damage if they are restrained by
     * some kind of safety gear. If they are not restrained, but the vehicle breaks through, they make a
     * standard Damage Resistance Test as a passenger in a vehicle impact, but stage the Damage Level down
     * by one."* The belt is therefore ALL-or-nothing here (no damage), and it is the UNBELTED who stage
     * down — the reverse of a crash, where the belt takes one level off (p.147). */
    if (breakthrough) {
      if (belted) return { power: p, level: null, tn: Math.max(2, p) };
      const lower = STAGES.indexOf(level) - 1;
      return { power: p, level: lower >= 0 ? STAGES[lower] : null, tn: Math.max(2, p) };
    }
    const idx = STAGES.indexOf(level) - (belted ? 1 : 0);
    return { power: p, level: idx >= 0 ? STAGES[idx] : null, tn: Math.max(2, p) };
  }

  /**
   * Ask the occupant for what the collision card cannot know — their Body dice, their impact
   * armour, and whether they were belted in (SR3 p.147). Opened BEFORE the button is claimed, so
   * cancelling leaves it usable. Impact armour starts from worn + implant armour
   * (`armorRatings`); everything is editable.
   * @returns {Promise<{body:number, impact:number, belted:boolean}|null>}
   */
  static async promptCollisionResist(ctx) {
    const pActor = actorFrom(ctx.passengerActorId);
    if (!pActor) { ui.notifications.warn('Passenger actor not found.'); return null; }
    const body   = pActor.system?.attributes?.body?.value ?? pActor.system?.attributes?.body?.base ?? ctx.body ?? 3;
    const impact = SR3EActor.armorRatings(pActor).impact;
    const esc    = s => foundry.utils.escapeHTML(String(s ?? ''));
    let out = null;
    await foundry.applications.api.DialogV2.wait({
      window: { title: `${pActor.name} — Resist Collision Damage` },
      content: `
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:6px 12px;padding:4px 0;font-size:12px">
          <div style="grid-column:1/-1;color:var(--sr-muted)">
            The vehicle took <strong>${ctx.power}${ctx.level}</strong>; ${esc(pActor.name)} resists the same.
          </div>
          <label style="display:flex;flex-direction:column;gap:3px">Body dice
            <input id="cp-body" type="number" value="${body}" min="0" max="30"/></label>
          <label style="display:flex;flex-direction:column;gap:3px"
                 title="Only impact armour protects against crash damage (SR3 p.147). Worn + implant armour.">Impact armour
            <input id="cp-impact" type="number" value="${impact}" min="0" max="30"/></label>
          <label style="grid-column:1/-1;display:flex;align-items:center;gap:6px;cursor:pointer">
            <input id="cp-belt" type="checkbox"/> ${ctx.breakthrough
              ? 'Seat belt or other restraint — none through a barrier (p.148); unrestrained stage down one level'
              : 'Seat belt or other restraint — stage down one level'}</label>
          <div id="cp-out" style="grid-column:1/-1;color:var(--sr-gold)"></div>
        </div>`,
      render: (_e, dialog) => {
        const el  = dialog.element;
        const show = () => {
          const r = SR3EActor.collisionPassengerDamage({
            power: ctx.power, level: ctx.level,
            impact: el.querySelector('#cp-impact').value, belted: el.querySelector('#cp-belt').checked,
            breakthrough: ctx.breakthrough === true });
          el.querySelector('#cp-out').textContent = r.level
            ? `→ resist ${r.power}${r.level} with Body against TN ${r.tn}`
            : (ctx.breakthrough ? '→ no damage: restrained passengers are unhurt when the vehicle breaks through (p.148)'
                                : '→ no damage: the belt stages Light damage away entirely');
        };
        el.querySelectorAll('input').forEach(i => { i.addEventListener('input', show); i.addEventListener('change', show); });
        show();
      },
      buttons: [
        { label: '🎲 Resist', action: 'ok', default: true, callback: (_e, _b, d) => {
          const el = d.element;
          out = { body:   Math.max(0, parseInt(el.querySelector('#cp-body').value) || 0),
                  impact: Math.max(0, parseInt(el.querySelector('#cp-impact').value) || 0),
                  belted: el.querySelector('#cp-belt').checked };
        } },
        { label: 'Cancel', action: 'cancel' },
      ],
    });
    return out;
  }

  static async handleRamPassengerResist(btn, physicalDice = false, choice = null) {
    const ctx    = JSON.parse(btn.dataset.payload);
    btn.disabled    = true;
    btn.textContent = '⏳ Rolling…';
    const pActor = actorFrom(ctx.passengerActorId);
    if (!pActor) { ui.notifications.warn('Passenger actor not found.'); return; }
    const c = choice ?? { body: ctx.body ?? 3, impact: 0, belted: false };
    const r = SR3EActor.collisionPassengerDamage({ power: ctx.power, level: ctx.level, impact: c.impact, belted: c.belted,
      breakthrough: ctx.breakthrough === true });
    const notes = [ctx.breakthrough ? (c.belted ? 'restrained — none through a barrier' : 'unrestrained through a barrier −1 level')
                                    : (c.belted ? 'seat belt −1 level' : ''),
                   c.impact ? `impact armour −${c.impact} Power` : '']
      .filter(Boolean).join(', ');

    if (!r.level) {
      await ChatMessage.create({
        speaker: ChatMessage.getSpeaker({ actor: pActor }),
        content: `<div class="sr-roll-card"><div class="sr-roll-header">🧑 ${pActor.name}: Collision</div>
          <div class="sr-soak-result sr-soak-blocked">🛡 No damage — ${ctx.power}${ctx.level}, ${notes} (SR3 p.147)</div></div>`,
      });
      return;
    }
    await pActor.rollPool(c.body, r.tn,
      `🧑 ${pActor.name}: Resist Collision Damage — ${r.power}${r.level}${notes ? ` (${notes})` : ''}`, {
        isSoakRoll:  true,
        // ⚠ `actorId` was missing, so the Assign Wound button this roll produces named
        // "Target" and pointed at no actor.
        soakPayload: { actorId: actorRef(pActor), stagedPower: r.power, stagedLevel: r.level, isStun: false },
        physicalDice,
      });
  }

  /* ------------------------------------------------------------------ */
  /*  🍀 Karma Pool — SR3 p.246 (rules: data/karma-uses.mjs)               */
  /* ------------------------------------------------------------------ */
  /*
   * The pool is a size (`karmaPool`) and a count spent since the GM's refresh (`karmaPoolSpent`).
   * SPENDING raises the count and comes back; BURNING lowers the size and never does. Every write
   * goes through `actor.update`, so the 📒 Ledger records it (a spend as "Pool spent", a burn as
   * "Karma Pool"). ⚠ Over-spending warns and is recorded, never refused.
   *
   * On a roll the pool is used two ways:
   *  - BEFORE: extra dice and Hooper-Nelson ride the roll options into `rollPool`.
   *  - AFTER: a roll made with "Hold for Karma" ticked stops at its final wave on a 🍀 card
   *    (`_postKarmaHoldCard`) — re-roll failures, avoid a disaster, buy successes — and resolves only
   *    on ✔ Done. ⚠ It holds BEFORE the final-wave branch because that branch has side effects
   *    (blast markers, dodge and soak cards); re-running it after a re-roll would post them twice.
   */

  /** Does this actor carry a Karma Pool at all? Characters and, since TODO 267, NPCs (SR3 p.248) do. */
  static hasKarmaPool(actor) { return actor?.system?.karmaPool !== undefined; }

  /**
   * Does this actor carry Good and Total Karma? NPCs do not (TODO 83). The sheet is shared, so without
   * this an NPC showed Good Karma, Award Karma… and Spend Karma…, and every write was dropped by the data
   * model while the notification said it was awarded (Karma audit, 2026-10-25).
   */
  static hasGoodKarma(actor) { return actor?.system?.karma !== undefined; }

  /** Spend `n` from the pool. Returns what was charged. */
  async spendKarmaPool(n, reason = '') {
    const k = Math.max(0, parseInt(n) || 0);
    if (!k || !SR3EActor.hasKarmaPool(this)) return 0;
    const r = KarmaPool.spend(this.system, k);
    if (r.over) ui.notifications.warn(`${this.name}: ${k} Karma Pool is more than the ${KarmaPool.available(this.system)} left — recorded anyway.`);
    await this.update({ 'system.karmaPoolSpent': r.update.karmaPoolSpent }, { ledgerReason: reason });
    // Cursed Karma (SRComp p.29, TODO 432): each point rolls a die; a 1 turns on him.
    if (this.system.derived?.edgeFlaw?.cursedKarma) await game.sr3e.SR3EEdgesFlaws.cursedKarma(this, k, reason);
    return k;
  }

  /** ⏳ Commit `points` of the pool to an extended action (SR3 p.248, TODO 232). Over-committing warns, never refuses. */
  async commitKarmaPool(label, points) {
    const k = Math.max(0, parseInt(points) || 0);
    if (!k || !SR3EActor.hasKarmaPool(this)) return 0;
    const r = KarmaPool.commit(this.system, { id: foundry.utils.randomID(), label, points: k });
    if (r.over) ui.notifications.warn(`${this.name}: ${k} Karma Pool is more than the ${KarmaPool.available(this.system)} left — recorded anyway.`);
    await this.update({ 'system.karmaPoolSpent': r.update.karmaPoolSpent, 'system.karmaPoolCommitments': r.update.karmaPoolCommitments },
      { ledgerReason: `Karma Pool committed to ${label || 'an extended action'} (SR3 p.248)` });
    return k;
  }

  /** ✔ The extended action is done: the pool may refresh again. */
  async completeKarmaCommitment(id) {
    await this.update({ 'system.karmaPoolCommitments': KarmaPool.complete(this.system, id).karmaPoolCommitments },
      { ledgerReason: 'Extended action completed — Karma Pool free to refresh' });
  }

  /** Burn `n` from the pool — gone for ever (p.246). Returns what was burned. */
  async burnKarmaPool(n, reason = '') {
    const k = Math.max(0, parseInt(n) || 0);
    if (!k || !SR3EActor.hasKarmaPool(this)) return 0;
    const r = KarmaPool.burn(this.system, k);
    if (r.over) ui.notifications.warn(`${this.name}: burning ${k} Karma Pool, more than the ${KarmaPool.available(this.system)} left — recorded anyway.`);
    await this.update({ 'system.karmaPool': r.update.karmaPool }, { ledgerReason: reason });
    return k;
  }

  /** The GM's refresh (p.246: "on an abstract basis, determined by the gamemaster"). */
  async refreshKarmaPool(reason = 'Karma Pool refreshed') {
    if (!SR3EActor.hasKarmaPool(this)) return;
    // ⏳ An extended action holds the pool (SR3 p.248, TODO 232): warn and ask — the GM may still refresh.
    const hold = KarmaPool.refreshHold(this.system);
    if (hold.held) {
      const ok = await foundry.applications.api.DialogV2.confirm({
        window: { title: `Karma Pool held — ${this.name}` },
        content: `<p>${foundry.utils.escapeHTML(this.name)}'s Karma Pool does not refresh until the extended action is completed: <strong>${hold.labels.map(foundry.utils.escapeHTML).join(', ')}</strong> (SR3 p.248).</p><p>Refresh anyway?</p>`,
      });
      if (!ok) return;
    }
    await this.update({ 'system.karmaPoolSpent': KarmaPool.refresh().karmaPoolSpent }, { ledgerReason: reason });
    // 🎲 Daredevil's point lasts one session (SRComp p.29): the refresh ends it — Pool -1 as a Ledger line, the box cleared.
    await game.sr3e?.SR3EEdgesFlaws?.endDaredevilSession(this, { why: 'Karma Pool refreshed' });
  }

  /**
   * The 🍀 row every roll-options dialog shows (p.246, p.248). `baseDice` caps the extra dice when
   * the dialog knows it; otherwise `rollPool` measures against the pool it is given. Empty for an
   * actor with no pool or nothing left — and nothing to show for Hooper-Nelson then either.
   */
  static karmaRollRow(actor, { baseDice = null } = {}) {
    if (!SR3EActor.hasKarmaPool(actor)) return '';
    const { size, available } = KarmaPool.state(actor.system);
    // A pool of 0 is one the GM never gave (an NPC's default, TODO 267) or one Hand of God emptied — nothing to say.
    if (size <= 0) return '';
    if (available <= 0) return `<div class="sr-karma-row" style="grid-column:1/-1;font-size:11px;color:var(--sr-muted)">🍀 Karma Pool: none left of ${size} — the GM refreshes it.</div>`;
    const cap = Number.isFinite(baseDice) ? KarmaPool.extraDiceCap(baseDice) : null;
    return `
      <div class="sr-karma-row" style="grid-column:1/-1;display:flex;flex-direction:column;gap:3px;margin-top:4px;padding:4px 6px;border:1px solid var(--sr-border);border-radius:var(--r);font-size:12px">
        <div>🍀 <strong>Karma Pool</strong>: ${available} left of ${size} <span style="color:var(--sr-muted);font-size:11px">(SR3 p.246)</span></div>
        <label><input type="checkbox" id="sr-karma"/> Hold the roll for Karma — re-roll failures, buy successes, avoid a disaster</label>
        <label title="1 die costs 1, 2 dice 3, 3 dice 6 — up to your skill, attribute or rating dice, not dice from other pools">
          Buy extra dice <input type="number" id="sr-karma-dice" value="0" min="0"${cap !== null ? ` max="${cap}"` : ''} style="width:44px"/>
          <span style="color:var(--sr-muted);font-size:11px">1 → 1, 2 → 3, 3 → 6${cap !== null ? `; at most ${cap}` : ''}</span>
        </label>
        <label title="The Hooper-Nelson rule, a GM's option (SR3 p.248): burn Karma Pool, one point per point of TN. Recommended only at TN 12+; never below 8.">
          Hooper-Nelson: burn <input type="number" id="sr-karma-hn" value="0" min="0" style="width:44px"/> to lower the TN
          <span style="color:var(--sr-muted);font-size:11px">GM's option · TN 12+ · not below 8 · burned for ever</span>
        </label>
      </div>`;
  }

  /**
   * The Initiate Astral Pool row for a roll dialog (MitS p.58). Offered only to an initiate with dice left who is
   * on the astral plane — perceiving (dual) or projecting — or whose dialog IS an Astral Perception Test
   * (`{ force: true }`). `#sr-initiate-dice` is read back by `readInitiateRollRow` and charged by `rollPool`.
   */
  static initiateRollRow(actor, { force = false } = {}) {
    const d = actor?.system?.derived;
    const total = d?.initiatePool ?? null;
    if (total === null || total === undefined) return '';
    if (!force && !InitiateAstral.onAstralPlane(actor.system.astralMode)) return '';
    const avail = d.availableInitiatePool ?? 0;
    if (avail <= 0) return `<div class="sr-initiate-row" style="grid-column:1/-1;font-size:11px;color:var(--sr-muted)">✦ Initiate Astral Pool: none left of ${total}.</div>`;
    return `
      <div class="sr-initiate-row" style="grid-column:1/-1;margin-top:4px;padding:4px 6px;border:1px solid var(--sr-border);border-radius:var(--r);font-size:12px">
        <label title="Grade dice for tests on the astral plane, not Magical Skill Tests (Magic in the Shadows p.58). Not the Astral Combat Pool.">
          ✦ <strong>Initiate Astral Pool</strong> +<input type="number" id="sr-initiate-dice" value="0" min="0" max="${avail}" style="width:44px"/>
          <span style="color:var(--sr-muted);font-size:11px">of ${avail} left · MitS p.58</span>
        </label>
      </div>`;
  }

  /** Read the ✦ row back: `{ initiatePoolDice }` (0 when the row is absent). */
  static readInitiateRollRow(el) {
    return { initiatePoolDice: Math.max(0, parseInt(el?.querySelector?.('#sr-initiate-dice')?.value) || 0) };
  }

  /** Read the 🍀 row back: `{ karmaHold, karmaDice, hooperNelson }` (all off when the row is absent). */
  static readKarmaRollRow(el) {
    const n = sel => Math.max(0, parseInt(el?.querySelector?.(sel)?.value) || 0);
    return {
      karmaHold:    !!el?.querySelector?.('#sr-karma')?.checked,
      karmaDice:    n('#sr-karma-dice'),
      hooperNelson: n('#sr-karma-hn'),
    };
  }

  /**
   * The 🍀 hold card: the finished dice, and what the pool can still do with them. The whole roll
   * state rides on the MESSAGE (a flag), not a button payload, so nothing has to be hand-carried —
   * `handleKarmaHold` rebuilds the roll from it exactly as the 💥 handler does from its payload.
   */
  static async _postKarmaHoldCard(actor, state, successes, diceHtml) {
    const failures = state.dice.filter(d => !d.success).length;
    const opts     = KarmaPool.options({ successes, failures, glitch: state.glitch, disasterAverted: state.karmaDisasterAverted });
    const { size, available } = KarmaPool.state(actor.system);
    const rerollCost = KarmaPool.rerollCost(state.karmaRerolls ?? 0);
    const btn = (action, text, title) =>
      `<button type="button" class="sr-karma-btn" data-karma="${action}" title="${title}">${text}</button>`;
    const payload = JSON.stringify({ actorId: actorRef(actor) }).replace(/'/g, '&#39;');
    const rows = [
      opts.reroll ? btn('reroll', `🎲 Re-roll ${failures} failure${failures !== 1 ? 's' : ''} — ${rerollCost} Karma`,
        'Re-roll every die that failed (p.246). The first re-roll of a test costs 1, the next 2 more, then 3 more.') : '',
      opts.avoidDisaster ? btn('avoid', '🛟 Avoid the disaster — 1 Karma',
        'Every die came up 1 (p.38). 1 Karma turns the disaster into a simple failure; it cannot then be re-rolled (p.246).') : '',
      opts.buySuccesses ? `<span style="display:inline-flex;gap:4px;align-items:center">
          <input type="number" class="sr-karma-buy-n" value="1" min="1" style="width:40px"/>
          ${btn('buy', '✨ Buy successes — burned', 'Burn 1 Karma Pool per success; needs one success rolled. Burned points never come back (p.246).')}
        </span>` : '',
    ].filter(Boolean).join('');
    const note = state.karmaDisasterAverted ? '<div class="sr-roll-meta">🛟 Disaster averted — a simple failure.</div>' : '';
    await ChatMessage.create({
      speaker: ChatMessage.getSpeaker({ actor }),
      content: `
        <div class="sr-roll-card sr-karma-hold">
          <div class="sr-roll-header">🍀 ${state.label}</div>
          <div class="sr-roll-meta">TN ${state.tn} · ${state.dice.length} dice${state.karmaRerolls ? ` · re-rolled ${state.karmaRerolls}×` : ''}</div>
          <div class="sr-roll-dice">${diceHtml}</div>
          <div class="sr-roll-stats"><span class="sr-stat">🎲 ${successes} success${successes !== 1 ? 'es' : ''}</span>
            <span class="sr-stat">🍀 ${available} of ${size} left</span></div>
          ${note}
          <div class="sr-karma-actions" style="display:flex;flex-wrap:wrap;gap:4px;margin-top:4px">${rows}</div>
          <div class="sr-soak-action">
            <button type="button" class="sr-karma-done-btn" data-payload='${payload}'
                    title="Resolve the roll with these dice — nothing more from the Karma Pool">✔ Done — resolve the roll</button>
          </div>
        </div>`,
      flags: { 'The2ndChumming3e': { karmaHold: JSON.parse(JSON.stringify(state)) } },
      style: CONST.CHAT_MESSAGE_STYLES.OTHER,
    });
  }

  /**
   * A 🍀 button on a hold card. `state` is the roll as it stood (the card's flag). Re-roll and Buy post
   * a fresh hold card (a re-rolled 6 may need its 💥 first — `karmaHold` is carried through); Avoid and
   * Done resolve the roll. Returns false when nothing was done, so the caller can free the button.
   */
  static async handleKarmaHold(state, action, { n = 1 } = {}) {
    const actor = actorFrom(state?.actorId);
    if (!actor || !state?.dice) return false;
    const dice      = state.dice;
    const successes = dice.filter(d => d.success).length;
    const failIdx   = dice.map((d, i) => (d.success ? -1 : i)).filter(i => i >= 0);
    const opts      = KarmaPool.options({ successes, failures: failIdx.length, glitch: state.glitch, disasterAverted: state.karmaDisasterAverted });

    if (action === 'done') {
      await actor._postWaveCard({ ...state, karmaHold: false });
      return true;
    }

    if (action === 'reroll') {
      if (!opts.reroll) { ui.notifications.warn('Nothing to re-roll — no failures, or a Rule of One (p.246).'); return false; }
      const done = state.karmaRerolls ?? 0;
      await actor.spendKarmaPool(KarmaPool.rerollCost(done), `Re-rolled failures — ${state.label}`);
      // Fresh first-wave dice in the failures' places (a success may not be re-rolled, p.246). A 6
      // below TN explodes as ever, through the 💥 card; `isOne` on a re-roll is display only —
      // the Rule of One belongs to the original roll.
      const fresh = actor._rollWave(failIdx.length, state.tn, true);
      const next  = dice.map(d => ({ ...d, faces: [...(d.faces ?? [])] }));
      failIdx.forEach((idx, j) => { next[idx] = { ...fresh[j], index: idx, karmaRerolled: true }; });
      await actor._postWaveCard({ ...state, dice: next, karmaRerolls: done + 1 });
      return true;
    }

    if (action === 'avoid') {
      if (!opts.avoidDisaster) return false;
      await actor.spendKarmaPool(KarmaPool.AVOID_DISASTER_COST, `Avoided a disaster — ${state.label}`);
      // Nothing else is allowed on an "oops" roll, so it resolves now, as a plain failure.
      await actor._postWaveCard({ ...state, glitch: false, karmaDisasterAverted: true, karmaHold: false,
        label: `${state.label} (🛟 disaster averted)` });
      return true;
    }

    if (action === 'buy') {
      if (!opts.buySuccesses) { ui.notifications.warn('Successes can only be bought on a roll with at least one success (p.246).'); return false; }
      const k = Math.max(1, parseInt(n) || 1);
      await actor.burnKarmaPool(KarmaPool.buySuccessesCost(k), `Bought ${k} success${k !== 1 ? 'es' : ''} — ${state.label}`);
      // A bought success is a die that always hits: total 99 so every reader that compares a die
      // with a TN (`hitsAgainst`) counts it, and `karma` so the card shows 🍀 rather than 99.
      const bought = Array.from({ length: k }, (_, j) => ({
        index: dice.length + j, total: 99, faces: [], isOne: false,
        needsExplosion: false, done: true, success: true, karma: true,
      }));
      await actor._postWaveCard({ ...state, dice: [...dice, ...bought] });
      return true;
    }
    return false;
  }

  // ---------------------------------------------------------------------------
  // MELEE
  // ---------------------------------------------------------------------------

  /**
   * Post the boxing card — shows both combatants side by side.
   * GM can edit TN and pool before clicking Roll.
   */
  /**
   * The melee card's line on attacking several opponents · SR3 p.122 (TODO 244). Seen in play, 2026-10-23: the
   * rule was built (+2 TN per further opponent, prefilled in the GM window) but nothing said how to use it, so it
   * read as missing. In combat only (`multi` is null otherwise). Pure — returns HTML.
   */
  static multiOpponentLine(multi, attackerName) {
    if (!multi) return '';
    const name = foundry.utils.escapeHTML(attackerName ?? '');
    const text = multi.sameAction
      ? `⚔ Opponent ${multi.ordinal} in ${name}'s same Complex Action — no further action charged; +2 TN per extra opponent (SR3 p.122)`
      : `⚔ More opponents this phase? Make another melee attack against each — the same Complex Action, +2 TN per extra opponent (SR3 p.122)`;
    return `<div class="sr-melee-multi" style="font-size:11px;color:var(--sr-dim);margin:-2px 0 6px;text-align:center">${text}</div>`;
  }

  static async postMeleeCard(ctx) {
    const atk = actorFrom(ctx.attackerActorId);
    const def = actorFrom(ctx.defenderActorId);
    if (!atk || !def) return;

    ctx.atkSkillDice = ctx.atkInfo?.skillDice ?? ctx.atkPool ?? 1;
    ctx.defSkillDice = ctx.defInfo?.skillDice ?? ctx.defPool ?? 1;

    const payload = JSON.stringify(ctx).replace(/'/g, '&#39;');

    const _corner = (name, info, weaponName, rawDamage, damageBase, reach, tn, poolClass, tnClass, damageClass, skillDiceClass, role, owner) => {
      const specLine  = info?.specName
        ? `<div class="sr-melee-spec">${info.skillRating} (${info.skillRating + info.specBonus}) – ${info.specName}</div>`
        : '';
      const availPool = info?.availPool ?? 0;
      const skillDice = info?.skillDice ?? 1;

      // Enhanced Articulation and friends (M&M p.66) — a category-wide bonus, opt-in per
      // roll. ⚠ Until now this was read in ONE place, the Roll Skill dialog, so it reached a
      // skill rolled from the sheet and never a melee attack — which is the case it most
      // obviously applies to. Reported from play 2026-08-21.
      const _catActor = actorFrom(owner ?? '') ?? null;
      const _cat = _catActor
        ? SR3EActor.skillCategoryBonus(
            _catActor.system?.derived?.skillCategoryBonuses ?? [], info?.skillCategory)
        : { dice: 0, labels: [] };

      // ── Where the dice came from ────────────────────────────────────────────────
      //
      // The Skill box used to show a bare total, so a player looking at "12" had no way to
      // tell whether it included their specialisation, their augmentation dice, or neither.
      // Reported from play 2026-08-21: "it's showing 12 dice but I don't see where they are
      // all coming from". Every part is already in `info`; only the rendering was missing.
      /* ── Why this corner rolls the dice it rolls ─────────────────────────────────
       *
       * Every component on its own row, each showing what it contributes and — where the
       * number needed explaining — why. Reported from play twice: first "12 dice but I
       * don't see where they are all coming from", then that a lump "+6 augmentation" named
       * nothing. A row that cannot be accounted for is the thing this exists to prevent.
       */
      const _parts = [];
      if (info?.isDefault) {
        _parts.push({ n: info.skillRating, what: 'attribute', note: 'defaulting — no pool dice' });
      } else {
        _parts.push({ n: info?.skillRating ?? 0, what: info?.skillName ?? 'skill' });
      }
      if (info?.specBonus) {
        _parts.push({ n: info.specBonus, what: info.specName, sign: '+' });
      }

      const _srcs = _catActor?.system?.derived?.skillBonusSources?.[info?.requiredSkill ?? '']
                 ?? _catActor?.system?.derived?.skillBonusSources?.[info?.skillName ?? '']
                 ?? [];
      const _kindLabel = { adept: 'adept power', cyber: 'cyberware', bio: 'bioware' };
      if (_srcs.length) {
        for (const src of _srcs) {
          _parts.push({ n: src.dice, what: src.label, sign: '+',
                        note: src.note ?? _kindLabel[src.kind] ?? null });
        }
      } else if (info?.bonusDice) {
        // Dice with no recorded source. Says so rather than inventing a name — the honest
        // answer to "where did these come from" is sometimes "an item edited by hand".
        _parts.push({ n: info.bonusDice, what: 'augmentation', sign: '+',
                      note: 'source unrecorded — likely an item edited by hand' });
      }
      // The off hand (CC p.96, TODO 375) — attacker only.
      if (info?.twoWeapon) {
        _parts.push({ n: info.twoWeapon.dice, what: `${foundry.utils.escapeHTML(info.twoWeapon.name)} (off hand)`, sign: '+', note: {
          offhand:       'half the Off-Hand skill (CC p.96)',
          ambidexterity: 'half the weapon skill — Ambidexterity (CC p.96)',
          quickness:     'half Quickness: no Off-Hand skill, +4 TN, no Combat Pool (CC p.96)',
        }[info.twoWeapon.source] });
      }

      // ⚠ Rendered even when there is only ONE component. Gating on `length > 1` hid it in
      // exactly the case that prompts the question — "why is this 12?" is asked most often
      // when the 12 is all skill rating and nothing on the card says so.
      //
      // Lives in the corner's RIGHT column, beside the fields rather than under them: the
      // field rows are a 52px label plus a 40px input, so the right half of every corner was
      // dead space.
      const _catRow = _cat.dice ? `
            <label class="sr-bd-opt" title="${_cat.labels.join(' + ')}">
              <input type="checkbox" class="sr-melee-${role === 'attacker' ? 'atk' : 'def'}-cat"
                     data-dice="${_cat.dice}"/>
              <span>+${_cat.dice} ${_cat.labels.join(' + ')}</span>
            </label>` : '';

      const _bdPayload = JSON.stringify({
        actorId: owner ?? '', name, skillName: info?.skillName ?? '',
        requiredSkill: info?.requiredSkill ?? '', skillCategory: info?.skillCategory ?? '',
        skillRating: info?.skillRating ?? 0, specName: info?.specName ?? '',
        specBonus: info?.specBonus ?? 0, skillDice, availPool,
        isDefault: info?.isDefault === true,
        // The corner shows a summary; the dialog shows the whole story, so it is told which
        // side of a melee this corner is — Counterstrike applies to the DEFENDER's roll only.
        role,
      }).replace(/'/g, '&#39;');

      const breakdown = `
          <div class="sr-melee-breakdown">
            <div class="sr-bd-title">Dice
              <button type="button" class="sr-dice-info-btn" data-payload='${_bdPayload}'
                      title="Full breakdown">&#9432;</button>
            </div>
            ${_parts.map(p => `
              <div class="sr-bd-row">
                <span class="sr-bd-n">${p.sign ?? ''}${p.n}</span>
                <span class="sr-bd-what">${p.what}</span>
              </div>
              ${p.note ? `<div class="sr-bd-note sr-bd-why">${p.note}</div>` : ''}`).join('')}
            <div class="sr-bd-total">= ${skillDice} skill dice</div>
            ${_catRow}
          </div>`;
      const tnCalc    = [
        '4',
        reach > 0 ? ` −${reach} reach` : '',
        ((info?.isDefault || info?.twoWeapon) && info?.defaultTnMod) ? ` +${info.defaultTnMod} defaulting` : '',
      ].join('');
      // ── The reach election (p.121) — the LONGER-REACH fighter's call, not the GM's ──
      //
      // "The character with the longer (higher) Reach can choose to apply this number as
      // either a negative target number modifier to his attack test OR as a positive
      // modifier to his opponent's target number." Same magnitude, different target, and
      // the book gives the reason: "beat the opponent's defenses" versus "make himself
      // harder to hit".
      //
      // Rendered ONLY in the holder's corner, so the per-corner owner gate already makes it
      // read-only to everyone else. The system used to take the self-bonus branch silently
      // for both sides — one of the two legal readings, so nothing was WRONG; the choice
      // simply did not exist. It matters now that #24 made the corners read-only, because
      // typing the other branch into the opponent's TN box is no longer possible.
      const holdsReach  = (ctx.reachHolder ?? null) === role;
      const reachDiff   = ctx.reachDiff ?? 0;
      const reachChoice = (holdsReach && reachDiff > 0) ? `
          <div class="sr-melee-field-row">
            <span>Reach ${reachDiff}:</span>
            <div><select class="sr-melee-${role === 'attacker' ? 'atk' : 'def'}-reach" style="width:100%">
              <option value="self" selected>−${reachDiff} to my TN</option>
              <option value="opponent">+${reachDiff} to their TN</option>
            </select></div>
          </div>` : '';

      const displayDamage = damageBase && /STR/i.test(rawDamage)
        ? `${damageBase.power}${damageBase.level}${damageBase.isStun ? ' Stun' : ''}`
        : (rawDamage || '');

      return `
        <div class="sr-melee-corner" data-corner-role="${role}" data-corner-owner="${owner ?? ''}" data-corner-label="${name}">
          <div class="sr-melee-name">${name}</div>
          <div class="sr-melee-skill">
            ${info?.isDefault
              ? `<span style="color:var(--sr-amber)">${info.skillName}</span>`
              : `${info?.skillName ?? 'Unknown skill'}${info?.specName ? '' : ` (${info?.skillRating ?? '?'})`}`}
          </div>
          ${specLine}
          <div class="sr-melee-weapon">${weaponName}${info?.twoWeapon ? ` + ${foundry.utils.escapeHTML(info.twoWeapon.name)}` : ''}
            ${reach > 0 ? (() => {
              const nat = (role === 'attacker' ? ctx.atkNaturalReach : ctx.defNaturalReach) ?? 0;
              return `<span class="sr-melee-reach"${nat > 0 ? ' title="Includes troll natural Reach (SR3 p.121)"' : ''}>`
                   + ` Reach ${reach}${nat > 0 ? ` (troll +${nat})` : ''}</span>`;
            })() : ''}
          </div>
          <div class="sr-melee-corner-body">
          <div class="sr-melee-fields">
          <div class="sr-melee-field-row">
            <span>Damage:</span>
            <div><input type="text" class="${damageClass}" value="${displayDamage}" style="width:55px"/></div>
          </div>
          <div class="sr-melee-field-row">
            <span>Skill:</span>
            <div style="display:flex;align-items:center;gap:4px">
              <input type="number" class="${skillDiceClass}" value="${skillDice}" min="1" max="30" style="width:40px"/>
            </div>
          </div>
          <div class="sr-melee-field-row">
            <span>Pool:</span>
            <div style="display:flex;align-items:center;gap:4px">
              <input type="number" class="${poolClass}" value="0" min="0" max="${availPool}" style="width:40px"/>
              ${PoolBadge.html(availPool)}
            </div>
          </div>
          ${reachChoice}
          <div class="sr-melee-field-row">
            <span>TN:</span>
            <div style="display:flex;align-items:center;gap:4px">
              <input type="number" class="${tnClass}" value="${tn}" min="2" max="30" style="width:40px"/>
              <span style="font-size:10px">(${tnCalc})</span>
            </div>
          </div>
          </div>
          ${breakdown}
          </div>
        </div>`;
    };

    await ChatMessage.create({
      speaker: { alias: 'Melee Combat' },
      content: `
        <div class="sr-roll-card sr-melee-card" data-twocorner="melee">
          <div class="sr-roll-header">⚔ MELEE — ${atk.name} vs ${def.name}</div>
          ${ctx.calledShot && ctx.calledShot !== 'none' ? `
            <div style="font-size:11px;color:var(--sr-amber);margin:-2px 0 6px;text-align:center">
              🎯 ${atk.name} called shot${ctx.calledShot === 'stage'
                ? ' — stage damage up (+4 TN)'
                : `${ctx.calledShotTarget ? `: ${ctx.calledShotTarget}` : ''} (+4 TN)`}
            </div>` : ''}
          ${ctx.gmSituational ? `
            <div style="font-size:11px;color:var(--sr-accent);margin:-2px 0 6px;text-align:center">
              ⚖ GM situational modifier ${ctx.gmSituational > 0 ? '+' : ''}${ctx.gmSituational}
              ${ctx.gmSituationalSide === 'both' ? '— both fighters'
                : ctx.gmSituationalSide === 'def' ? `— ${def.name}`
                : `— ${atk.name}`}
              <span style="color:var(--sr-dim)">(already in the target numbers)</span>
            </div>` : ''}
          ${ctx.interception ? '' : SR3EActor.multiOpponentLine(ctx.multiOpponent, atk.name)}
          ${ctx.interception ? `<div class="sr-melee-intercept-note" style="font-size:11px;color:var(--sr-amber);margin:-2px 0 6px;text-align:center">
              🛑 ${Movement.interception(true).note}</div>` : ''}
          ${ctx.autoMoveNote ? `<div class="sr-melee-move-note" style="font-size:11px;color:var(--sr-accent);margin:-2px 0 6px;text-align:center">
              🏃 ${foundry.utils.escapeHTML(ctx.autoMoveNote)} <span style="color:var(--sr-dim)">(already in the target numbers)</span></div>` : ''}
          ${MeleeProne.cardNote(ctx.autoProne ?? null, atk.name, def.name) ? `
            <div class="sr-melee-prone-note" style="font-size:11px;color:var(--sr-accent);margin:-2px 0 6px;text-align:center">
              ${MeleeProne.cardNote(ctx.autoProne ?? null, atk.name, def.name)}
            </div>` : ''}
          ${(ctx.surpriseNotes ?? []).map(n => game.sr3e.SR3ESurprise?.banner(n) ?? '').join('')}
          <div class="sr-melee-boxing">
            ${_corner(atk.name, ctx.atkInfo, ctx.atkWeaponName, ctx.atkRawDamage, ctx.atkDamageBase,
                      ctx.atkReach ?? 0, ctx.atkTN, 'sr-melee-atk-pool', 'sr-melee-atk-tn', 'sr-melee-atk-damage', 'sr-melee-atk-skill-dice', 'attacker', ctx.attackerActorId)}
            <div class="sr-melee-vs">VS</div>
            ${_corner(def.name, ctx.defInfo, ctx.defWeaponName, ctx.defRawDamage, ctx.defDamageBase,
                      ctx.defReach ?? 0, ctx.defTN, 'sr-melee-def-pool', 'sr-melee-def-tn', 'sr-melee-def-damage', 'sr-melee-def-skill-dice', 'defender', ctx.defenderActorId)}
          </div>
          ${SR3EActor.cornerActions(payload, [
            { role: 'attacker', label: atk.name, owner: ctx.attackerActorId },
            { role: 'defender', label: def.name, owner: ctx.defenderActorId },
          ])}
        </div>
      `,
      style: CONST.CHAT_MESSAGE_STYLES.ROLL,
    });
  }

  /**
   * The per-role submission ledger for the melee card this button belongs to (TODO 24).
   *
   * Written by each side through `sr3e.card.mark`, so it is document data and identical on
   * every client — unlike the card's DOM, which is whatever the local player has typed.
   * Returns `{}` when nothing has been submitted, which lets every caller fall back to the
   * DOM without a special case.
   */
  static meleeSubmissions(btn) {
    const mid = btn?.closest?.('.message')?.dataset?.messageId;
    return (mid && game.messages?.get(mid)?.getFlag('The2ndChumming3e', 'acted')) || {};
  }

  /**
   * Read a corner's inputs generically, keyed by their own CSS class (TODO 24).
   *
   * Keying on the class rather than on a per-card field map is what lets one mechanism
   * serve all eight two-corner cards: they name their inputs differently
   * (`sr-melee-atk-pool`, `sr-cc-atk-pool`, `sr-miji-int-dice`…) but every one of them
   * identifies a field by a single `sr-` class. Resolution then looks the value up under
   * the same class it would have used on the DOM, so each handler changes from
   * "read the card" to "read this side's submission, else the card".
   */
  /**
   * The submit row + GM override shared by every two-corner card (TODO 24).
   *
   * There is no combined Roll! button anywhere any more: each side submits its own corner
   * and the last submission resolves, which makes the old race structurally impossible
   * rather than merely gated — there is no button for one participant to reach first.
   *
   * The GM override exists because an absent participant would otherwise stall the
   * exchange for ever; unlike the dodge relay there is no blocking dialog here to time out.
   * It writes nothing, so whoever has not answered falls through to the card's defaults.
   *
   * `sides` is `[{ role, label, owner }]` — `role` must match the corner's
   * `data-corner-role`, and `owner` is the actor id whose decider may submit it.
   *
   * A corner whose actor is not a player's character gets `sr-corner-npc` (its own colour)
   * and an "NPC — name" tooltip (TODO 246): the GM owns every actor, so both buttons are
   * live for them and they once rolled the player's side by mistake. `NpcCorner` decides.
   */
  static cornerActions(payload, sides) {
    const isPC = a => !!game.sr3e?.SR3EQuery?.isPlayerCharacter?.(a);
    const esc  = v => String(v).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
    return `
      <div class="sr-corner-submit-row" style="display:flex;gap:6px;justify-content:center;margin-top:6px;flex-wrap:wrap">
        ${sides.map(s => {
          const actor = s.owner ? actorFrom(s.owner) : null;   // a token goon's corner names it by uuid (TODO 260)
          const npc   = NpcCorner.decorate(actor, s.label, isPC);
          return `
          <button class="sr-corner-submit-btn${npc.cls ? ` ${npc.cls}` : ''}" data-role="${s.role}" data-owner="${s.owner ?? ''}"
                  ${npc.title ? `title="${esc(npc.title)}"` : ''}
                  data-payload='${payload}'>✋ ${s.label}: Submit</button>`;
        }).join('')}
      </div>
      <div class="sr-soak-action">
        <button class="sr-corner-resolve-btn" data-payload='${payload}'
                title="GM override — resolves now, using card defaults for anyone outstanding">
          ⚔ Resolve now (GM)
        </button>
      </div>`;
  }

  static readCornerEl(cornerEl) {
    const out = {};
    if (!cornerEl) return out;
    cornerEl.querySelectorAll('input, select, textarea').forEach(el => {
      const cls = [...el.classList].find(c => c.startsWith('sr-'));
      if (cls) out[cls] = el.type === 'checkbox' ? el.checked : el.value;
    });
    return out;
  }

  /**
   * One CHECKBOX for one side. Same submitted-first ordering as `cornerField`.
   *
   * ⚠ Separate from `cornerField` because that one falls back to `el.value`, and a
   * checkbox's `.value` is the string "on" whether it is ticked or not — so the fallback
   * path would read every box as checked.
   */
  static cornerChecked(submitted, role, cls, card) {
    const v = submitted?.[role]?.data?.[cls];
    if (typeof v === 'boolean') return v;
    return card?.querySelector(`.${cls}`)?.checked === true;
  }

  /**
   * One field for one side: that side's submitted value, else this card's DOM.
   *
   * The order is the whole point — the DOM belongs to whichever client is resolving, which
   * is exactly the bug. It stays as a fallback only so a GM forcing resolution for an
   * absent participant still gets the card's defaults.
   */
  static cornerField(submitted, role, cls, card) {
    const v = submitted?.[role]?.data?.[cls];
    if (v !== undefined && v !== null && v !== '') return v;
    return card?.querySelector(`.${cls}`)?.value;
  }

  /**
   * Handle the Roll! button click on a melee card.
   * Reads each side's SUBMITTED pool/TN values, rolls both sides, posts results, compares.
   */
  static async handleMeleeRoll(btn, shiftKey = false) {
    const physicalDice = SR3EActor.physicalMode(shiftKey);
    const ctx  = JSON.parse(btn.dataset.payload);
    const card = btn.closest('.sr-melee-card');

    // Remember the label rather than hardcoding a restore: since TODO 24 this can be
    // reached from either side's Submit button or the GM's "Resolve now", so restoring a
    // literal "Roll!" on cancel would relabel whichever button was actually clicked.
    btn.disabled    = true;
    btn.textContent = '⏳ Rolling…';

    // ── Each side's values come from what THAT side submitted (TODO 24) ──────────────
    //
    // These used to be read straight off `card`, i.e. off whichever client happened to
    // click Roll! — so the attacker supplied the defender's combat pool, TN and damage
    // code and then rolled with them. The submitted values now live in the message flag,
    // written by each side through the GM.
    //
    // The DOM is kept only as a FALLBACK, and it matters that it is second: a GM using
    // "Resolve now" for an absent player legitimately has no submission to read, and
    // falling through to the card's defaults is exactly the intended behaviour there.
    const sub = SR3EActor.meleeSubmissions(btn);
    const f   = (role, cls) => SR3EActor.cornerField(sub, role, cls, card);

    let   atkCombatPool = parseInt(f('attacker', 'sr-melee-atk-pool')) || 0;
    // Two weapons (CC p.96): Combat Pool is capped by the primary skill, and none at all with a defaulted off hand.
    if (ctx.atkInfo?.twoWeapon && atkCombatPool > (ctx.atkInfo.availPool ?? 0)) {
      ui.notifications.info(`Two weapons: ${ctx.atkInfo.availPool ?? 0} Combat Pool dice is the most this attack can take (CC p.96).`);
      atkCombatPool = ctx.atkInfo.availPool ?? 0;
    }
    let   defCombatPool = parseInt(f('defender', 'sr-melee-def-pool')) || 0;

    // ── Full Defense stage 1: skill dice ONLY ────────────────────────────────────
    //
    // p.123: "A character on Full Defense still makes a Combat Skill Test, but they may not
    // add any Combat Pool dice to the test." The pool is not forbidden outright — it is
    // reserved for the SECOND stage, the Dodge Test, where "only Combat Pool dice may be
    // used". So this zeroes the allocation rather than rejecting it, and the dice go to the
    // dodge that follows.
    const _defFullDefense = !!actorFrom(ctx.defenderActorId)?.system?.fullDefense;
    if (_defFullDefense && defCombatPool > 0) {
      ui.notifications.info('Full Defense: Combat Pool cannot be added to the skill test — it is held for the Dodge Test (p.123).');
      defCombatPool = 0;
    }
    const atkSkillDice  = parseInt(f('attacker', 'sr-melee-atk-skill-dice')) || ctx.atkSkillDice || 1;
    const defSkillDice  = parseInt(f('defender', 'sr-melee-def-skill-dice')) || ctx.defSkillDice || 1;
    // ── Category-wide bonuses, opted into per corner (M&M p.66) ──────────────────
    //
    // ⚠ Until 2026-08-21 `skillCategoryBonus` was read in ONE place — the Roll Skill dialog —
    // so Enhanced Articulation never reached a melee attack, which is the case it most
    // obviously covers. The tick lives in the corner because the choice is that fighter's,
    // and the corner is already owner-gated.
    const _catDice = (role, cls, actorId, category) => {
      if (!SR3EActor.cornerChecked(sub, role, cls, card)) return 0;
      const a = actorFrom(actorId);
      if (!a) return 0;
      return SR3EActor.skillCategoryBonus(a.system?.derived?.skillCategoryBonuses ?? [], category).dice;
    };
    const atkCatDice = _catDice('attacker', 'sr-melee-atk-cat', ctx.attackerActorId, ctx.atkInfo?.skillCategory);
    const defCatDice = _catDice('defender', 'sr-melee-def-cat', ctx.defenderActorId, ctx.defInfo?.skillCategory);

    // Provisional: the real dice come from what the pool actually GRANTS, below.
    let atkPool = Math.max(1, atkSkillDice + atkCatDice + atkCombatPool);
    let defPool = Math.max(1, defSkillDice + defCatDice + defCombatPool);
    let atkTN = SR3EActor.cornerTN(f('attacker', 'sr-melee-atk-tn'), ctx.atkTN);
    let defTN = SR3EActor.cornerTN(f('defender', 'sr-melee-def-tn'), ctx.defTN);

    // ── Apply the reach election (p.121) ────────────────────────────────────────
    //
    // The card is posted with the DEFAULT branch already in the holder's TN (−N to
    // themselves), so only the other branch needs work: hand the N back and put it on the
    // opponent instead. Same magnitude either way — this moves it, it never doubles it.
    //
    // ⚠ Read from the holder's SUBMISSION, not from the card DOM. Resolution runs on
    // whichever client completed the pair, which is routinely the opponent — and they must
    // not be able to choose how their enemy's reach is spent. Everything else on this card
    // already works that way; this is the same rule.
    const _reachHolder = ctx.reachHolder ?? null;
    const _reachDiff   = ctx.reachDiff ?? 0;
    if (_reachHolder && _reachDiff > 0) {
      const cls    = _reachHolder === 'attacker' ? 'sr-melee-atk-reach' : 'sr-melee-def-reach';
      const choice = String(f(_reachHolder, cls) ?? 'self');
      if (choice === 'opponent') {
        // BOTH target numbers rise by N, whichever side holds the reach: the holder gives
        // back the bonus baked into the card (−N → 0) and the opponent takes the penalty
        // (0 → +N). The GAP between the two is unchanged — that is the point. Only who is
        // measured against the harder number moves.
        atkTN += _reachDiff;
        defTN += _reachDiff;
      }
    }
    atkTN = Math.max(2, atkTN);
    defTN = Math.max(2, defTN);

    // Read edited damage codes
    const atkRawDamage = String(f('attacker', 'sr-melee-atk-damage') ?? '').trim() || ctx.atkRawDamage;
    const defRawDamage = String(f('defender', 'sr-melee-def-damage') ?? '').trim() || ctx.defRawDamage;
    const atkDamageBase = game.sr3e.SR3EItem.parseDamageCode(atkRawDamage, actorFrom(ctx.attackerActorId)) ?? ctx.atkDamageBase;
    const defDamageBase = game.sr3e.SR3EItem.parseDamageCode(defRawDamage, actorFrom(ctx.defenderActorId)) ?? ctx.defDamageBase;

    // Spend combat pool
    const atkActor = actorFrom(ctx.attackerActorId);
    const defActor = actorFrom(ctx.defenderActorId);
    // ── Roll what the pool GRANTED, not what was typed ──────────────────────────
    //
    // p.122, on striking several opponents in one phase: "Dice from the Combat Pool must be
    // allocated separately for each attack." The clamp inside spendCombatPool is what
    // enforces that — a second attack can only draw on what the first left behind — and the
    // return value was being discarded, so the dice were built from the REQUEST. Ask for 4
    // with 2 left and you spent 2 and rolled 4, every phase, silently.
    const atkSpent = (atkCombatPool > 0 && atkActor) ? await atkActor.spendCombatPool(atkCombatPool) : 0;
    const defSpent = (defCombatPool > 0 && defActor) ? await defActor.spendCombatPool(defCombatPool) : 0;
    if (atkSpent !== atkCombatPool) {
      ui.notifications.warn(`${atkActor?.name ?? 'Attacker'}: only ${atkSpent} of ${atkCombatPool} Combat Pool dice were available.`);
    }
    if (defSpent !== defCombatPool) {
      ui.notifications.warn(`${defActor?.name ?? 'Defender'}: only ${defSpent} of ${defCombatPool} Combat Pool dice were available.`);
    }
    atkPool = Math.max(1, atkSkillDice + atkCatDice + atkSpent);
    defPool = Math.max(1, defSkillDice + defCatDice + defSpent);

    const atk = actorFrom(ctx.attackerActorId);
    const def = actorFrom(ctx.defenderActorId);
    if (!atk || !def) return;

    const atkRoll = await SR3EActor.firstDice(atk, atkPool, atkTN, { physical: physicalDice, label: `⚔ ${atk.name} attacks` });
    if (!atkRoll) return false;
    const defRoll = await SR3EActor.firstDice(def, defPool, defTN, { physical: physicalDice, label: `⚔ ${def.name} defends` });
    if (!defRoll) return false;
    const { dice: atkDice, ones: atkOnes, glitch: atkGlitch } = atkRoll;
    const { dice: defDice, ones: defOnes, glitch: defGlitch } = defRoll;

    // Post both wave cards with melee context (use edited damage codes)
    const meleeCtx = {
      ...ctx,
      atkPool, atkTN, defPool, defTN,
      atkRawDamage, atkDamageBase,
      defRawDamage, defDamageBase,
      isMeleeOpposed: true,
      defFullDefense: _defFullDefense,
    };

    // F4 — at TN 7+ the result waits for both sides' explosions (null: nothing explodes).
    const opposed = await SR3EActor._openOpposed('melee', meleeCtx, atkDice, defDice,
      { atkName: atk.name, defName: def.name, physicalDice });

    await atk._postWaveCard({
      actorId:          ctx.attackerActorId,
      label:            `⚔ ${atk.name} attacks`,
      tn:               atkTN,
      pool:             atkPool,
      wave:             0,
      dice:             atkDice,
      ones:             atkOnes,
      glitch:           atkGlitch,
      physicalDice,
      physicalSuccesses: physicalDice ? atkDice.filter(d => d.success).length : undefined,
      isWeaponRoll:     false,
      isMeleeAtk:       true,
      meleeCtx,
      opposed:          opposed?.atk ?? null,
    });

    await def._postWaveCard({
      actorId:          ctx.defenderActorId,
      label:            `⚔ ${def.name} defends`,
      tn:               defTN,
      pool:             defPool,
      wave:             0,
      dice:             defDice,
      ones:             defOnes,
      glitch:           defGlitch,
      physicalDice,
      physicalSuccesses: physicalDice ? defDice.filter(d => d.success).length : undefined,
      isWeaponRoll:     false,
      isMeleeDef:       true,
      meleeCtx,
      opposed:          opposed?.def ?? null,
    });

    // Post the comparison now only if nothing explodes; otherwise the ⏳ card posts it (F4).
    if (!opposed) await SR3EActor._postMeleeResult(meleeCtx, atkDice, defDice);
  }

  /** What a failed charge costs, on the card (CC p.86). `hurt`: the defender's blow already forces a Knockdown Test. */
  static _chargeFailedHtml(atk, attackerActorId, hurt) {
    const cf = SR3EActor.chargingFailure({ attackFailed: true, knockdownRequired: hurt });
    return cf.quicknessTN !== null
      ? `<div class="sr-melee-result sr-melee-tie">
           🏃 Charge failed — ${atk?.name ?? 'The attacker'} must make a
           <strong>Quickness (${cf.quicknessTN}) Test</strong> or fall prone.
           <div class="sr-soak-action">
             <button class="sr-charge-quickness-btn" data-payload='${JSON.stringify({
               actorId: attackerActorId, targetActorId: attackerActorId, tn: cf.quicknessTN,
             }).replace(/'/g, '&#39;')}'>🏃 Quickness (${cf.quicknessTN}) Test</button>
           </div>
         </div>`
      : `<div class="sr-melee-result sr-melee-tie">
           🏃 Charge failed — the Knockdown Test below is at <strong>+${cf.knockdownTNMod}</strong>
           instead of a separate Quickness Test (CC p.86).
         </div>`;
  }

  /**
   * Full Defense resolution — the pool-free skill compare, then the optional Dodge Test.
   *  · *SR3 p.123-124*
   *
   * The arithmetic is all in `SR3EActor.fullDefenseOutcome`; this posts what it says.
   *
   * ⚠ The defender NEVER deals damage from this exchange, including when they win the skill
   * test outright. That is the cost of the posture, stated twice in the book.
   */
  static async _postFullDefenseResult(ctx, atkSuccesses, defSuccesses) {
    const atk = actorFrom(ctx.attackerActorId);
    const def = actorFrom(ctx.defenderActorId);
    const fd  = SR3EActor.fullDefenseOutcome({ attackHits: atkSuccesses, skillHits: defSuccesses });

    const header = `
      <div class="sr-melee-result" style="border-left:3px solid var(--sr-accent)">
        🛡 <strong>Full Defense</strong> — ${def?.name ?? 'Defender'} rolled
        ${defSuccesses} skill success${defSuccesses !== 1 ? 'es' : ''} (no Combat Pool, p.123)
        vs ${atk?.name ?? 'Attacker'}'s ${atkSuccesses}.
      </div>`;

    let body;
    if (fd.blocked) {
      body = `
        <div class="sr-melee-result sr-melee-tie">
          ✅ Attack <strong>blocked</strong> — the defender had more successes.
          ${def?.name ?? 'The defender'} deals no damage (Full Defense).
        </div>${ctx.charging ? SR3EActor._chargeFailedHtml(atk, ctx.attackerActorId, false) : ''}`;
      await ChatMessage.create({ content: `<div class="sr-roll-card">${header}${body}</div>`,
        style: CONST.CHAT_MESSAGE_STYLES.OTHER });
      await def?.clearFullDefense();
      return;
    }

    // Not blocked — the defender "may at this point make a Dodge Test", Combat Pool only.
    const payload = JSON.stringify({
      attackerActorId: ctx.attackerActorId,
      defenderActorId: ctx.defenderActorId,
      targetActorId:   ctx.defenderActorId,
      net:             fd.net,
      atkRawDamage:    ctx.atkRawDamage,
      atkWeaponId:     ctx.atkWeaponId,
      atkDamageBase:   ctx.atkDamageBase,
      calledShot:      ctx.calledShot ?? null,
      calledShotTarget: ctx.calledShotTarget ?? null,
      // The Melee Modifiers Table applies to this dodge (p.124), and the defender's own TN
      // already carries them from the GM window — so it is reused rather than recomputed.
      defTN:           ctx.defTN ?? 4,
      charging:        ctx.charging === true,   // CC p.86: +1 Power if it lands, a Quickness Test if it is dodged
    }).replace(/'/g, '&#39;');

    body = `
      <div class="sr-melee-result sr-melee-win">
        ⚔ Not blocked — attacker's net successes: <strong>${fd.net}</strong>.
        ${def?.name ?? 'The defender'} deals no damage regardless (Full Defense).
      </div>
      <div class="sr-soak-action">
        <button class="sr-fd-dodge-btn" data-payload='${payload}'>
          🎯 ${def?.name ?? 'Defender'} — Dodge Test (Combat Pool only, p.124)
        </button>
      </div>`;

    await ChatMessage.create({ content: `<div class="sr-roll-card">${header}${body}</div>`,
      style: CONST.CHAT_MESSAGE_STYLES.OTHER });
  }

  /**
   * Stage 2 of Full Defense: the defender's Dodge Test, Combat Pool dice ONLY.  · *p.124*
   *
   * ⚠ Its successes SUBTRACT from the attacker's net before staging — not added to the Damage
   * Resistance Test as an ordinary dodge's are (p.113). See `fullDefenseOutcome`.
   */
  static async handleFullDefenseDodge(btn) {
    const ctx = JSON.parse(btn.dataset.payload);
    const def = actorFrom(ctx.defenderActorId);
    if (!def) return;

    const avail = def.system.derived?.availableCombatPool ?? 0;
    let wanted  = null;   // null = closed: the Dodge Test is still theirs to make
    await foundry.applications.api.DialogV2.wait({
      window: { title: `${def.name} — Full Defense Dodge` },
      content: `
        <p style="margin-bottom:8px">The attack was not blocked — <strong>${ctx.net}</strong>
        net success${ctx.net !== 1 ? 'es' : ''} stand.</p>
        <p style="margin-bottom:8px;font-size:11px;color:var(--sr-amber)">
          Only Combat Pool dice may be used (p.124). Every dodge success cancels one of the
          attacker's net successes before damage is staged.</p>
        ${game.sr3e.SR3ESurprise?.banner(game.sr3e.SR3ESurprise.defenceNote(def, actorFrom(ctx.attackerActorId))) ?? ''}
        <label style="display:block">Combat Pool dice ${PoolBadge.html(avail)}:
          <input type="number" id="fd-dodge" value="0" min="0" max="${avail}" style="width:60px;margin-left:6px"/>
        </label>`,
      buttons: [
        { label: '🎲 Dodge', action: 'go', default: true,
          callback: (_e, _b, d) => { wanted = Math.max(0, parseInt(d.element.querySelector('#fd-dodge')?.value) || 0); } },
        { label: 'No dodge', action: 'skip', callback: () => { wanted = 0; } },
      ],
    });

    if (wanted === null) return false;
    // Roll the grant, not the request — see tests/pool-spend.test.mjs.
    const spent = wanted > 0 ? await def.spendCombatPool(wanted) : 0;
    if (spent !== wanted) {
      ui.notifications.warn(`${def.name}: only ${spent} of ${wanted} Combat Pool dice were available.`);
    }
    const tn = Math.max(2, parseInt(ctx.defTN) || 4);
    const roll = spent > 0
      ? await SR3EActor.firstDice(def, spent, tn, { label: `🎯 ${def.name} — Full Defense Dodge` })
      : { dice: [], ones: 0, glitch: false, physical: false };
    if (!roll) return false;   // cancelled: the dice are handed back and Full Defense stands
    await def.clearFullDefense();
    const { dice, ones } = roll;

    await def._postWaveCard({
      actorId:  ctx.defenderActorId,
      label:    `🎯 ${def.name} — Full Defense Dodge (TN ${tn})`,
      tn,
      pool:     spent,
      wave:     0,
      dice,
      ones,
      glitch:   roll.glitch,
      physicalDice:      roll.physical,
      physicalSuccesses: roll.physical ? roll.successes : undefined,
      isWeaponRoll: false,
      isFullDefenseDodge:  true,
      fullDefenseContext:  ctx,
    });
  }

  /**
   * A shock weapon's extra Damage Code on the melee card (SR3 p.275-276, p.124): staged by the same net successes as the fist, with its own
   * Resist the Shock button (`shock`: Impact armour at half). `winner` is the actor whose weapon delivers it (a STR code reads it).
   */
  static _shockExtraHtml({ extraCode, winner, loser, net, winnerWeaponName, attackerActorId }) {
    const extraBase = extraCode ? game.sr3e.SR3EItem.parseDamageCode(extraCode, winner) : null;
    if (!extraBase) return '';
    const loserName = loser?.name ?? 'Loser';
    const _xs = game.sr3e.SR3EItem.stageDamage(extraBase, net, { meleeRules: true });
    const _xTrack = extraBase.isStun ? 'Stun' : 'Physical';
    const _xPayload = JSON.stringify({
      attackerActorId,
      targetActorId:   actorRef(loser),
      isMelee:         true,
      shock:           true,
      shockCode:       extraCode,   // the Power printed on the shock code sets the stun (SR3 p.124-125)
      stagedPower:     _xs.power,
      stagedLevel:     _xs.level,
      isStun:          extraBase.isStun,
      rawDamage:       extraCode,
    }).replace(/'/g, '&#39;');
    return `
        <div class="sr-staging-result">⚡ Extra ${extraCode} (${winnerWeaponName}) — resisted separately; net ${net} hit${net !== 1 ? 's' : ''} → <strong>${_xs.power}${_xs.level} ${_xTrack}</strong>
          <div style="font-size:11px;color:var(--sr-muted)">Shock weapon: Impact armour counts at half, rounded down (SR3 p.124).</div></div>
        <div class="sr-soak-action">
          <button class="sr-soak-btn" data-payload='${_xPayload}'>
            ⚡ ${loserName}: Resist the Shock (${extraCode})
          </button>
        </div>`;
  }

  /**
   * The charge line under a shock hit (TODO 239): how many are left, a ⚡ Spend a charge button (offered, never done — the weapon's owner or
   * the GM clicks it), and, for a spent weapon, the warning plus — for the GM only — a button to deliver the extra anyway.
   */
  static _shockChargeHtml({ weapon, winner, loser, net, extraCode, delivers, warning, weaponName, attackerActorId }) {
    const now = game.time?.worldTime ?? 0;
    const esc = v => foundry.utils.escapeHTML(String(v ?? ''));
    const line = ShockCharges.cardLine(weapon, now);
    const spend = JSON.stringify({ actorId: actorRef(winner), targetActorId: actorRef(winner), itemId: weapon.id }).replace(/'/g, '&#39;');
    const over = JSON.stringify({ actorId: actorRef(winner), winnerActorId: actorRef(winner), targetActorId: actorRef(loser), attackerActorId,
      extraCode, net, weaponName }).replace(/'/g, '&#39;');
    return `
        <div class="sr-staging-result" ${delivers ? '' : 'style="color:var(--sr-amber)"'}>${esc(delivers ? line : (warning || line))}</div>
        <div class="sr-soak-action">
          ${delivers ? `<button class="sr-shock-charge-btn" data-payload='${spend}'>⚡ Spend a charge</button>` : ''}
          ${!delivers && extraCode ? `<button class="sr-shock-override-btn" data-payload='${over}'>⚡ Deliver the ${esc(extraCode)} anyway (GM)</button>` : ''}
        </div>`;
  }

  /** ⚡ Spend a charge — the weapon's owner or the GM. Takes one (never below 0) and says what is left. */
  static async handleShockChargeClick(btn) {
    const p = JSON.parse(btn.dataset.payload ?? '{}');
    const actor = actorFrom(p.actorId);
    const item = actor?.items?.get?.(p.itemId);
    if (!item) return;
    const now = game.time?.worldTime ?? 0;
    const { left, update } = ShockCharges.spend(item, now, 1);
    if (!Object.keys(update).length) { ui.notifications.warn(`${item.name} has no charge left to spend.`); return; }
    await item.update(update);
    ui.notifications.info(`${item.name}: ${left} of ${ShockCharges.capacity(item)} ${ShockCharges.state(item, now).what} left.`);
  }

  /** ⚡ Deliver the extra anyway (GM): post the staged extra and its Resist button as if the weapon were charged. */
  static async handleShockOverrideClick(btn) {
    const p = JSON.parse(btn.dataset.payload ?? '{}');
    const winner = actorFrom(p.winnerActorId);
    const loser = actorFrom(p.targetActorId);
    const html = SR3EActor._shockExtraHtml({ extraCode: p.extraCode, winner, loser, net: Number(p.net) || 0,
      winnerWeaponName: p.weaponName ?? '', attackerActorId: p.attackerActorId });
    if (!html) return;
    await ChatMessage.create({
      speaker: { alias: 'Melee Result' },
      content: `<div class="sr-roll-card sr-melee-card">
          <div class="sr-roll-header">⚡ ${winner?.name ?? ''} — shock delivered anyway (GM)</div>${html}</div>`,
      style: CONST.CHAT_MESSAGE_STYLES.ROLL,
    });
  }

  /**
   * Post the melee result — announces winner, staged damage, and resist button.
   */
  static async _postMeleeResult(ctx, atkDice, defDice) {
    const atkSuccesses = atkDice.filter(d => d.success).length;
    const defSuccesses = defDice.filter(d => d.success).length;

    const atk = actorFrom(ctx.attackerActorId);
    const def = actorFrom(ctx.defenderActorId);

    // ── Full Defense takes a different shape entirely (p.123-124) ───────────────
    if (ctx.defFullDefense) {
      return SR3EActor._postFullDefenseResult(ctx, atkSuccesses, defSuccesses);
    }

    // p.122 step 3: "The character who rolls the most successes has hit... A tie goes in
    // favor of the attacker." One pure function — see meleeOutcome.
    const _mo         = SR3EActor.meleeOutcome(atkSuccesses, defSuccesses);
    const net         = _mo.net;

    let resultHtml;

    {
      const winnerIsAtk  = _mo.winnerIsAtk;
      const winner       = winnerIsAtk ? atk : def;
      const loser        = winnerIsAtk ? def : atk;
      const winnerName   = winner?.name ?? 'Winner';
      const loserName    = loser?.name  ?? 'Loser';

      // Winner's weapon damage code
      const winnerWeaponId = winnerIsAtk ? ctx.atkWeaponId : ctx.defWeaponId;
      const winnerWeaponName = winnerIsAtk ? ctx.atkWeaponName : ctx.defWeaponName;
      const winnerRawDmg   = winnerIsAtk ? ctx.atkRawDamage : ctx.defRawDamage;
      const winnerDmgBase  = winnerIsAtk ? ctx.atkDamageBase : ctx.defDamageBase;

      let stagingHtml = '';
      let soakBtn     = '';

      // ⚠ `net >= 0`, not `> 0`. A tie is a HIT with net 0 (p.122), so the weapon still does
      // its base Damage Level and the loser still resists — gating on `> 0` would post no soak
      // button and silently delete the attack.
      if (winnerDmgBase) {
        // Melee stages Power past Deadly (p.122) — the exception to the general
        // "Deadly is the ceiling" rule (p.113). This used to be an inline copy of the
        // staging loop, which is why capping stageDamage for the ranged fix left melee
        // silently correct and astral silently wrong. One implementation, one flag.
        const STAGES = ['L','M','S','D'];
        const origIdx = STAGES.indexOf(winnerDmgBase.level);
        const _st   = game.sr3e.SR3EItem.stageDamage(winnerDmgBase, net, { meleeRules: true });
        let   idx   = STAGES.indexOf(_st.level);
        let   power = _st.power;

        // Charging Attack (CC p.86): +1 POWER, and only when the charge actually lands. It is
        // the attacker's option, so it does nothing when the defender wins.
        if (winnerIsAtk && ctx.charging) power += SR3EActor.chargingPowerBonus(true);

        // Called shot (attacker only): stage damage up one further level (cap Deadly).
        const calledStage = winnerIsAtk && ctx.calledShot === 'stage';
        if (calledStage) idx = Math.min(STAGES.length - 1, idx + 1);
        const calledSub   = winnerIsAtk && ctx.calledShot === 'subtarget';

        const finalLevel = STAGES[idx];
        const trackLabel = winnerDmgBase.isStun ? 'Stun' : 'Physical';
        const unchanged  = idx === origIdx && power === winnerDmgBase.power;

        stagingHtml = unchanged
          ? `<div class="sr-staging-result">${winnerRawDmg} — net ${net} hit${net !== 1 ? 's' : ''}, no stage up → <strong>${power}${finalLevel} ${trackLabel}</strong></div>`
          : `<div class="sr-staging-result">📊 ${winnerRawDmg} + ${net} net hits${calledStage ? ' + 🎯 called shot' : ''} → <strong>${power}${finalLevel} ${trackLabel}</strong></div>`;
        if (calledSub) {
          stagingHtml += `<div class="sr-staging-result">🎯 Called shot${ctx.calledShotTarget ? `: ${ctx.calledShotTarget}` : ''} — damage applies to that component.</div>`;
          // …at the loser's weapon (SR3 p.114, TODO 367): the GM may rule it struck the weapon instead of the person.
          if (WeaponDamage.mentionsWeapon(ctx.calledShotTarget)) {
            stagingHtml += SR3EActor._weaponDamageOffer({ cause: 'meleeShot', power, targetRef: actorRef(loser) });
          }
        }

        // A failed charge with damage taken: the charger's Knockdown Test is at +2 INSTEAD of
        // a Quickness test (CC p.86). The loser here IS the charger when the defender won.
        const _chargeFailed = ctx.charging && !winnerIsAtk;
        const _kdMod = SR3EActor.chargingFailure({
          attackFailed: _chargeFailed, knockdownRequired: true,
        }).knockdownTNMod;

        const soakPayload = JSON.stringify({
          attackerActorId: ctx.attackerActorId,
          targetActorId:   actorRef(loser),
          weaponItemId:    winnerWeaponId || undefined,   // lets the soak card see a shock weapon (SR3 p.124-125)
          isMelee:         true,
          knockdownTNMod:  _chargeFailed ? _kdMod : 0,
          stagedPower:     power,
          stagedLevel:     finalLevel,
          isStun:          winnerDmgBase.isStun,
          rawDamage:       winnerRawDmg,
        }).replace(/'/g, '&#39;');

        soakBtn = `
          <div class="sr-soak-action">
            <button class="sr-soak-btn" data-payload='${soakPayload}'>
              🛡 ${loserName}: Resist Damage
            </button>
          </div>`;
      }

    // The weapon's extra Damage Code — the Shock Glove's +7S Stun (SR3 p.275-276, p.124): its OWN Resist Damage
    // button, because a different Power and Level cannot share one test. Staged by the same net successes as the
    // fist, resisted with Impact armour at half (`shock`); the GM applies the wound.
    // Charges (TODO 239, SR3 p.276; M&M p.42): a charged weapon delivers it and OFFERS to spend a charge; a spent one delivers none —
    // the card says so and the GM may deliver it anyway. A weapon with no capacity is not counted.
    const extraCode = ExtraDamage.winnerExtra(ctx, _mo.winnerIsAtk);
    const winnerWeapon = winnerWeaponId ? winner?.items?.get?.(winnerWeaponId) ?? null : null;
    const _charge = winnerWeapon ? ShockCharges.delivers(winnerWeapon, game.time?.worldTime ?? 0) : { delivers: true, tracked: false };
    let extraHtml = extraCode && _charge.delivers
      ? SR3EActor._shockExtraHtml({ extraCode, winner, loser, net, winnerWeaponName, attackerActorId: ctx.attackerActorId }) : '';
    if (_charge.tracked) {
      extraHtml += SR3EActor._shockChargeHtml({ weapon: winnerWeapon, winner, loser, net, extraCode, delivers: _charge.delivers,
        warning: _charge.warning, weaponName: winnerWeaponName, attackerActorId: ctx.attackerActorId });
    }

    // ⚠ "Instead" is EXCLUSIVE — a charger who took damage does NOT also roll Quickness. When
    // no damage lands there is no Knockdown Test to modify, so the Quickness (5) Test is the
    // only consequence, and it needs its own button.
    let chargeHtml = '';
    if (ctx.charging) {
      if (winnerIsAtk) {
        chargeHtml = `<div class="sr-staging-result">🏃 Charging Attack — <strong>+1 Power</strong> (CC p.86)</div>`;
      } else {
        chargeHtml = SR3EActor._chargeFailedHtml(atk, ctx.attackerActorId, !!winnerDmgBase);
      }
    }

      resultHtml = _mo.tie
        ? `<div class="sr-melee-result sr-melee-win">
             ⚔ Tie — ${atkSuccesses} vs ${defSuccesses}. <strong>A tie goes to the attacker</strong> (p.122):
             ${winnerName} hits for base damage.
           </div>
           ${stagingHtml}
           ${chargeHtml}
           ${soakBtn}
           ${extraHtml}`
        : `<div class="sr-melee-result sr-melee-win">
             ⚔ ${winnerName} wins! ${atkSuccesses} vs ${defSuccesses} (net ${net})
           </div>
           ${stagingHtml}
           ${chargeHtml}
           ${soakBtn}
           ${extraHtml}`;
    }

    await ChatMessage.create({
      speaker: { alias: 'Melee Result' },
      content: `
        <div class="sr-roll-card sr-melee-card">
          <div class="sr-roll-header">⚔ ${atk?.name ?? ''} vs ${def?.name ?? ''} — Result</div>
          ${resultHtml}
        </div>`,
      style: CONST.CHAT_MESSAGE_STYLES.ROLL,
    });
  }

  // ---------------------------------------------------------------------------
  // SOAK
  // ---------------------------------------------------------------------------

  /**
   * Present the "who's soaking?" multi-select, then post a soak card for
   * each selected actor. Called from the soak button in a weapon roll card.
   *
   * @param {object} payload  — deserialised from the button's data-payload
   */
  // handleSoakClick removed — target is always identified from the attack context.

    /**
   * Build the soak button HTML — shared between no-dodge and failed-dodge paths.
   */
  static _soakButtonHtml(payload) {
    const targetActor = actorFrom(payload.targetActorId);
    const targetName  = targetActor?.name ?? 'Target';
    const soakPayload = JSON.stringify({
      attackerActorId: payload.attackerActorId,
      targetActorId:   payload.targetActorId,
      weaponItemId:    payload.weaponItemId,
      ammoType:        payload.ammoType ?? null,
      isMelee:         payload.isMelee,
      stagedPower:     payload.stagedPower,
      stagedLevel:     payload.stagedLevel,
      isStun:          payload.isStun,
      rawDamage:       payload.rawDamage,
      // Dodge hits that failed to beat the attack still count toward resisting.
      carriedSuccesses: payload.carriedSuccesses ?? 0,
      // A vehicle that failed to dodge still has its hardened armour against the unaugmented Power (p.149).
      hardenedPower:   payload.hardenedPower,
      // An elemental spell (p.183) — the soak card halves Impact for it (p.196).
      elemental:       payload.elemental === true || undefined,
      // A vehicle hit a person (p.148, TODO 189): resisted on Impact armour, and no Knockdown test is offered.
      useImpact:       payload.useImpact === true || undefined,
      noKnockdown:     payload.noKnockdown === true || undefined,
      // The attacker's successes and the unstaged code, for the net comparison (p.113, TODO 165).
      net:             payload.net ?? undefined,
    }).replace(/'/g, '&#39;');

    return `
      <div class="sr-soak-action">
        <button class="sr-soak-btn" data-payload='${soakPayload}'>
          🛡 ${targetName}: Resist Damage
        </button>
      </div>`;
  }

    /**
   * Roll committed dodge dice and post result card.
   * Called automatically after the attack roll resolves.
   */
  /**
   * Resolve the defender's post-roll defence decision (SR3 sequence step 4).
   *
   * Asks the DEFENDER — on their own screen — whether to dodge, now that they can
   * see how many successes they have to beat. The pool spend routes through the GM,
   * and a declaration of 0 falls straight through to the Damage Resistance Test.
   *
   * @param {object} ctx  payload from `.sr-dodge-declare-btn`
   */
  static async handleDodgeDeclare(ctx) {
    const { SR3EQuery, SR3EItem } = game.sr3e;
    const targetActor = actorFrom(ctx.targetActorId);
    if (!targetActor) return;
    if (targetActor.type === 'vehicle') return SR3EActor._declareRiggerDodge(targetActor, ctx);

    const exchangeId = foundry.utils.randomID();
    const deciderId  = SR3EQuery.deciderFor(targetActor);
    const reserved   = SR3EActor._fullDefenseDice(targetActor);

    // Full Defense is already declared — no question to ask.
    let wanted  = reserved;
    let mode    = 'dodge';
    let parryTN = 0;
    if (reserved === 0) {
      const declared = await SR3EQuery.ask(deciderId, 'sr3e.dodge.declare', {
        exchangeId,
        defenderUuid:    targetActor.uuid,
        attackerName:    ctx.attackerName ?? 'The attacker',
        attackerRef:     ctx.attackerActorId ?? null,   // TODO 440 — did they surprise the defender?
        weaponName:      ctx.rawDamage ?? 'the attack',
        attackSuccesses: ctx.attackSuccesses ?? 0,
        // So the defender sees the TN they are actually rolling against — dodging a
        // ten-round burst while wounded is a very different call from a plain 4.
        burstRounds:     ctx.burstRounds   ?? 0,
        shotgunSpread:   ctx.shotgunSpread ?? 0,
        // Missile Parry (p.170) needs both: it is offered only for a catchable weapon, and
        // its TN is 10 minus the base TN of the band the attack came from.
        weaponType:      ctx.weaponType    ?? null,
        rangeBandIdx:    ctx.rangeBandIdx  ?? null,
      }, { fallback: { dice: 0, mode: 'dodge' } });   // AFK → no defence, resolution continues
      wanted = Math.max(0, declared?.dice ?? 0);
      mode   = declared?.mode === 'parry' ? 'parry' : 'dodge';
      parryTN = declared?.parryTN ?? 0;
    }

    /* Missile Parry · SR3 p.170. A Free Action rolling REACTION plus any pool the defender
     * chose, so — unlike a dodge — zero pool is a perfectly valid declaration and must not
     * fall through to the soak. */
    if (mode === 'parry') {
      const committedPool = wanted > 0 ? await targetActor.spendCombatPool(wanted) : 0;
      return SR3EActor._rollMissileParry(targetActor, committedPool, { ...ctx, parryTN });
    }

    let committed = 0;
    if (wanted > 0) {
      committed = await targetActor.spendCombatPool(wanted);
      if (reserved > 0) {
        await SR3EActor._announceFullDefense(targetActor, committed);
        await targetActor.clearFullDefense();
      }
    }

    if (committed > 0) {
      return SR3EActor._rollDodge(targetActor, committed, { ...ctx, committedDodgeDice: committed });
    }
    // Declined, or nothing left to spend — straight to the Damage Resistance Test.
    return SR3EActor.postSoakCard(ctx.targetActorId, ctx);
  }

  /**
   * The jumped-in rigger of a vehicle, or null: VCR control mode and a driver (SR3 p.149, TODO 373).
   * `cap` is the Control Pool dice one dodge or soak may take.
   */
  static vehicleRigger(vehicle) {
    if (vehicle?.type !== 'vehicle' || vehicle.system?.controlMode !== 'vcr') return null;
    const id     = vehicle.system.driverActorId?.trim();
    const driver = id ? actorFrom(id) : null;
    if (!driver) return null;
    driver.prepareDerivedData();
    const active    = driver.system.activeVCRItemId;
    const vcr       = vcrLevelOf((active && driver.items.get(active)) || CyberCapacity.findVcr(driver.items));
    const available = driver.system.derived?.availableControlPool ?? 0;
    const skill     = Rigging.drivingSkillDice(driver.items, vehicle.system.vehicleType);
    return { driver, vcr, available, skill, cap: Rigging.vehicleTestCap(available, skill) };
  }

  /** The rigger's Dodge Test TN against this attack: Handling with Driving and Dodge modifiers (p.149). */
  static riggerDodgeTN(vehicle, rigger, { burstRounds = 0, shotgunSpread = 0 } = {}) {
    const level = SR3EActor.vehicleDamageLevel(vehicle.system.damage?.value ?? 0);
    return Rigging.vehicleDodge({
      handling:  OffRoad.handling(vehicle),
      vcrLevel:  rigger.vcr,
      burstRounds, shotgunSpread,
      woundMod:  rigger.driver.system.woundMod ?? 0,
      extra:     SR3EActor.vehicleDamageModifiers(level).tn
               + SR3EActor.standingTN(rigger.driver) + SR3EActor.stunnedTN(rigger.driver),
    });
  }

  /** A vehicle's dodge: its rigger is asked, spends Control Pool and rolls; else it resists. */
  static async _declareRiggerDodge(vehicle, ctx) {
    const { SR3EQuery } = game.sr3e;
    const rigger = SR3EActor.vehicleRigger(vehicle);
    if (!(rigger?.cap > 0)) return SR3EActor.postSoakCard(ctx.targetActorId, ctx);
    const declared = await SR3EQuery.ask(SR3EQuery.deciderFor(rigger.driver), 'sr3e.dodge.declare', {
      exchangeId:      foundry.utils.randomID(),
      defenderUuid:    vehicle.uuid,
      attackerName:    ctx.attackerName ?? 'The attacker',
      weaponName:      ctx.rawDamage ?? 'the attack',
      attackSuccesses: ctx.attackSuccesses ?? 0,
      burstRounds:     ctx.burstRounds   ?? 0,
      shotgunSpread:   ctx.shotgunSpread ?? 0,
      attackerRef:     ctx.attackerActorId ?? null,   // TODO 440
    }, { fallback: { dice: 0 } });
    const wanted    = Math.min(Math.max(0, declared?.dice ?? 0), rigger.cap);
    const committed = wanted > 0 ? await rigger.driver.spendControlPool(wanted) : 0;
    if (committed <= 0) return SR3EActor.postSoakCard(ctx.targetActorId, ctx);
    return SR3EActor._rollDodge(vehicle, committed,
      { ...ctx, committedDodgeDice: committed, dodgeTN: declared?.dodgeTN });
  }

  /**
   * Resolve a Dodge Test against an Attack Test. **Pure — no Foundry, no I/O.**
   *
   * Both SR3 rules live here so there is exactly one place to get them wrong:
   *
   * 1. **A tie is a HIT.** "A clean miss occurs if the number of successes from the
   *    target's Combat Pool dice EXCEEDS the attacker's successes", and "if the
   *    number of successes obtained on the Dodge Test are MORE THAN the Attacker
   *    achieved". Both strict. Do not relax to `>=`.
   * 2. **A failed dodge is not a wasted dodge.** "Even if you don't dodge
   *    completely, the successes still count and are added to the Damage Resistance
   *    Successes." They carry into the target's total, which the soak compares with
   *    the attacker's successes (p.113 — `netStagedDamage`, TODO 165).
   *
   * @param {number} dodgeHits
   * @param {number} attackHits
   * @returns {{cleanMiss: boolean, carried: number}}
   */
  /**
   * Resolve one corner's target number on a two-corner card.
   *
   * Precedence: what the user typed → the value computed when the card was built →
   * the SR3 base of 4. Floored at 2, because "no target number can ever be less than
   * 2" (p.112).
   *
   * Pure, and extracted for a reason. This lived inline in eight handlers with two
   * different behaviours: melee, astral and Defragged cybercombat fell back to a
   * **hardcoded 4**, silently discarding the reach differential, the defaulting
   * penalty and the called-shot +4 that `ctxTN` carries; the other five fell back to
   * `ctxTN` with no final guard, so a missing field yielded `Math.max(2, undefined)`
   * — **NaN**, which fails every die. One function has one behaviour.
   *
   * ⚠ A typed **0** falls through to `ctxTN`, not to the floor of 2 — `0` is falsy.
   * That is existing behaviour, pinned by tests rather than changed: a GM typing 0
   * most likely means "as low as possible", so if this is ever revisited, treat it as
   * a deliberate decision and not a tidy-up.
   *
   * @param {string|number|undefined} raw    the card input's value, if the input exists
   * @param {number|undefined} ctxTN         the TN computed when the card was built
   * @param {number} [floor=4]               last resort when neither is usable
   * @returns {number} a target number of at least 2
   */
  static cornerTN(raw, ctxTN, floor = 4) {
    return Math.max(2, parseInt(raw) || ctxTN || floor);
  }

  /**
 * Target number for a Dodge Test — **pure**.  · *SR3 p.113*
 *
 * The book gives the base and all three modifiers in one place:
 *
 *   > "The base target number for this test is 4. The following modifiers apply:
 *   >  • +1 per 3 rounds fired from a burst-fire or full-auto weapon.
 *   >  • +1 per meter of shotgun spread at the target's position (see Shotguns, p. 117).
 *   >  • + Damage Modifiers (p. 126)."
 *
 * All three were missing: `_rollDodge` hardcoded 4, so dodging a ten-round burst was exactly
 * as easy as dodging one pistol shot, and a defender at Serious dodged as though unhurt.
 *
 * ⚠ **The wound modifier is not an oversight in the book — it is worked in the example.**
 * p.113: *"He rolls his 5 Combat Pool dice against a Target Number 5 (4, plus one from the
 * Light wound he took earlier)."* That single parenthesis is the whole rule.
 *
 * ⚠ **`woundMod` is NEGATIVE here**, matching `system.woundMod` everywhere else in this
 * codebase (`Math.min(0, …)`, a penalty carried as a negative). It is SUBTRACTED, exactly as
 * `rollPool` does at its own TN line. Passing a positive number silently makes wounded
 * characters *harder* to hit, which is the one mistake here that looks fine on screen.
 *
 * ⚠ **Burst rounds are the rounds AIMED AT THIS TARGET — not `roundsExpended`.** Walking-fire
 * waste is fired, and counts for recoil, the phase cap and the magazine (see
 * `SR3EItem.roundsExpended`), but it travels *between* targets. It is not volume of fire this
 * defender is dodging, so it is excluded here for the same reason it is excluded from damage.
 *
 * Shotgun spread is a parameter with no caller yet — `choke` is not modelled. See TODO 57.
 *
 * Every modifier is non-negative, so the p.112 floor of 2 cannot bite and is not applied;
 * the result is never below the base 4.
 *
 * @param {object}  [o]
 * @param {number}  [o.burstRounds=0]    rounds sent at THIS target from a BF/FA weapon
 * @param {number}  [o.shotgunSpread=0]  metres of shot spread at the target's position
 * @param {number}  [o.woundMod=0]       the DEFENDER's wound modifier, negative
 * @param {number}  [o.sustain=0]        the DEFENDER's sustained-spell modifier, +2 each (p.178)
 * @returns {number} the Dodge Test target number
 */
  static dodgeTN({ burstRounds = 0, shotgunSpread = 0, woundMod = 0, sustain = 0, drugs = 0, stunned = 0 } = {}) {
    const n = v => Math.max(0, Math.trunc(Number(v) || 0));
    const wound = Math.min(0, Math.trunc(Number(woundMod) || 0));
    return 4 + Math.floor(n(burstRounds) / 3) + n(shotgunSpread) - wound + n(sustain) + n(drugs) + n(stunned);
  }

  /**
   * The parts of a Dodge Test TN, for showing the defender why it is not 4.
   * Same inputs and same arithmetic as `dodgeTN` — kept beside it so they cannot drift.
   *
   * @returns {string[]} human-readable fragments, empty when the TN is a plain 4
   */
  static dodgeTNParts({ burstRounds = 0, shotgunSpread = 0, woundMod = 0, sustain = 0, drugs = 0, stunned = 0 } = {}) {
    const n = v => Math.max(0, Math.trunc(Number(v) || 0));
    const wound = Math.min(0, Math.trunc(Number(woundMod) || 0));
    const parts = [];
    const burst = Math.floor(n(burstRounds) / 3);
    if (burst)         parts.push(`+${burst} burst (${n(burstRounds)} rounds)`);
    if (n(shotgunSpread)) parts.push(`+${n(shotgunSpread)} shot spread`);
    if (wound)         parts.push(`+${-wound} wound`);
    if (n(sustain))    parts.push(`+${n(sustain)} sustaining spells`);
    if (n(drugs))      parts.push(`+${n(drugs)} drugs`);
    if (n(stunned))    parts.push(`+${n(stunned)} stunned`);
    return parts;
  }

  /**
   * Who hit, and by how much, in a standard melee exchange — **pure**.  · *SR3 p.122*
   *
   * Step 3 of the melee sequence, in full:
   *
   *   > "Compare Successes — The character who rolls the most successes has hit his or her
   *   >  opponent. **A tie goes in favor of the attacker.**"
   *
   * ⚠ **A TIE IS A HIT FOR THE ATTACKER**, with net 0 — so step 4 stages nothing and the
   * weapon does its base Damage Level, which the defender then resists at step 5. The system
   * announced "Tie! no damage dealt" instead, which deletes a whole attack.
   *
   * This is the same rule, and the same mistake, as the ranged Dodge Test tie already pinned in
   * `dodgeOutcome` — a strict comparison read as though equality favoured the defender. Melee
   * had it in the opposite direction and was never checked against the book.
   *
   * @param {number} atkHits
   * @param {number} defHits
   * @returns {{winnerIsAtk: boolean, net: number, tie: boolean}}
   */
  static meleeOutcome(atkHits, defHits) {
    const a = Math.max(0, Math.trunc(Number(atkHits) || 0));
    const d = Math.max(0, Math.trunc(Number(defHits) || 0));
    const winnerIsAtk = a >= d;                      // >= : the tie goes to the attacker
    return { winnerIsAtk, net: winnerIsAtk ? a - d : d - a, tie: a === d };
  }

  /**
   * Full Defense — the whole two-stage rule, **pure**.  · *SR3 p.123-124*
   *
   *   > "Attacked characters may choose to only defend themselves. Characters who choose this
   *   >  option **do not do any damage to their opponent**, even if they achieve more successes
   *   >  on their Combat Skill Test.
   *   >
   *   >  A character on Full Defense still makes a Combat Skill Test, but they **may not add any
   *   >  Combat Pool dice** to the test. Compare the successes… If the defender has achieved
   *   >  more successes, the attack has been blocked. Otherwise, note the attacker's net
   *   >  successes.
   *   >
   *   >  The defender may **at this point** make a Dodge Test… **Only Combat Pool dice may be
   *   >  used for this test.** The target number is 4, and any applicable modifiers from the
   *   >  Melee Modifiers Table… A clean miss occurs if the target's successes from Combat Pool
   *   >  dice alone **exceed** the attacker's net successes.
   *   >
   *   >  Otherwise, **subtract the Dodge successes from the attacker's** and apply any remaining
   *   >  successes to staging up the Damage Level."
   *
   * ⚠ **THE DODGE SUBTRACTS FROM STAGING HERE. That is the opposite of the standard rule**, and
   * it is the single most dangerous thing to "unify" in this file. p.113's ordinary Dodge Test
   * says the successes *"are added to the Damage Resistance Successes"* and explicitly do NOT
   * reduce staging (see `dodgeOutcome`). Full Defense's second-stage dodge instead comes off the
   * attacker's net BEFORE staging. Two different dodges, two different arithmetics; reusing
   * `dodgeOutcome` here would silently make Full Defense worse than a normal dodge.
   *
   * ⚠ **Both comparisons are strict, and they point in OPPOSITE directions.** The block needs
   * the defender to have *more* successes; the clean miss needs the dodge to *exceed* the net.
   * A tie on the skill test is therefore not a block — it is net 0, base damage, and the
   * defender still gets to dodge.
   *
   * ⚠ **`dealsDamage` is always false**, even when the defender wins outright. The book says so
   * twice over ("do not do any damage… even if they achieve more successes"), and it is the
   * price of the posture rather than an edge case.
   *
   * @param {object} o
   * @param {number} o.attackHits  the attacker's Combat Skill Test successes
   * @param {number} o.skillHits   the defender's Combat Skill Test successes, POOL-FREE
   * @param {number} [o.dodgeHits] second-stage Dodge Test successes, Combat Pool dice only
   * @returns {{blocked: boolean, net: number, cleanMiss: boolean, remaining: number,
   *            dealsDamage: boolean}}
   */
  static fullDefenseOutcome({ attackHits = 0, skillHits = 0, dodgeHits = 0 } = {}) {
    const n = v => Math.max(0, Math.trunc(Number(v) || 0));
    const a = n(attackHits), d = n(skillHits), g = n(dodgeHits);

    const blocked = d > a;                       // strict: a tie is NOT a block
    const net     = blocked ? 0 : a - d;
    const cleanMiss = !blocked && g > net;       // strict: "exceed the attacker's net successes"
    const remaining = blocked || cleanMiss ? 0 : Math.max(0, net - g);

    return { blocked, net, cleanMiss, remaining, dealsDamage: false };
  }

  /**
   * Knockdown — the whole rule, **pure**.  · *SR3 p.124*
   *
   *   > "Characters struck in ranged or melee combat may be knocked back or possibly down by
   *   >  the blow. When struck, the character must make a Body Test. Against ranged attacks,
   *   >  the target is equal to one-half the Power of the attack, rounding down. Against melee
   *   >  attacks, the target number is the opponent's Strength…
   *   >
   *   >  If the character rolls no successes, he falls down (prone). If he rolls successes,
   *   >  but does not generate enough for his wound level, the character remains standing but
   *   >  takes a step or two away from the direction of the attack (approximately one meter)…
   *   >  If for some reason he cannot step backward (for example, he is up against a wall), he
   *   >  fights at a +2 modifier to his target numbers until he is able to move away.
   *   >  Characters who take a Deadly wound are always knocked down."
   *
   * Knockdown Table — minimum successes to stay standing: **L 2 · M 3 · S 4 · D never**.
   * Verified against p.124 on 2026-08-20; the table extracts cleanly and the prose confirms it
   * independently (*"a character who has taken a Moderate wound must roll at least 3
   * successes"*), so the old warning about a scrambled transcription does not apply.
   *
   * ⚠ **A DEADLY WOUND SKIPS THE TEST ENTIRELY.** Not "needs a very high roll" — there is no
   * number that saves you, which is why the table prints NA rather than 5. Rolling anyway and
   * comparing against an impossible threshold gives the same answer today and stops doing so
   * the moment anyone adds a bonus to the test.
   *
   * ⚠ **WHICH wound level is genuinely ambiguous in the book**, and this takes the per-attack
   * reading. p.124 says both *"how severely damaged the character is"* / *"does not generate
   * enough for **his wound level**"* (the character's condition, cumulative) and *"has taken a
   * Moderate wound"* / *"Characters who **take** a Deadly wound"* (this blow). They agree only
   * for an unhurt target. The per-attack reading wins here for a system-specific reason:
   * damage is never applied automatically, so when this card is built the new wound is not on
   * the sheet yet and the cumulative figure would ignore the hit that caused the test. The
   * threshold is left **editable** on the card, and the target's current wound level is shown
   * beside it, so a table reading it the other way changes one number.
   *
   * @param {object} o
   * @param {string} o.level      damage level actually taken: 'L' | 'M' | 'S' | 'D'
   * @param {number} [o.successes] Body Test successes
   * @param {boolean} [o.tested=true] false when no test has been rolled yet
   * @returns {{needed: number|null, automatic: boolean, knockedDown: boolean,
   *            staggered: boolean, standing: boolean}}
   */
  static knockdownOutcome({ level, successes = 0, tested = true } = {}) {
    const NEEDED = { L: 2, M: 3, S: 4 };
    const lvl    = String(level ?? '').toUpperCase();

    // Deadly is not a hard test, it is no test: "always knocked down".
    if (lvl === 'D') {
      return { needed: null, automatic: true, knockedDown: true, staggered: false, standing: false };
    }

    const needed = NEEDED[lvl] ?? null;
    // An unknown or absent level means nothing was taken — no wound, no knockdown.
    if (needed === null || !tested) {
      return { needed, automatic: false, knockedDown: false, staggered: false, standing: true };
    }

    const hits = Math.max(0, Math.trunc(Number(successes) || 0));
    if (hits === 0)      return { needed, automatic: false, knockedDown: true,  staggered: false, standing: false };
    if (hits < needed)   return { needed, automatic: false, knockedDown: false, staggered: true,  standing: true };
    return { needed, automatic: false, knockedDown: false, staggered: false, standing: true };
  }

  /**
   * Target number for the Knockdown Body Test — **pure**.  · *SR3 p.124, p.116*
   *
   * ⚠ **Ranged uses HALF the attack's POWER — not the soak TN.** The soak rolls against
   * Power minus armour; knockdown ignores armour entirely and halves the raw Power.
   *
   * ⚠ **Melee uses the opponent's STRENGTH ATTRIBUTE**, not the weapon's damage code — even
   * though melee damage is usually written as (STR)M and the two often coincide.
   *
   * ⚠ **Gel rounds are the exception, and they are not halved** (p.116): *"against weapons
   * firing gel rounds the target number for the Body Test to resist knockdown is against the
   * full Power of the attack"*. Gel already carries an armour exception through the same
   * `ammoType`, so both live off one field.
   *
   * @param {object} o
   * @param {number} [o.power]        the attack's Power — ranged
   * @param {number} [o.strength]     the attacker's Strength — melee
   * @param {boolean} [o.isMelee]
   * @param {string} [o.ammoType]
   * @returns {number} a target number of at least 2
   */
  static knockdownTN({ power = 0, strength = 0, isMelee = false, ammoType = null } = {}) {
    if (isMelee) return Math.max(2, Math.trunc(Number(strength) || 0));
    const p = Math.max(0, Math.trunc(Number(power) || 0));
    return Math.max(2, ammoType === 'gel' ? p : Math.floor(p / 2));
  }

  /**
   * Skill-CATEGORY bonus dice available for one skill — **pure**.  · *M&M p.66*
   *
   * Enhanced Articulation is the case this exists for:
   *
   *   > "Possessors roll an additional die when making any Success Test involving Combat,
   *   >  Physical, Technical and Build/Repair Skills. The bonus **also applies to physical use
   *   >  of Vehicle Skills** — driving a car via datajack or piloting a submarine does not
   *   >  qualify for the bonus."
   *
   * ⚠ **FIVE categories, not four.** TODO 10 recorded four and missed the Vehicle sentence;
   * all five exist verbatim in `ACTIVE_SKILL_CATEGORIES`, so the mapping is exact.
   *
   * ⚠ **This is deliberately NOT folded into `skillBonusDice`.** That map is applied
   * automatically at every roll path, and its own doc says consumers must trust it. A category
   * bonus cannot make that promise: the Vehicle clause turns on *"physical use"*, which is a
   * judgement about what the character is doing, not something derivable from the sheet. So a
   * category bonus is **opt-in per roll** — a checkbox on the Roll Skill dialog — and lives in
   * its own derived list. Keeping them apart is what lets `skillBonusDice` keep meaning
   * "always applies".
   *
   * Matching is case-insensitive and trimmed, because the category is free text on the item.
   *
   * @param {Array<{label?: string, dice?: number, categories?: string[]}>} bonuses
   *        `actor.system.derived.skillCategoryBonuses`
   * @param {string} category  the skill's category, e.g. 'Combat skills'
   * @returns {{dice: number, labels: string[]}} total dice offered, and what to call them
   */
  static skillCategoryBonus(bonuses, category) {
    // ⚠ A skill matches its OWN category and anything that category COUNTS AS. Cannon
    // Companion p.87 makes martial arts "considered a Combat skill", so Enhanced Articulation
    // reaches MA:Aikido even though its category string is 'Martial Arts'. Without this a
    // martial artist got the die on Unarmed Combat and Edged Weapons but not on the skill
    // they actually roll — reported from play 2026-08-21. See SKILL_CATEGORY_COUNTS_AS.
    const want = (game.sr3e?.SR3E?.skillCategoriesFor?.(category) ?? [category])
      .map(c => String(c ?? '').trim().toLowerCase())
      .filter(Boolean);
    if (!want.length) return { dice: 0, labels: [] };

    let dice = 0;
    const labels = [];
    for (const b of (Array.isArray(bonuses) ? bonuses : [])) {
      const n = Math.trunc(Number(b?.dice) || 0);
      if (n <= 0) continue;
      const cats = (Array.isArray(b?.categories) ? b.categories : [])
        .map(c => String(c ?? '').trim().toLowerCase());
      // ⚠ `some`, not `includes` — one match anywhere is enough, and a bonus covering BOTH a
      // category and something it counts as must still only pay out once.
      if (!want.some(w => cats.includes(w))) continue;
      dice += n;
      if (b.label) labels.push(b.label);
    }
    return { dice, labels };
  }

  /**
   * Split an item's free-text `improvedSkillCategory` into category names.
   * Commas only — category names themselves contain a slash ("Build/Repair skills").
   */
  static parseSkillCategories(raw) {
    return String(raw ?? '')
      .split(',')
      .map(c => c.trim())
      .filter(Boolean);
  }

  /**
   * What a failed Charging Attack costs the charger — **pure**.  · *Cannon Companion p.86*
   *
   *   > "A running start can increase the effectiveness of an attack. If a character moved **2
   *   >  or more meters** to attack his target, he gains a **+1 bonus to the Power** of the
   *   >  attack…
   *   >
   *   >  If a character **fails** a charging attack (the defender wins or dodges), the character
   *   >  must make a **Quickness (5) Test or fall prone**. If the character must already make a
   *   >  Knockdown Test because the defender inflicted damage, **modify that target number by +2
   *   >  instead**."
   *
   * ⚠ **"Instead" is exclusive — it is one test or the other, never both.** A charger who ate a
   * counter-attack does NOT roll Quickness as well; their existing Knockdown Test simply gets
   * harder. Running both would punish the same failure twice, and is the obvious way to write
   * this wrong.
   *
   * ⚠ **The +2 lands on the CHARGER's Knockdown Test**, which is the one they make because the
   * DEFENDER hurt them — not on any test the defender makes.
   *
   * ⚠ **+1 POWER, not a target number.** Almost everything else on the melee surface moves a TN;
   * this moves damage, and only when the charge lands.
   *
   * @param {object} o
   * @param {boolean} o.attackFailed       the defender won or dodged
   * @param {boolean} [o.knockdownRequired] the charger is already making a Knockdown Test
   * @returns {{quicknessTN: number|null, knockdownTNMod: number}}
   */
  static chargingFailure({ attackFailed = false, knockdownRequired = false } = {}) {
    if (!attackFailed)     return { quicknessTN: null, knockdownTNMod: 0 };
    if (knockdownRequired) return { quicknessTN: null, knockdownTNMod: 2 };
    return { quicknessTN: 5, knockdownTNMod: 0 };
  }

  /* ══════════════════════════════════════════════════════════════════════════════
   *  Adept powers — pure rules.  TODO 60, 63, 64.
   *
   *  All of these are Foundry-free so they can be unit-tested and mutated. Each is the
   *  single implementation of its rule; nothing below re-derives them inline.
   * ══════════════════════════════════════════════════════════════════════════════ */

  /**
   * Powers that change a specific derived number rather than granting dice.
   *
   * Kept apart from `SR3E.adeptPowerEffects` because each lands somewhere different —
   * armour, the wound modifier, an unarmed damage code — and a generic table that could
   * express all of them would be harder to read than four named cases.
   */
  static _directPowerKind(name) {
    const n = String(name ?? '').trim();
    if (/^pain resistance/i.test(n))     return 'painResistance';
    if (/^mystic armor/i.test(n))        return 'mysticArmor';
    if (/^penetrating strike/i.test(n))  return 'penetratingStrike';
    if (/^killing hands/i.test(n))       return 'killingHands';
    if (/^missile parry/i.test(n))       return 'missileParry';
    // A turn-order move, not a number — the tracker's ⚡ reads the item (scripts/data/quick-strike.mjs).
    if (/^quick\s*strike/i.test(n))      return 'quickStrike';
    return null;
  }

  /**
   * The Damage Level a Killing Hands power was purchased at · *SR3 p.170*
   *
   * Ships as four separate items — `Killing Hands STR(Light)` through `(Deadly)` — at .5, 1,
   * 2 and 4 Power Points, so the level is in the name and nowhere else.
   */
  /* ══════════════════════════════════════════════════════════════════════════════
   *  Karma & advancement · SR3 p.244-245 — TODO 80
   *
   * Pure, and living here rather than on the sheet for the usual reason: the sheet cannot be
   * imported without Foundry, and every one of these is a costing rule that a test should be
   * able to pin. `SR3EActorSheet` delegates.
   *
   * ⚠ **The book's worked examples cannot distinguish right from wrong here**, which is how
   * six defects survived. Every printed cost lands on an integer, where rounding up and
   * rounding down agree; and Brick's Stealth 5 / Quickness 6 is one apart, where the
   * skill-rating and attribute-rating specialisation caps agree. Tests must use the
   * fractional and divergent cases deliberately.
   * ══════════════════════════════════════════════════════════════════════════════ */

  /**
   * Cost to raise a skill to `newRating` · *SR3 p.245, Skill Improvement Cost Table*
   *
   * | New rating is… | Active | Knowledge/Language |
   * |---|---|---|
   * | ≤ the linked Attribute | 1.5 | 1 |
   * | ≤ 2× the linked Attribute | 2 | 1.5 |
   * | > 2× the linked Attribute | 2.5 | 2 |
   *
   * ⚠ **"Multiply the number given on the table by the new rating (round fractions DOWN)."**
   * This was `Math.ceil` until 2026-08-31, overcharging roughly half of all purchases by one
   * — an active skill to 3 at or below its attribute cost 5 where the book charges 4. Every
   * worked example in the book lands on an integer, so none of them catch it.
   */
  static karmaSkillCost(newRating, attrRating, isActive) {
    const n = Number(newRating) || 0;
    const a = Number(attrRating) || 0;
    const m = n <= a     ? (isActive ? 1.5 : 1)
            : n <= 2 * a ? (isActive ? 2   : 1.5)
            :              (isActive ? 2.5 : 2);
    return Math.floor(n * m);
  }

  /**
   * Cost to raise a specialisation to `newRating` · *SR3 p.245*
   *
   * ⚠ **Identical for active and knowledge skills** — the table's two specialisation columns
   * are the same (.5 / 1 / 1.5). Taking no `isActive` argument looks like an omission beside
   * `karmaSkillCost` and is not one; do not "fix" it.
   *
   * ⚠ Rounds DOWN, same clause as above.
   */
  static karmaSpecCost(newRating, attrRating) {
    const n = Number(newRating) || 0;
    const a = Number(attrRating) || 0;
    const m = n <= a ? 0.5 : n <= 2 * a ? 1 : 1.5;
    return Math.floor(n * m);
  }

  /**
   * Cost to learn a skill you do not have · *SR3 p.245*
   *
   * > "New skills can be purchased at a skill rating of 1, by paying a cost of 1 in Good
   * > Karma. New skills only cost 1, whether they are Active, Knowledge, or Language Skills."
   *
   * ⚠ **A flat rate that BYPASSES the cost table** — it is not `karmaSkillCost(1, …)`, which
   * would charge 2 for an active skill. That is why this is its own function taking no
   * arguments rather than a branch inside the table: there is nothing to compute, and any
   * signature that accepted a rating or a skill type would invite someone to use them.
   */
  static karmaNewSkillCost() {
    return 1;
  }

  /**
   * Cost to raise an Attribute to `newRating` · *SR3 p.244*
   *
   * > "A character can increase Physical and Mental Attributes 1 point (at a time) by paying a
   * > number of Good Karma points equal to **twice** the rating to which the Attribute is being
   * > raised… To improve an Attribute above the Racial Modified Limit has a cost equal to **3x**
   * > the rating to which the Attribute is being raised."
   *
   * ⚠ **The multiplier turns on the NEW rating against the limit, not the old one.** A human
   * going 6 → 7 is already above the limit of 6 when they pay, so it is 21 rather than 14.
   *
   * ⚠ **Cost, not cap.** Nothing here refuses a purchase past the Racial Modified Limit or
   * past the Attribute Maximum (`limit × 1.5`). The system's ethos is that a GM is never
   * fighting it; charging the right price is a rule, refusing the buy would be a guardrail.
   * `karmaAttributeMaximum` exists so the sheet can SAY which side of the line the buy is on.
   */
  static karmaAttributeCost(newRating, racialLimit) {
    const n = Number(newRating) || 0;
    const l = Number(racialLimit) || 0;
    return n * (n > l ? 3 : 2);
  }

  /**
   * `Racial Modified Limit × 1.5` · *SR3 p.244*. Reported, never enforced.
   * ⚠ One rule with `racialMax`: the Racial Attribute Limit Table (p.245) prints the result
   * rounded UP (7 → 11, 9 → 14, troll Body "11 (17)"). This floored (10/13/16) until 0.7.0, so
   * Spend Karma said "past max" a point early.
   */
  static karmaAttributeMaximum(racialLimit) {
    return SR3EActor.racialMax(Number(racialLimit) || 0);
  }

  /**
   * How many specialisations a skill may carry · *SR3 p.245*
   *
   * > "There may be more than one specialization to a base skill, up to a maximum number of
   * > specializations equal to the base skill's **Linked Attribute Rating**."
   *
   * ⚠ **The LINKED ATTRIBUTE's rating, not the skill's.** The code gated on the skill rating
   * until 2026-08-31, which diverges in both directions: Stealth 2 / Quickness 6 was allowed
   * 2 where the book allows 6, and Stealth 6 / Quickness 3 was allowed 6 where the book allows
   * 3. Brick, the book's own example, has Stealth 5 and Quickness 6 — one apart, so the
   * example reads correctly under either rule and proves nothing.
   */
  static karmaMaxSpecialisations(attrRating) {
    return Math.max(0, Number(attrRating) || 0);
  }

  /**
   * The rating a specialisation is bought or raised to · *SR3 p.245*
   *
   * > "To begin a new specialization, you must buy the specialization at rating 1 point higher
   * > than your base skill… To improve the specialization beyond that, follow the rules above
   * > as normal."
   *
   * `system.specialisations[].level` is the **bonus** over the base skill, so a spec at level
   * L rolls `base + L` and the next purchase is `base + L + 1`. A brand-new one (level 0, not
   * yet bought) costs `base + 1`.
   *
   * ⚠ **There is no cap.** The sheet stopped every specialisation at level 2 until
   * 2026-08-31; the sentence above says the opposite.
   */
  static karmaSpecTargetRating(baseRating, currentLevel = 0) {
    return (Number(baseRating) || 0) + (Number(currentLevel) || 0) + 1;
  }

  /**
   * Split a karma award between the Karma Pool and Good Karma · *SR3 p.242, p.244*
   *
   * > "All awarded Karma counts as Good Karma, except for every twentieth point, which is added to
   * > the character's Karma Pool. Human characters add every tenth point to their Karma Pool." (p.242)
   *
   * > "Shetani, an elf character, has a Total Karma of 62, Good Karma of 10, and Karma Pool of
   * > 4… Every twentieth point has been added to the Karma Pool (each character starts with 1
   * > Karma Pool) and **the rest (59)** has gone to Good Karma."
   *
   * ⚠ **The twentieth point goes to the Pool INSTEAD of Good Karma, not as well as.** 62 total
   * yields 3 Pool points and **59** Good Karma. The sheet added the full award to Good Karma
   * *and* granted the Pool points until 2026-08-31, so a character gained an extra point of
   * Good Karma per 20 earned.
   *
   * ⚠ **`poolGained` is a DELTA across the whole award**, so one large award grants every
   * twentieth point it crosses rather than only one. That part was always right.
   *
   * @returns {{newTotal:number, poolGained:number, goodKarma:number}} `goodKarma` is the
   *          amount to ADD to the spendable pool, not the new total.
   */
  static karmaAward(totalKarma, amount, metatype) {
    const t = Math.max(0, Number(totalKarma) || 0);
    const a = Math.max(0, Number(amount) || 0);
    const d = SR3EActor.karmaPoolDivisor(metatype);
    const newTotal   = t + a;
    const poolGained = Math.floor(newTotal / d) - Math.floor(t / d);
    return { newTotal, poolGained, goodKarma: a - poolGained };
  }

  /**
   * How much Karma buys a Karma Pool point · *SR3 p.246*
   *
   * > "**One-twentieth (one-tenth for humans)** of all Karma earned goes into the character's
   * > Karma Pool (every twentieth/tenth point earned)."
   *
   * ⚠ **Humans accrue at DOUBLE rate.** This is the metatype's whole mechanical compensation
   * for having no attribute advantages, and it was missing until 2026-09-01 (TODO 81).
   *
   * ⚠ **[#80](TODO.md)'s tests did not catch it** because they pinned only Shetani, an **elf**
   * (p.244). The human rule is stated where the Karma section opens — p.242, *"Human characters add
   * every tenth point to their Karma Pool"* — with **Brynn**, a human, worked across p.242/244
   * (12 karma → Pool 2, Good Karma 11; 9 more → Pool 3, Good Karma 19), and again on p.246. The
   * Karma audit of 2026-10-25 corrected this note, which said the human clause appeared only on p.246,
   * and pinned Brynn in `tests/karma.test.mjs`.
   *
   * ⚠ **An unknown or missing metatype gives 20, not 10.** The actor field defaults to
   * `'human'`, so a real character gets the right answer; this default protects a CALL SITE
   * that forgets to pass one, where guessing human would silently double someone's Pool.
   * Matching is case-insensitive because the Bio tab renders `system.metatype` as free text
   * ("Species") — a GM typing "Human" must not fall through to 20.
   */
  static karmaPoolDivisor(metatype) {
    return String(metatype ?? '').trim().toLowerCase() === 'human' ? 10 : 20;
  }

  /**
   * The Karma Pool a character with this career total should have · *SR3 p.244, p.246*
   *
   * `1 + ⌊total / divisor⌋` — **"each character starts with 1 Karma Pool"**, which the data
   * model initialised to 0 until 2026-08-31, over a divisor that is **10 for humans** and 20
   * for everyone else.
   *
   * ⚠ **Migration `0.4.5.7` deliberately does NOT call this any more.** It corrects the
   * starting point on characters already in play, and it must keep meaning exactly that: it
   * compares against `⌊total / 20⌋`, the value the old code produced for every metatype, and
   * adds one. Wiring it to a function whose divisor later changed would have turned a
   * documented "+1" into a silent 3 → 7 jump for humans — and on a `totalKarma` that TODO 81
   * shows was never reliably written in the first place. Correcting the human accrual
   * retroactively is not something the data supports; new awards get it right.
   */
  static karmaPoolForTotal(totalKarma, metatype) {
    const d = SR3EActor.karmaPoolDivisor(metatype);
    return 1 + Math.floor(Math.max(0, Number(totalKarma) || 0) / d);
  }

  /**
   * A Karma Pool BIGGER than the career total can have given · SR3 p.244, p.246 · TODO 217 (a Pool of 9
   * after 34 Karma: an import from before the fix). Null when it is not. ⚠ Only a figure ABOVE the rule's
   * is named: burned points (and the Hand of God) lower a Pool for ever, so a smaller one is normal.
   * A notice for the GM, never a change — a houseruled Pool stays as typed.
   *
   * @returns {null | {pool:number, expected:number, total:number}}
   */
  static karmaPoolExcess(sys) {
    const pool     = Number(sys?.karmaPool) || 0;
    const total    = Math.max(0, Number(sys?.totalKarma) || 0);
    const expected = SR3EActor.karmaPoolForTotal(total, sys?.metatype);
    return pool > expected ? { pool, expected, total } : null;
  }

  /* ── Missile Parry · SR3 p.170 ─────────────────────────────────────────────────────
   *
   * > "You can catch slow-moving missile weapons such as arrows, thrown knives, or shuriken
   * > out of the air. Make a Reaction Test (plus any Combat Pool dice you choose to allocate
   * > to the test) against a Target Number of 10, minus the base target number for the range
   * > of incoming attack… To successfully grab the missile weapon out of the air, you must
   * > generate more successes with your Reaction Test than the attacker achieved on the
   * > Attack Test. Ties go to the attacker. Using Missile Parry is a Free Action."
   */

  /**
   * The Missile Parry target number — **pure**.  · *SR3 p.170*
   *
   * `10 − the base target number for the range the attack came from`, floored at 2 like every
   * other TN (p.112). The Weapon Range Table's base numbers are 4 / 5 / 6 / 9, so a parry runs
   * TN 6 at short range down to TN 2 at extreme: **the further away the archer, the easier the
   * catch**, which is the point of the rule.
   *
   * ⚠ **The book's worked example contradicts the table it cites, and the table wins.** The
   * example reads *"against an arrow coming from long range, the target number is 2 (10 − 8,
   * the base Target Number for long range)"*. Long range on the WEAPON RANGE TABLE (p.111) is
   * **6**, not 8 — 8 is the **Grenade** Range Table's long column (p.119), and grenades are
   * not something you catch. The same sentence's short-range half (10 − 4 = 6) agrees with
   * both tables, so only the long figure is wrong. Bow, Thrown Knife and Shuriken — the exact
   * weapons this power names — are rows *in* the Weapon Range Table, which settles it.
   * This implements the RULE sentence ("the base target number for the range of incoming
   * attack"), giving TN 4 at long range where the example says 2. The number is shown with
   * its derivation and stays editable, so a table that prefers the example can use it.
   *
   * @param {number} baseRangeTN  4 / 5 / 6 / 9 — the attack's own base range TN
   * @returns {number} a target number of at least 2
   */
  static missileParryTN(baseRangeTN) {
    return Math.max(2, 10 - (Number(baseRangeTN) || 0));
  }

  /**
   * Resolve a Missile Parry against an Attack Test. **Pure — no Foundry, no I/O.**
   *
   * ⚠ **Strict, and the book says so twice over:** *"you must generate more successes… Ties
   * go to the attacker."* Same trap as `dodgeOutcome` and `meleeOutcome` — do not relax to
   * `>=`.
   *
   * ⚠ **A failed parry carries NOTHING.** This is the one place it differs from `dodgeOutcome`,
   * and the difference is not an oversight. p.113 makes its carry rule specific to the Dodge
   * Test — *"the successes still count and are added to the Damage Resistance Successes"* —
   * and Missile Parry is a **Reaction Test**, not a Dodge Test. Its text says only what counts
   * as catching the missile. Reusing `dodgeOutcome` here would silently invent a partial
   * credit the power was never given, which matters because parrying and dodging draw on the
   * same Combat Pool.
   *
   * @param {number} parryHits
   * @param {number} attackHits
   * @returns {{caught: boolean}}
   */
  static missileParryOutcome(parryHits, attackHits) {
    return { caught: (parryHits ?? 0) > (attackHits ?? 0) };
  }

  /**
   * May this defender parry this attack? **Pure.**
   *
   * ⚠ **"Slow-moving" is the whole restriction, and it excludes firearms.** The power names
   * arrows, thrown knives and shuriken — the `projectile` and `thrown` item types. A bullet is
   * not on the list and must never be offered, or the power becomes a general anti-ranged
   * defence at Cost 1.
   *
   * ⚠ Grenades are `thrown` but never reach here: the AoE path resolves by scatter and posts
   * soak cards directly, with no defence declaration. That is structural rather than checked,
   * so it is worth knowing if the AoE flow is ever reworked.
   */
  static canMissileParry(defender, weaponType) {
    if (!defender?.system?.derived?.missileParry) return false;
    return ['projectile', 'thrown'].includes(String(weaponType ?? ''));
  }

  static killingHandsLevel(name) {
    const m = /killing hands.*\((light|medium|moderate|serious|deadly)\)/i.exec(String(name ?? ''));
    if (!m) return null;
    // ⚠ The pack says "Medium"; SR3's damage levels are L/M/S/D where M is *Moderate*. The
    // shipped name is the odd one out, so both spellings map to M.
    return { light: 'L', medium: 'M', moderate: 'M', serious: 'S', deadly: 'D' }[m[1].toLowerCase()] ?? null;
  }

  /**
   * Collect the situational bonuses that apply to a given situation · TODO 70.
   *
   * @param {Array}  bonuses    `actor.system.derived.situationalBonuses`
   * @param {string} situation  a key from `SR3E.adeptSituations`
   * @returns {{dice:number, tn:number, pool:number, labels:string[]}}
   *
   * ⚠ **Summing is correct here, unlike the reflex packages.** Two powers covering the same
   * situation are two separate purchases — Rooting and Enhanced Balance both resist knockdown,
   * and an adept who paid for both gets both. Nothing in the rules makes them exclusive.
   * ⚠ Returns zeroes rather than null for an unknown situation, so a caller can add the result
   * unconditionally without a guard at every site.
   */
  static situationalBonus(bonuses, situation) {
    const want = String(situation ?? '').trim();
    const out = { dice: 0, tn: 0, pool: 0, labels: [] };
    if (!want) return out;
    for (const b of (Array.isArray(bonuses) ? bonuses : [])) {
      if (b?.situation !== want) continue;
      out.dice += Math.trunc(Number(b.dice) || 0);
      out.tn   += Math.trunc(Number(b.tn)   || 0);
      out.pool += Math.trunc(Number(b.pool) || 0);
      if (b.label) out.labels.push(b.label);
    }
    return out;
  }

  /**
   * The wound modifier, offset by Pain Resistance · *SR3 p.170*
   *
   * > "Subtract your level of Pain Resistance from your current damage before determining your
   * > injury modifiers. For example, an adept with 3 levels of Pain Resistance does not suffer
   * > any modifiers for being Lightly or Moderately wounded. At 4 boxes of damage, the adept
   * > has only a +1 injury modifier."
   *
   * ⚠ **It reduces the damage used for the LOOKUP, never the wound track.** Touching the track
   * would un-fill boxes the GM ticked and move the character further from unconscious, which
   * the power does not do — *"It does not reduce actual damage, only its effect on you."*
   * ⚠ Applies to BOTH tracks: *"Pain Resistance works equally on both the Physical and Stun
   * Condition Monitors."*
   */
  static painAdjustedBoxes(boxes, painResistance = 0) {
    return Math.max(0, (Math.trunc(Number(boxes) || 0)) - Math.max(0, Math.trunc(Number(painResistance) || 0)));
  }

  /**
   * Damage Compensators' level · *M&M p.71* — the bioware `Damage Compensators[1]`…`[9]`, level in
   * the name (the pack stores `rating: 0`; `itemRating` reads either). The HIGHEST set counts,
   * not the sum — one character, one nervous system.
   */
  static damageCompensatorLevel(items) {
    let lvl = 0;
    for (const i of items ?? []) {
      if (i?.type === 'bioware' && /damage\s*comp/i.test(i.name ?? '')) lvl = Math.max(lvl, itemRating(i));
    }
    return lvl;
  }

  /**
   * Racial Modified Limit for one attribute · *SR3 p.245*
   *
   * Unknown metatypes fall back to human, which is the table's baseline of 6 — a metavariant
   * the GM has typed by hand reads as human rather than as zero, and zero would make every
   * boost Serious drain immediately.
   */
  static racialLimit(metatype, attribute) {
    const table = globalThis.game?.sr3e?.SR3E?.racialLimits ?? SR3EActor._RACIAL_LIMITS_FALLBACK;
    const row   = table[String(metatype ?? 'human').toLowerCase()] ?? table.human;
    return row?.[attribute] ?? 6;
  }

  /**
   * An actor's Racial Modified Limit for one attribute: the table's figure with Exceptional Attribute (+1) and Infirm (a lower
   * maximum pulls the limit down) — SRComp pp.17, 20 (TODO 432). Everything about an ACTOR's limit asks this, not `racialLimit`.
   */
  static racialLimitOf(actor, attribute) {
    return EdgesFlaws.attributeLimits(attribute, SR3EActor.racialLimit(actor?.system?.metatype, attribute), actor?.system?.derived?.edgeFlaw).limit;
  }

  /**
   * …and the maximum that goes with it: limit × 1.5, less Infirm's points on a Physical Attribute (SRComp p.20). ⚠ Not
   * `karmaAttributeMaximum(racialLimitOf(…))` — Infirm lowers the maximum without touching the limit until it falls below it.
   */
  static attributeMaximumOf(actor, attribute) {
    return EdgesFlaws.attributeLimits(attribute, SR3EActor.racialLimit(actor?.system?.metatype, attribute), actor?.system?.derived?.edgeFlaw).max;
  }

  /**
   * Racial Attribute Maximum — *"equal to their Racial Modified Limit times 1.5"* (p.244).
   *
   * ⚠ Rounds HALF UP, which is what reproduces every printed cell of the Racial Attribute
   * Limit Table: 7→11 (10.5), 9→14 (13.5), 11→17 (16.5), 5→8 (7.5). Rounding down would
   * miss four of the twenty non-human entries — and always in the direction that makes
   * Drain harsher.
   */
  static racialMax(limit) {
    return Math.round((limit ?? 6) * 1.5);
  }

  /**
   * Natural dermal armor's Body augmentation · *SR3 p.56* — 1 for a troll, else 0.
   * Matched case-insensitively and trimmed: `system.metatype` was free text until 2026-09-11,
   * so older actors can carry "Troll" or "troll ". See `SR3E.racialDermalArmor`.
   */
  static racialDermalArmor(metatype) {
    const table = globalThis.game?.sr3e?.SR3E?.racialDermalArmor ?? { troll: 1 };
    return table[String(metatype ?? '').trim().toLowerCase()] ?? 0;
  }

  /**
   * What a Body roll may OFFER for resisting disease or toxin · TODO 98.
   *
   * Every `toxin` source summed — a dwarf's racial +2, Nephritic Screen, Body Control — since
   * two sources covering one situation are two purchases (see `situationalBonus`). The roll
   * dialog shows it as an unticked checkbox; nothing applies it automatically, because only a
   * human knows the Body Test is against a toxin.
   * @returns {{ dice: number, label: string }}  label is '' when there is nothing to offer
   */
  static toxinResistanceOffer(bonuses) {
    const b = SR3EActor.situationalBonus(bonuses, 'toxin');
    return {
      dice:  b.dice,
      label: b.dice ? `Resisting disease or toxin: ${b.dice > 0 ? '+' : '−'}${Math.abs(b.dice)} (${b.labels.join(' + ')})` : '',
    };
  }

  /** The roll card's words for those dice: " — resisting disease or toxin (+2)", with a real minus for Weak Immune System; '' at 0. */
  static toxinRollNote(dice) {
    const n = Math.trunc(Number(dice) || 0);
    return n ? ` — resisting disease or toxin (${n > 0 ? '+' : '−'}${Math.abs(n)})` : '';
  }

  /**
   * Racial situational bonuses · *SR3 p.56* — a dwarf's +2 against disease and toxins.
   * Returns fresh `situationalBonuses` entries (copies, so a derivation can never mutate the
   * config table). See `SR3E.racialSituational` · TODO 98.
   */
  static racialSituational(metatype) {
    const table = globalThis.game?.sr3e?.SR3E?.racialSituational
      ?? { dwarf: [{ situation: 'toxin', dice: 2, label: 'Dwarf resistance (SR3 p.56)' }] };
    return (table[String(metatype ?? '').trim().toLowerCase()] ?? [])
      .map(b => ({ label: b.label, situation: b.situation, dice: b.dice ?? 0, tn: b.tn ?? 0, pool: 0 }));
  }

  /**
   * Natural Reach · *SR3 p.56, p.121* — 1 for a troll, else 0. See `SR3E.racialReach`.
   */
  static racialReach(metatype) {
    const table = globalThis.game?.sr3e?.SR3E?.racialReach ?? { troll: 1 };
    return table[String(metatype ?? '').trim().toLowerCase()] ?? 0;
  }

  /**
   * A fighter's melee Reach · *SR3 p.121* — the weapon's Reach plus natural Reach.
   *
   * > *"Trolls have a natural Reach of 1 that is cumulative with weapon Reach."*
   *
   * ⚠ This is each fighter's ABSOLUTE Reach; the differential is taken from the pair by the
   * caller. Adding natural Reach to the difference instead would give a troll against a troll
   * a phantom +1 — equal reach must still cancel.
   *
   * `actor` may be a vehicle or a spirit; no metatype reads as 0.
   * @returns {{ total: number, weapon: number, natural: number }}
   */
  static meleeReach(weapon, actor) {
    const w = Math.trunc(Number(weapon?.system?.reach) || 0);
    const n = SR3EActor.racialReach(actor?.system?.metatype);
    return { total: w + n, weapon: w, natural: n };
  }

  /**
   * Armour the character's implants provide · *SR3 p.300; M&M p.27-28, p.68* · TODO 75.
   *
   * > *"Armor gained in this fashion is cumulative with worn armor."* (Bone Lacing, SR3 p.300)
   * > *"Armor provided is cumulative with worn armor."* (Ceramic/Kevlar lacing, M&M p.27)
   * > *"…cumulative with externally worn armor."* (Orthoskin, M&M p.68)
   * > Dermal Sheath: *"impact armor equal to one-half the rating, rounded up"* (M&M p.28)
   *
   * Per item: `bonusImpact`/`bonusBallistic` when the GM has set a number (0 included), else
   * the `IMP`/`BAL` codes in the item's upstream `mods` string, which the packs carry and
   * which match the books row for row. Cyberware and bioware only.
   *
   * ⚠ **Plastic Bone Lacing gives none**, per the Bone Lacing TABLE (p.303: *"+1 Body"* only)
   * — the p.300 prose says plastic adds impact armour too, and the table is what ships.
   * ⚠ **Not modelled:** M&M p.33's reduction of implant armour/Body bonuses for a character
   * with three or more cyber replacements, and cyberlimb body plating (M&M p.35).
   *
   * @returns {{ impact: number, ballistic: number,
   *             sources: Array<{name: string, impact: number, ballistic: number}> }}
   */
  static implantArmor(items) {
    const out = { impact: 0, ballistic: 0, sources: [] };
    for (const i of CyberCapacity.fitted(items ?? [])) {   // a cyberlimb's built-in armour too (TODO 276)
      if (i?.type !== 'cyberware' && i?.type !== 'bioware') continue;
      const s = i.system ?? {};
      let fromMods = null;
      const mods = () => (fromMods ??= parseMods(s.mods).unmapped.reduce((a, u) => {
        if (u.code === 'IMP') a.impact += u.value;
        if (u.code === 'BAL') a.ballistic += u.value;
        return a;
      }, { impact: 0, ballistic: 0 }));
      const impact    = Number.isFinite(s.bonusImpact)    ? s.bonusImpact    : mods().impact;
      const ballistic = Number.isFinite(s.bonusBallistic) ? s.bonusBallistic : mods().ballistic;
      if (!impact && !ballistic) continue;
      out.impact    += impact;
      out.ballistic += ballistic;
      out.sources.push({ name: i.name, impact, ballistic });
    }
    return out;
  }

  /**
   * The armour that resists damage — worn armour plus implant armour · TODO 75.
   *
   * One answer for every consumer (the soak card, Falling Damage, the Body+armour stat
   * picker), so they cannot disagree. Vehicles use their Armor attribute for both.
   *
   * ⚠ **Damage resistance only.** Armour encumbrance (the Quickness penalty) still reads worn
   * armour alone — no rule found says implant armour adds to it, and M&M p.35 says the one
   * implant armour that does count (cyberlimb plating) *"does not count toward layering"*.
   * @returns {{ ballistic: number, impact: number,
   *             worn: {name: string|null, ballistic: number, impact: number},
   *             implants: ReturnType<typeof SR3EActor.implantArmor> }}
   */
  static armorRatings(actor) {
    if (actor?.type === 'vehicle') {
      const v = vehicleStat(actor, 'armor');   // its mods included (TODO 265)
      return { ballistic: v, impact: v, worn: { name: null, ballistic: v, impact: v, pieces: [] },
               implants: { impact: 0, ballistic: 0, sources: [] } };
    }
    // Each piece's own ratings — gel packs on unarmoured clothing make it 1/1 (CC p.53, TODO 276).
    const pieces = SR3EActor.wornArmorItems(actor).map(i => ({
      name: i.name, ...ArmorMods.ratings(i), outfit: ArmorOutfits.lineOf(i),
      accessory: SR3EActor.isArmorAccessory(i),
    }));
    const lay  = SR3EActor.layeredArmor(pieces);
    const worn = { name: pieces.length ? pieces.map(p => p.name).join(' + ') : null,
                   ballistic: lay.ballistic, impact: lay.impact, pieces: lay.pieces };
    const implants = SR3EActor.implantArmor(actor?.items);
    // A worn gyro harness "provides an additional point of impact and ballistic armor" (p.282, TODO 18).
    const gyro = SR3EActor.gyroMount(actor) ? 1 : 0;
    return { ballistic: worn.ballistic + implants.ballistic + gyro, impact: worn.impact + implants.impact + gyro,
             worn, implants, gyro };
  }

  /* ── Gyro stabilization · SR3 p.113, p.282 (TODO 18) ─────────────────────────────────────
   *
   * > "The total recoil and movement modifiers are reduced by -1 for every point of gyro-
   * > stabilization the system provides … cumulative with recoil compensation." — p.113
   * > "Gyro systems add +4 to the wearer's target numbers in melee combat, and only allow him to
   * > use half his Combat Pool dice." — p.282 (standard Rating 5, deluxe 6)
   * ⚠ **The FULL rating on EACH — the maintainer's ruling, 2026-09-15.** p.112 ("recoil or movement")
   * and p.113 ("the total recoil and movement modifiers") disagree; the maintainer read them as mixing
   * gyros up with recoil compensators. Ordinary recoil compensation affects recoil only; a gyro affects
   * both, in full. Cannon Companion p.34 words its Max-Gyro that way: *"provides 7 points of recoil
   * compensation and reduces movement modifiers by 7."* So recoil never uses up the movement offset,
   * which matters: difficult-terrain running alone is +6.
   * ⚠ A gyro is a worn harness: a Gyro Mount (or CC Max-Gyro) gear item not in storage. Its drawbacks
   * come with it. */
  static GYRO_RE = /gyro[\s-]*(mount|stabili)|max[\s-]*gyro/i;

  /** The worn gyro harness, or null. Gear only (the FN-AAL Gyrojet is a pistol), never from storage. */
  static gyroMount(actor) {
    return (actor?.items ?? []).find(i => i.type === 'gear' && SR3EActor.GYRO_RE.test(i.name ?? '')
      && !SR3EActor._itemFlag(i, 'stored')) ?? null;
  }

  /**
   * The gyro this actor fires `weapon` with, and why (TODO 368): the worn harness (standard 5, deluxe 6, Max-Gyro 7 — the packs store it)
   * or a Cyberarm Gyromount (M&M p.36: 3, installed in a cyberarm, a weapon up to a light machine gun), the higher of the two, never
   * both. `{ rating, source, name, sources, warnings }` — `Gyro.pick`. No `weapon`: no size check.
   */
  static gyroFor(actor, weapon = null) {
    const harness = SR3EActor.gyroMount(actor);
    // Installed cyberware, built into a limb too — never anything in Storage (the same reach as a smartlink).
    const cyberarms = [...CyberCapacity.flatten(actor?.items ?? [])].filter(i => Gyro.isCyberarm(i) && ItemMods.passesToActor(i));
    return Gyro.pick({ harness, harnessRating: harness ? itemRating(harness) : 0, cyberarms, weapon });
  }

  /** The gyro's rating (0 = none) — `gyroFor`. The harness's costs (melee TN, Combat Pool, armour) still come only from `gyroMount`. */
  static gyroRating(actor, weapon = null) {
    return SR3EActor.gyroFor(actor, weapon).rating;
  }

  /** +4 to the wearer's melee target numbers (p.282). */
  static gyroMeleeTN(actor) { return SR3EActor.gyroMount(actor) ? 4 : 0; }

  /** The gyro against recoil, with its full rating still there for movement (the ruling above):
   *  `{ recoil, used, left }` — `left` is what the GM window offsets movement with, always the rating. */
  static gyroOnRecoil(rating, recoil) {
    const r = Math.max(0, Number(recoil) || 0), g = Math.max(0, Number(rating) || 0);
    const used = Math.min(g, r);
    return { recoil: r - used, used, left: g };
  }

  /* ── Stacks of items — splitting and merging · TODO 113 ─────────────────────────────── */

  /**
   * The field that counts a stack, or `null` for an item that is not a stack.
   * Gear, thrown weapons and projectiles count in `quantity`; ammunition's stockpile in `rounds`,
   * or in `reloads` when it is a stock of clips / speed-loaders (TODO 114).
   */
  static stackField(item) {
    if (item?.type === 'ammunition') return AmmoStock.stock(item.system).field;
    return Number.isFinite(Number(item?.system?.quantity)) && item?.system?.quantity !== null
      && item?.system?.quantity !== undefined ? 'quantity' : null;
  }

  /**
   * What makes two stacks "the same thing" and so safe to merge: type, name and every system
   * field except the count. ⚠ Deliberately strict — two stim patches whose notes differ stay
   * two stacks rather than one silently losing its notes.
   */
  static stackKey(item) {
    const field = SR3EActor.stackField(item);
    const sys = { ...(item?.system ?? {}) };
    if (field) delete sys[field];
    const sorted = Object.keys(sys).sort().reduce((o, k) => (o[k] = sys[k], o), {});
    return `${item?.type}|${item?.name}|${JSON.stringify(sorted)}`;
  }

  /**
   * Plan moving `moving` of a stack of `have` to the other side of storage · TODO 113. Pure.
   *
   * @param {{have:number, moving:number, target?:{id:string, qty:number}|null}} p
   *   `target` — an identical stack already on the destination side, to merge into.
   * @returns {{ moving:number, sourceQty:number|null, flipSource:boolean,
   *             target:{id:string, qty:number}|null, createQty:number|null }}
   *   `sourceQty: null` = delete the source (all of it merged away); `flipSource` = the whole
   *   item changes side, as a non-stack always did; `createQty` = a new stack on the far side.
   */
  static planStackMove({ have, moving, target = null } = {}) {
    const h = Math.max(0, Math.floor(Number(have) || 0));
    const m = Math.min(h, Math.max(0, Math.floor(Number(moving) || 0)));
    const plan = { moving: m, sourceQty: h, flipSource: false, target: null, createQty: null };
    if (m <= 0) return plan;                                      // nothing moves
    const whole = m >= h;
    if (target) {
      plan.target    = { id: target.id, qty: (Math.floor(Number(target.qty) || 0)) + m };
      plan.sourceQty = whole ? null : h - m;                      // merged: source shrinks or goes
    } else if (whole) {
      plan.flipSource = true;                                      // the item itself moves
    } else {
      plan.sourceQty = h - m;
      plan.createQty = m;                                          // a new stack on the far side
    }
    return plan;
  }

  /** Read one of this system's item flags from a Foundry Item or a plain test object. */
  static _itemFlag(item, key) {
    return typeof item?.getFlag === 'function'
      ? item.getFlag('The2ndChumming3e', key)
      : item?.flags?.The2ndChumming3e?.[key];
  }

  /** A helmet or shield — added to other armour in full, never layered · *SR3 p.285*. */
  static isArmorAccessory(item) {
    const pats = globalThis.game?.sr3e?.SR3E?.armorAccessories ?? [/\bhelmet\b/i, /\bshield\b/i];
    return pats.some(re => re.test(String(item?.name ?? '')));
  }

  /**
   * The armour pieces an actor is wearing · TODO 112.
   *
   * ⚠ **Any number of pieces.** The actor used to hold ONE `system.equippedArmor` id, so
   * putting on a helmet took the coat off — reported in play; p.285 allows both. A piece is now
   * worn when its item carries the `worn` flag. The old field is still honoured, so actors and
   * macros that set it (the importer, the Chrome Threat generator) keep working with no
   * migration: its item counts as worn too.
   *
   * ⚠ A **stored** item is never worn — storage is the character's stash, not their body.
   */
  static wornArmorItems(actor) {
    const legacy = actor?.system?.equippedArmor || null;
    return [...(actor?.items ?? [])].filter(i =>
      i?.type === 'armor'
      && !SR3EActor._itemFlag(i, 'stored')
      && (SR3EActor._itemFlag(i, 'worn') === true || (legacy && i.id === legacy)));
  }

  /**
   * Layered armour and what it costs the wearer · *SR3 p.285* — TODO 112. Pure.
   *
   * **Protection**, per armour type:
   * > "add the rating of the highest-rated piece to one-half (round down) the rating of the
   * > next highest-rated piece of clothing or armor"
   * A third body piece adds nothing. Helmets and shields are **added in full** (*"This does not
   * count as layering"*).
   *
   * **Combat Pool** — *ARMOR AND COMBAT POOL*, the same page: *"for every 2 full points that a
   * character's separate Ballistic or Impact Armor Rating exceed Quickness Attribute, reduce his
   * or her Combat Pool by one die."* Read off the **full** ratings of everything worn — the book's
   * Twitch loses dice *"because he's wearing 9 points of ballistic and 7 of impact"*.
   * ⚠ **Rounded UP**, against the text's "2 full points": Twitch's 9 against Quickness 6 is 3
   * over and costs him **2** dice, which only rounding up gives; the armour-jacket example (2 over
   * → 1 die) agrees either way. The worked example wins, as it did for the code before this.
   * ⚠ **It is the Combat Pool, not Quickness.** The system used to lower Quickness itself —
   * dragging Reaction and every Quickness test down with it — which the book never says.
   *
   * **Quickness penalty** — layering only: *"add together the Ballistic Armor Ratings of the
   * armor pieces. Each point by which this total exceeds the character's Quickness Attribute
   * acts as a target number modifier to all Quickness-related tests"*. Two or more BODY pieces
   * make it layering; a helmet or shield does not, but its Ballistic still counts toward the
   * total. So a coat and a helmet alone carry no Quickness penalty.
   *
   * @param {{name:string, ballistic:number, impact:number, accessory?:boolean, outfit?:string}[]} pieces
   * @param {number} [quickness]   omit to skip the two burdens
   */
  static layeredArmor(pieces = [], quickness = null) {
    const n    = v => Math.max(0, Number(v) || 0);
    // `poolBallistic` / `poolImpact`, where a piece has them, are what the Combat Pool reads — gel packs count 50% higher
    // there only (CC p.54, TODO 276). Everything else reads the real ratings.
    // The pieces of one outfit are ONE piece first, added and rounded down (CC pp.45-46) — so nothing here is a fraction.
    const all  = ArmorOutfits.combine(pieces).map(p => ({ ...p, ballistic: n(p.ballistic), impact: n(p.impact),
      poolBallistic: n(p.poolBallistic ?? p.ballistic), poolImpact: n(p.poolImpact ?? p.impact) }));
    const body = all.filter(p => !p.accessory);
    const acc  = all.filter(p => p.accessory);

    const layer = key => {
      const r = body.map(p => p[key]).sort((a, b) => b - a);
      return (r[0] ?? 0) + Math.floor((r[1] ?? 0) / 2) + acc.reduce((s, p) => s + p[key], 0);
    };
    const sumBallistic = all.reduce((s, p) => s + p.ballistic, 0);
    const sumImpact    = all.reduce((s, p) => s + p.impact, 0);
    const layered      = body.length >= 2;

    const q = Number(quickness);
    const hasQ = quickness !== null && quickness !== undefined && Number.isFinite(q);
    const poolB = all.reduce((s, p) => s + p.poolBallistic, 0);
    const poolI = all.reduce((s, p) => s + p.poolImpact, 0);
    const over = hasQ ? Math.max(0, Math.max(poolB, poolI) - q) : 0;

    return {
      ballistic: layer('ballistic'),
      impact:    layer('impact'),
      sumBallistic, sumImpact, layered,
      combatPoolPenalty: Math.ceil(over / 2),
      quicknessTN: hasQ && layered ? Math.max(0, sumBallistic - q) : 0,
      pieces: all.map(p => ({ name: p.name, ballistic: p.ballistic, impact: p.impact,
                              role: p.accessory ? 'accessory' : 'layer' })),
    };
  }

  /**
   * What gives this actor dermal armor, if anything · *SR3 p.116* · TODO 75.
   *
   * A troll's hide (`racialDermalArmor`) and any cyberware on `SR3E.dermalArmorImplants` —
   * Dermal Plating or a Dermal Sheath. Returns labels so the soak card can say which one
   * negated the flechette increase. Every owned item counts, as for Essence: there is no
   * "installed" flag.
   * @returns {string[]}  empty when the actor has none
   */
  static dermalArmorSources(actor) {
    const out = [];
    if (SR3EActor.racialDermalArmor(actor?.system?.metatype) > 0) out.push('troll dermal armor');
    const pats = globalThis.game?.sr3e?.SR3E?.dermalArmorImplants
      ?? [/^\s*dermal\s+(plating|sheath)\b/i, /^\s*d\.\s*sheath\b/i, /^\s*dermal\s+armou?r\b/i];
    for (const i of CyberCapacity.fitted(actor?.items ?? [])) {
      if (i?.type !== 'cyberware') continue;
      if (pats.some(re => re.test(String(i.name ?? '')))) out.push(i.name);
    }
    return out;
  }

  /**
   * Does flechette raise this target's Damage Level? · *SR3 p.116*
   *
   * > *"Against unarmored targets, flechette rounds increase their Damage Codes by one level…
   * > Dermal armor negates the Damage Level increase of flechette ammunition."*
   *
   * Only an UNARMOURED target takes the increase (an armoured one gets `flechetteArmor`
   * instead), and dermal armour cancels it.
   *
   * `dermalArmor` is a count of sources — see `dermalArmorSources`, which covers a troll's
   * hide and Dermal Plating / Dermal Sheath (TODO 75).
   */
  static flechetteRaisesLevel({ ballistic = 0, impact = 0, dermalArmor = 0 } = {}) {
    if (Math.max(ballistic, impact) > 0) return false;
    return !(dermalArmor > 0);
  }

  /**
   * An `(f)` Damage Code against dermal armor · *SR3 p.116* — TODO 161.
   *
   * > *"Dermal armor negates the Damage Level increase of flechette ammunition."*
   *
   * An `(f)` code already contains that one-level increase, so negating it drops the level one step.
   * Ruled by the maintainer, 2026-09-28, with or without worn armour. ⚠ **Dermal armor only**: an `(f)`
   * weapon against worn armour keeps its code (also ruled 2026-09-28) — p.116 names dermal armor alone.
   *
   * @returns {0|1} the levels to drop
   */
  static flechetteCodedDrop({ dermalArmor = 0 } = {}) {
    return dermalArmor > 0 ? 1 : 0;
  }

  /**
   * An imported character's finished attribute ratings · *SR3 p.56* — the importer's rule.
   *
   * The Shadowrun Character Generator exports a character's attributes in TWO parts: the points
   * the player allocated (`attributes`) and the Racial Modifications Table's contribution
   * (`raceBonuses`). Its own sheet shows their sum. The importer read only the first until
   * 2026-09-11, so a troll allocated Body 5 arrived as Body 5 instead of 10 — every imported
   * metahuman came in at human ratings.
   *
   * @param {object} o
   * @param {object} o.allocation   the export's `attributes`, keyed `Body`, `Quickness`, …
   * @param {string} o.race         the export's `race` (`'Troll'`, …)
   * @param {object} [o.raceBonuses] the export's `raceBonuses`
   * @returns {{attributes: object, modifiers: object, source: string, belowOne: string[]}}
   *
   * ⚠ **The export's own `raceBonuses` wins when it carries anything**, because that is the
   * character the player actually built. The book's table (`SR3E.racialModifiers`) is the
   * fallback, used when the export's bonuses are absent or all zero for a non-human — the
   * generator's default state is an all-zero `raceBonuses`, so zeros on a troll mean "never
   * filled in", not "this troll has no modifiers". `source` says which was used.
   *
   * ⚠ **Only the six bought attributes.** `raceBonuses` also carries `Reaction`, `Initative`
   * (sic) and a `Notes` string; Reaction is derived from Quickness and Intelligence here, so
   * adding a racial Reaction on top would count those modifiers twice.
   *
   * ⚠ **A rating below 1 is REPORTED, not clamped** — p.56: *"Magic is the only Attribute that
   * can have a value of 0."* A troll allocated 2 Charisma lands on 0, which is an illegal
   * character the GM needs to see, not one the importer should quietly repair to 1.
   */
  static racialAttributes({ allocation = {}, race = '', raceBonuses } = {}) {
    const KEYS = { body: 'Body', quickness: 'Quickness', strength: 'Strength',
                   charisma: 'Charisma', intelligence: 'Intelligence', willpower: 'Willpower' };
    const num  = v => (Number.isFinite(Number(v)) ? Number(v) : 0);
    const key  = String(race ?? '').trim().toLowerCase() || 'human';
    const table = globalThis.game?.sr3e?.SR3E?.racialModifiers ?? SR3EActor._RACIAL_MODS_FALLBACK;

    const exported = {};
    let exportedAny = false;
    for (const [k, g] of Object.entries(KEYS)) {
      exported[k] = num(raceBonuses?.[g]);
      if (exported[k] !== 0) exportedAny = true;
    }

    let modifiers, source;
    if (exportedAny)              { modifiers = exported;                   source = 'export'; }
    else if (key === 'human')     { modifiers = { ...table.human };         source = 'none'; }
    else if (table[key])          { modifiers = { ...table[key] };          source = 'table'; }
    else                          { modifiers = { ...table.human };         source = 'unknown'; }

    const attributes = {}, belowOne = [];
    for (const [k, g] of Object.entries(KEYS)) {
      // `?? 3` is the importer's long-standing default for a missing attribute.
      attributes[k] = num(allocation?.[g] ?? 3) + (modifiers[k] ?? 0);
      if (attributes[k] < 1) belowOne.push(k);
    }
    return { attributes, modifiers, source, belowOne };
  }

  /* ── Explaining an attribute on hover · TODO 100 (requested in play) ───────────────── */

  /** What a source `kind` reads as on the sheet. */
  static ATTRIBUTE_SOURCE_KINDS = {
    cyber: 'cyberware', bio: 'bioware', adept: 'adept power', racial: 'racial',
    boost: 'Attribute Boost', triggered: 'switched on', drug: 'drug', note: '',
  };

  /** Sum of the sources of the given kinds — what one chip on the sheet shows. */
  static attributeSourceSum(sources = [], kinds = []) {
    return (sources ?? []).filter(x => kinds.includes(x.kind)).reduce((a, x) => a + (Number(x.amount) || 0), 0);
  }

  /**
   * The hover text for one attribute: its base, every modifier by name, and the total.
   * `sources` are `derived.attributeSources[key]` — recorded as each bonus was applied, so this
   * explains the arithmetic rather than re-deriving it. A source with no amount is a NOTE
   * (a bonus that did not apply, and why). Pure.
   *   Quickness 7
   *   Base 4
   *   +2  Muscle Replacement [2] (cyberware)
   *   +1  Adrenal Pump [1](trig) — 3 Combat Turns left (switched on · M&M p.63)
   */
  static attributeBreakdown({ label = '', base = 0, sources = [], total = null, baseLabel = 'Base' } = {}) {
    const sign = n => (n >= 0 ? `+${n}` : `−${Math.abs(n)}`);
    const lines = [`${label}${total !== null ? ` ${total}` : ''}`, `${baseLabel} ${base}`];
    for (const x of sources ?? []) {
      const kind = SR3EActor.ATTRIBUTE_SOURCE_KINDS[x.kind] ?? x.kind ?? '';
      const tag  = [kind, x.note && x.amount ? x.note : ''].filter(Boolean).join(' · ');
      lines.push(x.amount
        ? `${sign(x.amount)}  ${x.label}${tag ? ` (${tag})` : ''}`
        : `—  ${x.label}${x.note ? `: ${x.note}` : ''}`);
    }
    return lines.join('\n');
  }

  /**
   * The Attribute Boost activation TN · *SR3 p.168*
   *
   * > "make a Magic Test against a target number equal to one half the base (unaugmented)
   * > rating of the Attribute being boosted (round up)"
   *
   * ⚠ **BASE, not current.** Boosting an already-augmented Strength does not get harder,
   * which is the whole reason the book says "unaugmented" — reading `.value` here would
   * punish the adept for their own cyberware and for a boost already running.
   * ⚠ Rounds UP; the expiry TN below rounds up too, but off a different number.
   */
  static attributeBoostTN(baseRating) {
    return Math.max(2, Math.ceil((baseRating ?? 0) / 2));
  }

  /**
   * Ceiling on a boosted attribute · *SR3 p.169*
   *
   * > "No Attribute can be boosted to greater than twice its Racial Modified Limit"
   */
  static attributeBoostCap(limit) {
    return (limit ?? 6) * 2;
  }

  /**
   * The Drain Resistance TN when the boost lapses · *SR3 p.169*
   *
   * > "The target number is equal to one-half the boosted Attribute value (round up)"
   *
   * ⚠ **BOOSTED, not base** — the opposite of `attributeBoostTN`. The two are one page
   * apart and read almost identically; using the base here makes a big boost free.
   */
  static attributeBoostDrainTN(boostedValue) {
    return Math.max(2, Math.ceil((boostedValue ?? 0) / 2));
  }

  /**
   * Attribute Boost Drain Table · *SR3 p.169*
   *
   * | Boosted Attribute Rating is | Drain Level |
   * |---|---|
   * | ≤ Racial Modified Limit | L |
   * | up to Racial Attribute Maximum | M |
   * | up to 2× Racial Modified Limit | S |
   *
   * ⚠ Graded on the **total boosted value**, not on the size of the boost. A troll boosting
   * Strength 10→12 stays inside the limit table's first band far more easily than a human
   * going 6→8, and that asymmetry is the point of the rule.
   */
  static attributeBoostDrainLevel({ boosted = 0, limit = 6 } = {}) {
    if (boosted <= limit)                        return 'L';
    if (boosted <= SR3EActor.racialMax(limit))   return 'M';
    return 'S';
  }

  /**
   * Improved Ability dice, capped · *SR3 p.169* — TODO 60
   *
   * > "You cannot have more additional dice than your base skill rating or your Magic
   * > Attribute, whichever is less. For example, an adept with Pistols 4 and Magic 5 cannot
   * > have more than 4 Improved Ability (Pistols) dice."
   *
   * ⚠ Against the **base skill rating**, not the rating plus a specialisation — a
   * specialisation is not the skill getting better.
   * ⚠ Against **effective** Magic, so it moves with Essence and Bio Index. An adept who
   * loses Magic loses the dice, which is the same principle as losing the powers (p.168).
   * ⚠ A skill the adept does not have at all is rating 0, so the cap is 0. That is RAW —
   * there are no additional dice to add to a skill you cannot roll — and it is why the
   * defaulting clause (TODO 61) is a separate question rather than a special case here.
   */
  static improvedAbilityDice({ level = 0, skillRating = 0, magic = 0 } = {}) {
    return Math.max(0, Math.min(level, skillRating, magic));
  }

  /**
   * Improved Reflexes does not stack with technology · *SR3 p.169* — TODO 64
   *
   * > "The maximum level of Improved Reflexes is 3, and the increase cannot be combined
   * > with technological or other magical increases to Reaction or Initiative."
   *
   * Returns the package that applies, plus whether a conflict was suppressed so the sheet
   * can say so.
   *
   * ⚠ **The book forbids combining; it does not say which side wins.** In play nobody buys
   * both deliberately — it happens when a character is handed chrome, or the reverse — so
   * this takes the BETTER package rather than refusing to derive anything. That follows the
   * project ethos (warn, never silently sum, keep everything hand-editable): the character
   * is not punished for a combination the rules simply do not allow, and the sheet reports
   * what was dropped.
   * ⚠ **Initiative dice decide it, then Reaction.** A die is worth far more than a point of
   * Reaction across a Combat Turn, so comparing on Reaction first would pick wrong exactly
   * when the two are close.
   * ⚠ Ties go to the adept: it is the character's own Magic, and it cannot be removed
   * surgically.
   */
  static reflexBonus({ adeptRea = 0, adeptInit = 0, cyberRea = 0, cyberInit = 0 } = {}) {
    const adept = { rea: adeptRea, initDice: adeptInit };
    const cyber = { rea: cyberRea, initDice: cyberInit };
    const adeptHas = adept.rea !== 0 || adept.initDice !== 0;
    const cyberHas = cyber.rea !== 0 || cyber.initDice !== 0;

    // Only one source — no conflict, and summing is the same as choosing.
    if (!adeptHas) return { ...cyber, conflict: false, source: cyberHas ? 'cyber' : 'none', dropped: null };
    if (!cyberHas) return { ...adept, conflict: false, source: 'adept', dropped: null };

    const adeptWins = adept.initDice > cyber.initDice
      || (adept.initDice === cyber.initDice && adept.rea >= cyber.rea);
    return adeptWins
      ? { ...adept, conflict: true, source: 'adept', dropped: cyber }
      : { ...cyber, conflict: true, source: 'cyber', dropped: adept };
  }

  /**
   * Mirror of `SR3E.racialLimits`, for the pure rules to fall back on when there is no
   * Foundry global — the unit tests import this class directly. Kept beside the rule that
   * reads it; `config.js` remains the source a human edits.
   */
  static _RACIAL_LIMITS_FALLBACK = {
    human: { body: 6, quickness: 6, strength: 6, charisma: 6, intelligence: 6, willpower: 6 },
    elf:   { body: 6, quickness: 7, strength: 6, charisma: 8, intelligence: 6, willpower: 6 },
    dwarf: { body: 7, quickness: 6, strength: 8, charisma: 6, intelligence: 6, willpower: 7 },
    ork:   { body: 9, quickness: 6, strength: 8, charisma: 5, intelligence: 5, willpower: 6 },
    troll: { body: 11, quickness: 5, strength: 10, charisma: 4, intelligence: 4, willpower: 6 },
    other: { body: 6, quickness: 6, strength: 6, charisma: 6, intelligence: 6, willpower: 6 },
  };

  /** Mirror of `SR3E.racialModifiers` (SR3 p.56), for the same reason as the limits above. */
  static _RACIAL_MODS_FALLBACK = {
    human: { body: 0, quickness: 0,  strength: 0, charisma: 0,  intelligence: 0,  willpower: 0 },
    dwarf: { body: 1, quickness: 0,  strength: 2, charisma: 0,  intelligence: 0,  willpower: 1 },
    elf:   { body: 0, quickness: 1,  strength: 0, charisma: 2,  intelligence: 0,  willpower: 0 },
    ork:   { body: 3, quickness: 0,  strength: 2, charisma: -1, intelligence: -1, willpower: 0 },
    troll: { body: 5, quickness: -1, strength: 4, charisma: -2, intelligence: -2, willpower: 0 },
  };

  /* ══════════════════════════════════════════════════════════════════════════════
   *  Attribute Boost — the activated flow.  SR3 p.168-169, TODO 63.
   * ══════════════════════════════════════════════════════════════════════════════ */

  /**
   * Ask for a Force… no: ask nothing, and roll the Magic Test.
   *
   * The only choice the adept has is *whether* to boost — the level is the power's, the TN
   * is arithmetic, and the duration is the roll's. So the dialog states the bargain (TN,
   * gain, the Drain it will cost) and asks for confirmation rather than pretending to
   * collect input.
   *
   * ⚠ **No pool dice.** Spell Pool augments *"Spell Success Tests and Drain Resistance Tests
   * in spellcasting, Dispelling, and for Spell Defense"* and explicitly *"cannot be used to
   * augment Conjuring or any other magic-related tests"* (p.43). This is one of the others.
   */
  static async openAttributeBoost(actor, itemId) {
    const item = actor?.items?.get(itemId);
    if (!item) { ui.notifications.warn('SR3E: Attribute Boost power not found.'); return; }

    const attribute = globalThis.game?.sr3e?.SR3E?.attributeBoostTarget?.(item.name);
    if (!attribute) {
      ui.notifications.warn(`SR3E: could not tell which Attribute "${item.name}" boosts.`);
      return;
    }
    if (AdeptGeasa.powerOff(item.system, actor.system.powerGeasa)) {
      ui.notifications.warn(`${item.name}: its geas is broken, so the power does not function (MitS p.33).`);
      return;
    }

    const attr    = actor.system.attributes ?? {};
    const base    = attr[attribute]?.base  ?? 0;
    const current = attr[attribute]?.value ?? 0;
    const magic   = attr.magic?.value ?? 0;
    if (magic < 1) { ui.notifications.warn('SR3E: no Magic dice to roll.'); return; }

    const level = item.system?.hasLevels ? (item.system?.level ?? 1) : 1;
    const limit = SR3EActor.racialLimitOf(actor, attribute);
    const cap   = SR3EActor.attributeBoostCap(limit);
    // ⚠ TN off the BASE rating (p.168 says "unaugmented"); the Drain TN below is off the
    // BOOSTED value (p.169). Two different numbers, one page apart.
    const tn      = SR3EActor.attributeBoostTN(base);
    const wouldBe = Math.min(current + level, cap);
    const label   = attribute.charAt(0).toUpperCase() + attribute.slice(1);

    const already = actor.system.attributeBoost?.[attribute];
    const running = (already?.turns ?? 0) > 0
      ? `<div class="sr-alert sr-alert--danger" style="margin-bottom:6px">
           ⚠ A boost is already running (${already.turns} turn${already.turns !== 1 ? 's' : ''} left).
           Re-rolling replaces it, and only the new one will charge Drain.
         </div>` : '';

    const cyber = CyberCapacity.fitted(actor.items ?? []).some(i =>
      (i.type === 'cyberware' || i.type === 'bioware')
      && (i.system?.[{ body: 'bonusBod', quickness: 'bonusQui', strength: 'bonusStr' }[attribute]] ?? 0) > 0);
    const cyberWarn = cyber
      ? `<div class="sr-alert sr-alert--danger" style="margin-bottom:6px">
           ⚠ ${label} is already raised by cyberware or bioware. Attribute Boost is
           <em>"not compatible with any artificial (cyberware) enhancements, nor spell-based
           increases"</em> (p.169). Not blocked — the GM adjudicates.
         </div>` : '';

    let go = false;
    await foundry.applications.api.DialogV2.wait({
      window: { title: `${item.name} — Magic Test` },
      content: `
        <div style="font-size:12px">
          ${running}${cyberWarn}
          <table style="width:100%;border-collapse:collapse">
            <tr><td style="padding:2px 8px 2px 0">Magic Test</td>
                <td style="text-align:right"><strong>${magic} dice vs TN ${tn}</strong></td></tr>
            <tr><td style="padding:2px 8px 2px 0">TN is ½ the <em>base</em> ${label} (${base}), round up</td>
                <td style="text-align:right">—</td></tr>
            <tr><td style="padding:2px 8px 2px 0">${label} while boosted</td>
                <td style="text-align:right"><strong>${current} → ${wouldBe}</strong></td></tr>
            <tr><td style="padding:2px 8px 2px 0">Duration</td>
                <td style="text-align:right">successes, in Combat Turns</td></tr>
            <tr><td style="padding:2px 8px 2px 0">Drain when it lapses</td>
                <td style="text-align:right"><strong>${SR3EActor.attributeBoostDrainTN(wouldBe)}${SR3EActor.attributeBoostDrainLevel({ boosted: wouldBe, limit })}</strong> Stun</td></tr>
          </table>
          <p style="margin:8px 0 0;font-size:10px;color:var(--sr-dim)">
            No pool dice — Spell Pool cannot augment this test (p.43).
            Ceiling is 2× Racial Modified Limit = ${cap}.
          </p>
        </div>`,
      buttons: [
        { label: '🎲 Roll Magic', action: 'go', default: true, callback: () => { go = true; } },
        { label: 'Cancel', action: 'cancel' },
      ],
    });
    if (!go) return;

    await actor.rollPool(magic, tn, `💪 ${item.name} — Magic Test`, {
      isAttributeBoostRoll: true,
      attributeBoostContext: {
        actorId: actorRef(actor), attribute, attrLabel: label, level, current, cap, limit,
      },
    });
  }

  /* ══════════════════════════════════════════════════════════════════════════════
   *  Triggered cyber/bioware.  M&M p.63 (Adrenal Pump), p.71 (Pain Editor).  TODO 30.
   * ══════════════════════════════════════════════════════════════════════════════ */

  /**
   * Switch a triggered augmentation on or off.
   *
   * A **toggle** flips and stays. A **duration** rolls its turns and starts counting down.
   *
   * ⚠ **The duration is ROLLED, not chosen** — *"roll 1D6 for each level; the die result
   * indicates the number of Combat Turns"* (p.63). The dialog reports the roll rather than
   * asking, because the character does not decide how long their own adrenaline lasts.
   */
  static async toggleAugmentation(actor, itemId) {
    const info = (actor?.system?.derived?.triggeredAugmentations ?? []).find(a => a.id === itemId);
    if (!info) { ui.notifications.warn('SR3E: that augmentation is not on this actor.'); return; }

    const set = async changes => {
      if (!game.users.activeGM?.isSelf) {
        await game.sr3e.SR3EQuery.asGM('sr3e.actor.set', { uuid: actor.uuid, changes });
        return;
      }
      await actor.update(changes);
    };

    // ── Toggle: on/off, no duration, no cost ───────────────────────────────────────
    if (info.kind === 'toggle') {
      const now = !info.active;
      await set({ [`system.augmentations.${itemId}.active`]: now });
      await ChatMessage.create({
        speaker: ChatMessage.getSpeaker({ actor }),
        content: `<div class="sr-roll-card">
          <div class="sr-roll-header">⚙ ${actor.name} — ${info.label} ${now ? 'engaged' : 'disengaged'}</div>
          ${now ? `<div class="sr-roll-meta">+1 Willpower, −1 Intelligence. Stun wound modifiers
            are ignored; Physical still apply. ⚠ The player should not be told how much damage
            the character has taken (M&M p.71).</div>` : ''}
        </div>`,
        style: CONST.CHAT_MESSAGE_STYLES.OTHER,
      });
      return;
    }

    // ── Duration: already running? ─────────────────────────────────────────────────
    if (info.active) {
      ui.notifications.info(`${info.label} is already running (${info.turns} turn${info.turns !== 1 ? 's' : ''} left).`);
      return;
    }

    const cfg   = game.sr3e.SR3E.triggeredAugmentations.find(t => t.match.test(info.name));
    const dice  = (cfg?.durationDicePerLevel ?? 1) * info.level;
    const rolls = Array.from({ length: dice }, () => Math.floor(Math.random() * 6) + 1);
    const turns = rolls.reduce((a, b) => a + b, 0);

    await set({
      [`system.augmentations.${itemId}.turns`]: turns,
      // The crash Power is the number of turns it RAN, so it is recorded at activation —
      // by the time it lapses the counter is at zero and the number would be lost.
      [`system.augmentations.${itemId}.rolledTurns`]: turns,
    });

    const per = cfg?.perLevel ?? {};
    const gain = Object.entries(per).map(([k, v]) => `+${v * info.level} ${k.toUpperCase()}`).join(', ');
    await ChatMessage.create({
      speaker: ChatMessage.getSpeaker({ actor }),
      content: `<div class="sr-roll-card">
        <div class="sr-roll-header">⚡ ${actor.name} — ${info.label} triggered</div>
        <div class="sr-roll-result">${dice}D6 → <strong>${turns}</strong> Combat Turn${turns !== 1 ? 's' : ''}
          <span class="sr-roll-meta">(${rolls.join(' + ')})</span></div>
        <div class="sr-staging-result">${gain} for ${turns} turn${turns !== 1 ? 's' : ''}.</div>
        <div class="sr-roll-meta">⚠ When it ends: Body Test vs <strong>${turns}D Stun</strong> —
          Power equals the turns it ran (M&M p.63).</div>
      </div>`,
      style: CONST.CHAT_MESSAGE_STYLES.OTHER,
    });
  }

  /**
   * Count every running augmentation down one Combat Turn, and bill the crash for any that
   * lapse. Called from the `updateCombat` round hook alongside `tickAttributeBoosts`.
   *
   * ⚠ **The crash Power is the duration it RAN, not what is left** — *"a Power equal to the
   * number of turns the hormones remained in the blood"*. Read from `rolledTurns`, recorded at
   * activation, because by expiry the counter is zero.
   */
  static async tickAugmentations() {
    for (const actor of game.actors) {
      if (actor.type !== 'character' && actor.type !== 'npc') continue;
      const state = actor.system?.augmentations;
      if (!state || !Object.keys(state).length) continue;

      const changes = {};
      const lapsed  = [];
      for (const [itemId, st] of Object.entries(state)) {
        const turns = st?.turns ?? 0;
        if (turns <= 0) continue;
        if (turns > 1) { changes[`system.augmentations.${itemId}.turns`] = turns - 1; continue; }
        changes[`system.augmentations.${itemId}.turns`] = 0;
        lapsed.push({ itemId, ran: st?.rolledTurns ?? 1,
                      name: actor.items.get(itemId)?.name ?? 'Augmentation' });
      }
      if (!Object.keys(changes).length) continue;
      await actor.update(changes);
      for (const l of lapsed) await SR3EActor._postAugmentationCrash(actor, l);
    }
  }

  /**
   * The crash when a duration augmentation lapses · *M&M p.63*
   *
   * > "the character crashes from system shock and fatigue. He must roll Body to resist Deadly
   * > Stun damage with a Power equal to the number of turns the hormones remained in the blood."
   *
   * ⚠ **Body, not Willpower** — this is physical shock, not Drain, so it reuses the soak card
   * rather than `_postDrainCard`. And it is **Deadly Stun** regardless of how long it ran; the
   * duration sets the POWER, which is the resistance TN, not the level.
   */
  static async _postAugmentationCrash(actor, { name, ran }) {
    const power = Math.max(1, Math.trunc(Number(ran) || 1));
    await ChatMessage.create({
      speaker: ChatMessage.getSpeaker({ actor }),
      content: `<div class="sr-roll-card">
        <div class="sr-roll-header">💥 ${actor.name} — ${name} wears off</div>
        <div class="sr-staging-result">System shock: resist <strong>${power}D Stun</strong>
          (Power = the ${power} turn${power !== 1 ? 's' : ''} it ran).</div>
        <div class="sr-roll-meta">Regenerating takes 9 + 1D6 minutes; triggering again before
          then halves the next duration (M&M p.63).</div>
      </div>`,
      style: CONST.CHAT_MESSAGE_STYLES.OTHER,
    });
    // ⚠ The soak card reads `stagedPower` / `stagedLevel`. This passed `power` / `level`, so the
    // crash card came up with no Power and a NaN target number (0.5.2 fix).
    await actor._postSoakCard({
      stagedPower: power, stagedLevel: 'D', isStun: true,
      rawDamage: `${power}D`, targetActorId: actorRef(actor),
      noArmor: true, noArmorNote: 'System shock — armour does not apply (M&M p.63)',
    });
  }

  /**
   * Write the boost. Absolute values, so `sr3e.actor.set` is the right verb.
   *
   * ⚠ Routed through the GM like every other authoritative write — the roll happens on the
   * player's client, and a player cannot update their own actor in every permission setup.
   */
  static async _commitAttributeBoost({ actorId, attribute, level, turns }) {
    const actor = actorFrom(actorId);
    if (!actor) return;
    const changes = {
      [`system.attributeBoost.${attribute}.level`]: level,
      [`system.attributeBoost.${attribute}.turns`]: turns,
    };
    if (!game.users.activeGM?.isSelf) {
      await game.sr3e.SR3EQuery.asGM('sr3e.actor.set', { uuid: actor.uuid, changes });
      return;
    }
    await actor.update(changes);
  }

  /**
   * Count every running boost down by one Combat Turn, and bill the Drain for any that
   * lapse. Called once per round from the `updateCombat` hook, GM client only.
   *
   * ⚠ **The Drain is computed from the boosted value BEFORE the boost is cleared.** Clearing
   * first and then reading the attribute gives the unboosted number, which is a smaller TN
   * and a lighter Drain Level — the bug this ordering exists to prevent.
   * ⚠ A Foundry **round** is an SR3 Combat Turn, which is the unit p.168 counts in. Do not
   * "fix" this to per-pass; a 3-success boost would then evaporate inside a single turn.
   */
  static async tickAttributeBoosts() {
    for (const actor of game.actors) {
      if (actor.type !== 'character' && actor.type !== 'npc') continue;
      const state = actor.system?.attributeBoost;
      if (!state) continue;

      const changes = {};
      const lapsed  = [];
      for (const attribute of ['body', 'quickness', 'strength']) {
        const turns = state[attribute]?.turns ?? 0;
        if (turns <= 0) continue;
        if (turns > 1) {
          changes[`system.attributeBoost.${attribute}.turns`] = turns - 1;
          continue;
        }
        // Last turn — snapshot what it reached, THEN clear.
        const boosted = actor.system.attributes?.[attribute]?.value ?? 0;
        const limit   = SR3EActor.racialLimitOf(actor, attribute);
        lapsed.push({
          attribute, boosted, limit,
          drainTN:    SR3EActor.attributeBoostDrainTN(boosted),
          drainLevel: SR3EActor.attributeBoostDrainLevel({ boosted, limit }),
        });
        changes[`system.attributeBoost.${attribute}.turns`] = 0;
        changes[`system.attributeBoost.${attribute}.level`] = 0;
      }
      if (!Object.keys(changes).length) continue;
      await actor.update(changes);
      for (const l of lapsed) await SR3EActor._postAttributeBoostDrain(actor, l);
    }
  }

  /**
   * The Drain card for a lapsed boost · *SR3 p.169*
   *
   * > "When the boost runs out, you must make a Drain Resistance Test… To offset the Drain,
   * > make a Drain Resistance Test using Willpower against the Drain target number. Every
   * > two successes reduce the Drain Level by one. Any Drain damage taken is stun damage."
   *
   * Reuses `_postDrainCard`, which already implements "every two successes reduce the level"
   * and the Willpower default. `drainTNOverride` is what lets it take a pre-computed pair
   * instead of parsing a spell's drain formula.
   *
   * ⚠ **Always Stun**, unconditionally — unlike spell Drain, which turns Physical when Force
   * exceeds Magic. The book says "Any Drain damage taken is stun damage" with no exception,
   * so `drainIsPhysical` is hard-false here rather than derived from anything.
   */
  static async _postAttributeBoostDrain(actor, { attribute, boosted, drainTN, drainLevel }) {
    const label = attribute.charAt(0).toUpperCase() + attribute.slice(1);
    await ChatMessage.create({
      speaker: ChatMessage.getSpeaker({ actor }),
      content: `<div class="sr-roll-card">
        <div class="sr-roll-header">💪 ${actor.name} — Attribute Boost lapsed</div>
        <div class="sr-staging-result">
          ${label} returns to normal. Drain <strong>${drainTN}${drainLevel}</strong> Stun,
          from a boosted rating of ${boosted}.
        </div>
      </div>`,
      style: CONST.CHAT_MESSAGE_STYLES.OTHER,
    });
    const drain = {
      drainTNOverride: drainTN,
      drainLevel,
      drainIsPhysical: false,
      spellName: `Attribute Boost (${label})`,
      force: boosted,
      sorceryRating: 0,
    };
    // An adept who knows Centering may center against ANY Drain from a power, this one included (MitS p.74, TODO 394) —
    // offered on a card for the adept to click, never rolled on the GM's client.
    if (game.sr3e.SR3EMetamagic?.canCenterPowerDrain(actor)) {
      await ChatMessage.create({ speaker: ChatMessage.getSpeaker({ actor }), style: CONST.CHAT_MESSAGE_STYLES.OTHER,
        content: `<div class="sr-roll-card"><div class="sr-roll-meta">${actor.name} may center against this Drain first (a Free Action, MitS p.74).</div>${game.sr3e.SR3EMetamagic.powerDrainButtons(actor, drain)}</div>` });
      return;
    }
    await actor._postDrainCard(drain);
  }

  /** Power bonus for a charge that lands (CC p.86). Pure, and deliberately not inlined. */
  static chargingPowerBonus(charged) {
    return charged ? 1 : 0;
  }

  /**
   * Dead from Physical overflow?  · *SR3 p.125*
   *
   * > "Instant death occurs only if damage overflows the Physical column by more than the
   * > character's Body Rating."
   *
   * ⚠ **MORE THAN, not reaching** — overflow equal to Body is survivable; one box past it kills.
   * This was `>=` in both the status hook and the sheet until the 0.6.1 rules check (TODO 166).
   * A Body of 0 or less (no attribute set) never reports death: nothing to compare against.
   */
  static deadFromOverflow(overflow, body) {
    const o = Math.max(0, Number(overflow) || 0);
    const b = Number(body) || 0;
    return b > 0 && o > b;
  }

  /**
   * The damage an attack does, by the NET of the two sides' successes · SR3 p.113 (TODO 165).
   *
   * > "compare the successes rolled by the attacker and the target. If the attacker's successes
   * > equal the target's, the weapon does its base Damage Level. … The base damage increases by
   * > one Damage Level for every two successes the attacker rolls over the target's total. … the
   * > target can stage down the weapon's base Damage Level by one for every two successes the
   * > target rolls over the attacker's total."
   *
   * Liam's 5 against Snot's 3 (p.114): *"His 2 net successes … are enough to increase the Damage
   * Level by one"*. The target's total is the Damage Resistance successes plus any carried from a
   * failed dodge (p.113).
   *
   * ⚠ **Not floor(A/2) − floor(D/2).** Until 0.6.1 the attack card staged UP by the attacker's raw
   * successes and the soak staged DOWN by the target's — 2 vs 1 came out a level high, and a tie at
   * the Deadly cap (6 vs 6 on 9M) fell to Light instead of staying Moderate. The maintainer chose
   * the net reading (2026-09-24). Ranged, grenade (p.119, same wording), vehicle (p.149 "Standard
   * staging rules") and elemental-spell damage go through here. **Melee does not** — p.122 nets the
   * two fighters' successes first and the Damage Resistance Test then stages on its own.
   *
   * Pure. `base` is the UNSTAGED code; returns `{ power, level, soaked, net }` with `level: null`
   * when staged below Light.
   */
  static netStagedDamage(base, attackHits, defenceHits) {
    const STAGES = ['L', 'M', 'S', 'D'];
    const a = Math.max(0, Number(attackHits) || 0);
    const d = Math.max(0, Number(defenceHits) || 0);
    const net = a - d;
    if (net >= 0) {
      const up = SR3EItem.stageDamage(base, net);
      return { power: up.power, level: up.level, soaked: false, net };
    }
    const idx = STAGES.indexOf(base.level) - Math.floor(-net / 2);
    if (idx < 0) return { power: base.power, level: null, soaked: true, net };
    return { power: base.power, level: STAGES[idx], soaked: false, net };
  }

  /**
   * Successes a finished roll scores against a target number that is NO HIGHER than the one it was
   * rolled at — each die's running `total` against `tn`. Pure. Used to count one Sorcery Test
   * against several targets' own numbers (SR3 p.182, TODO 171); counting against a HIGHER number
   * would be wrong, because a die stops exploding once it reaches the TN it was rolled at.
   */
  static hitsAgainst(dice, tn) {
    const t = Number(tn) || 0;
    return (dice ?? []).filter(d => (Number(d?.total) || 0) >= t).length;
  }

  /**
   * The first movement wall on the straight line from `a` to `b` (scene coordinates), or null. Foundry's
   * own collision test, so an open door lets a grenade through and a closed one does not (TODO 149).
   * Null when there is no canvas or the test is unavailable — walls then simply do not apply.
   */
  static _wallBetween(a, b) {
    try {
      const backend = CONFIG.Canvas?.polygonBackends?.move;
      if (!backend?.testCollision || !a || !b) return null;
      const hit = backend.testCollision(a, b, { type: 'move', mode: 'closest' });
      return hit ? { x: hit.x, y: hit.y } : null;
    } catch {
      return null;
    }
  }

  /**
   * The scene's walls that stop a cloud, as plain segments near a blast point (TODO 164, item 0): movement
   * walls that are not an open door — the same walls `_wallBetween` stops a grenade at. Empty when there is
   * no canvas. Only walls whose box meets the circle are returned.
   */
  static _wallSegments(center, radiusPx) {
    try {
      const NONE = CONST.WALL_MOVEMENT_TYPES?.NONE ?? 0;
      const out = [];
      for (const w of (canvas?.walls?.placeables ?? [])) {
        const d = w.document;
        if (!d || d.move === NONE) continue;
        if (w.isOpen === true) continue;
        const [x0, y0, x1, y1] = d.c;
        if (Math.max(x0, x1) < center.x - radiusPx || Math.min(x0, x1) > center.x + radiusPx
         || Math.max(y0, y1) < center.y - radiusPx || Math.min(y0, y1) > center.y + radiusPx) continue;
        out.push({ a: { x: x0, y: y0 }, b: { x: x1, y: y1 } });
      }
      return out;
    } catch {
      return [];
    }
  }

  /** The clouds (Regions a grenade laid) on the scene, with their shapes as plain data. */
  static _clouds() {
    const NS = 'The2ndChumming3e';
    return [...(canvas?.scene?.regions ?? [])]
      .filter(r => r.getFlag(NS, 'areaKind'))
      .map(r => ({
        region: r,
        kind: r.getFlag(NS, 'areaKind'),
        shapes: [...r.shapes].map(s => ({ type: s.type, x: s.x, y: s.y, radius: s.radius, points: [...(s.points ?? [])], hole: !!s.hole })),
      }));
  }

  /** The scene points an actor's tokens stand on (centres). */
  static _tokenPoints(actor) {
    return (actor?.getActiveTokens?.() ?? []).map(t => t.center).filter(Boolean);
  }

  /**
   * Smoke between the fighters (TODO 164, item 3). When the attacker or a target stands inside a smoke
   * cloud, offer the GM's TN window the Visibility Table row for it — *"Smoke obscures vision, applying
   * visibility modifiers to relevant tests. Infra-red smoke contains hot particles that obscure thermographic
   * vision."* (SR3 p.283; the table, p.112). Only an offer: the window preselects it and the GM may change it.
   * Returns `{ condition, note }` or null.
   */
  static async smokeOffer(attacker, targets = []) {
    if (!canvas?.ready) return null;
    const clouds = SR3EActor._clouds().filter(c => AreaEffect.visibilityCondition(c.kind));
    if (!clouds.length) return null;
    const kinds = [], who = [];
    for (const a of [attacker, ...targets].filter(Boolean)) {
      for (const c of clouds) {
        if (SR3EActor._tokenPoints(a).some(p => AreaShape.contains(c.shapes, p))) { kinds.push(c.kind); who.push(a.name); }
      }
    }
    if (!kinds.length) return null;
    const { visibilityModifier, detectVision, bestVisionKey } = await import('../SR3ECombatModifiers.js');
    const vision = attacker ? detectVision(attacker) : null;
    const condition = AreaEffect.pickCondition(kinds,
      c => visibilityModifier(c, vision ? bestVisionKey(vision, c) : 'normal'));
    if (!condition) return null;
    const infra = kinds.includes('irsmoke');
    return {
      condition,
      note: `💨 ${[...new Set(who)].join(' and ')} ${new Set(who).size > 1 ? 'stand' : 'stands'} in ${infra ? 'infra-red ' : ''}smoke — `
        + `${condition} offered (SR3 p.112, p.283); the grenade text does not say which row, so change it if it is thinner or thicker.`,
    };
  }

  /**
   * Wind · GM: make a cloud last more or fewer Combat Turns (TODO 164, item 2). SR3 p.283: *"lasts for 2
   * Combat Turns (less in windy areas, at the gamemaster's discretion)"*. Moves the Region's end round; at
   * none left the cloud goes. GM client only.
   */
  static async shiftCloud(regionId, sceneId, delta) {
    const NS = 'The2ndChumming3e';
    const scene  = game.scenes?.get(sceneId) ?? canvas?.scene;
    const region = scene?.regions?.get(regionId);
    if (!region) { ui.notifications.warn('That cloud is already gone.'); return null; }
    const round = game.combat?.started ? game.combat.round : NaN;
    if (!Number.isFinite(round)) {
      ui.notifications.info('No combat is running — the cloud has no Combat Turns to shorten; clear it with 🧹 instead.');
      return null;
    }
    const res = AreaEffect.shiftExpiry(region.getFlag(NS, 'expiresRound'), delta, round);
    const base = region.getFlag(NS, 'baseName') ?? region.name;
    if (res.ended) {
      await region.delete();
      await ChatMessage.create({ speaker: { alias: 'GM' }, content: `<div class="sr-roll-card"><div class="sr-roll-meta">🌬 Wind: ${base} is blown away.</div></div>` });
      return res;
    }
    await region.update({ name: AreaEffect.label(base, res.remaining), [`flags.${NS}.expiresRound`]: res.expires });
    await ChatMessage.create({ speaker: { alias: 'GM' }, content: `<div class="sr-roll-card"><div class="sr-roll-meta">🌬 Wind: ${base} now lasts ${res.remaining} more Combat Turn${res.remaining === 1 ? '' : 's'} (SR3 p.283, at the gamemaster's discretion).</div></div>` });
    return res;
  }

  /**
   * ☣ A token inside a gas cloud (TODO 164, item 4): its own resistance card. Offered, never applied.
   * SR3 p.249-250: *"The Body Test to resist diseases and toxins uses the Power of the attack as the target
   * number. Every 2 successes reduces the Damage Level."* Neuro-Stun VIII: *"Damage: 6S Stun · Speed: End of
   * the following Combat Turn … Even if he resists this, he suffers disorientation for about an hour, adding
   * +2 to all target numbers."* *"If he or she is still in contact with the toxin … when the relevant time
   * period elapses again, the character must make another Body Test with a target number modifier of +4."*
   */
  static async postGasExposureCard(actor, toxin, grenadeName) {
    if (!actor) return;
    const payload = JSON.stringify({ actorId: actorRef(actor), damage: toxin.damage, toxin: toxin.name }).replace(/'/g, '&#39;');
    await ChatMessage.create({
      speaker: ChatMessage.getSpeaker({ actor }),
      content: `<div class="sr-roll-card">
        <div class="sr-roll-header">☣ ${actor.name} — in the ${grenadeName} cloud</div>
        <div class="sr-roll-meta" style="font-size:11px">
          <strong>${toxin.name}</strong> — ${toxin.damage} (SR3 p.250). <strong>Body Test</strong> at TN = the Power;
          every 2 successes lower the Damage Level (p.250). It takes effect at ${toxin.speed}.
          Even if resisted, <strong>disorientation: +${toxin.disorientation} to all target numbers</strong> for about an hour (p.250).
          Still in the gas when the period comes round again: another Body Test at +4 (p.249).
          Gas masks, sealed armour and the like are the GM's call. Nothing is applied until it is rolled.
          ${toxin.discrepancy ? `<div style="margin-top:3px;color:var(--sr-amber)">⚠ ${toxin.discrepancy}</div>` : ''}
        </div>
        <div class="sr-soak-action"><button class="sr-gas-resist-btn" data-payload='${payload}'>☣ ${actor.name}: Resist ${toxin.name} (${toxin.damage})</button></div>
      </div>`,
      style: CONST.CHAT_MESSAGE_STYLES.OTHER,
    });
  }

  /** ☣ The gas card's button: open the soak card for the toxin — Body, no armour (it is breathed or absorbed). */
  static async handleGasResist(btn) {
    const p = JSON.parse(btn.dataset.payload ?? '{}');
    const actor = actorFrom(p.actorId);
    const d = SR3EItem.parseDamageCode(p.damage);
    if (!actor || !d?.power) return false;
    await actor._postSoakCard({
      stagedPower: d.power, stagedLevel: d.level, isStun: d.isStun, rawDamage: p.damage, targetActorId: actorRef(actor),
      noArmor: true, noArmorNote: `${p.toxin} — resisted with Body; armour does not apply (SR3 p.249-250)`,
    });
    return true;
  }

  /**
   * ⚡ Flash-Pak (TODO 164, item 5). The book gives it no area, only a facing rule — *"Anyone facing a
   * flash-pak receives a +4 target number modifier (+2 if the target has flare compensation). The pak also
   * negates modifiers from poor or no lighting, but imposes its own +2 modifier because of the strobing
   * flashes."* (SR3 p.283). The GM ticks who was facing it; each ticked token gets a card with the numbers.
   */
  static async handleFlashTick(btn) {
    const p = JSON.parse(btn.dataset.payload ?? '{}');
    const tokens = p.tokens ?? [];
    const hasFlare = id => (actorFrom(id)?.items ?? []).some(i => /flare/i.test(i.name));
    const rows = tokens.map(t => `<div style="display:flex;gap:10px;align-items:center;padding:1px 0">
        <label style="flex:1;display:flex;gap:6px;align-items:center">
          <input type="checkbox" class="sr-flash-face" value="${t.actorId}" style="appearance:auto;-webkit-appearance:checkbox"/>
          <span>${t.name} <span style="font-size:10px;color:var(--sr-muted)">${t.dist} m${t.walled ? ' · wall between' : ''}</span></span>
        </label>
        <label style="font-size:11px;display:flex;gap:4px;align-items:center" title="Flare compensation: +2 instead of +4">
          <input type="checkbox" class="sr-flash-flare" data-id="${t.actorId}" ${hasFlare(t.actorId) ? 'checked' : ''} style="appearance:auto;-webkit-appearance:checkbox"/> flare comp
        </label></div>`).join('');
    let picked = null;
    await foundry.applications.api.DialogV2.wait({
      window: { title: `GM — ${p.name}: who was facing it?` },
      content: `<p style="font-size:12px;margin:0 0 6px">Tick each token that was <strong>facing</strong> the flash-pak (SR3 p.283). Flare compensation is
        pre-ticked from the character's gear and editable.</p><div style="max-height:50vh;overflow-y:auto">${rows || '<em>No tokens on the scene.</em>'}</div>`,
      buttons: [
        { label: 'Post cards', action: 'ok', default: true,
          callback: (_e, _b, dlg) => {
            picked = [...dlg.element.querySelectorAll('.sr-flash-face:checked')].map(i => ({
              id: i.value, flare: !!dlg.element.querySelector(`.sr-flash-flare[data-id="${i.value}"]`)?.checked }));
          } },
        { label: 'Cancel', action: 'cancel' },
      ],
    });
    if (!picked?.length) return false;
    for (const { id, flare } of picked) await SR3EActor.postFlashCard(actorFrom(id), flare, p.name);
    return true;
  }

  /** One ticked token's flash card: the +4 (+2 with flare compensation) and the +2 strobe. Stated, not applied. */
  static async postFlashCard(actor, flare, packName = 'Flash-Pak') {
    if (!actor) return;
    const m = AreaEffect.flashMods(flare);
    await ChatMessage.create({
      speaker: ChatMessage.getSpeaker({ actor }),
      content: `<div class="sr-roll-card">
        <div class="sr-roll-header">⚡ ${actor.name} — was facing the ${packName}</div>
        <div class="sr-roll-meta" style="font-size:11px">
          <strong>+${m.facing}</strong> to target numbers${m.flare ? ' (flare compensation: +2 instead of +4)' : ' (+2 with flare compensation)'}, and the pak's own
          <strong>+${m.strobe}</strong> for the strobing flashes — <strong>+${m.total}</strong> in all (SR3 p.283). The pak also negates modifiers from poor or no lighting.
          The book gives no duration; how long it lasts, and whether the strobe touches those not facing it, is the GM's call. Nothing is applied.
        </div></div>`,
      style: CONST.CHAT_MESSAGE_STYLES.OTHER,
    });
  }

  /** Markup for the GM's wind buttons on a cloud's card (hidden from players at render). */
  static _windButtons(regionId) {
    if (!regionId) return '';
    const sid = canvas.scene?.id ?? '';
    const b = (d, t) => `<button type="button" class="sr-wind-btn" data-region-id="${regionId}" data-scene-id="${sid}" data-delta="${d}">${t}</button>`;
    return `<div class="sr-wind-row" style="margin-top:4px;display:flex;gap:6px;flex-wrap:wrap" title="SR3 p.283: less in windy areas, at the gamemaster's discretion">`
      + `${b(-1, '🌬 GM wind: −1 Combat Turn')}${b(1, '🌬 +1 Combat Turn')}</div>`;
  }

  /**
   * The Barrier Rating and Barrier Effect Tables (SR3 p.124) as a small HTML table — the tooltip on the
   * grenade card's "wall fell" button and the body of its dialog (the maintainer asked for the book's
   * ratings to be to hand). One source: `SR3E.barrierRatings` / `barrierEffects`.
   */
  static barrierTablesHtml() {
    const S = globalThis.game?.sr3e?.SR3E ?? {};
    const rows = (S.barrierRatings ?? []).map(m => `<tr><td>${m.name}</td><td style="text-align:right">${m.br}</td></tr>`).join('');
    const eff  = (S.barrierEffects ?? []).map(e => `<tr><td>${e.power}</td><td>${e.effect}</td></tr>`).join('');
    return `<div style="font-size:11px;max-width:420px"><strong>Barrier Rating Table</strong> (SR3 p.124)`
      + `<table style="margin:2px 0 6px"><tr><th style="text-align:left">Material</th><th>Rating</th></tr>${rows}</table>`
      + `<strong>Barrier Effect Table</strong> (SR3 p.124) — compare the blast's remaining Power with <em>twice</em> the Barrier Rating (p.119)`
      + `<table style="margin-top:2px"><tr><th style="text-align:left">Power of attack</th><th style="text-align:left">Effect</th></tr>${eff}</table>`
      + `If the barrier falls, the blast continues with its Power reduced by the original Barrier Rating (p.119).</div>`;
  }

  /**
   * GM: a wall between a grenade and some targets fell (SR3 p.119). Ask the Barrier Rating — the book's
   * table beside the input — and post each target's Resist Damage at Power − Barrier Rating (a vehicle then
   * halves it, `Rocket.behindWall`), on the net
   * comparison with the thrower's successes like everyone the blast reached (TODO 165).
   */
  static async handleBlastWallFell(payload) {
    const S = game.sr3e.SR3E;
    let br = null;
    // The wall's own rating, when the map wall has one (TODO 209) — read, not asked; the GM can still type over it.
    const known = payload.wallRating != null;
    const matIdx = known ? S.barrierRatings.findIndex(m => m.name === payload.wallMaterial) : -1;
    await foundry.applications.api.DialogV2.wait({
      window: { title: '🧱 The wall fell — Barrier Rating' },
      position: { width: 480 },
      content: `
        ${known ? `<div style="font-size:11px;color:var(--sr-green);margin-bottom:4px">The map wall carries a Barrier Rating of ${payload.wallRating}${payload.wallMaterial ? ` (${payload.wallMaterial})` : ''} — read from the wall. Change it if the GM rules otherwise.</div>`
          : payload.wall ? '<div style="font-size:11px;color:var(--sr-muted);margin-bottom:4px">This map wall has no Barrier Rating yet (🧱 Wall Barriers sets them) — pick one.</div>' : ''}
        <label style="display:flex;gap:8px;align-items:center;margin-bottom:6px">Material
          <select id="sr-wall-mat">${S.barrierRatings.map((m, i) => `<option value="${m.br}"${i === matIdx ? ' selected' : ''}>${m.name} (${m.br})</option>`).join('')}</select>
          Rating <input type="number" id="sr-wall-br" min="0" value="${known ? payload.wallRating : S.barrierRatings[0].br}" style="width:60px"/>
        </label>
        ${SR3EActor.barrierTablesHtml()}`,
      render: (_event, dialog) => {
        const el = dialog.element;
        el.querySelector('#sr-wall-mat')?.addEventListener('change', ev => { el.querySelector('#sr-wall-br').value = ev.target.value; });
      },
      buttons: [
        { label: 'Blast them', action: 'go', default: true,
          callback: (_e, _b, dialog) => { br = Math.max(0, parseInt(dialog.element.querySelector('#sr-wall-br')?.value) || 0); } },
        { label: 'Cancel', action: 'cancel' },
      ],
    });
    if (br === null) return false;
    const lines = [];
    let buttons = '';
    for (const t of (payload.targets ?? [])) {
      // An AV warhead meets half the rating, an AP one double (SR3 p.120, p.116). A vehicle halves what is left.
      const isVehicle = actorFrom(t.actorId)?.type === 'vehicle';
      const { met, power, level, ammoType } = Rocket.behindWall({ power: t.power, level: t.level ?? payload.level }, br,
        { isVehicle, warhead: payload.warhead, ammoType: payload.ammoType ?? null },
        (d, o) => SR3EItem.vehicleTargetDamage(d, o));
      const sum = isVehicle && ammoType !== 'antiVehicle' ? `(${t.power} − ${met}) ÷ 2` : `${t.power} − ${met}`;
      if (power <= 0) { lines.push(`${t.name}: Power ${sum} = 0, no damage`); continue; }
      const up = SR3EItem.stageDamage({ power, level, isStun: payload.isStun }, payload.attackHits ?? 0);
      lines.push(`${t.name}: Power ${sum} = <strong>${power}${level}</strong>`);
      buttons += SR3EActor._soakButtonHtml({
        attackerActorId: payload.attackerActorId, targetActorId: t.actorId, weaponItemId: payload.weaponItemId,
        ammoType, isMelee: false, stagedPower: power, stagedLevel: up.level, isStun: payload.isStun,
        rawDamage: `${power}${level}`, areaBlast: true,
        net: { attackHits: payload.attackHits ?? 0, basePower: power, baseLevel: level },
      });
    }
    await ChatMessage.create({
      speaker: { alias: 'GM' },
      content: `<div class="sr-roll-card"><div class="sr-roll-header">🧱 The wall fell (Barrier Rating ${br})</div>
        <div class="sr-staging-result" style="font-size:11px">The blast continues, its Power reduced by the Barrier Rating (SR3 p.119).<br>${lines.join('<br>')}</div>
        ${buttons}
        ${payload.wall && payload.wallPower > 0 ? SR3EWallBarrier.offerHtml({ wall: payload.wall, power: payload.wallPower, attack: 'blast', rating: br }) : ''}</div>`,
    });
    return true;
  }

  static dodgeOutcome(dodgeHits, attackHits) {
    const d = Math.max(0, Number(dodgeHits) || 0);
    const a = Math.max(0, Number(attackHits) || 0);
    if (d > a) return { cleanMiss: true, carried: 0 };
    return { cleanMiss: false, carried: d };
  }

  /**
   * Roll a Missile Parry.  · *SR3 p.170*
   *
   * > "Make a Reaction Test (plus any Combat Pool dice you choose to allocate to the test)"
   *
   * ⚠ **Reaction is the dice, pool is the optional extra** — the opposite way round from a
   * dodge, which is pool dice only. A defender who allocated nothing still rolls their full
   * Reaction, so `poolDice === 0` is a real parry and not a declination.
   *
   * Rides the `isDodgeRoll` card machinery deliberately: the wave/explosion plumbing and its
   * carry are identical, and `dodgePayload.isMissileParry` picks the resolution rule apart at
   * the one point where the two differ. A parallel branch would have to duplicate ~70 carried
   * fields, which is exactly the class of bug `tests/explosion-carry.test.mjs` exists for.
   */
  static async _rollMissileParry(targetActor, poolDice, ctx) {
    const rea   = targetActor.system.attributes?.reaction?.value ?? 0;
    const dice  = Math.max(1, rea + Math.max(0, poolDice));
    const TN    = Math.max(2, ctx?.parryTN || 4);
    const label = `🖐 ${targetActor.name} parries — TN ${TN} (Reaction ${rea}`
                + `${poolDice > 0 ? ` + ${poolDice} pool` : ''})`;

    const roll = await SR3EActor.firstDice(targetActor, dice, TN, { label });
    if (!roll) return false;

    await targetActor._postWaveCard({
      actorId:      actorRef(targetActor),
      label,
      tn:           TN,
      pool:         dice,
      wave:         0,
      dice:         roll.dice,
      ones:         roll.ones,
      glitch:       roll.glitch,
      physicalDice:      roll.physical,
      physicalSuccesses: roll.physical ? roll.successes : undefined,
      isWeaponRoll: false,
      isSoakRoll:   false,
      isDodgeRoll:  true,
      dodgePayload: { ...ctx, isMissileParry: true, parryPoolDice: poolDice, parryReaction: rea },
    });
  }

  static async _rollDodge(targetActor, dodgeDice, dodgeContext, shiftKey = false) {
    // p.113's three modifiers. `_rollWave` takes the TN as given — it is `rollPool` that
    // folds in the wound modifier, and the dodge path does not go through rollPool, which is
    // why a wounded defender used to dodge as though unhurt.
    const tnOpts = {
      burstRounds:   dodgeContext?.burstRounds   ?? 0,
      shotgunSpread: dodgeContext?.shotgunSpread ?? 0,
      woundMod:      targetActor.system.woundMod ?? 0,
      sustain:       SR3EActor.sustainingTN(targetActor),
      drugs:         SR3EActor.drugTN(targetActor),
      stunned:       SR3EActor.stunnedTN(targetActor),
    };
    // A vehicle: the rigger rolls, at its Handling (p.149, TODO 373); the TN is the one they confirmed.
    const rigger    = targetActor.type === 'vehicle' ? SR3EActor.vehicleRigger(targetActor) : null;
    const riggerTN  = rigger ? SR3EActor.riggerDodgeTN(targetActor, rigger, dodgeContext ?? {}) : null;
    const roller    = rigger?.driver ?? targetActor;
    const DODGE_TN  = riggerTN ? Math.max(2, Number(dodgeContext?.dodgeTN) || riggerTN.tn) : SR3EActor.dodgeTN(tnOpts);
    const tnParts   = riggerTN ? riggerTN.parts : SR3EActor.dodgeTNParts(tnOpts);
    const label     = riggerTN
      ? `🎯 ${roller.name} dodges with ${targetActor.name} — TN ${DODGE_TN} (${tnParts.join(', ')})`
      : tnParts.length
        ? `🎯 ${targetActor.name} dodges — TN ${DODGE_TN} (4 ${tnParts.join(' ')})`
        : `🎯 ${targetActor.name} dodges`;

    const roll = await SR3EActor.firstDice(roller, dodgeDice, DODGE_TN, { label, shift: shiftKey });
    if (!roll) return false;
    const { dice, ones, glitch, physical: physicalDice } = roll;

    await roller._postWaveCard({
      actorId:           actorRef(roller),
      label,
      tn:                DODGE_TN,
      pool:              dodgeDice,
      wave:              0,
      dice,
      ones,
      glitch,
      physicalDice,
      physicalSuccesses: physicalDice ? dice.filter(d => d.success).length : undefined,
      isWeaponRoll:      false,
      isSoakRoll:        false,
      isDodgeRoll:       true,
      dodgePayload:      dodgeContext,
    });
  }

  /**
   * A failed charge with no damage taken: Quickness (5) Test or fall prone.  · *CC p.86*
   *
   * ⚠ Only reachable when the defender inflicted NO damage. With damage there is a Knockdown
   * Test already, and the book says the +2 applies to that "instead" — see `chargingFailure`.
   */
  static async handleChargeQuickness(btn) {
    const ctx   = JSON.parse(btn.dataset.payload);
    const actor = actorFrom(ctx.targetActorId ?? ctx.actorId);
    if (!actor) return;

    const tn   = Math.max(2, parseInt(ctx.tn) || 5);
    const dice = Math.max(1, actor.system?.attributes?.quickness?.value ?? 1);
    const roll = await SR3EActor.firstDice(actor, dice, tn, { label: `🏃 ${actor.name} — Quickness (${tn})` });
    if (!roll) return false;

    await actor._postWaveCard({
      actorId: actorRef(actor),
      label:   `🏃 ${actor.name} — Quickness (${tn}) after a failed charge`,
      tn,
      pool:    dice,
      wave:    0,
      dice:    roll.dice,
      ones:    roll.ones,
      glitch:  roll.glitch,
      physicalDice:      roll.physical,
      physicalSuccesses: roll.physical ? roll.successes : undefined,
      isWeaponRoll:    false,
      isChargeRecovery: true,
      chargeContext:    { actorId: actorRef(actor), tn },
    });
  }

  /**
   * The complete dice breakdown for one corner of an opposed card.
   *
   * The corner shows a summary in a column two inches wide; this is the whole story, including
   * the parts the summary has to leave out — every augmentation named with the item it came
   * from, category bonuses whether or not they are ticked, and what pool is still available.
   *
   * ⚠ READ-ONLY. It explains the numbers, it does not change them; the corner's own fields
   * remain the only place anything is edited. So there is no permission gate beyond being able
   * to see the card — a spectator learning why a number is 14 costs nothing.
   */
  static async showDiceBreakdown(btn) {
    const ctx   = JSON.parse(btn.dataset.payload);
    const actor = ctx.actorId ? actorFrom(ctx.actorId) : null;
    const d     = actor?.system?.derived ?? {};

    const key   = ctx.requiredSkill || ctx.skillName || '';
    const srcs  = d.skillBonusSources?.[key] ?? d.skillBonusSources?.[ctx.skillName] ?? [];
    const auto  = d.skillBonusDice?.[key] ?? d.skillBonusDice?.[ctx.skillName] ?? 0;
    const cat   = SR3EActor.skillCategoryBonus(d.skillCategoryBonuses ?? [], ctx.skillCategory);

    const esc = v => String(v ?? '').replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));
    const row = (label, value, note = '', cls = '') => `
      <tr class="${cls}">
        <td style="padding:3px 10px 3px 0;vertical-align:top">${label}
          ${note ? `<div style="font-size:10px;color:var(--sr-dim);margin-top:1px">${note}</div>` : ''}</td>
        <td style="padding:3px 0;text-align:right;white-space:nowrap;vertical-align:top"><strong>${value}</strong></td>
      </tr>`;

    const rows = [];

    /* ── What is being rolled ─────────────────────────────────────────────────── */
    rows.push(ctx.isDefault
      ? row(esc(ctx.skillName) || 'Attribute', ctx.skillRating,
            'Defaulting — the FULL attribute is rolled, and no pool dice are allowed (p.84)')
      : row(`${esc(ctx.skillName)} — base rating`, ctx.skillRating,
            ctx.skillCategory ? `category: ${esc(ctx.skillCategory)}` : ''));

    if (ctx.specBonus) {
      rows.push(row(`Specialisation — ${esc(ctx.specName)}`, `+${ctx.specBonus}`,
        'A specialisation rolls at base + its bonus'));
    }

    /* ── Augmentations, each named and explained ──────────────────────────────── */
    const KIND = { adept: '✨ Adept power', cyber: '⚙ Cyberware', bio: '🧬 Bioware' };
    for (const src of srcs) {
      rows.push(row(`${KIND[src.kind] ?? '⚙ Augmentation'} — ${esc(src.label)}`, `+${src.dice}`,
        src.note ? esc(src.note) : 'Always applies — folded into the Skill box automatically'));
    }

    // The named sources must account for the whole flat total. If they do not, say so
    // rather than let the two disagree in silence.
    const accounted = srcs.reduce((a, x) => a + (x.dice ?? 0), 0);
    if (auto !== accounted) {
      rows.push(row('Unattributed augmentation', `+${auto - accounted}`,
        'In the total but with no recorded source — likely an item edited by hand'));
    }

    rows.push(row('<strong>Skill dice rolled</strong>', ctx.skillDice,
      'This is the Skill box on the card', 'sr-bd-total-row'));

    /* ── Things that are OFFERED, not applied ─────────────────────────────────── */
    const optional = [];
    if (cat.dice) {
      optional.push(row(`${esc(cat.labels.join(' + '))}`, `+${cat.dice}`,
        'OPTIONAL — tick it on the card. Category bonuses are conditional, so the system '
        + 'will not decide for you (M&M p.66)'));
    }

    // Situational adept bonuses relevant to THIS side of a melee.
    // ⚠ Counterstrike is the defender's only — "these dice can only be used for
    // counterattacks" (MITS p.149), and in SR3 melee the defender's roll IS the counterattack.
    const sits = d.situationalBonuses ?? [];
    const relevant = ctx.role === 'defender' ? ['counterattack'] : [];
    for (const k of relevant) {
      const b = SR3EActor.situationalBonus(sits, k);
      if (!b.dice && !b.pool) continue;
      optional.push(row(esc(b.labels.join(' + ')), `+${b.dice || b.pool}`,
        `Applies to ${esc(game.sr3e.SR3E.adeptSituations[k] ?? k).toLowerCase()} only`));
    }

    if (ctx.availPool) {
      const dodgeB = SR3EActor.situationalBonus(sits, 'dodge');
      optional.push(row('Combat Pool available', ctx.availPool,
        'Allocate on the card. Spent for the whole Combat Turn, and dice spent dodging are '
        + 'gone from the Damage Resistance Test (p.113)'
        + (dodgeB.pool ? ` · +${dodgeB.pool} more when dodging, from ${esc(dodgeB.labels.join(' + '))}` : '')));
    }

    const reflex = d.reflex;
    const warn = reflex?.conflict
      ? `<div class="sr-alert sr-alert--danger" style="margin:8px 0 0;font-size:11px">
           ⚠ Improved Reflexes does not combine with technological or other magical
           Reaction/Initiative increases (SR3 p.169). The
           ${reflex.source === 'adept' ? 'adept' : 'cyberware'} package is applied; the other
           is ignored. This does not affect the dice above.
         </div>` : '';

    await foundry.applications.api.DialogV2.wait({
      window: { title: `${ctx.name} — why these dice?` },
      content: `
        <table style="width:100%;font-size:12px;border-collapse:collapse">${rows.join('')}</table>
        ${optional.length ? `
          <div style="margin-top:10px;font-size:11px;font-weight:600;color:var(--sr-muted);
                      text-transform:uppercase;letter-spacing:.05em">Available, not applied</div>
          <table style="width:100%;font-size:12px;border-collapse:collapse">${optional.join('')}</table>` : ''}
        ${warn}
        <p style="margin:10px 0 0;font-size:10px;color:var(--sr-dim)">
          Read-only. Edit the numbers in your own corner of the card.
        </p>`,
      buttons: [{ label: 'Close', action: 'close', default: true }],
    });
  }

  /**
   * The Knockdown Test — the target's Body Test after damage resolves.  · *SR3 p.124*
   *
   * A third stage, so a separate card and a separate click. Gated to the defender: it ROLLS.
   */
  static async handleKnockdown(btn) {
    const ctx    = JSON.parse(btn.dataset.payload);
    const target = actorFrom(ctx.targetActorId ?? ctx.actorId);
    if (!target) return;

    const level = String(ctx.level ?? '').toUpperCase();

    // Deadly skips the test outright — there is no number that saves you.
    if (level === 'D') {
      const auto = SR3EActor.knockdownOutcome({ level: 'D' });
      await SR3EActor._postKnockdownResult(target, auto);
      return;
    }

    const attacker  = ctx.attackerActorId ? actorFrom(ctx.attackerActorId) : null;
    const atkStr    = attacker?.system?.attributes?.strength?.value ?? 0;
    // A failed Charging Attack adds +2 here rather than costing a separate Quickness test
    // (CC p.86) — see chargingFailure. Zero for every other attack.
    // The target's own wounds (SR3 p.125 — the Injury Modifier applies to nearly all tests except
    // resisting or avoiding DAMAGE, and staying upright is neither). The maintainer's ruling,
    // 2026-09-14: applied, though the threshold also scales with the wound (p.124). Editable.
    const kdWound   = SR3EActor.woundTN(target);
    // Gel-packed armour: +2 to the Knockdown Test's TN (CC p.54, TODO 276).
    const kdGel     = ArmorMods.knockdownTN(SR3EActor.wornArmorItems(target));
    const tnDefault = SR3EActor.knockdownTN({
      power: ctx.power, strength: atkStr, isMelee: ctx.isMelee, ammoType: ctx.ammoType,
    }) + Math.max(0, Math.trunc(Number(ctx.knockdownTNMod) || 0)) + kdWound + kdGel + SR3EActor.standingTN(target);
    const needed  = SR3EActor.knockdownOutcome({ level, tested: false }).needed ?? 2;
    /* Rooting and Enhanced Balance add dice to *"all tests to resist being knocked down,
     * thrown, levitated or otherwise moved against his will"* (MITS p.151, SOTA2 p.65).
     *
     * ⚠ Applied automatically, not offered: this flow IS the Knockdown Test, so there is
     * nothing for a human to judge. That is the whole point of scoping a bonus by situation
     * rather than by skill — the code already knows which situation it is in.
     */
    const kdBonus = SR3EActor.situationalBonus(
      target.system?.derived?.situationalBonuses ?? [], 'knockdown');
    const bodyDef = (target.system?.attributes?.body?.value ?? 1) + kdBonus.dice;

    // The target's CURRENT wound level, shown for context: p.124 can be read as using it
    // rather than the wound just taken, so the threshold is editable and this is the number a
    // table reading it that way would type. See knockdownOutcome for the two quotations.
    const curLevel = SR3EActor._currentWoundLevel(target);
    const curNeed  = curLevel
      ? (SR3EActor.knockdownOutcome({ level: curLevel, tested: false }).needed ?? null) : null;

    const tnNote = ctx.isMelee
      ? `Melee — TN is the opponent's Strength${attacker ? ` (${attacker.name} ${atkStr})` : ''}.`
      : ctx.ammoType === 'gel'
        ? `Gel rounds — TN is the <strong>full</strong> Power ${ctx.power} (p.116), not half.`
        : `Ranged — TN is half the attack's Power (${ctx.power} ÷ 2, rounding down).`;

    const curNote = (curNeed && curLevel !== level)
      ? ` ${target.name} is currently at <strong>${SR3EActor._woundName(curLevel)}</strong> — a table reading p.124 as overall condition would use <strong>${curNeed}</strong>.`
      : '';

    let go = null, bodyDice = bodyDef, tn = tnDefault, need = needed;
    await foundry.applications.api.DialogV2.wait({
      window: { title: `${target.name} — Knockdown Test` },
      content: `
        <p style="margin-bottom:8px;font-size:12px">
          ${target.name} took a <strong>${SR3EActor._woundName(level)}</strong> wound and must stay on their feet.
        </p>
        <p style="margin-bottom:8px;font-size:11px;color:var(--sr-muted)">${tnNote}${kdWound
          ? ` <span style="color:var(--sr-amber)">Includes ${target.name}'s wounds +${kdWound} (p.125).</span>` : ''}${kdGel
          ? ` <span style="color:var(--sr-amber)">Includes gel-packed armour +${kdGel} (CC p.54).</span>` : ''}</p>
        <label style="display:block;margin-bottom:6px">Body dice
          <input type="number" id="kd-body" value="${bodyDef}" min="1" max="50" style="width:60px;margin-left:6px"/>
          ${kdBonus.dice ? `<span style="font-size:11px;color:var(--sr-gold);margin-left:6px">includes +${kdBonus.dice} from ${kdBonus.labels.join(' + ')}</span>` : ''}
        </label>
        <label style="display:block;margin-bottom:6px">Target number
          <input type="number" id="kd-tn" value="${tnDefault}" min="2" max="30" style="width:60px;margin-left:6px"/>
        </label>
        <label style="display:block;margin-bottom:4px">Successes needed to stay standing
          <input type="number" id="kd-need" value="${needed}" min="1" max="10" style="width:60px;margin-left:6px"/>
        </label>
        <p style="margin:0;font-size:11px;color:var(--sr-amber)">
          Defaulted from the wound just taken.${curNote}
        </p>`,
      buttons: [
        { label: '🎲 Roll Body', action: 'go', default: true,
          callback: (_e, _b, d) => {
            go = true;
            bodyDice = Math.max(1, parseInt(d.element.querySelector('#kd-body')?.value) || bodyDef);
            tn       = Math.max(2, parseInt(d.element.querySelector('#kd-tn')?.value) || tnDefault);
            need     = Math.max(1, parseInt(d.element.querySelector('#kd-need')?.value) || needed);
          } },
        { label: 'Skip', action: 'skip', callback: () => { go = false; } },
      ],
    });
    if (go === null) return false;   // Esc or ✕: the test is still owed. Skip: nobody makes it.
    if (!go) return;

    const roll = await SR3EActor.firstDice(target, bodyDice, tn, { label: `💥 ${target.name} — Knockdown Test` });
    if (!roll) return false;
    const { dice, ones, glitch } = roll;

    await target._postWaveCard({
      actorId: actorRef(target),
      label:   `💥 ${target.name} — Knockdown Test (TN ${tn}, ${need} to stay up)`,
      tn,
      pool:    bodyDice,
      wave:    0,
      dice,
      ones,
      glitch,
      physicalDice:      roll.physical,
      physicalSuccesses: roll.physical ? roll.successes : undefined,
      isWeaponRoll:     false,
      isKnockdownRoll:  true,
      knockdownContext: { ...ctx, needed: need },
    });
  }

  /**
   * The wound level a character's condition monitor currently sits at, or null if unhurt.
   * Context only — the Knockdown threshold defaults from the wound just taken.
   */
  static _currentWoundLevel(actor) {
    const w = actor?.system?.wounds ?? {};
    const worst = Math.max(w.physical?.value ?? 0, w.stun?.value ?? 0);
    if (worst >= 10) return 'D';
    if (worst >= 6)  return 'S';
    if (worst >= 3)  return 'M';
    if (worst >= 1)  return 'L';
    return null;
  }

  /** Announce a knockdown outcome, with a prone toggle when they went down. */
  static async _postKnockdownResult(target, out, { attackerRef = null } = {}) {
    const proneP = JSON.stringify({ actorId: actorRef(target) }).replace(/'/g, '&#39;');
    let body;
    if (out.automatic) {
      body = `<div class="sr-melee-result sr-melee-win">
                💥 <strong>Deadly wound — ${target.name} is knocked down automatically.</strong>
                <span style="color:var(--sr-dim)">No test is possible (p.124).</span>
              </div>`;
    } else if (out.knockedDown) {
      body = `<div class="sr-melee-result sr-melee-win">
                💥 No successes — <strong>${target.name} falls prone.</strong>
              </div>`;
    } else if (out.staggered) {
      body = `<div class="sr-dodge-result sr-dodge-fail">
                ↩ ${target.name} stays up but is driven back about a metre.
                <div style="font-size:11px;color:var(--sr-amber);margin-top:2px">
                  If they cannot step back — against a wall, say — they fight at
                  <strong>+2 to their target numbers</strong> until they can move away (p.124).
                </div>
              </div>`;
    } else {
      body = `<div class="sr-dodge-result sr-dodge-success">
                ✅ ${target.name} keeps their feet.
              </div>`;
    }

    const proneBtn = (out.knockedDown || out.automatic)
      ? `<div class="sr-soak-action">
           <button class="sr-prone-btn" data-payload='${proneP}'>🔻 Mark ${target.name} prone</button>
         </div>`
      : '';

    // Driven back about a metre (p.124): an optional ↩ move that changes x/y only, never facing (TODO 313).
    // Like Mark prone it is offered, not applied, and is not an Open-steps step.
    const pushP = JSON.stringify({ actorId: actorRef(target), attackerRef }).replace(/'/g, '&#39;');
    const pushBtn = out.staggered
      ? `<div class="sr-soak-action">
           <button class="sr-pushback-btn" data-payload='${pushP}'>↩ Move ${target.name} back 1 m</button>
         </div>`
      : '';

    await ChatMessage.create({
      content: `<div class="sr-roll-card">${body}${proneBtn}${pushBtn}</div>`,
      style: CONST.CHAT_MESSAGE_STYLES.OTHER,
    });
  }

  static async postSoakCard(actorId, payload) {
    const actor = actorFrom(actorId);
    if (!actor) {
      console.error('SR3E | postSoakCard: actor not found', actorId);
      return;
    }
    return actor._postSoakCard(payload);
  }

  /**
   * Post an editable resist card for this actor.
   */
  async _postSoakCard(payload) {
    const { isStun } = payload;
    const trackLabel = isStun ? 'Stun' : 'Physical';
    const s = this._soakSetup(payload);
    const { stagedPower, resistName, body, availPool, controlCap, ballistic, impact, usesImpact, soakTN, stunnedNow,
      effStagedLevel, ammoNote, adeptArmorNotes } = s;
    const soakPayload = JSON.stringify(this._soakRollPayload(payload, s)).replace(/'/g, '&#39;');
    // A successful hit by a shock weapon also stuns (SR3 p.124-125): offered on the same card, rolled by the target.
    const stunHtml = this._shockStunHtml(payload, s);
    // A grenade's soak card names its blast, so the marker can go once everyone has resisted (TODO 250).
    const blastFlag = payload.blastKey ? { blast: { key: payload.blastKey, role: 'soak', actorId: actorRef(this) } } : null;

    await ChatMessage.create({
      speaker: ChatMessage.getSpeaker({ actor: this }),
      ...(blastFlag ? { flags: { 'The2ndChumming3e': blastFlag } } : {}),
      content: `
        <div class="sr-roll-card sr-soak-card">
          <div class="sr-roll-header">🛡 ${this.name} — Resist Damage</div>
          <div class="sr-roll-meta">
            Incoming: <strong>${stagedPower}${effStagedLevel} ${trackLabel}</strong>
          </div>
          ${availPool > 0 && !payload.noPools ? game.sr3e.SR3ESurprise?.banner(game.sr3e.SR3ESurprise.defenceNote(this, actorFrom(payload.attackerActorId))) ?? '' : ''}
          ${ammoNote ? `<div class="sr-roll-meta" style="color:var(--sr-gold);font-size:11px">🔸 ${ammoNote}</div>` : ''}
          ${adeptArmorNotes.length ? `<div class="sr-roll-meta" style="color:var(--sr-gold);font-size:11px">✨ ${adeptArmorNotes.join(' · ')}</div>` : ''}
          <div class="sr-soak-fields">
            <label class="sr-soak-label">
              ${resistName} dice:
              <input type="number" class="sr-soak-body" value="${body}" min="0" max="30" style="width:55px"/>
            </label>
            ${payload.noPools
              ? `<div class="sr-roll-meta" style="font-size:11px;color:var(--sr-amber)">
                   ${payload.noPoolsNote ?? 'No Combat or Control Pool dice on this test (SR3 p.145).'}
                 </div>`
              : availPool > 0
              ? `<label class="sr-soak-label">
                   Soak with ${PoolBadge.html(availPool)}:
                   <input type="number" class="sr-soak-cp" value="0" min="0" max="${availPool}" style="width:55px"/>
                 </label>`
              : controlCap > 0
              ? `<label class="sr-soak-label" title="SR3 p.149: up to the rigger's Driving Skill">
                   Soak with Control Pool (max ${controlCap}):
                   <input type="number" class="sr-soak-ctl" value="0" min="0" max="${controlCap}" style="width:55px"/>
                 </label>`
              : `<div class="sr-roll-meta" style="font-size:11px;color:var(--sr-amber)">
                   No ${this.type === 'vehicle' ? 'Control' : 'Combat'} Pool left to soak with.
                 </div>`}
            <label class="sr-soak-label">
              TN (Power ${stagedPower} − Armour${stunnedNow ? ' + 2 stunned' : ''}):
              <input type="number" class="sr-soak-tn" value="${soakTN}" min="2" max="30" style="width:55px"/>
            </label>
            <label class="sr-soak-label">
              Armour type:
              <select class="sr-soak-armor-type">
                <option value="ballistic" ${!usesImpact ? 'selected' : ''}>Ballistic (${ballistic})</option>
                <option value="impact"    ${usesImpact  ? 'selected' : ''}>Impact (${impact})</option>
              </select>
            </label>
          </div>
          <div class="sr-soak-action">
            <button class="sr-soak-roll-btn" data-payload='${soakPayload}'>
              🎲 ${this.name}: Roll to Resist
            </button>
          </div>
          ${stunHtml}
        </div>
      `,
      style: CONST.CHAT_MESSAGE_STYLES.ROLL,
    });
  }

  /**
   * Everything a Damage Resistance Test for this actor needs, worked out from an incoming payload: the
   * resisting attribute, Combat Pool left, armour (implants, Mystic Armor, ammo, shock, elemental), the TN and
   * any level change (flechette). One place, read by the soak card (`_postSoakCard`) and by the GM's batch
   * roll for a grenade's NPCs (`handleBlastBatch`, TODO 249) — so the two cannot drift apart.
   */
  _soakSetup(payload) {
    const { stagedLevel, isMelee, rawDamage } = payload;
    let   stagedPower    = payload.stagedPower;   // hollow point raises it against an unarmoured target
    let   effStagedLevel = stagedLevel;
    let   netBaseLevel   = payload.net?.baseLevel ?? null;

    // Ensure derived data is current — prepareDerivedData now guarantees sys.attributes exists
    this.prepareDerivedData();
    // Most damage is resisted with Body. A rigger's dump shock and feedback are resisted with Willpower
    // (SR3 p.156, p.145 — TODO 198/199); the payload names the attribute when it is not Body.
    const resistAttr = payload.resistAttr === 'willpower' ? 'willpower' : 'body';
    const resistName = resistAttr === 'willpower' ? 'Willpower' : 'Body';
    const bodyAttr = this.system.attributes?.[resistAttr];
    const bodyOf   = k => Math.max(this.system.attributes?.[k]?.value ?? 0, this.system.attributes?.[k]?.base ?? 0);
    // ⚖ Edges and Flaws (SRComp pp.21, 24, 25; TODO 432): Toughness adds a Body die to every Damage Resistance Test;
    // Resistance to Toxins one more against a drug or toxin; Spike Resistance and Sensitive Neural Structure move the Willpower
    // a dump shock, black IC or BTL is resisted with. Said on the card; the number stays editable.
    const efs = this.system.derived?.edgeFlaw;
    const efNotes = [];
    let efDice = 0;
    if (efs && resistAttr === 'body' && efs.soakDice) { efDice += efs.soakDice; efNotes.push(`Toughness +${efs.soakDice} Body die (SRComp p.21)`); }
    if (efs && resistAttr === 'body' && payload.resistKind === 'toxin' && efs.toxinDice) { efDice += efs.toxinDice; efNotes.push(`Resistance to Toxins +${efs.toxinDice} die (SRComp p.21)`); }
    const baseResist = Math.max(bodyAttr?.value ?? 0, bodyAttr?.base ?? 0, 1);
    // Natural Immunity (SRComp p.20, TODO 434): said when the drug or toxin is the one the Edge names; the GM rules it, nothing is struck off.
    if (resistAttr === 'body' && payload.resistKind === 'toxin' && payload.substance) efNotes.push(...EdgesFlaws.immunityNotes(EdgesFlaws.rows(this.items), payload.substance, baseResist));
    if (efs && resistAttr === 'willpower' && efs.willpowerResist) {
      const w = EdgesFlaws.willpowerWith(baseResist, efs);
      efDice += w - baseResist;
      efNotes.push(`${efs.willpowerResist > 0 ? 'Spike Resistance' : 'Sensitive Neural Structure'} ${w - baseResist > 0 ? '+' : ''}${w - baseResist} Willpower (SRComp ${efs.willpowerResist > 0 ? 'p.25' : 'p.24'})`);
    }
    // Shielding dice work "against all spells, including elemental manipulation spells" (MitS p.79), and an elemental
    // spell's Spell Resistance Test is this Damage Resistance Test (SR3 p.183).
    const shieldDice = payload.elemental === true && this.type !== 'vehicle' ? SR3EActor.shieldingOn(actorRef(this)).dice : 0;
    if (shieldDice) { efDice += shieldDice; efNotes.push(`Shielding +${shieldDice} dice (MitS p.79)`); }
    const body     = baseResist + efDice;

    // Body dice are free; Combat Pool dice are not, so they are separate fields — one merged
    // number made it impossible to tell which dice had to be charged (TODO 43).
    //
    // Read at POST time, which is also the point of the rule: a defender who burned pool on a
    // failed dodge arrives here with less, and p.113's worked example turns on exactly that —
    // Snot spends all five dodging and then has "no dice remaining in his Combat Pool with
    // which to increase his odds of survival." Showing 0 left is the trade being visible.
    // `noPools`: "Neither Combat nor Control Pool dice can be used for this test" (SR3 p.145, TODO 199).
    const availPool = (this.type === 'vehicle' || payload.noPools) ? 0 : (this.system.derived?.availableCombatPool ?? 0);
    // A jumped-in rigger's Control Pool on the vehicle's Damage Resistance Test, up to Driving Skill (p.149, TODO 373).
    const controlCap = payload.noPools ? 0 : (SR3EActor.vehicleRigger(this)?.cap ?? 0);

    // Worn armour plus implant armour (Bone Lacing, Dermal Sheath, Orthoskin — cumulative,
    // SR3 p.300 / M&M p.27-28, p.68). Vehicles use their Armor attribute. TODO 75.
    const armorR = SR3EActor.armorRatings(this);
    let ballistic = armorR.ballistic;
    let impact    = armorR.impact;

    /* ── Mystic Armor · SR3 p.170 (TODO 68) ───────────────────────────────────────────
     *
     * > "Each level provides you with 1 point of Impact Armor, cumulative with any worn
     * > Impact Armor. Mystic Armor does not provide Ballistic Armor. Mystic Armor also
     * > protects against damage done in astral combat."
     *
     * ⚠ **Impact only.** Adding it to Ballistic would make it the best armour in the game
     * against the most common attack in it.
     * ⚠ **Cumulative**, so it adds to worn armour rather than replacing it — and it applies
     * with no armour worn at all, which is the case the power is bought for.
     * ⚠ **It survives Flechette's doubling**, because it is added BEFORE the ammo rules run:
     * the doubled figure is "the highest of ballistic/impact", and the adept's skin is part
     * of that. Adding it afterwards would quietly halve the power against flechette.
     */
    const mysticArmor = Math.max(0, this.system.derived?.mysticArmor ?? 0);
    if (mysticArmor > 0) impact += mysticArmor;

    /* ── Penetrating Strike · SOTA2 p.67 ──────────────────────────────────────────────
     *
     * > "Each level of Penetrating Strike allows an adept to reduce the target's Impact
     * > armor by 1 for the purposes of determining damage only."
     *
     * The ATTACKER's power reducing the DEFENDER's armour, so it rides in on the payload
     * rather than being read off this actor. Floors at 0 — it cannot make armour negative
     * and start adding to the soak TN.
     */
    const penetrating = Math.max(0, payload.penetratingStrike ?? 0);
    if (penetrating > 0) impact = Math.max(0, impact - penetrating);
    // Ammo armour interactions (APDS / Flechette). Other types resolve at attack time.
    // `flechette-coded`: an (f) Damage Code — the level increase is already in it (p.116), so only the armour rule applies.
    const ammoRules = payload.ammoType === 'flechette-coded'
      ? { armorEffect: 'flechette', levelBaked: true }
      : (game.sr3e.SR3E.ammoTypes[payload.ammoType] ?? {});
    let ammoNote = '';
    const adeptArmorNotes = [...efNotes];
    // Implant armour is not an adept power, but it is the same kind of note: armour the card
    // added on top of what is worn, named so nobody has to wonder where a point came from.
    for (const src of armorR.implants.sources) {
      const parts = [src.ballistic ? `+${src.ballistic} Ballistic` : '', src.impact ? `+${src.impact} Impact` : '']
        .filter(Boolean).join(', ');
      adeptArmorNotes.push(`${src.name} ${parts}`);
    }
    if (mysticArmor > 0) adeptArmorNotes.push(`Mystic Armor +${mysticArmor} Impact (p.170)`);
    if (penetrating > 0) adeptArmorNotes.push(`Penetrating Strike −${penetrating} Impact (SOTA2 p.67)`);
    if (ammoRules.armorEffect === 'antiVehicle' && this.type === 'vehicle') {
      // SR3 p.149: "The Power of the AV munitions is reduced by half the Armor Rating (round down the
      // Armor Rating before calculating …)". The halving/level drop was skipped at attack time. TODO 168.
      ballistic = Math.floor(ballistic / 2);
      impact    = Math.floor(impact / 2);
      ammoNote  = `Anti-vehicle munition — vehicle armour halved, round down (now ${ballistic}; p.149)`;
    } else if (ammoRules.armorEffect === 'gel') {
      ammoNote = `Gel — Impact armour applies (${impact}), not Ballistic`;
    } else if (ammoRules.armorEffect === 'apds' || Apds.avActsAsApds(ammoRules.armorEffect, this.type === 'vehicle', payload.areaBlast)) {
      // SR3 p.116: APDS "is not anti-vehicular and is therefore treated as normal ammunition against vehicles and drones".
      const apds = Apds.resolve(ballistic, this.type === 'vehicle');
      ballistic = apds.ballistic;
      ammoNote  = ammoRules.armorEffect === 'antiVehicle'
        ? `AV rounds use the APDS rules against non-vehicle targets (CC p.36): ballistic armour halved (now ${ballistic})`
        : apds.note;
    } else if (ammoRules.armorEffect === 'hollowPoint') {
      const hp = HollowPoint.resolve({ power: stagedPower, ballistic, impact, isVehicle: this.type === 'vehicle' });
      stagedPower = hp.power; ballistic = hp.ballistic; impact = hp.impact; ammoNote = hp.note;
    } else if (ammoRules.armorEffect === 'flechette') {
      const dermal = this.type === 'vehicle' ? [] : SR3EActor.dermalArmorSources(this);
      // An (f) code has the increase built in; dermal armor negates it, so the level drops one (TODO 161).
      let dermalNote = '';
      if (ammoRules.levelBaked && SR3EActor.flechetteCodedDrop({ dermalArmor: dermal.length })) {
        const STAGES = ['L', 'M', 'S', 'D'];
        const li = STAGES.indexOf(effStagedLevel);
        if (li >= 0) effStagedLevel = STAGES[Math.max(0, li - 1)];
        const bi = STAGES.indexOf(netBaseLevel);
        if (bi >= 0) netBaseLevel = STAGES[Math.max(0, bi - 1)];
        dermalNote = `; dermal armor (${dermal.join(', ')}) negates the (f) level increase — level dropped to ${effStagedLevel} (p.116)`;
      }
      if (ammoRules.levelBaked && (Math.max(ballistic, impact) <= 0)) {
        ammoNote = 'Flechette (f) — the level increase is already in the Damage Code (p.116)' + dermalNote;
      } else if (SR3EActor.flechetteRaisesLevel({ ballistic, impact, dermalArmor: dermal.length })) {
        // Unarmoured target — damage level stages up one
        const STAGES = ['L', 'M', 'S', 'D'];
        const li = STAGES.indexOf(effStagedLevel);
        if (li >= 0) effStagedLevel = STAGES[Math.min(3, li + 1)];
        // The same +1 on the unstaged base, which the net comparison stages from (TODO 165).
        const bi = STAGES.indexOf(netBaseLevel);
        if (bi >= 0) netBaseLevel = STAGES[Math.min(3, bi + 1)];
        ammoNote = `Flechette vs unarmoured — damage level raised to ${effStagedLevel}`;
      } else if (Math.max(ballistic, impact) <= 0) {
        ammoNote = `Flechette vs unarmoured — no level increase: dermal armor negates it `
                 + `(${dermal.join(', ')}; p.116)`;
      } else {
        const eff = SR3EActor.flechetteArmor({ ballistic, impact });
        ammoNote  = `Flechette vs armour — effective armour ${eff} `
                  + `(max of Impact ${impact}×2 and Ballistic ${ballistic}, p.116)` + dermalNote;
        ballistic = eff;
        impact    = eff;
      }
    }
    // Elemental Manipulation · SR3 p.196 — Impact at half, round down. After Mystic Armor, which is
    // Impact armour like any other, so it is halved with the rest (see `elementalImpact`).
    // A vehicle keeps its full Armor: the spell's Power was already halved on the weapon path (p.150, TODO 407).
    if (payload.elemental === true) {
      if (VehicleSpell.halvesImpact(this.type)) {
        const halved = SR3EActor.elementalImpact({ ballistic, impact });
        ammoNote = `Elemental spell — Impact armour at half (${impact} → ${halved}); Ballistic does not apply (p.196)`;
        impact   = halved;
      } else {
        ammoNote = `Elemental spell against a vehicle — full Armor ${impact}; Power already halved and a Level down (p.150)`;
      }
    }
    /* A shock weapon (SR3 p.124-125) — a stun baton, a taser, or the Shock Glove's extra code. The glove's extra
     * payload names its code (`shockCode`); any other shock weapon is found through the attack's weapon, whose main
     * code is the shock. "Impact armor protects against shock weapons, but its rating is halved (rounding down)." */
    const shockWeapon = actorFrom(payload.attackerActorId)?.items?.get(payload.weaponItemId);
    const shockCode   = this.type === 'vehicle' ? '' : (payload.shockCode || ShockStun.mainCode(shockWeapon, rawDamage));
    const shock       = payload.shock === true || !!shockCode;
    const impactWorn  = impact;     // the full rating, before the halving — the stun's duration halves it itself
    if (shock) {
      const halved = ExtraDamage.shockImpact(impact);
      ammoNote = `Shock weapon — Impact armour at half (${impact} → ${halved}), rounded down (p.124)`;
      impact   = halved;
    }
    // Damage from inside the body — a crash, a drug — is not an attack, and no armour resists it.
    if (payload.noArmor) {
      ballistic = 0;
      impact    = 0;
      adeptArmorNotes.splice(0, Infinity, ...efNotes);   // the armour's notes go; what an Edge or Flaw did to the dice stays said
      ammoNote  = payload.noArmorNote ?? 'No armour applies — this is not an attack';
    }

    // Which armour rating resists this attack. Melee and blasts (SR3 p.119: the Power "minus the target's Impact Armor
    // Rating") use Impact, ranged uses Ballistic — except gel rounds, which are a ranged attack the rules resist with Impact. That
    // exception is declared on the ammo type (config.js) rather than hard-coded here, so it
    // sits with the rest of the ammo-armour rules instead of hiding in the selection.
    const usesImpact   = isMelee || ammoRules.armorEffect === 'gel' || payload.elemental === true || payload.useImpact === true || shock
      || payload.areaBlast === true;
    const defaultArmor = usesImpact ? impact : ballistic;

    // Already stunned by a shock weapon: +2 on this test too (p.124, "all tests"; the maintainer, 2026-10-18).
    const stunnedNow = SR3EActor.isStunned(this);
    const soakTN = ShockStun.soakTN(stagedPower, defaultArmor, stunnedNow);
    // SR3 p.132: vehicle armour is hardened — it "can deflect all damage from weapons with a Power (modified by the
    // vehicle's Body, but not by burst or autofire) equal to or less than the Armor Rating"; p.149: "If a weapon's
    // reduced Power (unaugmented by burst or full-auto fire rates) does not exceed the armor's rating, the weapons fire
    // does no damage to the vehicle." The attack carries that unaugmented Power as `hardenedPower`; without it
    // (a grenade, a collision) the staged Power is all there is. Announced, never applied.
    const hardPower = VehicleArmor.comparedPower(stagedPower, payload.hardenedPower);
    if (this.type === 'vehicle' && !payload.noArmor && VehicleArmor.deflects(hardPower, defaultArmor)) {
      ammoNote = [ammoNote, `Power ${hardPower} (without any burst/full-auto bonus) does not exceed armour ${defaultArmor} — hardened armour deflects it: no damage to the vehicle (p.132, p.149)`]
        .filter(Boolean).join(' · ');
    }
    /* Worn armour with mods (TODO 276). HARDENED (CC p.51 military armour, or gel packs): a Power before any burst bonus
     * that does not exceed the hardened rating is deflected; against APDS / anti-vehicle rounds it counts at half. And the
     * armour's protections — Power − vs fire, cold, electricity, contact chemicals (CC pp.52-53) — named for the GM, who
     * knows what kind of attack this is. Announced, never applied. */
    if (this.type !== 'vehicle' && !payload.noArmor) {
      const worn = SR3EActor.wornArmorItems(this);
      const hard = ArmorMods.hardenedRating(worn, {
        useImpact: usesImpact,
        armorPiercing: ammoRules.armorEffect === 'apds' || ammoRules.armorEffect === 'antiVehicle',
        layer: ps => SR3EActor.layeredArmor(ps.map(i => ({ name: i.name, ...ArmorMods.ratings(i), outfit: ArmorOutfits.lineOf(i), accessory: SR3EActor.isArmorAccessory(i) }))),
      });
      if (hard !== null && VehicleArmor.deflects(hardPower, hard)) {
        ammoNote = [ammoNote, `🛡 Deflected (hardened): Power ${hardPower} (without any burst/full-auto bonus) does not exceed the hardened armour's ${hard} — no damage (CC p.51)`]
          .filter(Boolean).join(' · ');
      }
      for (const p of ArmorMods.protections(worn).filter(x => x.target !== 'thermalMasking')) {
        adeptArmorNotes.push(`${p.sources.join(', ')}: ${p.label.replace('−', `−${p.value}`)} — if this attack is that kind (CC pp.52-53)`);
      }
    }
    return { resistAttr, resistName, body, bodyOf, availPool, controlCap, ballistic, impact, usesImpact, defaultArmor,
      soakTN, stunnedNow, stagedPower, effStagedLevel, netBaseLevel, ammoNote, adeptArmorNotes, shockCode, impactWorn };
  }

  /** The Roll-to-Resist payload (`soakPayload` on the wave) from an incoming payload and `_soakSetup`. */
  _soakRollPayload(payload, s) {
    const { isStun, isMelee, rawDamage } = payload;
    const { resistAttr, stagedPower, ballistic, impact, effStagedLevel, netBaseLevel } = s;
    return {
      actorId:         actorRef(this),
      attackerActorId: payload.attackerActorId,
      targetActorId:   payload.targetActorId ?? actorRef(this),
      isMelee,
      stagedPower,
      stagedLevel:     effStagedLevel,
      isStun,
      rawDamage,
      ballistic,
      impact,
      // Carried in from a failed Dodge Test; added to this test's successes.
      carriedSuccesses: payload.carriedSuccesses ?? 0,
      // p.113: the result is staged by the NET of the attacker's and this target's successes.
      net:             payload.net ? { ...payload.net, baseLevel: netBaseLevel } : undefined,
      resistAttr,
      noPools:         payload.noPools === true,
      noPoolsNote:     payload.noPoolsNote ?? undefined,
      noKnockdown:     payload.noKnockdown === true,
      // A vehicle's wound goes on its Condition Monitor (`vehicleActorId`), never a person's track.
      isVehicle:       this.type === 'vehicle' || undefined,
      // The final wave of a soak from a grenade names its blast, so the marker can wait for it (TODO 250).
      blastKey:        payload.blastKey ?? undefined,
    };
  }

  /** A shock weapon's "Resist the stun" offer (SR3 p.124-125), or '' — on the soak card and a batch row. */
  _shockStunHtml(payload, s) {
    const { stagedPower, shockCode, impactWorn, bodyOf } = s;
    let stunHtml = '';
    if (shockCode) {
      const stunPower = ShockStun.printedPower(shockCode) ?? Math.max(0, Math.trunc(Number(stagedPower) || 0));
      const stunPayload = JSON.stringify({
        actorId: actorRef(this), targetActorId: actorRef(this), power: stunPower, impact: impactWorn, code: shockCode,
      }).replace(/'/g, '&#39;');
      const rd = ShockStun.resistDice(bodyOf('body'), bodyOf('willpower'));
      stunHtml = `
          <div class="sr-roll-meta" style="font-size:11px;color:var(--sr-gold);margin-top:6px">
            ⚡ Shock weapon: a hit also stuns for Power ${stunPower} − ½ Impact (${ShockStun.halfImpact(impactWorn)}) − the successes of a
            Body or Willpower Test (the greater: ${rd.attr === 'body' ? 'Body' : 'Willpower'} ${rd.dice}) at TN ${STUN_TN} Combat Turns, +2 to all tests while stunned (${STUN_PAGE}).
          </div>
          <div class="sr-soak-action">
            <button class="sr-shock-stun-btn" data-payload='${stunPayload}'>
              ⚡ ${this.name}: Resist the stun (Body or Willpower, TN ${STUN_TN})
            </button>
          </div>`;
    }
    return stunHtml;
  }

  /**
   * Handle a click on "Roll to Resist".
   */
  static async handleSoakRollClick(btn, shiftKey = false) {
    const payload   = JSON.parse(btn.dataset.payload);
    const card      = btn.closest('.sr-soak-card');
    const body      = Math.max(0, parseInt(card.querySelector('.sr-soak-body')?.value) || 0);
    const wantCP    = Math.max(0, parseInt(card.querySelector('.sr-soak-cp')?.value)   || 0);
    const tn        = parseInt(card.querySelector('.sr-soak-tn')?.value) || 2;

    btn.disabled    = true;
    btn.textContent = '⏳ Rolling…';

    const actor = actorFrom(payload.actorId);
    if (!actor) return;

    // Clamp locally so the physical-dice prompt never asks about dice the actor cannot
    // have. `spendCombatPool` clamps again authoritatively — this is presentation only.
    actor.prepareDerivedData();
    const availCP = actor.system.derived?.availableCombatPool ?? 0;
    const useCP   = payload.noPools ? 0 : Math.min(wantCP, availCP);
    // A vehicle's soak takes its rigger's Control Pool instead (p.149).
    const rigger  = payload.noPools ? null : SR3EActor.vehicleRigger(actor);
    const wantCtl = Math.max(0, parseInt(card.querySelector('.sr-soak-ctl')?.value) || 0);
    const useCtl  = Math.min(wantCtl, rigger?.cap ?? 0);
    const pool    = Math.max(1, body + useCP + useCtl);
    const attrName = payload.resistAttr === 'willpower' ? 'Willpower' : 'Body';

    const effectiveTN = Math.max(2, tn);
    const label       = useCP > 0
      ? `🛡 ${actor.name} resists (${body} ${attrName} + ${useCP} Combat Pool)`
      : useCtl > 0
        ? `🛡 ${actor.name} resists (${body} ${attrName} + ${useCtl} Control Pool)`
        : `🛡 ${actor.name} resists`;

    const roll = await SR3EActor.firstDice(actor, pool, effectiveTN, { label, shift: shiftKey });
    // A cancel costs the actor nothing: pool dice are not yet spent, or are handed back.
    if (!roll) { btn.disabled = false; btn.textContent = 'Roll Soak'; return false; }
    const { dice, ones, glitch, physical: physicalDice } = roll;

    // Charge AFTER the roll is certain — the physical-dice path above is cancellable, and
    // spending before it would bill an actor for a roll that never happened. Routed through
    // spendCombatPool so a player without UPDATE on their own actor still lands the write
    // on the GM.
    if (useCP > 0) {
      const spent = await actor.spendCombatPool(useCP);
      if (spent < useCP) {
        ui.notifications.warn(
          `${actor.name}: only ${spent} of ${useCP} Combat Pool dice were available — ` +
          `the roll used ${pool}. Adjust by hand if needed.`);
      }
    }

    if (useCtl > 0) await rigger.driver.spendControlPool(useCtl);

    await actor._postWaveCard({
      actorId:      payload.actorId,
      label,
      tn:           effectiveTN,
      pool,
      wave:         0,
      dice,
      ones,
      glitch,
      physicalDice,
      physicalSuccesses: physicalDice ? dice.filter(d => d.success).length : undefined,
      isWeaponRoll: false,
      isSoakRoll:   true,
      soakPayload:  payload,
    });
  }

  /**
   * 🩸 Assign the wound — the chat button that writes wound boxes.
   *
   * ⚠ **Once per button, table-wide · TODO 137.** The card renders in the chat pop-up, the chat log
   * and on every client; `_usedButtons` knows only one browser, so a second copy (the GM's, or the
   * player's own after a reload) could add the boxes again. `claim` names the card and the step key;
   * the GM checks the card's ledger, applies and records in one queued step (`_applyCardDamage`).
   *
   * @param {HTMLButtonElement} btn
   * @param {{ messageId?: string, role?: string, label?: string }} [claim]
   * @returns {Promise<'applied'|'already'|'failed'>}
   */
  static async handleAssignDamage(btn, claim = {}) {
    // Disable immediately as a double-click guard, but do NOT claim success yet — the
    // label is only truthful once a write has actually landed. Every bail below restores
    // the button so the user can retry rather than being left with a dead control.
    btn.disabled = true;
    const fail = msg => { ui.notifications.warn(msg); btn.disabled = false; return 'failed'; };

    let p;
    try { p = JSON.parse(btn.dataset.payload); }
    catch { return fail('Damage payload could not be read — no damage applied.'); }

    // Which track, and on what. The uuid/id is resolved GM-side.
    const kind = p.icActorId      ? 'ic'
               : p.vehicleActorId ? 'vehicle'
               : p.wardActorId    ? 'ward'
               :                    'actor';
    const uuid = p.icActorId ?? p.vehicleActorId ?? p.wardActorId ?? p.actorId;

    let res;
    try {
      // Relay the DELTA (boxes). The GM reads current/max live and does the
      // Math.min itself — two players clicking Assign at once must not both
      // compute from the same stale `current` and lose one another's damage.
      // `asGM` runs the handler in place when this client IS the GM.
      res = await game.sr3e.SR3EQuery.asGM('sr3e.damage.apply',
        { uuid, kind, track: p.track, boxes: p.boxes, ...claim });
    } catch (err) {
      return fail(err?.message ?? 'Damage could not be applied.');
    }
    if (res?.already) {
      SR3EActor.spendAssignButton(btn);
      ui.notifications.info('That wound has already been assigned — no damage applied.');
      return 'already';
    }
    if (!res?.ok) return fail(res?.reason ?? 'Damage could not be applied.');

    btn.textContent = '✓ Damage Applied';   // truthful only now — a write has landed
    return 'applied';
  }

  /** Show an Assign button as spent: its wound is on the sheet already (TODO 137). */
  static spendAssignButton(btn) {
    btn.disabled    = true;
    btn.textContent = '✓ Damage Applied';
    btn.title       = 'Already assigned. Correct the wound boxes on the sheet if it was wrong.';
  }

  /**
   * GM-side: apply an Assign button's damage at most once (TODO 137). Held in the card's queue — the
   * same one `sr3e.card.mark` uses — so reading the ledger, writing the boxes and recording the step
   * are one step; the record is written only once the boxes land. Without a card, applies as before.
   *
   * @param {object} p  `_applyDamageBoxes`' arguments, plus `messageId`, `role` (the step key), `label`
   * @returns {Promise<{ok:boolean, already?:boolean, reason?:string}>}
   */
  static async _applyCardDamage({ messageId, role, label, ...hit }) {
    const msg = messageId ? game.messages.get(messageId) : null;
    if (!msg || !role) return SR3EActor._applyDamageBoxes(hit);
    return game.sr3e.SR3EQueue.run(`card:${messageId}`, async () => {
      const res = await OpenSteps.runOnce(msg.getFlag('The2ndChumming3e', 'acted') ?? {}, role,
        { label: label ?? role, at: Date.now() }, () => SR3EActor._applyDamageBoxes(hit));
      if (res.acted) await msg.setFlag('The2ndChumming3e', 'acted', res.acted);
      return { ok: res.ok, ...(res.already ? { already: true } : {}), ...(res.reason ? { reason: res.reason } : {}) };
    });
  }

  /**
   * GM-side damage application. Reads current/max against live data inside the
   * per-document queue, so concurrent Assign clicks accumulate instead of
   * overwriting each other.
   *
   * @param {object}  p
   * @param {string}  p.uuid   actor uuid, or a legacy bare actor id
   * @param {string}  p.kind   'ic' | 'vehicle' | 'ward' | 'actor'
   * @param {string} [p.track] wound track, for kind 'actor'
   * @param {number}  p.boxes  boxes to ADD
   * @returns {Promise<{ok:boolean, reason?:string}>}
   */
  static async _applyDamageBoxes({ uuid, kind, track, boxes }) {
    const doc = game.sr3e.SR3EQuery.resolve(uuid);
    if (!doc) return { ok: false, reason: 'That target no longer exists — no damage applied.' };

    return game.sr3e.SR3EQueue.run(doc.uuid, async () => {
      if (kind === 'ic') {
        const current = doc.system.woundValue ?? 0;
        const max     = doc.system.derived?.woundMax ?? (doc.system.rating ?? 1) * 2;
        await doc.update({ 'system.woundValue': Math.min(max, current + boxes) });
      } else if (kind === 'vehicle') {
        await doc.update({ 'system.damage.value': VehicleDamage.add(doc.system.damage?.value, boxes) });
      } else if (kind === 'ward') {
        const current   = doc.system.damage ?? 0;
        const max       = doc.system.maxForce ?? 1;
        const newDamage = Math.min(max, current + boxes);
        await doc.update({ 'system.damage': newDamage });
        if (newDamage >= max) {
          await ChatMessage.create({
            speaker: { alias: 'GM' },
            content: `<div class="sr-roll-card sr-soak-card"><div class="sr-roll-header">💀 ${doc.name} destroyed</div>
              <div style="font-size:12px;color:var(--sr-muted);padding:4px 0">Force reduced to 0 — dispel it from its sheet when ready.</div></div>`,
          });
        }
      } else {
        const current = doc.system.wounds?.[track]?.value ?? 0;
        const max     = doc.system.wounds?.[track]?.max ?? 10;
        await doc.update({ [`system.wounds.${track}.value`]: Math.min(max, current + boxes) });
      }
      return { ok: true };
    });
  }

  /**
   * Reserved Full Defense dice for this actor. **PURE READ — never clears.**
   *
   * The split matters. The old code read the reserve, announced it and cleared
   * the flag all inside the dodge dialog, so a cancelled or withdrawn attack
   * still consumed the defender's entire Full Defense declaration. Reading and
   * clearing are now separate, and the clear happens only once the exchange has
   * actually committed.
   *
   * @param {Actor} actor
   * @returns {number} reserved dice, or 0
   */
  static _fullDefenseDice(actor) {
    if (!actor?.system?.fullDefense) return 0;
    return actor.system.fullDefensePool ?? 0;
  }

  /**
   * Clear a Full Defense declaration once it has actually been consumed.
   *
   * Separate from `toggleFullDefense` because this is not a toggle — it is the
   * commit half of the read/commit split, and calling toggle here would re-arm
   * Full Defense if the flag had already been cleared by something else.
   */
  async clearFullDefense() {
    const changes = { 'system.fullDefense': false, 'system.fullDefensePool': 0 };
    if (!game.users.activeGM?.isSelf) {
      await game.sr3e.SR3EQuery.asGM('sr3e.actor.set', { uuid: this.uuid, changes });
      return;
    }
    await this.update(changes);
  }

  /**
   * Announce an automatic Full Defense commit.
   *
   * Not chat pollution: it is the record of dice committed on the defender's
   * behalf without them being asked in the moment. The GM is its correct author,
   * since the GM is the client that commits it.
   *
   * @param {Actor} actor
   * @param {number} dice
   */
  static async _announceFullDefense(actor, dice) {
    if (!actor || dice <= 0) return;
    await ChatMessage.create({
      speaker: ChatMessage.getSpeaker({ actor }),
      content: `<div class="sr-roll-card"><div class="sr-roll-header">🛡 ${actor.name} — Full Defense (${dice} dice auto-committed)</div></div>`,
      style:   CONST.CHAT_MESSAGE_STYLES.OTHER,
    });
  }

  /**
   * Spend combat pool dice, clamped to available pool.
   * Returns how many were actually spent.
   *
   * GM-authoritative: a non-GM client relays the INTENT (`n` dice) rather than a
   * pre-computed absolute, because two clients reading `combatPoolSpent: 0` would
   * both send `3` and only one would stick. The GM re-enters this method, takes
   * the local branch, and reads live data inside the per-document queue.
   */
  /**
   * Total Essence cost of the cyberware an actor is CURRENTLY carrying. **Pure.**
   *
   * Bioware is excluded on purpose: M&M charges it against the Bio Index, not Essence.
   */
  /**
   * What installing this implant costs in Essence: its own cost after its grade (M&M p.45). **Pure.** The install hook read the
   * ungraded `essenceCost` until 2026-12-22, so a 1.0 alphaware implant recorded 1.0 instead of 0.8 for good.
   */
  static installEssenceCharge(item) {
    if (item?.type !== 'cyberware') return 0;
    const graded = i => SR3EActor.gradedEssenceCost(SR3EActor.baseEssenceCost(i), i.system?.grade);
    // …and whatever came built into it (a limb taken over with its smartlink), counted as `installedEssenceCost` counts it.
    return parseFloat((graded(item) + CyberCapacity.nestedEssence(item, graded)).toFixed(2));
  }

  static installedEssenceCost(items) {
    let total = 0;
    const graded = i => (i?.type === 'cyberware' ? SR3EActor.gradedEssenceCost(SR3EActor.baseEssenceCost(i), i.system?.grade) : 0);
    for (const item of (items ?? [])) {
      if (item?.type !== 'cyberware') continue;
      const c = graded(item);
      if (Number.isFinite(c)) total += c;
      // Its built-in implants (TODO 276): a limb's at their own reduced Essence (M&M p.36), an eye / ear replacement's only
      // over the .5 it holds free (SR3 p.299) — `CyberCapacity.nestedEssence`.
      total += CyberCapacity.nestedEssence(item, graded);
    }
    return parseFloat(total.toFixed(2));
  }

  /**
   * The implant's BASE (ungraded) Essence cost — what the grade multiplier applies to · TODO 101.
   *
   * Three writers disagree about what \`essenceCost\` holds, which is how a graded implant came to
   * be discounted twice (found in play: an alpha CyGun Shotgun, 1.10 base, read 0.71 not 0.88):
   *
   * | Writer | \`essenceCost\` | \`essenceCostBase\` |
   * |---|---|---|
   * | Mr. Johnson's contacts (TODO 86) | the BASE | unset |
   * | the item sheet's grade dropdown; the example Mercenary | the GRADED figure | the base |
   * | the character importer, until this fix | the GRADED figure (the generator's \`EssCost\`) | unset |
   *
   * So: **a stored base wins; otherwise \`essenceCost\` is the base.** That covers the first two
   * with no data change, and the importer now stores the base too. ⚠ An item imported BEFORE this
   * fix still reads its graded cost as a base — re-import it, or set the item's grade again from
   * its sheet (which records the base).
   */
  /**
   * A chargen spell's learned Force, as a number — or null when the export carries none.
   *
   * The Shadowrun Character Generator stores the Force a spell was bought at as `Rating`
   * (MagicPanel.js `handleAddSpell`: `{ ...spell, Rating: spellRating }`). The importer once
   * dropped it, so every imported spell had no Force (seen on Velvet, 2026-11). Older/other
   * exports may name it `Force`, or put it in the name ("Stunbolt (F4)"). Missing stays null,
   * never 0, so the gap is visible on the sheet — learned Force caps the cast · SR3 p.178.
   */
  static importedSpellForce(sp = {}) {
    for (const v of [sp.Force, sp.force, sp.Rating, sp.rating]) {
      const n = parseInt(v);
      if (Number.isFinite(n) && n >= 1) return n;
    }
    const m = String(sp.Name ?? sp.name ?? '').match(/\(\s*(?:F|Force)\s*(\d+)\s*\)/i);
    return m ? parseInt(m[1]) : null;
  }

  /**
   * An imported implant's costs, un-graded · TODO 101 — the importer's rule, kept in system code
   * so a fix reaches worlds whose copy of the import macro is old.
   *
   * The Shadowrun Character Generator exports **graded** figures: an alpha CyGun Shotgun comes
   * across as \`EssCost\` 0.88 (base 1.10 × .8) and \`Cost\` 2400 (base 1200 × 2). Storing those as
   * the implant's cost with its grade set made the Essence total grade it AGAIN. So keep the
   * graded figures (what the sheet shows, what the book prints for that grade) AND record the base
   * they came from, exactly as the item sheet's grade dropdown does.
   *
   * Grade multipliers · M&M p.45: Essence ×.8 / ×.6 / ×.5, cost ×2 / ×4 / ×8.
   * @returns {{ grade: string, essenceCost: number, essenceCostBase: number, cost: number, costBase: number }}
   */
  static importedCyberwareCosts({ essCost = 0, cost = 0, grade = '' } = {}) {
    const key  = String(grade ?? '').toLowerCase().replace(/\bused\b/g, '').replace(/ware$/, '').trim();
    const ess  = globalThis.game?.sr3e?.SR3E?.cyberwareGradeEssence ?? SR3EActor._GRADES_FALLBACK;
    const em   = ess[key] ?? 1;
    const cm   = { alpha: 2, beta: 4, delta: 8 }[key] ?? 1;
    const e    = Number(essCost) || 0;
    const c    = Math.round(Number(cost) || 0);
    // The item sheet's grade names ('Alpha', not the generator's 'alpha').
    const named = !key || key === 'standard' || key === 'basic' ? 'Standard' : key[0].toUpperCase() + key.slice(1);
    return {
      grade:           named,
      essenceCost:     parseFloat(e.toFixed(2)),
      essenceCostBase: em !== 1 ? parseFloat((e / em).toFixed(2)) : 0,
      cost:            c,
      costBase:        cm !== 1 ? Math.round(c / cm) : 0,
    };
  }

  static baseEssenceCost(item) {
    const s = item?.system ?? {};
    const base = parseFloat(s.essenceCostBase);
    return Number.isFinite(base) && base > 0 ? base : (s.essenceCost ?? 0);
  }

  /**
   * An implant's Essence cost after its grade · *M&M p.45* — **pure**.
   *
   * > "Reduce the Base Essence Cost by the percentage listed (or use the multiplier given in
   * > parentheses). **Round all numbers up. Essence Cost may never be reduced below .01** in
   * > this manner."
   *
   * ⚠ **Rounded UP, per item, to two decimals** — not on the total. Essence is tracked to 2dp
   * throughout (`4.24`, `1.76`, `0.42`), and rounding a sum instead of each part would let a
   * character with several cheap alphaware implants come out below what the book charges.
   *
   * ⚠ **The .01 floor applies to the REDUCTION, not to a free item.** A base cost of 0 stays 0
   * — that is an implant with no Essence cost, not one reduced to nothing. Reading the floor as
   * unconditional would silently charge for every cosmetic mod.
   *
   * ⚠ **An unknown grade costs FULL Essence.** Bioware's `Cultured`/`Exotic`, a GM's typo, or a
   * grade from a book we do not have all fall to ×1 — the conservative direction. A default of
   * "cheapest" would quietly hand back Essence nobody paid for, and Essence is permanent
   * ([#5](TODO.md)), so an over-refund is far worse than an over-charge.
   *
   * ⚠ **`grade` is KEPT even though only this reads it**, because a player salvaging chrome off
   * a corpse needs to know whether it is standard, alpha or beta — that is what the part is
   * worth. Do not collapse the field into a pre-multiplied number.
   *
   * @param {number|string} cost   the item's base `essenceCost`
   * @param {string} grade         the item's `grade`, free text
   * @returns {number} Essence actually paid, to 2dp
   */
  static gradedEssenceCost(cost, grade) {
    const base = parseFloat(cost ?? 0);
    if (!Number.isFinite(base) || base <= 0) return 0;
    const table = globalThis.game?.sr3e?.SR3E?.cyberwareGradeEssence ?? SR3EActor._GRADES_FALLBACK;
    /* ⚠ "Used Alpha" must read as alpha: used halves the PRICE and leaves Essence "by grade"
     * (M&M p.45), so the word is stripped rather than treated as a grade of its own.
     * ⚠ **Except used DELTA, which installs as BETA** · M&M p.11: "Used deltaware cannot be
     * purchased, but if you can otherwise acquire it, you can have it installed as if it were
     * betaware." Read as delta (×.5) until the 0.6.1 rules check (TODO 174). */
    const raw  = String(grade ?? '').toLowerCase();
    const used = /\bused\b/.test(raw);
    let key    = raw.replace(/\bused\b/g, '').trim();
    if (used && /^delta(ware)?$/.test(key)) key = 'beta';
    const mult = table[key] ?? 1;
    if (mult === 1) return parseFloat(base.toFixed(2));
    /* ⚠ Round the float noise off BEFORE rounding up. 0.2 × 0.8 is 0.16000000000000003 in
     * binary floating point, and a bare Math.ceil turned it into 0.17 — every alphaware eye
     * implant in the Mr. Johnson's pack cost a hundredth too much, and an alpha CyGun Shotgun
     * (1.10) cost 0.89 instead of 0.88. Found by TODO 101's tests. */
    const cents = Number((base * mult * 100).toFixed(6));
    return Math.max(0.01, Math.ceil(cents) / 100);
  }

  /**
   * How close a character's Essence is to the edge — for the sheet's warning colour (TODO 103).
   *
   * > "Essence cannot be lowered to 0 or less, though it may be less than 1. An Essence of 0
   * > means you're dead."  — *SR3 p.55*
   *
   * - `'ok'`   — 1 or more.
   * - `'low'`  — above 0 but below 1: **legal**, one more implant from death. A warning, not an
   *              error.
   * - `'dead'` — 0 or less: *"the spirit slips away and the body dies"* unless the surgery was
   *              cybermancy at a delta clinic (M&M p.50, p.54) — a cyberzombie.
   *
   * ⚠ **Below 1 does NOT need drugs.** The maintainer remembered it that way; the books tie the
   * drug cocktail (an implanted auto-injector) to **cybermancy** — Essence 0 or less — not to
   * Essence below 1. Checked 2026-09-13; the tooltip says so rather than paraphrasing.
   *
   * Shown, never enforced — a GM may be running a cyberzombie on purpose.
   */
  static essenceState(value, { cybermancy = false } = {}) {
    const v = Number(value);
    if (!Number.isFinite(v)) return 'ok';
    // ⚠ A cyberzombie at or below 0 is not dead — it is what cybermancy is FOR (M&M pp.50-54, TODO 111).
    // Saying "dead" on their sheet would be wrong in the one case the state exists to describe.
    if (v <= 0) return cybermancy ? 'cyberzombie' : 'dead';
    if (v < 1)  return 'low';
    return 'ok';
  }

  /** Used when `game` is not available — tests, and any pre-`init` call. */
  static _GRADES_FALLBACK = {
    standard: 1, basic: 1, alpha: 0.8, alphaware: 0.8,
    beta: 0.6, betaware: 0.6, delta: 0.5, deltaware: 0.5,
  };

  /**
   * Current Essence from the persisted mark and what is installed. **Pure.**
   *
   * `max(lost, installed)` is doing two jobs at once:
   *   • it RATCHETS — removing cyberware cannot lower the mark, so the loss stays;
   *   • it MIGRATES — an actor from before `lost` existed has `lost: 0`, and still
   *     reads correctly from its installed hardware alone.
   *
   * Floors at 0: SR3 has no negative Essence, and the two values that hang off it
   * (Bio Index capacity, effective Magic) would go strange rather than merely low.
   */
  static essenceValue({ base = 6, lost = null, installed = 0, cybermancy = false } = {}) {
    const b = Number.isFinite(Number(base)) ? Number(base) : 6;
    const inst = Number(installed) || 0;

    // `lost == null` means nothing has ever been recorded, so fall back to the hardware.
    // That is the migration path for actors saved before the field existed, and it is the
    // ONLY case where installed cyberware decides the answer.
    //
    // ⚠ Once a number is present it WINS OUTRIGHT — it is not `max`ed against installed.
    // The max was the first design and it silently blocked the one thing a GM most needs:
    // undoing a mistake. A player who installs the wrong 2.0 of chrome and has it removed
    // could not be given the Essence back, because the number they were being corrected
    // to was below what the (already deleted) hardware implied. The GM is trusted here,
    // as everywhere else in this system.
    const effective = (lost === null || lost === undefined) ? inst : (Number(lost) || 0);
    const raw = parseFloat((b - effective).toFixed(2));
    // ⚠ The floor of 0 is lifted for a CYBERZOMBIE and for nobody else (TODO 111). SR3 p.55: "An
    // Essence of 0 means you're dead" — cybermancy (M&M pp.50-54) is the exception the books carve
    // out, and Chronic Dissociation Syndrome is graded by how far BELOW zero the character sits, so
    // clamping made every cyberzombie read as exactly 0 and the whole table unreachable.
    return cybermancy ? raw : Math.max(0, raw);
  }

  /**
   * Translate a direct edit of the DERIVED Essence field into the persisted mark.
   *
   * The sheet has always shown an editable Essence box, and it has never worked: the
   * next `prepareDerivedData` overwrote whatever was typed, so the number reverted with
   * no error. Rather than remove a control GMs need for chargen, imports and
   * houserules, a write to `essence.value` is rewritten as the `lost` it implies.
   *
   * ⚠ This is a DOWNWARD-ONLY control by nature — typing a HIGHER Essence lowers `lost`,
   * which is the one way to undo a mistaken install. That is deliberate: the ratchet
   * exists to stop cyberware REMOVAL refunding Essence, not to stop a GM correcting
   * their own data. Minimal guardrails.
   */
  async _preUpdate(changed, options, user) {
    // GM only (the maintainer, 2026-09-15): a player's write to Essence is dropped before anything
    // converts it — lowering the recorded loss is the refund M&M p.147 forbids. The sheet already
    // disables both boxes for players; this catches every other path. The install ratchet runs on
    // the active GM, and actor CREATION (importer, generators) never reaches _preUpdate.
    if (SR3EActor.stripPlayerEssenceWrites(changed, user?.isGM ?? globalThis.game?.user?.isGM)) {
      globalThis.ui?.notifications?.warn('Essence loss is permanent — only the GM can change it.');
    }
    // The karma / nuyen ledger · TODO 79. Done HERE, on the write, so the Session Rewards tool,
    // Award Karma, the Spend calculator, a healing bill and a player typing in the box are all
    // recorded by one piece of code — instrumenting the call sites would miss the next one added.
    SR3EActor.recordLedger(this, changed, options, user);

    const v = foundry.utils.getProperty(changed, 'system.attributes.essence.value');
    if (v !== undefined && foundry.utils.getProperty(changed, 'system.attributes.essence.lost') === undefined) {
      const base = this.system?.attributes?.essence?.base ?? 6;
      foundry.utils.setProperty(changed, 'system.attributes.essence.lost',
        Math.max(0, parseFloat((base - (Number(v) || 0)).toFixed(2))));
    }
    return super._preUpdate(changed, options, user);
  }

  /**
   * Fold a ledger entry into an update that changes karma, nuyen or the Karma Pool · TODO 79.
   *
   * ⚠ **The entry RIDES ALONG in the same update.** It is not a second write and needs no GM relay:
   * whoever is allowed to change the number is, by definition, allowed to write the actor. A
   * separate relayed write would also race the change it describes.
   * ⚠ **A caller explains itself through `options.ledgerReason`** (and `options.ledgerBy`). With no
   * reason the entry is still written, with an empty one — *"log an unexplained adjustment rather
   * than blocking it"*. The totals stay editable; this only remembers.
   * ⚠ **An update that touches the ledger and nothing else is left alone**, or every append would
   * describe itself for ever.
   * ⚠ **Players may append, never rewrite** (`Ledger.reconcile`). They can still set karma to 9,999
   * — that is the ethos — but the ledger will say so.
   *
   * `changed` is edited in place, as `_preUpdate` requires.
   */
  static recordLedger(actor, changed, options = {}, user = null) {
    if (!changed || typeof changed !== 'object') return;
    const isGM = user?.isGM ?? globalThis.game?.user?.isGM ?? false;

    // A write to the ledger itself: police it, and stop — do not describe it.
    const incoming = foundry.utils.getProperty(changed, 'system.ledger');
    if (incoming !== undefined) {
      const check = Ledger.reconcile(Ledger.of(actor?.system), incoming, { isGM });
      if (!check.ok) {
        globalThis.ui?.notifications?.warn(`SR3E: ${check.why}.`);
        delete changed.system?.ledger;
        if ('system.ledger' in changed) delete changed['system.ledger'];
      }
      return;
    }

    const after = {};
    for (const key of Object.keys(Ledger.TRACKED)) {
      const flat = `system.${key}`;
      const val = flat in changed ? changed[flat] : foundry.utils.getProperty(changed, flat);
      if (val !== undefined) after[key] = val;
    }
    if (!Object.keys(after).length) return;

    const entries = Ledger.diff(actor?.system ?? {}, after, {
      reason: options?.ledgerReason ?? '',
      by:     options?.ledgerBy ?? user?.name ?? globalThis.game?.user?.name ?? '',
      // How to take a Good Karma purchase back — the GM's ↺ on the ledger line (TODO 212).
      revert: options?.ledgerRevert ?? null,
    });
    if (!entries.length) return;   // a form re-submitting the same number is not an entry

    // ⚠ Write it in the SPELLING THE CALLER USED. An update arrives flat from a form submit
    // ({'system.karma': 5}) and nested from code ({system:{karma:5}}); Foundry merges either, but
    // mixing the two in one object makes the update unreadable and is a trap for the next reader.
    const flat = Object.keys(changed).some(k => k.startsWith('system.'));
    const next = Ledger.append(Ledger.of(actor?.system), entries);
    if (flat) changed['system.ledger'] = next;
    else foundry.utils.setProperty(changed, 'system.ledger', next);
  }

  /**
   * Remove `essence.value` / `essence.lost` from an update made by someone who is not a GM, in
   * both the nested and the flattened (`'system.attributes.essence.lost'`) spellings. Returns true
   * if anything was removed. Pure — `changed` is edited in place, as `_preUpdate` requires.
   */
  static stripPlayerEssenceWrites(changed, isGM) {
    if (isGM || !changed || typeof changed !== 'object') return false;
    let removed = false;
    for (const k of ['value', 'lost']) {
      const flat = `system.attributes.essence.${k}`;
      if (flat in changed) { delete changed[flat]; removed = true; }
      const ess = changed.system?.attributes?.essence;
      if (ess && typeof ess === 'object' && k in ess) { delete ess[k]; removed = true; }
    }
    // The Essence hole (TODO 53) lowers what the next implant costs, so it is the GM's for the same reason.
    // The hooks that add to it and fill it run on the GM, so this never blocks them.
    if ('system.essenceHole' in changed) { delete changed['system.essenceHole']; removed = true; }
    if (changed.system && typeof changed.system === 'object' && 'essenceHole' in changed.system) {
      delete changed.system.essenceHole; removed = true;
    }
    return removed;
  }

  async spendCombatPool(amount) {
    if (!game.users.activeGM?.isSelf) {
      const { spent } = await game.sr3e.SR3EQuery.asGM('sr3e.pool.spend',
        { uuid: this.uuid, pool: 'combat', n: amount });
      return spent;
    }
    return game.sr3e.SR3EQueue.run(this.uuid, async () => {
      const available = this.system.derived?.availableCombatPool ?? 0;
      const spend     = Math.min(amount, available);
      if (spend > 0) {
        await this.update({ 'system.combatPoolSpent': (this.system.combatPoolSpent ?? 0) + spend });
      }
      return spend;
    });
  }

  /**
   * Reset combat pool spending.
   */
  async refreshCombatPool() {
    if (!game.users.activeGM?.isSelf) {
      await game.sr3e.SR3EQuery.asGM('sr3e.pool.refresh', { uuid: this.uuid, pool: 'combat' });
      return;
    }
    await this.update({ 'system.combatPoolSpent': 0 });
  }

  /**
   * Spend Control Pool dice (TODO 373), clamped to what is left — like `spendCombatPool`, on the RIGGER.
   * @returns {Promise<number>} what was actually taken
   */
  async spendControlPool(amount) {
    if (!game.users.activeGM?.isSelf) {
      const { spent } = await game.sr3e.SR3EQuery.asGM('sr3e.pool.spend',
        { uuid: this.uuid, pool: 'control', n: amount });
      return spent;
    }
    return game.sr3e.SR3EQueue.run(this.uuid, async () => {
      const available = this.system.derived?.availableControlPool ?? 0;
      const spend     = Math.min(amount, available);
      if (spend > 0) {
        await this.update({ 'system.controlPoolSpent': (this.system.controlPoolSpent ?? 0) + spend });
      }
      return spend;
    });
  }

  async refreshControlPool() {
    if (!game.users.activeGM?.isSelf) {
      await game.sr3e.SR3EQuery.asGM('sr3e.pool.refresh', { uuid: this.uuid, pool: 'control' });
      return;
    }
    await this.update({ 'system.controlPoolSpent': 0 });
  }

  /**
   * Spend spell pool dice, clamped to available pool.
   */
  async spendSpellPool(amount) {
    if (!game.users.activeGM?.isSelf) {
      const { spent } = await game.sr3e.SR3EQuery.asGM('sr3e.pool.spend',
        { uuid: this.uuid, pool: 'spell', n: amount });
      return spent;
    }
    return game.sr3e.SR3EQueue.run(this.uuid, async () => {
      // Compute available directly — derived cache may be stale
      const spBase     = SR3EActor.spellPoolFor(this.system.attributes ?? {});   // the sheet's formula (F5)
      let available    = 0;
      if (spBase !== null) {
        const spTotal  = spBase + (this.system.spellPoolMod ?? 0);
        available      = Math.max(0, spTotal - (this.system.spellPoolSpent ?? 0));
      }
      const spend = Math.min(amount, available);
      if (spend > 0) {
        await this.update({ 'system.spellPoolSpent': (this.system.spellPoolSpent ?? 0) + spend });
      }
      return spend;
    });
  }

  /**
   * Reset spell pool spending.
   */
  async refreshSpellPool() {
    if (!game.users.activeGM?.isSelf) {
      await game.sr3e.SR3EQuery.asGM('sr3e.pool.refresh', { uuid: this.uuid, pool: 'spell' });
      return;
    }
    await this.update({ 'system.spellPoolSpent': 0 });
  }

  /**
   * Toggle Full Defense for this combatant.
   * Declares all available combat pool dice as defense for the current pass.
   * The pool is not pre-spent — it remains available to allocate during dodge declarations.
   */
  async toggleFullDefense() {
    const current = this.system.fullDefense ?? false;
    // fullDefense/fullDefensePool are absolute, non-accumulating values, so
    // last-writer-wins is correct here and `actor.set` is the right verb.
    const set = async changes => {
      if (!game.users.activeGM?.isSelf) {
        await game.sr3e.SR3EQuery.asGM('sr3e.actor.set', { uuid: this.uuid, changes });
        return;
      }
      await this.update(changes);
    };
    if (current) {
      await set({ 'system.fullDefense': false, 'system.fullDefensePool': 0 });
      await ChatMessage.create({
        speaker: ChatMessage.getSpeaker({ actor: this }),
        content: `<div class="sr-roll-card"><div class="sr-roll-header">🛡 ${this.name} — Full Defense cancelled</div></div>`,
        style: CONST.CHAT_MESSAGE_STYLES.OTHER,
      });
    } else {
      const avail = this.system.derived?.availableCombatPool ?? 0;
      if (avail < 1) {
        ui.notifications.warn('No combat pool available for Full Defense.');
        return;
      }
      await set({ 'system.fullDefense': true, 'system.fullDefensePool': avail });
      await ChatMessage.create({
        speaker: ChatMessage.getSpeaker({ actor: this }),
        content: `<div class="sr-roll-card"><div class="sr-roll-header">🛡 ${this.name} — Full Defense declared (${avail} dice)</div><div class="sr-roll-result">All combat pool committed to defense for this pass. Dodge declarations auto-fill.</div></div>`,
        style: CONST.CHAT_MESSAGE_STYLES.OTHER,
      });
    }
  }

  /**
   * Reset hacking pool spending.
   */
  async refreshHackingPool() {
    if (!game.users.activeGM?.isSelf) {
      await game.sr3e.SR3EQuery.asGM('sr3e.pool.refresh', { uuid: this.uuid, pool: 'hacking' });
      return;
    }
    await this.update({ 'system.hackingPoolSpent': 0 });
  }

  /**
   * Reset recoil accumulation (called at start of each new combat phase).
   * Absolute write — last-writer-wins is correct.
   */
  async resetRecoil() {
    if (!game.users.activeGM?.isSelf) {
      await game.sr3e.SR3EQuery.asGM('sr3e.actor.set',
        { uuid: this.uuid, changes: { 'system.roundsFiredThisPhase': 0, 'system.targetsThisPhase': { phase: '', targets: [] } } });
      return;
    }
    await this.update({ 'system.roundsFiredThisPhase': 0, 'system.targetsThisPhase': { phase: '', targets: [] } });
  }

  /**
   * Give `n` spent dice back to a pool. Routed like the spends: the GM takes `n` off the live count, so a refund of the OTHER
   * fighter's pool works from a player's client too (`actor.set` refuses a spent-pool total).
   */
  async refundPool(pool, n) {
    if (!game.users.activeGM?.isSelf) {
      await game.sr3e.SR3EQuery.asGM('sr3e.pool.refund', { uuid: this.uuid, pool, n });
      return;
    }
    const key = { combat: 'combatPoolSpent', spell: 'spellPoolSpent', astral: 'astralPoolSpent', initiate: 'initiatePoolSpent', hacking: 'hackingPoolSpent' }[pool];
    if (!key) throw new Error(`SR3E | pool.refund: unknown pool '${pool}'`);
    await game.sr3e.SR3EQueue.run(this.uuid, () => this.update({ [`system.${key}`]: Math.max(0, (this.system[key] ?? 0) - Math.max(0, n)) }));
  }

  /**
   * Spend from the available hacking pool. Returns actual amount spent.
   */
  async spendHackingPool(amount) {
    if (!game.users.activeGM?.isSelf) {
      const { spent } = await game.sr3e.SR3EQuery.asGM('sr3e.pool.spend',
        { uuid: this.uuid, pool: 'hacking', n: amount });
      return spent;
    }
    return game.sr3e.SR3EQueue.run(this.uuid, async () => {
      // TODO 275: one derived pool for both rulesets (an Orthodox decker's actor-held deck stats feed it
      // too), so a null here means no deck at all. Clamping to 0 for a deckless actor is correct.
      const d      = this.system.derived ?? {};
      const avail  = d.availableHackingPool ?? 0;
      const actual = Math.min(amount, avail);
      if (actual > 0) {
        await this.update({ 'system.hackingPoolSpent': (this.system.hackingPoolSpent ?? 0) + actual });
      }
      return actual;
    });
  }

  async spendAstralPool(amount) {
    if (!game.users.activeGM?.isSelf) {
      const { spent } = await game.sr3e.SR3EQuery.asGM('sr3e.pool.spend',
        { uuid: this.uuid, pool: 'astral', n: amount });
      return spent;
    }
    return game.sr3e.SR3EQueue.run(this.uuid, async () => {
      const available = this.system.derived?.availableAstralPool ?? 0;
      const spend     = Math.min(amount, available);
      if (spend > 0) {
        await this.update({ 'system.astralPoolSpent': (this.system.astralPoolSpent ?? 0) + spend });
      }
      return spend;
    });
  }

  /**
   * Spend dice from the INITIATE Astral Pool (MitS p.58) — a different pool from the Astral Combat Pool, with its own
   * counter. Routed exactly like the others (`sr3e.pool.spend`, queued per actor on the GM), and returns what was
   * actually deducted.
   */
  async spendInitiatePool(amount) {
    if (!game.users.activeGM?.isSelf) {
      const { spent } = await game.sr3e.SR3EQuery.asGM('sr3e.pool.spend',
        { uuid: this.uuid, pool: 'initiate', n: amount });
      return spent;
    }
    return game.sr3e.SR3EQueue.run(this.uuid, async () => {
      const available = this.system.derived?.availableInitiatePool ?? 0;
      const spend     = Math.min(amount, available);
      if (spend > 0) {
        await this.update({ 'system.initiatePoolSpent': (this.system.initiatePoolSpent ?? 0) + spend });
      }
      return spend;
    });
  }

  /** The Initiate Astral Pool "refresh[es] the same way as other dice pools" (MitS p.58). */
  async refreshInitiatePool() {
    if (!game.users.activeGM?.isSelf) {
      await game.sr3e.SR3EQuery.asGM('sr3e.pool.refresh', { uuid: this.uuid, pool: 'initiate' });
      return;
    }
    await this.update({ 'system.initiatePoolSpent': 0 });
  }

  /**
   * Reset astral pool spending.
   */
  async refreshAstralPool() {
    if (!game.users.activeGM?.isSelf) {
      await game.sr3e.SR3EQuery.asGM('sr3e.pool.refresh', { uuid: this.uuid, pool: 'astral' });
      return;
    }
    await this.update({ 'system.astralPoolSpent': 0 });
  }

  // ---------------------------------------------------------------------------
  // SPELL DEFENSE
  // ---------------------------------------------------------------------------

  /** A mage's whole Spell Pool, spent or not — the ceiling on a spell defense / shielding focus's dice (MitS p.45). */
  static spellPoolTotal(actor) {
    return (SR3EActor.spellPoolFor(actor.system.attributes ?? {}) ?? 0) + (actor.system.spellPoolMod ?? 0);
  }

  /**
   * Commit dice to the Spell Defense pool for this round.
   * Spell Pool dice are spent immediately; Sorcery dice are tracked separately
   * so they can be restored at round end without touching spellPoolSpent.
   */
  async commitSpellDefense(sorceryDice, spellDice) {
    const pool = Math.max(0, sorceryDice + spellDice);
    if (pool <= 0) return;
    // The pool is SET here (a fresh declaration), not accumulated, so actor.set
    // is correct. spendSpellPool below routes its own intent.
    const changes = {
      'system.spellDefensePool':        pool,
      'system.spellDefenseSorceryDice': sorceryDice,
    };
    if (!game.users.activeGM?.isSelf) {
      // spellDefensePool is normally an accumulator; here it is a fresh total,
      // not a delta off the current value — hence the explicit opt-out.
      await game.sr3e.SR3EQuery.asGM('sr3e.actor.set',
        { uuid: this.uuid, changes, allowAbsolute: ['system.spellDefensePool'] });
    } else {
      await this.update(changes);
    }
    // Reserve only what was actually paid for. `spellDefensePool` was written above as an
    // ABSOLUTE, so a short grant would otherwise reserve dice that were never deducted and
    // roll them later in the turn. Between building the dialog and committing, another
    // client can have spent from the same pool — which is precisely the case this branch
    // exists to handle.
    const sdSpent = spellDice > 0 ? await this.spendSpellPool(spellDice) : 0;
    if (sdSpent !== spellDice) {
      ui.notifications.warn(`${this.name}: only ${sdSpent} of ${spellDice} Spell Pool dice were available for Spell Defense.`);
      const fix = { 'system.spellDefensePool': sdSpent };
      if (!game.users.activeGM?.isSelf) {
        await game.sr3e.SR3EQuery.asGM('sr3e.actor.set',
          { uuid: this.uuid, changes: fix, allowAbsolute: ['system.spellDefensePool'] });
      } else {
        await this.update(fix);
      }
    }
  }

  /** Who the Spell Defense covers — set outright, like the pool (SR3 p.183, TODO 370). */
  async setSpellDefenseSubjects(subjects) {
    const changes = { 'system.spellDefenseSubjects': [...subjects] };
    if (!game.users.activeGM?.isSelf) {
      await game.sr3e.SR3EQuery.asGM('sr3e.actor.set', { uuid: this.uuid, changes });
      return;
    }
    await this.update(changes);
  }

  /**
   * Deduct n dice from the Spell Defense pool (clamped to available).
   * Accumulating (read-modify-write), so it relays intent like the other pools.
   */
  async useSpellDefenseDice(n) {
    if (!game.users.activeGM?.isSelf) {
      const { spent } = await game.sr3e.SR3EQuery.asGM('sr3e.pool.spend',
        { uuid: this.uuid, pool: 'spellDefense', n });
      return spent;
    }
    return game.sr3e.SR3EQueue.run(this.uuid, async () => {
      const current = this.system.spellDefensePool ?? 0;
      const spend   = Math.min(n, current);
      if (spend > 0) await this.update({ 'system.spellDefensePool': current - spend });
      return spend;
    });
  }

  /** Shielding dice and who they cover — a fresh declaration, so absolute (MitS p.79, TODO 379). */
  async setShielding(dice, subjects) {
    const changes = { 'system.shieldingDice': Math.max(0, dice), 'system.shieldingSubjects': [...subjects] };
    if (!game.users.activeGM?.isSelf) { await game.sr3e.SR3EQuery.asGM('sr3e.actor.set', { uuid: this.uuid, changes }); return; }
    await this.update(changes);
  }

  /** Reflecting dice, declared like Spell Defense (MitS p.78). Spell Pool dice are paid now. */
  async commitReflecting(sorceryDice, spellDice) {
    const spent = spellDice > 0 ? await this.spendSpellPool(spellDice) : 0;
    if (spent !== spellDice) ui.notifications.warn(`${this.name}: only ${spent} of ${spellDice} Spell Pool dice were available for reflecting.`);
    const changes = { 'system.reflectingPool': Math.max(0, sorceryDice + spent) };
    if (!game.users.activeGM?.isSelf) {
      await game.sr3e.SR3EQuery.asGM('sr3e.actor.set', { uuid: this.uuid, changes, allowAbsolute: ['system.reflectingPool'] });
      return;
    }
    await this.update(changes);
  }

  /** Spend reflecting dice (clamped), like the Spell Defense pool. */
  async useReflectingDice(n) {
    if (!game.users.activeGM?.isSelf) {
      const { spent } = await game.sr3e.SR3EQuery.asGM('sr3e.pool.spend', { uuid: this.uuid, pool: 'reflecting', n });
      return spent;
    }
    return game.sr3e.SR3EQueue.run(this.uuid, async () => {
      const current = this.system.reflectingPool ?? 0;
      const spend   = Math.min(n, current);
      if (spend > 0) await this.update({ 'system.reflectingPool': current - spend });
      return spend;
    });
  }

  /** Everyone shielding this subject (scene tokens and sidebar actors) and what it gets (MitS p.79). */
  static shieldingOn(targetRef) {
    const tokens = (game.scenes?.viewed ?? game.scenes?.active)?.tokens?.contents ?? [];
    const all = holders((game.actors?.contents ?? []).filter(a => game.sr3e.isLiveActor(a)), tokens);
    return Shielding.onSubject(all.filter(a => (a.system.shieldingDice ?? 0) > 0 && (a.system.shieldingSubjects ?? []).includes(targetRef))
      .map(a => ({ dice: a.system.shieldingDice, grade: a.system.initiateGrade })));
  }

  /**
   * Clear Spell Defense state at round end.
   * Sorcery dice are "returned" (commitment removed); Spell Pool dice
   * remain spent until the GM manually refreshes pools.
   */
  async clearSpellDefense() {
    const changes = {
      'system.spellDefensePool':        0,
      'system.spellDefenseSorceryDice': 0,
      'system.spellDefenseSubjects':    [],
      'system.shieldingDice':           0,
      'system.shieldingSubjects':       [],
      'system.reflectingPool':          0,
    };
    if (!game.users.activeGM?.isSelf) {
      // Writing a constant 0, not a delta — safe as an absolute.
      await game.sr3e.SR3EQuery.asGM('sr3e.actor.set',
        { uuid: this.uuid, changes, allowAbsolute: ['system.spellDefensePool', 'system.reflectingPool'] });
      return;
    }
    await this.update(changes);
  }

  /**
   * Show the Spell Defense declaration dialog for all Sorcery-capable actors
   * in the current combat. Called after initiative is rolled each round.
   */
  /**
   * Ask every Sorcery-capable combatant to declare Spell Defense for the round — each on
   * their OWN client.
   *
   * This used to post ONE public chat card carrying a row per mage, so whoever clicked
   * Commit (in practice the GM, since they advance the round) allocated every player
   * mage's Sorcery and Spell Pool dice. That is the dodge bug in a different costume, and
   * worse: Spell Defense commits Spell Pool for the WHOLE round, so a bad guess costs the
   * player their spellcasting rather than one exchange.
   *
   * Deliberately NOT awaited as a set. Round start must never block on a human: an active
   * but AFK mage would otherwise hold the whole table for the full query timeout. Each ask
   * is fired in parallel and resolves on its own — exactly the non-blocking behaviour the
   * old chat card had, with only the decider changed. An unreachable decider is handled by
   * `ask`'s reaper rule and simply declares nothing.
   *
   * The write was already correct before this change (`commitSpellDefense` routes through
   * the GM), so this is purely about who makes the decision.
   */
  static async promptSpellDefenseDeclaration(combatants) {
    const sorceryActors = combatants
      .map(c => c.actor)
      .filter(a => a && a.items.some(i => i.type === 'skill' && /sorcery/i.test(i.name)));
    if (sorceryActors.length === 0) return;

    const { SR3EQuery } = game.sr3e;
    for (const actor of sorceryActors) {
      SR3EQuery.ask(SR3EQuery.deciderFor(actor), 'sr3e.spelldefense.declare', {
        exchangeId: foundry.utils.randomID(),
        actorUuid:  actor.uuid,
      }, { fallback: null })
        .catch(err => console.warn(`SR3E | Spell Defense declaration for ${actor.name} failed:`, err));
    }
  }

  /**
   * The per-actor Spell Defense dialog, opened on that actor's own client by the
   * `sr3e.spelldefense.declare` query. Commits and announces what was declared.
   *
   * Unlike the dodge declaration this DOES write — there is no attacker waiting on the
   * answer to fold into a larger exchange, so there is nothing to hand back. The write
   * still lands on the GM: `commitSpellDefense` routes through `sr3e.actor.set` and
   * `spendSpellPool` through `sr3e.pool.spend`.
   */
  static async promptSpellDefenseFor(actor, opts = {}) {
    const sorcery      = actor.items.find(i => i.type === 'skill' && /sorcery/i.test(i.name));
    const sorRating    = sorcery?.system?.rating ?? 0;
    const sdSpec       = SkillRules.specBonus(sorcery?.system, /spell.?defense/i);
    const sorEffective = sorRating + sdSpec;
    const specNote     = sdSpec ? ` (${sorRating}+${sdSpec} spec)` : '';
    const spellAvail   = actor.system.derived?.availableSpellPool ?? 0;

    /* Who is protected · SR3 p.183 (TODO 370). Scene tokens, else everyone; yourself ticked on a fresh
     * declaration. Dice are declared once per turn: an edit later changes only the subjects. */
    const self       = actorRef(actor);
    const declared   = (actor.system.spellDefensePool ?? 0) > 0 || (actor.system.spellDefenseSorceryDice ?? 0) > 0;
    const previous   = actor.system.spellDefenseSubjects ?? [];
    const chosen     = new Set(previous.length || declared ? previous : [self]);
    const maxSubjects = SpellDefense.maxSubjects(sorRating);
    const ok         = a => game.sr3e.isLiveActor(a);   // vehicles too: their only resistance (p.150, TODO 386)
    const scene      = game.scenes?.viewed ?? game.scenes?.active ?? null;
    let people = tokenRows(scene?.tokens?.contents ?? [], ok);
    if (!people.length) people = game.sr3e.sceneFirst(game.actors.contents.filter(ok)).map(a => ({ ref: a.id, actor: a, name: a.name }));
    if (!people.some(p => p.ref === self)) people.unshift({ ref: self, actor, name: actor.name });
    const subjectRows = people.map(({ ref, actor: a, name }) => {
      const problems = ref === self ? [] : SR3EActor._spellDefenseProblems(actor, a);
      return `
        <label class="sr-target-row">
          <input type="checkbox" class="sd-subject" value="${foundry.utils.escapeHTML(ref)}" ${chosen.has(ref) ? 'checked' : ''}
                 style="width:13px;height:13px;margin:0;appearance:auto;-webkit-appearance:checkbox"/>
          <span>${foundry.utils.escapeHTML(name)}${problems.length ? ` <span style="font-size:11px;color:var(--sr-amber)">⚠ ${problems.join(', ')}</span>` : ''}</span>
        </label>`;
    }).join('');
    const wireSubjects = (_event, dialog) => {
      game.sr3e.SR3EQuery.trackDialog(opts.exchangeId, dialog);
      const el = dialog.element;
      const count = () => {
        const n = el.querySelectorAll('.sd-subject:checked').length;
        el.querySelector('#sd-count').textContent = `${n} of ${maxSubjects} subjects${n > maxSubjects ? ' ⚠ more than your Sorcery rating' : ''}`;
      };
      el.querySelectorAll('.sd-subject').forEach(c => c.addEventListener('change', count));
      count();
    };

    /* Shielding and reflecting (MitS pp.78-79): their own dice, offered only to an initiate who knows them. */
    const grade        = actor.system.initiateGrade ?? 0;
    const knowsShield  = !!game.sr3e.SR3EMetamagic?.knows(actor, 'shielding');
    const knowsReflect = !!game.sr3e.SR3EMetamagic?.knows(actor, 'reflecting');
    const shielded     = new Set(actor.system.shieldingSubjects ?? []);
    // Like Spell Defense, dice are declared once a turn; reopening changes only the subjects (no second Spell Pool spend).
    const shieldSet    = actor.system.shieldingDice ?? 0;
    const reflectSet   = actor.system.reflectingPool ?? 0;
    const extraRows = (id, title, note, set) => `
        <div style="margin-top:10px;padding-top:6px;border-top:1px solid var(--sr-border)">
          <p style="margin:0 0 4px;font-size:12px"><strong>${title}</strong> <span style="color:var(--sr-muted)">${note}</span></p>
          ${set ? `<p style="margin:0;font-size:11px;color:var(--sr-muted)">${set} dice already declared this turn.</p>` : ''}
          <label style="display:flex;justify-content:space-between;gap:8px"><span>Sorcery dice</span>
            <input type="number" id="${id}-sor" value="0" min="0" max="${sorEffective}" style="width:60px" ${set ? 'disabled' : ''}/></label>
          <label style="display:flex;justify-content:space-between;gap:8px"><span>Spell Pool dice</span>
            <input type="number" id="${id}-spl" value="0" min="0" max="${spellAvail}" style="width:60px" ${set ? 'disabled' : ''}/></label>
        </div>`;
    const shieldHtml = knowsShield ? `${extraRows('sh', 'Shielding', `up to ${Shielding.maxSubjects(grade)} subjects in line of sight (your grade); a subject gets one technique, not both`, shieldSet)}
        <div class="sr-target-list" style="max-height:120px;overflow:auto">${people.filter(p => p.actor.type !== 'vehicle').map(({ ref, actor: a, name }) => `
          <label class="sr-target-row"><input type="checkbox" class="sh-subject" value="${foundry.utils.escapeHTML(ref)}" ${shielded.has(ref) ? 'checked' : ''}
            style="width:13px;height:13px;margin:0;appearance:auto;-webkit-appearance:checkbox"/><span>${foundry.utils.escapeHTML(name)}${
              ref !== self && SR3EActor._spellDefenseProblems(actor, a).includes('through a barrier')   // MitS p.83
                ? ' <span style="font-size:11px;color:var(--sr-amber)">⚠ through a barrier</span>' : ''}</span></label>`).join('')}</div>` : '';
    const reflectHtml = knowsReflect ? extraRows('rf', 'Reflecting', 'protects the Spell Defense subjects; a spell whose successes you beat goes back', reflectSet) : '';

    let sor = 0, spl = 0, subjects = null, shield = null, reflect = null;
    await foundry.applications.api.DialogV2.wait({
      window: { title: `${actor.name} — Declare Spell Defense` },
      content: `
        <p style="margin:0 0 8px;font-size:13px">
          Allocate dice to resist spells cast at you this Combat Turn.
        </p>
        <p style="margin:0 0 12px;font-size:11px;color:var(--sr-amber)">
          Spell Pool dice are spent <strong>immediately</strong> and are gone for the rest of the
          turn; Sorcery dice return at round end.
        </p>
        <div style="display:flex;flex-direction:column;gap:8px">
          <label style="display:flex;align-items:center;justify-content:space-between;gap:8px">
            <span>Sorcery ${sorEffective}${specNote}</span>
            <input type="number" id="sd-sor" value="0" min="0" max="${sorEffective}" style="width:60px" ${declared ? 'disabled' : ''}/>
          </label>
          <label style="display:flex;align-items:center;justify-content:space-between;gap:8px">
            <span>Spell Pool ${spellAvail}</span>
            <input type="number" id="sd-spl" value="0" min="0" max="${spellAvail}" style="width:60px"
                   ${spellAvail === 0 || declared ? 'disabled' : ''}/>
          </label>
        </div>
        ${declared ? '<p style="margin:6px 0 0;font-size:11px;color:var(--sr-muted)">Dice are already declared this turn — only the subjects change.</p>' : ''}
        <p style="margin:6px 0 0;font-size:11px;color:var(--sr-muted)">No more Spell Pool dice than Sorcery dice allocated (SR3 p.180).</p>
        <p style="margin:12px 0 4px;font-size:12px">Protecting (same plane, within ${SpellDefense.range(SR3EActor.skillMagic(actor.system.attributes))} m — p.183):
          <span id="sd-count" style="color:var(--sr-muted)"></span></p>
        <div class="sr-target-list" style="max-height:180px;overflow:auto">${subjectRows}</div>
        ${shieldHtml}${reflectHtml}`,
      buttons: [
        {
          label: 'Commit',
          action: 'commit',
          default: true,
          callback: (_e, _b, dialog) => {
            const el = dialog.element;
            sor = Math.min(Math.max(0, parseInt(el.querySelector('#sd-sor')?.value) || 0), sorEffective);
            const splWant = Math.min(Math.max(0, parseInt(el.querySelector('#sd-spl')?.value) || 0), spellAvail);
            spl = SpellPoolCap.sorceryTest(splWant, sor);                       // SR3 p.180
            if (spl < splWant) ui.notifications.warn(`${actor.name}: ${spl} Spell Pool dice, no more than the ${sor} Sorcery dice allocated (SR3 p.180).`);
            subjects = [...el.querySelectorAll('.sd-subject:checked')].map(c => c.value);
            const n = id => Math.max(0, parseInt(el.querySelector(id)?.value) || 0);
            if (knowsShield) shield = { sor: n('#sh-sor'), spl: Math.min(n('#sh-spl'), spellAvail),
              subjects: [...el.querySelectorAll('.sh-subject:checked')].map(c => c.value) };
            // "the same limitations as spell defense" (MitS p.78)
            if (knowsReflect) reflect = { sor: n('#rf-sor'), spl: SpellPoolCap.sorceryTest(Math.min(n('#rf-spl'), spellAvail), n('#rf-sor')) };
          }
        },
        { label: 'None', action: 'none' },
      ],
      // Per-dialog, so the GM can withdraw it if the round moves on. Never a global
      // renderDialogV2 hook — two mages declaring at once would cross-wire.
      render: wireSubjects,
    });
    game.sr3e.SR3EQuery.untrackDialog(opts.exchangeId);

    const metaDice = (shield ? shield.sor + shield.spl : 0) + (reflect ? reflect.sor + reflect.spl : 0);
    if (subjects === null || (!declared && sor + spl + metaDice === 0)) return null;
    await actor.setSpellDefenseSubjects(subjects);
    // A shielding focus's dice (MitS p.45), never more than the Spell Pool — offered once, when the shielding is first declared.
    const shieldFocus = shield && !shieldSet ? await game.sr3e.SR3EFoci.promptDice(actor, { test: { kind: 'shielding', cap: SR3EActor.spellPoolTotal(actor) } }) : { dice: 0, parts: [] };
    if (shield) shield.sor += shieldFocus.dice;
    if (shield && shieldSet) await actor.setShielding(shieldSet, shield.subjects);
    else if (shield && shield.sor + shield.spl > 0) {
      const both = shield.subjects.filter(s => subjects.includes(s));
      if (both.length) ui.notifications.warn(`${actor.name}: ${both.length} subject(s) are under both Spell Defense and shielding — one technique each (MitS p.79). The GM's call.`);
      if (shield.subjects.length > Shielding.maxSubjects(grade)) ui.notifications.warn(`${actor.name}: more shielded subjects than grade ${grade} (MitS p.79).`);
      const got = shield.spl > 0 ? await actor.spendSpellPool(shield.spl) : 0;
      await actor.setShielding(shield.sor + got, shield.subjects);
    }
    if (reflect && !reflectSet && reflect.sor + reflect.spl > 0) await actor.commitReflecting(reflect.sor, reflect.spl);
    if (declared) return { sorcery: 0, spell: 0, subjects };
    await actor.commitSpellDefense(sor, spl);

    // The GM needs to see what was committed — they are no longer the one entering it.
    await ChatMessage.create({
      speaker: { alias: 'Spell Defense' },
      content: `
        <div class="sr-roll-card">
          <div class="sr-roll-header">🛡 ${actor.name} — Spell Defense</div>
          <div class="sr-roll-result">${sor + spl} dice
            <span style="font-size:11px;color:var(--sr-muted)">
              (${sor} Sorcery${spl ? ` + ${spl} Spell Pool` : ''})
            </span>
          </div>
          <div class="sr-roll-meta" style="font-size:11px">Protecting: ${subjects.map(id => actorFrom(id)?.name ?? '?').join(', ') || 'no one'}</div>
          ${shield && shield.sor + shield.spl > 0 ? `<div class="sr-roll-meta" style="font-size:11px">Shielding ${shield.sor + shield.spl} dice: ${shield.subjects.map(id => actorFrom(id)?.name ?? '?').join(', ') || 'no one'}</div>` : ''}
          ${reflect && reflect.sor + reflect.spl > 0 ? `<div class="sr-roll-meta" style="font-size:11px">Reflecting ${reflect.sor + reflect.spl} dice</div>` : ''}
        </div>`,
    });
    return { sorcery: sor, spell: spl, subjects };
  }

  /** The Resist Drain button's payload — one builder, so no card can drop a Drain modifier. */
  static _spellDrainPayload(sc, extra = {}) {
    return JSON.stringify({
      actorId:           sc.attackerActorId,
      drainStr:          sc.drainStr,
      // The Force it DRAINS as — the cast Force less a limit taken off Drain (p.180, TODO 223).
      force:             sc.drainForce ?? sc.force,
      drainLevel:        sc.drainLevel ?? undefined,   // nominated Damage Level (combat spells)
      sorceryRating:     sc.sorceryRating,
      drainIsPhysical:   sc.drainIsPhysical,
      spellName:         sc.spellName,
      spellCategory:     sc.category ?? '',          // a category focus serves this Drain (TODO 369)
      spellPoolForDrain: sc.spellPoolForDrain ?? 0,
      sustainTN:         sc.sustainTN ?? 0,
      multiDrain:        sc.multiDrain ?? 0,         // +2 per extra spell in the action (p.181)
      centeringDrain:    sc.centeringDrain ?? 0,     // Centering successes rolled in advance (MitS p.73)
      ...extra,
    }).replace(/'/g, '&#39;');
  }

  /** Who holds Spell Defense dice — sidebar actors and unlinked scene tokens, never the caster. */
  static _spellDefenders(sc) {
    const tokens   = (game.scenes?.viewed ?? game.scenes?.active)?.tokens?.contents ?? [];
    // A spell cast AT a focus is defended by its bonder alone, from anywhere (SR3 p.176, TODO 423) — the one the card names.
    const all      = sc.focusTarget ? [...game.actors.contents, ...holders([], tokens)] : holders(game.actors.contents, tokens);
    const bonded   = sc.focusTarget ? a => ActorRef.same(a, sc.focusTarget.ownerRef) : () => true;
    return all.filter(a => bonded(a) && ((a.system.spellDefensePool ?? 0) > 0 || (a.system.reflectingPool ?? 0) > 0) && actorRef(a) !== sc.attackerActorId);
  }

  /** The scene token of an actor, if it has one here. */
  static _tokenOf(actor) {
    return actor?.token?.object ?? actor?.getActiveTokens?.()[0] ?? null;
  }

  /** The wards on the viewed scene, as the pure barrier rule reads them. A broken ward (Force 0) is gone. */
  static _wardCircles() {
    if (!canvas?.ready) return [];
    const pxPerM = canvas.dimensions.size / canvas.dimensions.distance;
    return (canvas.scene?.tokens?.contents ?? [])
      .filter(t => t.actor?.type === 'ward' && (t.actor.system.force ?? 0) > 0 && t.object)
      .map(t => ({ ref: actorRef(t.actor), creatorRef: t.actor.system.creatorActorId,
        center: t.object.center, radius: (t.actor.system.areaRadius ?? 0) * pxPerM }));
  }

  /** Why this mage cannot protect this subject (other plane, too far, a ward between) — SR3 p.183, MitS p.83. */
  static _spellDefenseProblems(mage, subject) {
    const from = SR3EActor._tokenOf(mage), to = SR3EActor._tokenOf(subject);
    let distance = null;
    if (from && to && canvas?.ready) {
      try { distance = canvas.grid.measurePath([from.center, to.center])?.distance ?? null; } catch { distance = null; }
    }
    const isWard = subject.type === 'ward';
    return SpellDefense.problems({
      magic:       SR3EActor.skillMagic(mage.system.attributes),
      distance,
      mode:        mage.system.astralMode,
      subjectMode: subject.system.astralMode,
      isWard,
      ownWard:     isWard && subject.system.creatorActorId === mage.id,   // as the ward stores it
      throughBarrier: SpellDefense.throughBarrier({
        from: from?.center, to: to?.center, wards: SR3EActor._wardCircles(),
        mageRef: mage.id, subjectRef: actorRef(subject),
      }),
    });
  }

  /** The ⚠ notes under one mage's button: not protecting anyone here, or a subject out of reach. */
  static _spellDefenseWarnings(mage, targetIds, sc = null) {
    // The bonder defends a focus "no matter where he is" (p.176): no subject list, range or plane to warn about.
    if (sc?.focusTarget && ActorRef.same(mage, sc.focusTarget.ownerRef)) return [];
    const covered = SpellDefense.covered(mage.system.spellDefenseSubjects, targetIds);
    if (!targetIds.length) return [];
    if (!covered.length) return ['not protecting any target — the GM may allow it'];
    return covered.flatMap(id => {
      const subject = actorFrom(id);
      const problems = subject ? SR3EActor._spellDefenseProblems(mage, subject) : [];
      return problems.map(p => `${subject.name}: ${p}`);
    });
  }

  /**
   * Post the Spell Defense phase card.
   * Shows remaining hit count and a roll button for each actor with defense dice.
   * When currentSuccesses reaches 0, shows "completely defended" + drain only.
   */
  static async postSpellDefenseCard({ currentSuccesses, sc, force }) {
    const defenders  = SR3EActor._spellDefenders(sc);
    const casterName = actorFrom(sc.attackerActorId)?.name ?? 'Caster';

    if (currentSuccesses === 0 || defenders.length === 0) {
      // Nothing left to defend or no one active — go straight to post-spell cleanup
      await SR3EActor._postSpellResistOrDoneCard({ currentSuccesses, sc, force });
      return;
    }

    const defenderHtml = defenders.map(a => {
      const warnings = SR3EActor._spellDefenseWarnings(a, sc.targetActorIds ?? [], sc);
      const rows = [['spellDefensePool', '🛡', 'Roll Spell Defense', false], ['reflectingPool', '🪞', 'Reflect', true]]
        .filter(([field]) => (a.system[field] ?? 0) > 0)
        .map(([field, icon, verb, reflect]) => {
          const pool = a.system[field];
          const btnPayload = JSON.stringify({
            defenderActorId:  actorRef(a),
            currentSuccesses,
            sc,
            force,
            ...(reflect ? { reflect: true } : {}),
          }).replace(/'/g, '&#39;');
          return `<div class="sr-soak-action">
          <button class="sr-spell-defense-btn" data-payload='${btnPayload}'>
            ${icon} ${a.name}: ${verb} (${pool} ${pool === 1 ? 'die' : 'dice'} vs TN ${force})${warnings.length ? ' ⚠' : ''}
          </button></div>`;
        }).join('');
      return `${rows}${warnings.map(w => `<div style="font-size:11px;color:var(--sr-amber)">⚠ ${w}</div>`).join('')}`;
    }).join('');

    const proceedPayload = JSON.stringify({ currentSuccesses, sc, force }).replace(/'/g, '&#39;');

    await ChatMessage.create({
      speaker: { alias: 'Spell Defense' },
      content: `
        <div class="sr-roll-card">
          <div class="sr-roll-header">🛡 Spell Defense — ${sc.spellName} [F${force}]</div>
          <div class="sr-roll-meta">
            ${casterName} — <strong>${currentSuccesses}</strong> hit${currentSuccesses !== 1 ? 's' : ''} remaining
          </div>
          ${(sc.targetActorIds ?? []).length > 1 ? `<div class="sr-roll-meta" style="font-size:11px">${sc.targetActorIds.map(id =>
            `${actorFrom(id)?.name ?? '?'} ${SpellDefense.left(sc.hitsByTarget?.[id] ?? sc.castSuccesses, sc.defenseReductions, id)}`).join(' · ')}</div>` : ''}
          ${defenderHtml}
          <div class="sr-soak-action">
            <button class="sr-spell-defense-proceed-btn" data-payload='${proceedPayload}'>
              ➡ Proceed to Resist Spell
            </button>
          </div>
        </div>`,
    });
  }

  /**
   * Post the final Resist Spell / drain buttons after defense is resolved.
   */
  static async _postSpellResistOrDoneCard({ currentSuccesses, sc, force }) {
    const casterName = actorFrom(sc.attackerActorId)?.name ?? 'Caster';
    let html = `<div class="sr-roll-card">`;

    if (currentSuccesses > 0) {
      html += `<div class="sr-roll-meta">
        🔮 ${sc.spellName} — <strong>${currentSuccesses} casting hit${currentSuccesses !== 1 ? 's' : ''}</strong> after defense${
          sc.noDamage ? '' : `;
        base <strong>${sc.rawDamage}</strong>`}. ${(sc.isElemental || sc.isFling || sc.isClout)
          ? 'Each target may dodge, then resists the damage (p.183, p.197).'
          : `Each target resists vs Force ${force}.`}
      </div>`;
      html += SR3EActor._offersSetAside(sc, currentSuccesses)
        ? SR3EActor._setAsideButton(sc, currentSuccesses, force)
        : SR3EActor._spellResistButtons(sc, currentSuccesses);
    } else {
      html += `<div class="sr-roll-meta">✨ Spell completely defended — ${sc.noDamage ? 'no effect' : 'no damage to resist'}.</div>`;
    }

    // Drain is always owed — except by a reflector (MitS p.78).
    const drainPayload = SR3EActor._spellDrainPayload(sc, { force: sc.drainForce ?? force });
    if (!sc.reflected && !sc.ritual) html += `<div class="sr-soak-action">
      <button class="sr-drain-btn" data-payload='${drainPayload}'>
        ⚡ ${casterName}: Resist Drain
      </button>
    </div>`;
    html += '</div>';

    await ChatMessage.create({ speaker: { alias: 'Spell Defense' }, content: html });
  }

  /**
   * Each target's own count against its own TN (p.182, TODO 171), less what Spell Defense blocked for it
   * (p.183, TODO 370) and what the caster set aside for time (p.178, TODO 382).
   */
  static _spellResistButtons(sc, currentSuccesses, setAside = 0) {
    let html = '';
    for (const targetId of (sc.targetActorIds ?? [])) {
      const left = sc.hitsByTarget?.[targetId] != null
        ? SpellDefense.left(sc.hitsByTarget[targetId], sc.defenseReductions, targetId)
        : currentSuccesses;
      const own = PermanentSpell.effectHits(left, setAside);
      if (own > 0) html += SR3EActor._spellResistButton(sc, targetId, own);
    }
    return html;
  }

  /** Permanent spells with successes to spare offer to put some on time (p.178). Not a detection sense or a reflection. */
  static _offersSetAside(sc, successes) {
    return successes > 0 && !sc.reflected && !sc.isDetection && PermanentSpell.isPermanent(sc.duration);
  }

  static _setAsideButton(sc, currentSuccesses, force) {
    const payload = JSON.stringify({ actorId: sc.attackerActorId, currentSuccesses, sc, force }).replace(/'/g, '&#39;');
    return `<div class="sr-soak-action"><button class="sr-setaside-btn" data-payload='${payload}'>
      ⏳ Set aside successes for time (0–${currentSuccesses})</button></div>`;
  }

  /** ⏳ The caster splits the successes (p.178); posts the hold time, then the targets' buttons. False = cancelled. */
  static async handleSetAside(payload) {
    const { sc, currentSuccesses } = payload;
    const lvl = PermanentSpell.levelOf(sc.drainStr, sc.drainLevel);
    let setAside = null;
    const line = n => `${PermanentSpell.turns(lvl, n, { treat: PermanentSpell.isTreat(sc.spellName) })} Combat Turn(s) sustained`;
    const wireDialog = (app, html) => {
      const out = html.querySelector('#sa-turns');
      html.querySelector('#sa-n')?.addEventListener('input', e => {
        out.textContent = line(Math.min(currentSuccesses, Math.max(0, parseInt(e.target.value) || 0)));
      });
    };
    await foundry.applications.api.DialogV2.wait({
      window: { title: `${sc.spellName} — successes on time` },
      content: `<div style="padding:8px;font-size:12px;display:flex;flex-direction:column;gap:6px">
        <label>Set aside <input type="number" id="sa-n" value="0" min="0" max="${currentSuccesses}" style="width:50px"/> of ${currentSuccesses}</label>
        <div>Permanent after <strong id="sa-turns">${line(0)}</strong> (${lvl || 'L'} Drain, p.178).</div>
        <div style="color:var(--sr-muted)">Set-aside successes do not count toward the effect.</div></div>`,
      render: (_event, dialog) => wireDialog(dialog, dialog.element),
      buttons: [
        { label: 'Confirm', action: 'confirm', default: true, callback: (_e, _b, d) => {
          setAside = Math.min(currentSuccesses, Math.max(0, parseInt(d.element.querySelector('#sa-n')?.value) || 0));
        } },
        { label: 'Cancel', action: 'cancel' },
      ],
    });
    if (setAside === null) return false;
    const left = PermanentSpell.effectHits(currentSuccesses, setAside);
    const buttons = SR3EActor._spellResistButtons(sc, currentSuccesses, setAside);
    await ChatMessage.create({
      speaker: ChatMessage.getSpeaker({ actor: actorFrom(sc.attackerActorId) }),
      content: `<div class="sr-roll-card"><div class="sr-roll-meta">⏳ ${sc.spellName} — ${setAside} set aside:
        permanent after <strong>${line(setAside)}</strong>; <strong>${left}</strong> success${left === 1 ? '' : 'es'} for the effect (p.178).</div>
        ${buttons}</div>`,
    });
    return true;
  }

  /**
   * Handle click on "Roll Spell Defense" button.
   */
  static async handleSpellDefenseRoll(btn, physicalDice = false) {
    const p        = JSON.parse(btn.dataset.payload);
    const { defenderActorId, currentSuccesses, sc, force, reflect } = p;

    const defender = actorFrom(defenderActorId);
    if (!defender) return;

    const poolAvail = (reflect ? defender.system.reflectingPool : defender.system.spellDefensePool) ?? 0;
    const useDice = n => (reflect ? defender.useReflectingDice(n) : defender.useSpellDefenseDice(n));
    if (poolAvail <= 0) {
      ui.notifications.warn(`${defender.name} has no ${reflect ? 'reflecting' : 'Spell Defense'} dice remaining.`);
      return false;
    }

    btn.disabled    = true;
    btn.textContent = '⏳ Rolling…';

    const rollLabel = `${reflect ? '🪞' : '🛡'} ${defender.name} — ${reflect ? 'Reflect' : 'Spell Defense'} vs ${sc.spellName} [F${force}]`;

    let dicesToUse = 0;
    await foundry.applications.api.DialogV2.wait({
      window: { title: `${defender.name} — Spell Defense` },
      content: `
        <p>Defending against <strong>${sc.spellName}</strong> [F${force}]</p>
        <p style="font-size:11px;color:var(--sr-muted)">TN: <strong>${force}</strong> &nbsp;|&nbsp; Available: <strong>${poolAvail}</strong></p>
        <label style="display:flex;align-items:center;gap:8px">
          Dice to use:
          <input type="number" id="sd-dice" value="${poolAvail}" min="1" max="${poolAvail}" style="width:55px"/>
        </label>`,
      buttons: [
        {
          label: 'Roll',
          action: 'roll',
          default: true,
          callback: (_e, _b, dialog) => {
            dicesToUse = Math.min(
              parseInt(dialog.element.querySelector('#sd-dice')?.value) || 0,
              poolAvail
            );
          },
        },
        { label: 'Cancel', action: 'cancel' },
      ],
    });

    if (dicesToUse <= 0) {
      btn.disabled    = false;
      btn.textContent = `🛡 ${defender.name}: Roll Spell Defense (${poolAvail} ${poolAvail === 1 ? 'die' : 'dice'} vs TN ${force})`;
      return false;
    }

    // Foci add dice to Spell Defense (SR3 p.190: a category or power focus; MitS p.45: a spell defense focus, never more than
    // the Spell Pool) — asked at the roll, spent on the item, never added by themselves. Reflecting is not Spell Defense.
    const focus = reflect ? { dice: 0, parts: [] } : await game.sr3e.SR3EFoci.promptDice(defender, { test: {
      kind: 'defense', spell: { name: sc.spellName ?? '', category: sc.category ?? '' }, cap: SR3EActor.spellPoolTotal(defender) } });

    await defender.rollPool(
      dicesToUse + focus.dice,
      force,
      focus.dice ? `${rollLabel} (${focus.parts.join(', ')})` : rollLabel,
      {
        isSpellDefenseRoll:   true,
        spellDefenseContext:  { defenderActorId, currentSuccesses, spellContext: sc, force, reflect: !!reflect },
        physicalDice,
        // Charged once the roll is certain (typed dice can be cancelled) and before the card that lists who is left.
        beforePost:           () => useDice(dicesToUse),
      }
    );
  }

  /**
   * Handle click on "Proceed to Resist Spell" button.
   */
  static async handleSpellDefenseProceed(btn) {
    btn.disabled    = true;
    btn.textContent = '⏳ Proceeding…';
    const { currentSuccesses, sc, force } = JSON.parse(btn.dataset.payload);
    await SR3EActor._postSpellResistOrDoneCard({ currentSuccesses, sc, force });
  }

  // ---------------------------------------------------------------------------
  // SPELLCASTING — Spell soak and drain
  // ---------------------------------------------------------------------------

  static async postSpellSoakCard(actorId, payload) {
    const actor = actorFrom(actorId);
    if (!actor) { console.error('SR3E | postSpellSoakCard: actor not found', actorId); return; }
    return actor._postSpellSoakCard(payload);
  }

  /** The "🔮 Resist Spell" button markup for one target — carries the caster's successes + base damage. */
  /** The Detection Spell Results line for one target · SR3 p.192. */
  static _detectionLine(targetName, successes) {
    return `<div class="sr-roll-meta" style="font-size:11px">🔎 <strong>${targetName}</strong>
      (${successes} success${successes === 1 ? '' : 'es'}): ${DetectionSpells.resultText(successes)}</div>`;
  }

  /** The Threshold of this spell against this actor (TODO 384) — the attributes as they stand now. */
  static _spellThreshold(spellName, category, tActor) {
    const attr = key => tActor?.system?.attributes?.[key]?.value ?? tActor?.system?.attributes?.[key]?.base;
    return SpellResult.threshold(spellName, category, { willpower: attr('willpower'), body: attr('body') });
  }

  /**
   * A target that makes no Resistance Test: every success goes to the effect (p.183) — but a Threshold still
   * has to be met, and a non-damaging spell states what its successes do (TODO 384).
   */
  static _unresistedLine(sc, tActor, successes, effect) {
    const line = `<div class="sr-roll-meta" style="font-size:11px">${effect}</div>`;
    if (!sc.noDamage || !(successes > 0)) return line;
    const threshold = SR3EActor._spellThreshold(sc.spellName, sc.category, tActor);
    const stated = SpellResult.html({ targetName: tActor.name, spellName: sc.spellName, bookPage: sc.bookPage,
      net: successes, threshold });
    return SpellResult.verdict(successes, threshold) === 'below' ? stated : line + stated;
  }

  static _spellResistButton(sc, targetId, attackSuccesses) {
    const tActor = actorFrom(targetId);
    if (!tActor) return '';

    /* ── A willing subject · SR3 p.183 (TODO 191) ─────────────────────────────────────────────
     * > "If the target makes no Spell Resistance Test, all the successes from the Sorcery Test are used,
     * > according to the spell's description, to determine the spell's effect."
     * No Resist button: a line states the effect. Both sites that hand out spell buttons come through
     * here, so counterspelling (which lowers `attackSuccesses` first) still applies. */
    if (VehicleSpell.damages({ targetType: tActor.type, isCombatSpell: sc.isCombatSpell })) {
      return SR3EActor._vehicleSpellHit(sc, targetId, tActor, attackSuccesses);
    }
    /* ── A mana combat spell cast AT a bonded focus · SR3 p.176 (TODO 423) ─────────────────────────
     * The focus resists with its FORCE; its bonder (the "target" here) may add Spell Defense dice from anywhere.
     * Force damage is applied by hand from the card afterwards. */
    if (sc.focusTarget && ActorRef.same(sc.focusTarget.ownerRef, targetId)
        && AstralObject.resistsWithForce({ targetType: 'focus', spellType: sc.spellType, isCombatSpell: sc.isCombatSpell })) {
      const staged = SR3EItem.stageDamage(sc.damageBase, attackSuccesses);
      const payload = JSON.stringify({
        focusOwnerRef:   sc.focusTarget.ownerRef,
        focusItemId:     sc.focusTarget.itemId,
        attackerActorId: sc.attackerActorId,
        stagedPower:     staged.power,
        stagedLevel:     staged.level,
        spellForce:      sc.force,
        spellName:       sc.spellName ?? 'Spell',
      }).replace(/'/g, '&#39;');
      return `
      <div class="sr-soak-action">
        <button class="sr3e-focus-resist-btn" data-payload='${payload}'>
          🔮 ${sc.focusTarget.name}: Resists with Force ${sc.focusTarget.force ?? '?'} (SR3 p.176)
        </button>
      </div>`;
    }
    if (!sc.isElemental && !sc.isFling && !sc.isClout && WillingTarget.isNonLiving(tActor.type)) {
      if (sc.isDetection) return SR3EActor._detectionLine(tActor.name, attackSuccesses);
      return SR3EActor._unresistedLine(sc, tActor, attackSuccesses, `🧱 ${WillingTarget.effectLine({
        targetName: tActor.name, spellName: sc.spellName ?? 'The spell', successes: attackSuccesses, nonLiving: true })}${
        tActor.type === 'vehicle' && !VehicleSpell.affects(sc.spellType) ? ' — ⚠ mana spells do not affect vehicles (SR3 p.150)' : ''}`);
    }
    /* ── A mana spell on an astral barrier or focus · SR3 p.176 (TODO 408) ──────────────────────────
     * The object resists with its FORCE, not an attribute it lacks: the ward's own Resist button, its Force
     * against the spell's Force. Its creator's Spell Defense dice have already cut the successes. */
    if (AstralObject.resistsWithForce({ targetType: tActor.type, spellType: sc.spellType, isCombatSpell: sc.isCombatSpell })) {
      const staged = SR3EItem.stageDamage(sc.damageBase, attackSuccesses);
      const payload = JSON.stringify({
        wardActorId:     actorRef(tActor),
        attackerActorId: sc.attackerActorId,
        stagedPower:     staged.power,
        stagedLevel:     staged.level,
        astralSpell:     true,
        spellForce:      sc.force,
        spellName:       sc.spellName ?? 'Spell',
      }).replace(/'/g, '&#39;');
      return `
      <div class="sr-soak-action">
        <button class="sr3e-ward-resist-btn" data-payload='${payload}'>
          🛡 ${tActor.name}: Resists with Force ${tActor.system.force ?? 0} (SR3 p.176)
        </button>
      </div>`;
    }
    if (WillingTarget.resolvesUnresisted(sc, targetId)) {
      if (sc.isDetection) return SR3EActor._detectionLine(tActor.name, attackSuccesses);
      return SR3EActor._unresistedLine(sc, tActor, attackSuccesses, `🤝 ${WillingTarget.effectLine({
        targetName: tActor.name, spellName: sc.spellName ?? 'The spell', successes: attackSuccesses, touch: !!sc.touch })}`);
    }

    /* ── Elemental Manipulation · SR3 p.183 ─────────────────────────────────────────────────
     *
     * > "Elemental spells, unless completely dodged, strike their target. The Damage Level is
     * > staged up by every 2 successes the caster made on the Ranged Combat Test. The target
     * > stages down with a Damage Resistance Test (see p. 113)."
     *
     * So an elemental spell leaves the spell-resist path entirely and joins the ranged one at step
     * 4: the same `.sr-dodge-declare-btn` a gunshot posts, which already owns dodge-versus-soak,
     * carried dodge successes, Full Defense and the fall-through to the soak card. Both sites that
     * hand out spell buttons come through here — the plain cast and the post-counterspelling card —
     * so counterspelling still takes its successes off first.
     *
     * ⚠ Staged by the CASTER's successes, on the ranged rule (Deadly caps; the surplus is lost) —
     *   not the net against a resistance roll, because there is none.
     * ⚠ `elemental: true` rides to the soak card, which halves Impact (p.196). `handleDodgeDeclare`
     *   and `_rollDodge` pass the context whole; `_soakButtonHtml` lists its fields, and carries it.
     */
    // Clout (SR3 p.197) is "targeted as a normal Ranged Attack" with "Impact armor" — Fling's path (TODO 123).
    if (sc.isElemental || sc.isFling || sc.isClout) {
      /* An elemental spell against a vehicle is a normal weapon against it (p.150, TODO 407): the blast's
       * vehicle path — Power halved, Level down one — before anything is staged. Armor, its hardened
       * deflection and the Damage Resistance Test are the soak card's, as for any weapon (p.149). */
      let base = sc.damageBase, vehicleNote = '';
      if (VehicleSpell.takesWeaponPath({ ...sc, targetType: tActor.type })) {
        const hit = VehicleSpell.elementalHit(sc.damageBase, (d, o) => SR3EItem.vehicleTargetDamage(d, o));
        if (hit.noEffect) return `
      <div class="sr-soak-result">🚗 ${tActor.name}: no effect — a Light spell drops below Light against a vehicle (SR3 p.150)</div>`;
        base = hit.damage;
        const armor = SR3EActor.armorRatings(tActor).impact;
        vehicleNote = VehicleArmor.deflects(base.power, armor)
          ? `⚠ Power ${base.power} does not exceed Armor ${armor}: no effect (SR3 p.150)`
          : `Vehicle: Power halved, Level down one (SR3 p.150)`;
      }
      const staged       = SR3EItem.stageDamage(base, attackSuccesses);
      const attackerName = actorFrom(sc.attackerActorId)?.name ?? 'The caster';
      const ctx = {
        attackerActorId: sc.attackerActorId,
        targetActorId:   targetId,
        isMelee:         false,
        attackSuccesses,
        attackerName,
        stagedPower:     staged.power,
        stagedLevel:     staged.level,
        isStun:          staged.isStun,
        rawDamage:       `${sc.spellName ?? 'Spell'} ${sc.rawDamage}`,
        // Fling (p.197) is dodged and soaked like a gunshot, but it is not an elemental spell: no halving of Impact.
        elemental:       sc.isElemental ? true : undefined,
        // A flung object is a blow, not a bullet: it is resisted on IMPACT armour (the maintainer, 2026-10-18).
        // Clout: "Impact armor protects against the damage" (SR3 p.197) — in full, not halved.
        useImpact:       (sc.isFling || sc.isClout) ? true : undefined,
        // "treated like normal ranged attacks" (p.183) — the net comparison. TODO 165.
        net:             { attackHits: attackSuccesses, basePower: base.power, baseLevel: base.level },
      };
      // A vehicle dodges only for a jumped-in rigger with Control Pool left (p.149) — else straight to resistance.
      if (tActor.type === 'vehicle') {
        const rigger = SR3EActor.vehicleRigger(tActor);
        if (!(rigger?.cap > 0)) return SR3EActor._vehicleNoteHtml(vehicleNote) + SR3EActor._soakButtonHtml(ctx);
        ctx.actorId = actorRef(rigger.driver);
      }
      const json = JSON.stringify(ctx).replace(/'/g, '&#39;');
      return SR3EActor._vehicleNoteHtml(vehicleNote) + `
      <div class="sr-soak-action">
        <button class="sr-dodge-declare-btn" data-payload='${json}'>
          🎯 ${tActor.name} — ${sc.spellName ?? 'spell'}, ${attackSuccesses} hit${attackSuccesses === 1 ? '' : 's'}
          (${staged.power}${staged.level}). Dodge or take it?
        </button>
      </div>`;
    }

    const payload = JSON.stringify({
      actorId:         targetId,
      targetActorId:   targetId,
      attackerActorId: sc.attackerActorId,
      spellType:       sc.spellType,
      spellTarget:     sc.spellTarget ?? '',
      spellName:       sc.spellName ?? 'Spell',
      force:           sc.force,
      attackSuccesses,
      baseDamage:      sc.damageBase,
      rawDamage:       sc.rawDamage,
      detection:       sc.isDetection ? true : undefined,
      noDamage:        sc.noDamage ? true : undefined,
      category:        sc.category,
      bookPage:        sc.bookPage,
    }).replace(/'/g, '&#39;');
    return `
      <div class="sr-soak-action">
        <button class="sr-spell-soak-btn" data-payload='${payload}'>
          🔮 ${tActor.name}: Resist Spell
        </button>
      </div>`;
  }

  static _vehicleNoteHtml(note) {
    return note ? `
      <div style="font-size:11px;color:var(--sr-amber)">🚗 ${note}</div>` : '';
  }

  /** A combat spell on a vehicle: no Resistance Test, so the damage is offered outright (SR3 p.150, TODO 386). */
  static _vehicleSpellHit(sc, targetId, vehicle, successes) {
    const staged = SR3EItem.stageDamage(sc.damageBase, successes);
    const boxes  = ({ L: 1, M: 3, S: 6, D: 10 })[staged.level] ?? 1;
    const notes  = VehicleSpell.warnings({ spellType: sc.spellType, force: sc.force, armor: SR3EActor.armorRatings(vehicle).ballistic });
    const payload = JSON.stringify({ vehicleActorId: targetId, boxes }).replace(/'/g, '&#39;');
    return `
      <div class="sr-soak-result">🚗 ${vehicle.name}: ${successes} net success${successes !== 1 ? 'es' : ''} →
        <strong>${staged.power}${staged.level}</strong> (no Resistance Test, SR3 p.150)</div>
      ${notes.map(n => `<div style="font-size:11px;color:var(--sr-amber)">⚠ ${n}</div>`).join('')}
      <div class="sr-soak-action">
        <button class="sr-assign-damage-btn" data-payload='${payload}'>
          🩸 Assign ${SR3EActor._woundName(staged.level)} Wound to ${vehicle.name}
        </button>
      </div>`;
  }

  /**
   * Post an editable Resist-Spell card: target rolls the spell's Target attribute (W→Willpower,
   * B→Body, I→Intelligence, Q→Quickness; F/number/other default to Willpower) — attribute only —
   * vs TN = Force. The roll's net vs the caster's successes stages the base damage. No soak.
   */
  async _postSpellSoakCard(payload) {
    const { baseDamage, attackSuccesses, spellType, spellTarget, force, rawDamage, spellName } = payload;
    // Same parser as the cast, so the resist attribute matches the cast's Target code exactly.
    const { resistAttr, resistName } = game.sr3e.SR3EItem._parseSpellTarget(spellTarget, this, force, spellType, { spellName });

    this.prepareDerivedData();
    const attrVal = this.system.attributes?.[resistAttr]?.value
                 ?? this.system.attributes?.[resistAttr]?.base
                 ?? 1;
    const shield = SR3EActor.shieldingOn(actorRef(this));   // MitS p.79
    // Magic Resistance (SRComp p.28, TODO 432): extra Spell Resistance dice against every spell, helpful or harmful.
    const magicRes = EdgesFlaws.spellResistDice(this.system.derived?.edgeFlaw);
    const pool   = Math.max(1, attrVal) + shield.dice + magicRes;
    const tn     = Math.max(2, force);

    const resistPayload = JSON.stringify({
      actorId:         actorRef(this),
      attackerActorId: payload.attackerActorId,
      targetActorId:   actorRef(this),
      attackSuccesses,
      baseDamage,
      force,
      rawDamage,
      spellName,
      detection:       payload.detection,
      noDamage:        payload.noDamage,
      category:        payload.category,
      bookPage:        payload.bookPage,
    }).replace(/'/g, '&#39;');

    await ChatMessage.create({
      speaker: ChatMessage.getSpeaker({ actor: this }),
      content: `
        <div class="sr-roll-card sr-soak-card">
          <div class="sr-roll-header">🔮 ${this.name} — Resist ${spellName ?? 'Spell'}</div>
          <div class="sr-roll-meta">
            Opposing <strong>${attackSuccesses}</strong> casting hit${attackSuccesses !== 1 ? 's' : ''}${payload.detection || payload.noDamage ? '' : ` — base <strong>${rawDamage}</strong>`}
          </div>
          <div class="sr-soak-fields">
            <label class="sr-soak-label">
              Resist Pool (${resistName} ${attrVal}${shield.dice ? ` + ${shield.dice} shielding` : ''}${magicRes ? ` + ${magicRes} Magic Resistance` : ''}):
              <input type="number" class="sr-soak-pool" value="${pool}" min="1" max="30" style="width:55px"/>
            </label>
            <label class="sr-soak-label">
              TN (Force ${force}):
              <input type="number" class="sr-soak-tn" value="${tn}" min="2" max="30" style="width:55px"/>
            </label>
          </div>
          ${SR3EActor.standingTN(this) ? `<div class="sr-roll-meta" style="font-size:11px">🔒 ${SR3EActor.standingNote(this)} — added when you roll (p.178)</div>` : ''}
          <div class="sr-soak-action">
            <button class="sr-spell-resist-roll-btn" data-payload='${resistPayload}'>
              🎲 ${this.name}: Roll to Resist
            </button>
          </div>
        </div>
      `,
      style: CONST.CHAT_MESSAGE_STYLES.ROLL,
    });
  }

  /** Handle "Roll to Resist" on a spell-resist card → interactive Willpower/Body roll vs Force. */
  static async handleSpellResistRoll(btn, physicalDice = false) {
    const payload = JSON.parse(btn.dataset.payload);
    const card    = btn.closest('.sr-soak-card');
    const pool    = parseInt(card?.querySelector('.sr-soak-pool')?.value) || 1;
    const tn      = parseInt(card?.querySelector('.sr-soak-tn')?.value)   || 2;
    const actor   = actorFrom(payload.actorId);
    if (!actor) return;

    btn.disabled    = true;
    btn.textContent = '⏳ Rolling…';

    await actor.rollPool(pool, tn, `🔮 ${actor.name} resists ${payload.spellName ?? 'spell'}`, {
      isSpellResist:      true,
      spellResistContext: {
        attackerActorId: payload.attackerActorId,
        targetActorId:   actorRef(actor),
        attackSuccesses: payload.attackSuccesses ?? 0,
        baseDamage:      payload.baseDamage,
        force:           payload.force,
        rawDamage:       payload.rawDamage,
        detection:       payload.detection,
        noDamage:        payload.noDamage,
        spellName:       payload.spellName,
        category:        payload.category,
        bookPage:        payload.bookPage,
      },
      skipWoundMod: true,
      // Sustained spells DO apply — the maintainer's ruling, 2026-09-14, reading p.178's "all tests"
      // (only normal Damage Resistance is excluded) over p.183's "No target modifiers apply to this
      // test except where specifically noted". rollPool adds it: no skipSustainMod here.
      physicalDice,
    });
  }

  static async postDrainCard(actorId, payload) {
    const actor = actorFrom(actorId);
    if (!actor) { console.error('SR3E | postDrainCard: actor not found', actorId); return; }
    return actor._postDrainCard(payload);
  }

  /**
   * Post an editable drain resist card for this actor (the caster).
   */
  async _postDrainCard(payload) {
    const { drainStr, force, sorceryRating, drainIsPhysical, spellName } = payload;

    let drainTN, drainLevel;
    if (payload.drainTNOverride !== undefined) {
      // Pre-computed values (conjuring drain: TN = Force, level from Force/2)
      drainTN    = payload.drainTNOverride;
      drainLevel = payload.drainLevel ?? 'S';
    } else {
      // The drain code = drain Power (→ TN); the level is the nominated Damage Level, optionally
      // shifted by a "Damage Level"/"DL" token in the code. parseDrainFormula folds both in.
      const parsed = SR3EItem.parseDrainFormula(drainStr, force, payload.drainLevel ?? null);
      if (!parsed) {
        ui.notifications.warn(`SR3E: Could not parse drain formula "${drainStr}". Check the spell item.`);
        return;
      }
      drainTN    = parsed.tn;
      drainLevel = parsed.level;
    }
    // Sustained spells — "+2 to the Power of the Drain" per spell sustained AT THE MOMENT (p.180;
    // the same +2 as p.178's "all tests, including Drain Resistance"). A spell's own Drain is
    // resolved as it is cast, before anyone could be sustaining IT, so the casting flow counts at
    // cast time and carries `sustainTN`; the rest (conjuring, wards, dispelling) count now.
    const sustainTN = Math.max(0, Number(payload.sustainTN ?? SR3EActor.standingTN(this)) || 0);
    drainTN += sustainTN;
    // +2 per extra spell cast with the same action, on every one of their Drains (SR3 p.181, TODO 370).
    const multiDrain = Math.max(0, Number(payload.multiDrain) || 0);
    drainTN += multiDrain;
    // ⚠ **The Sorcery Test's own Rule of One costs +2 here** · SR3 p.182: "If the results are all
    //   ones … the spell fails and the target number for the Drain Resistance Test is increased by
    //   +2." Separate from, and cumulative with, the sustaining modifier above — a glitched cast
    //   while sustaining pays both.
    const castGlitch = !!payload.castGlitch;
    if (castGlitch) drainTN += 2;
    const trackLabel = drainIsPhysical ? 'Physical' : 'Stun';

    // Drain is normally resisted with Willpower (spells); conjuring overrides to Charisma and
    // adds any dice the conjurer held back from the Conjuring Test (payload.bonusDice).
    const attr2      = this.system.attributes ?? {};
    const resistAttr = payload.resistAttr ?? 'willpower';
    const resistName = payload.resistName ?? 'Willpower';
    const attrVal    = SR3EActor.drainResistRating(attr2, resistAttr);   // effective, not base
    const bonusDice  = Math.max(0, payload.bonusDice ?? 0);
    const basePool   = Math.max(1, attrVal + bonusDice);
    const magicAttr  = SR3EActor.skillMagic(attr2);   // the number the Physical test used (F5)

    // Use the spell pool count computed at roll time and carried in the payload.
    // This avoids any stale-derived-cache or wrong-actor-reference issues.
    const availSpell = payload.spellPoolForDrain ?? 0;

    const drainRollPayload = JSON.stringify({
      actorId:         actorRef(this),
      drainStr,
      drainLevel,
      drainTN,
      drainIsPhysical,
      force,
      sorceryRating,
      spellName,
      spellCategory:   payload.spellCategory ?? '',
      spiritKey:       payload.spiritKey,
      spiritLabel:     payload.spiritLabel,
      centeringDrain:  Math.max(0, Number(payload.centeringDrain) || 0),
    }).replace(/'/g, '&#39;');

    const glitchWarning = castGlitch
      ? '<div style="color:var(--sr-red);font-size:11px;margin-top:4px">⚠ Rule of One on the Sorcery Test '
        + '— the spell failed and Drain is <strong>+2</strong> harder to resist (SR3 p.182).</div>'
      : '';
    const physWarning = drainIsPhysical
      ? `<div style="color:var(--sr-red);font-size:11px;margin-top:4px">⚠ Force (${force}) &gt; Magic (${magicAttr}) — Drain is Physical!</div>`
      : '';

    // ⚠ Spell Pool may augment a Drain Resistance Test — but only for SORCERY.
    //
    // p.43 states both halves in consecutive sentences: "Dice from the Spell Pool can be
    // used to augment Spell Success Tests and Drain Resistance Tests in spellcasting,
    // Dispelling, and for Spell Defense. Dice from the Spell Pool cannot be used to
    // augment Conjuring or any other magic-related tests." Conjuring drain is resisted
    // with Charisma and gets no pool at all.
    //
    // The conjuring payload happens not to set spellPoolForDrain, so the field is already
    // absent today — correct by omission. This makes it correct by RULE, so adding that
    // field to the conjuring path later cannot quietly grant dice the book forbids.
    const isConjuringDrain = resistAttr === 'charisma';
    const spellPoolField = (availSpell > 0 && !isConjuringDrain)
      ? `<label class="sr-soak-label">
           Spell Pool (${availSpell} available):
           <input type="number" class="sr-drain-spell-pool" value="0" min="0" max="${availSpell}" style="width:55px"/>
         </label>`
      : '';

    await ChatMessage.create({
      speaker: ChatMessage.getSpeaker({ actor: this }),
      content: `
        <div class="sr-roll-card sr-soak-card">
          <div class="sr-roll-header">⚡ ${this.name} — Resist Drain</div>
          <div class="sr-roll-meta">
            Drain: <strong>${drainLevel} ${trackLabel}</strong>
            (${drainStr ? `formula: ${drainStr}, F=${force} → ` : ''}TN ${drainTN}${sustainTN ? `, incl. sustaining spells +${sustainTN}` : ''}${multiDrain ? `, incl. several spells +${multiDrain}` : ''})
            ${physWarning}
          </div>
          ${payload.centeringDrain ? `<div style="color:var(--sr-muted);font-size:11px;margin:2px 0 4px">🧘 Centering: ${payload.centeringDrain} success${payload.centeringDrain === 1 ? '' : 'es'} — every 2 add 1 here, if the test rolls any (MitS p.73)</div>` : ''}
          ${payload.drainNote ? `<div style="color:var(--sr-muted);font-size:11px;margin:2px 0 4px">${payload.drainNote}</div>` : ''}
          <div class="sr-soak-fields">
            <label class="sr-soak-label">
              Drain Pool (${resistName} ${attrVal}${bonusDice ? ` + ${bonusDice} held back` : ''}):
              <input type="number" class="sr-drain-pool" value="${basePool}" min="1" max="30" style="width:55px"/>
            </label>
            ${spellPoolField}
            <label class="sr-soak-label">
              TN:
              <input type="number" class="sr-drain-tn" value="${drainTN}" min="2" max="30" style="width:55px"/>
            </label>
          </div>
          <div class="sr-soak-action">
            <button class="sr-drain-roll-btn" data-payload='${drainRollPayload}'>
              🎲 ${this.name}: Roll to Resist Drain
            </button>
          </div>
        </div>
      `,
      style: CONST.CHAT_MESSAGE_STYLES.ROLL,
    });
  }

  /**
   * Handle click on "Roll to Resist Drain".
   */
  static async handleDrainRollClick(btn, shiftKey = false) {
    const payload   = JSON.parse(btn.dataset.payload);
    const card      = btn.closest('.sr-soak-card');
    const willDice  = parseInt(card.querySelector('.sr-drain-pool')?.value)       || 1;
    const wantSpell = Math.max(0, parseInt(card.querySelector('.sr-drain-spell-pool')?.value) || 0);
    const tn        = parseInt(card.querySelector('.sr-drain-tn')?.value)         || 2;

    btn.disabled    = true;
    btn.textContent = '⏳ Rolling…';

    const actor = actorFrom(payload.actorId);
    if (!actor) return;

    // ⚠ Roll what was PAID FOR, not what was typed.
    //
    // The input's max attribute is a hint the browser enforces only for spinner clicks —
    // a determined player can type 99 into it. So the pool has to be built from
    // spendSpellPool's RETURN value, which is clamped against live data on the GM.
    // Building the dice from the raw field while clamping only the spend is exactly how
    // free dice appear, and it is the same defect that let a cybercombat defender roll
    // pool they never paid for.
    const spellDice = wantSpell > 0 ? await actor.spendSpellPool(wantSpell) : 0;
    if (spellDice < wantSpell) {
      ui.notifications.warn(
        `${actor.name} has only ${spellDice} Spell Pool left — rolling that, not ${wantSpell}.`);
    }
    // Foci add dice to Drain Resistance too (SR3 p.190) — asked, spent on the items, never added by themselves.
    const focus = await game.sr3e.SR3EFoci.promptDice(actor, { test: game.sr3e.SR3EFoci.drainTest(payload) });
    const pool = willDice + spellDice + focus.dice;

    const effectiveTN = Math.max(2, tn);
    const label       = `⚡ ${actor.name} resists drain${focus.dice ? ` (${focus.parts.join(', ')})` : ''}`;

    const roll = await SR3EActor.firstDice(actor, pool, effectiveTN, { label, shift: shiftKey });
    // A cancel costs the actor nothing: pool dice are not yet spent, or are handed back.
    if (!roll) { btn.disabled = false; btn.textContent = 'Roll Drain'; return false; }
    const { dice, ones, glitch, physical: physicalDice } = roll;

    await actor._postWaveCard({
      actorId:           payload.actorId,
      label,
      tn:                effectiveTN,
      pool,
      wave:              0,
      dice,
      ones,
      glitch,
      physicalDice,
      physicalSuccesses: physicalDice ? dice.filter(d => d.success).length : undefined,
      isWeaponRoll:      false,
      isSoakRoll:        false,
      isDrainRoll:       true,
      drainPayload:      payload,
    });
  }

  /** Initiative typed from the player's own dice (TODO 439): the total, or null when cancelled. */
  static async promptInitiative(name, base, dice) {
    let entered = null;
    await foundry.applications.api.DialogV2.wait({
      window: { title: `⚡ Initiative — ${name}` },
      content: `
        <div style="padding:8px 0">
          <p style="margin-bottom:8px">${base} base + ${dice}d6 — roll your dice then enter the total.</p>
          <label style="display:flex;align-items:center;gap:8px">
            Score:
            <input type="number" id="init-score" value="${base}" min="0" max="99"
                   style="width:60px" autofocus/>
          </label>
        </div>`,
      buttons: [
        { label: 'Confirm', action: 'confirm', default: true,
          callback: (_e, _b, dlg) => { entered = parseInt(dlg.element.querySelector('#init-score')?.value) || base; } },
        { label: 'Cancel', action: 'cancel' },
      ],
    });
    if (entered === null) await SR3EActor.rollCancelled(); else RollClicks.rolled();
    return entered;
  }

  async rollInitiative(options = {}) {
    // Typed or rolled, decided once for whichever kind of initiative this is (TODO 439).
    const physical = SR3EActor.physicalMode(options.physicalDice);
    // --- Vehicle: VCR, RCD, or Auto initiative ---
    if (this.type === 'vehicle') {
      const controlMode = this.system.controlMode ?? '';
      const driverActId = this.system.driverActorId?.trim() ?? '';
      const pilotRating = vehicleStat(this, 'pilot');

      if (driverActId) {
        const rigger = actorFrom(driverActId);
        if (rigger) {
          const d = rigger.system.derived ?? {};

          const vcrLevel = SR3EActor.riggerVcrLevel(rigger);
          if (Rigging.usesVcrInitiative(controlMode, vcrLevel)) {
            // VCR: Rigger's reaction BASE (no wired reflexes) + 2 × vcrLevel + woundMod, (1 + vcrLevel)d6 · SR3 p.301.
            // RCD with a VCR is the captain's chair, which keeps the same bonus (p.154, Rigger X).
            const jumpedIn = controlMode === 'vcr';

            // Wired reflexes excluded in VCR — use reaction.base not reaction.value
            const wm          = rigger.system.woundMod ?? 0;
            const reactionBase = rigger.system.attributes?.reaction?.base ?? 0;
            // Simsense jamming on this drone lowers the jacked rigger's initiative (wound-like) —
            // only when jumped into it.
            const jam = jumpedIn ? SR3EActor._vehicleSimsenseMod(this) : 0;
            // Simsense Vertigo's -1 travels with the rigger's Initiative to the vehicle (the maintainer, 2026-12-21; SRComp p.25).
            const vertigo = EdgesFlaws.initiativeModOf(rigger.items);
            const base = Rigging.vcrReaction(reactionBase, vcrLevel) + wm - jam + vertigo.value;
            const dice = Rigging.vcrInitiativeDice(vcrLevel);

            const typed    = physical ? await SR3EActor.promptInitiative(this.name, base, dice) : null;
            if (physical && typed === null) return null;
            const rolls    = physical ? [] : Array.from({ length: dice }, () => Math.floor(Math.random() * 6) + 1);
            const rolled   = physical ? typed - base : rolls.reduce((s, r) => s + r, 0);
            const score    = base + rolled;
            const diceHtml = rolls.map(r => `<span class="sr-die ${r === 6 ? 'sr-hit' : ''}">${r}</span>`).join('');
            const wmPart  = wm !== 0 ? ` + wound (${wm})` : '';
            const vcrPart = ` + VCR ${vcrLevel} (+${2 * vcrLevel})`;
            const jamPart = jam ? ` − Simsense jam (${jam})` : '';
            const vertPart = vertigo.value ? ` ${vertigo.value} ${vertigo.note}` : '';
            await ChatMessage.create({
              speaker: ChatMessage.getSpeaker({ actor: this }),
              content: `
                <div class="sr-roll-card">
                  <div class="sr-roll-header">⚡ Initiative — ${this.name}
                    <span style="font-size:11px;font-weight:normal;color:var(--sr-accent)"> ${jumpedIn ? 'VCR' : "RCD (captain's chair), VCR"}: ${rigger.name}</span>
                  </div>
                  <div class="sr-roll-meta">REA base ${reactionBase}${vcrPart}${wmPart}${jamPart}${vertPart} = ${base} base (${rigger.name}) + ${dice}d6</div>
                  <div class="sr-roll-dice">${diceHtml}</div>
                  <div class="sr-roll-result">Score: <strong>${score}</strong>
                    <span style="font-size:11px;color:var(--sr-muted)">(${base} + ${rolled})</span>
                  </div>
                </div>`,
              style: CONST.CHAT_MESSAGE_STYLES.ROLL,
            });
            return score;
          } else {
            // RCD without a VCR (a datajack and a deck, p.154): Rigger's Reaction + normal dice.
            // ⚠ This is RIGGING, so Enhanced Articulation's +1 Reaction does not apply
            // (M&M p.66). Jumped-in VCR above already avoids it by reading reaction.BASE;
            // remote control reads the derived value, so it needs the corrected one.
            const vertigo = EdgesFlaws.initiativeModOf(rigger.items);   // travels with the rigger's Initiative (the maintainer, 2026-12-21; SRComp p.25)
            const base = (d.reactionNoRigDeck ?? d.initiative ?? 0)
                       + (rigger.system.woundMod ?? 0) + vertigo.value;
            const dice = d.initiativeDice ?? 1;

            const typed    = physical ? await SR3EActor.promptInitiative(this.name, base, dice) : null;
            if (physical && typed === null) return null;
            const rolls    = physical ? [] : Array.from({ length: dice }, () => Math.floor(Math.random() * 6) + 1);
            const rolled   = physical ? typed - base : rolls.reduce((s, r) => s + r, 0);
            const score    = base + rolled;
            const diceHtml = rolls.map(r => `<span class="sr-die ${r === 6 ? 'sr-hit' : ''}">${r}</span>`).join('');
            const reaVal  = rigger.system.attributes?.reaction?.value ?? 0;
            const wm      = rigger.system.woundMod ?? 0;
            const wmPart  = wm !== 0 ? ` + wound (${wm})` : '';
            await ChatMessage.create({
              speaker: ChatMessage.getSpeaker({ actor: this }),
              content: `
                <div class="sr-roll-card">
                  <div class="sr-roll-header">⚡ Initiative — ${this.name}
                    <span style="font-size:11px;font-weight:normal;color:var(--sr-green)"> RCD: ${rigger.name}</span>
                  </div>
                  <div class="sr-roll-meta">REA ${reaVal}${wmPart}${vertigo.value ? ` ${vertigo.value} ${vertigo.note}` : ''} = ${base} base (${rigger.name}) + ${dice}d6</div>
                  <div class="sr-roll-dice">${diceHtml}</div>
                  <div class="sr-roll-result">Score: <strong>${score}</strong>
                    <span style="font-size:11px;color:var(--sr-muted)">(${base} + ${rolled})</span>
                  </div>
                </div>`,
              style: CONST.CHAT_MESSAGE_STYLES.ROLL,
            });
            return score;
          }
        } else {
          ui.notifications.warn(`${this.name}: driver not found — rolling Auto instead.`);
        }
      }

      // Auto: Pilot rating base + 2d6
      const base     = pilotRating;
      const typed    = physical ? await SR3EActor.promptInitiative(this.name, base, 2) : null;
      if (physical && typed === null) return null;
      const rolls    = physical ? [] : [Math.floor(Math.random() * 6) + 1, Math.floor(Math.random() * 6) + 1];
      const rolled   = physical ? typed - base : rolls[0] + rolls[1];
      const score    = base + rolled;
      const diceHtml = rolls.map(r => `<span class="sr-die ${r === 6 ? 'sr-hit' : ''}">${r}</span>`).join('');
      await ChatMessage.create({
        speaker: ChatMessage.getSpeaker({ actor: this }),
        content: `
          <div class="sr-roll-card">
            <div class="sr-roll-header">⚡ Initiative — ${this.name}
              <span style="font-size:11px;font-weight:normal;color:var(--sr-gold)"> Auto</span>
            </div>
            <div class="sr-roll-meta">Pilot ${pilotRating} base + 2d6</div>
            <div class="sr-roll-dice">${diceHtml}</div>
            <div class="sr-roll-result">Score: <strong>${score}</strong>
              <span style="font-size:11px;color:var(--sr-muted)">(${base} + ${rolled})</span>
            </div>
          </div>`,
        style: CONST.CHAT_MESSAGE_STYLES.ROLL,
      });
      return score;
    }

    // --- Character / NPC initiative ---
    const d           = this.system.derived ?? {};
    const matrixMode  = this.system.matrixUserMode ?? '';
    const astralMode  = this.system.astralMode ?? '';
    const useMatrixHot    = matrixMode === 'VR-Hot';
    const useMatrixJacked = matrixMode === 'TRM' || matrixMode === 'AR' || matrixMode === 'VR-Cold';
    const useAstral       = astralMode === 'astral';

    let base, dice, modeNote;

    // VCR (jumped-in): rigger uses reaction BASE + 2 × VCR level (wired reflexes excluded) · SR3 p.301, p.140.
    // A rigger with a VCR running drones from the deck (RCD, the captain's chair) keeps the same
    // Initiative: "Even though he is in captain's chair mode, Rigger X receives his usual Initiative
    // bonus" (p.154). Jumped in wins if both apply — it is the one with the Simsense jam.
    const riggedVehicles = game.actors?.filter(a =>
      a.type === 'vehicle' && a.system?.driverActorId === this.id) ?? [];
    const vcrVehicle = riggedVehicles.find(a => a.system?.controlMode === 'vcr')
      ?? riggedVehicles.find(a => a.system?.controlMode === 'rcd');
    const vcrLevel = vcrVehicle ? SR3EActor.riggerVcrLevel(this) : 0;
    if (vcrVehicle && Rigging.usesVcrInitiative(vcrVehicle.system.controlMode, vcrLevel)) {
      const jumpedIn = vcrVehicle.system.controlMode === 'vcr';
      const wm = this.system.woundMod ?? 0;
      const reactionBase = this.system.attributes?.reaction?.base ?? 0;
      // Simsense jamming on the jumped-in drone lowers initiative (wound-like). The captain's chair
      // isn't seeing through any one drone, so no drone's jam applies.
      const jam = jumpedIn ? SR3EActor._vehicleSimsenseMod(vcrVehicle) : 0;
      base = Rigging.vcrReaction(reactionBase, vcrLevel) + wm - jam;
      dice = Rigging.vcrInitiativeDice(vcrLevel);
      modeNote = `<div class="sr-roll-meta" style="color:var(--sr-accent)">🎮 ${jumpedIn ? 'VCR' : "Captain's chair (RCD), VCR"} Lv${vcrLevel} — REA base ${reactionBase}${vcrLevel ? ` + VCR ${vcrLevel} (+${2 * vcrLevel})` : ''}${jam ? ` − Simsense jam (${jam})` : ''}</div>`;
    } else if (useAstral) {
      // Astral initiative: Astral Reaction (Intelligence, SR3 p.174) + 20 + 1d6. An initiate's Astral Reaction is
      // raised by the grade (MitS p.58: "a bonus to their Astral Reaction equal to their grade").
      const intel = this.system.attributes?.intelligence?.value ?? 0;
      const grade = InitiateAstral.grade(this.system.initiateGrade);
      base = InitiateAstral.initiativeBase(intel, grade);
      dice = 1;
      modeNote = `<div class="sr-roll-meta" style="color:#c070f5">✦ Astral Init — INT ${intel}${grade ? ` + grade ${grade} (Astral Reaction)` : ''} + 20</div>`;
    } else if ((() => { try { return game.settings.get('The2ndChumming3e', 'matrixRuleset') === 'orthodox'; } catch { return false; } })()
              && useMatrixHot) {
      // Orthodox SR3 — VR-Hot ONLY, like Defragged (maintainer ruling 2026-11-07; TRM/AR/VR-Cold keep their meat-world
      // Initiative, MDF p.10). Until then any logged-in decker got this. Uses reaction BASE + ResponseIncrease×2 + (1+Response)d6
      // Wired reflexes excluded while jacked in.
      const wm           = this.system.woundMod ?? 0;
      const reactionBase = this.system.attributes?.reaction?.base ?? 0;
      // Pure DNI, reality filter and trodes are ticks on the Matrix tab (Matrix pp.18-21).
      const asist = OrthodoxAsist.initiative({ reaction: reactionBase, intelligence: this.system.attributes?.intelligence?.value ?? 0,
        response: this.system.orthodoxDeck?.responseIncrease ?? 0, flags: OrthodoxAsist.flagsOf(this) });
      base = asist.reaction + wm;
      dice = asist.dice;
      modeNote = `<div class="sr-roll-meta" style="color:var(--sr-accent)">💻 Orthodox Matrix Init</div>`
        + asist.lines.map(l => `<div class="sr-roll-meta" style="font-size:11px">${l}</div>`).join('');
    } else if (useMatrixHot) {
      // VR-Hot: (base Reaction + woundMod + Response×2) + (1+Response)d6
      // Wired reflexes excluded — use reaction.base, not reaction.value
      const wm           = this.system.woundMod ?? 0;
      const reactionBase = this.system.attributes?.reaction?.base ?? 0;
      const deckId       = this.system.equippedCyberdeck ?? '';
      const deck         = deckId ? this.items.get(deckId) : null;
      const response     = deck?.system?.attributes?.response?.base ?? 0;
      base = reactionBase + wm + (response * 2);
      dice = 1 + response;
      modeNote = `<div class="sr-roll-meta" style="color:var(--sr-accent)">💻 VR-Hot Init — REA ${reactionBase} + Response ${response}×2</div>`;
    } else if (useMatrixJacked) {
      // TRM / AR / VR-Cold: the character's OWN meat-world Initiative — MDF p.10: "rely on their
      // meat world Initiative; cannot benefit from Response". ⚠ The dice were forced to 1 until
      // TODO 119's audit; the book excludes Response, not the character's own initiative dice, so
      // wired reflexes were being stripped from every decker who was not in VR-Hot.
      // ⚠ This is DECKING, so Enhanced Articulation's +1 Reaction does not apply (M&M p.66).
      // Wired reflexes DO — the exclusion is specific to that bonus, not to cyberware at
      // large, which is why this uses the corrected Reaction rather than reaction.base.
      base = (d.reactionNoRigDeck ?? 0) + (this.system.woundMod ?? 0);
      dice = Math.max(1, d.initiativeDice ?? 1);
      modeNote = `<div class="sr-roll-meta" style="color:var(--sr-accent)">🔌 Matrix Init (${matrixMode})</div>`;
    } else {
      base = d.initiative     ?? 0;
      dice = d.initiativeDice ?? 1;
      modeNote = '';
    }

    const woundMod = this.system.woundMod ?? 0;
    const woundNote = (woundMod < 0 && !useAstral && !useMatrixHot)
      ? `<div class="sr-roll-meta" style="color:var(--sr-amber)">Wound −${-woundMod}: reaction ${base - woundMod} → ${base} base</div>`
      : '';

    // ⚖ Edges and Flaws on the Initiative score (TODO 436, the maintainer 2026-12-20: applied to the roll): Simsense Vertigo's -1 while Active
    // is part of the formula (SRComp p.25); Combat Paralysis OFFERS the minimum on the first roll of a combat (SRComp p.22).
    const efRows = EdgesFlaws.rows(this.items);
    const vertigo = EdgesFlaws.initiativeMod(efRows);
    let efNote = '';
    if (vertigo.value) { base += vertigo.value; efNote = `<div class="sr-roll-meta" style="color:var(--sr-amber)">⚖ ${vertigo.note} → ${base} base</div>`; }
    const para = EdgesFlaws.paralysisMinimum({ rows: efRows, first: !!options.firstOfCombat, base, dice });
    let takeMinimum = false;
    if (para.offer && !physical) {
      takeMinimum = !!(await foundry.applications.api.DialogV2.confirm({
        window: { title: `Combat Paralysis — ${this.name}` },
        content: `<p>${foundry.utils.escapeHTML(this.name)} freezes up on the first Initiative roll of this combat: the result is the lowest the dice allow (every die a 1), <strong>${para.score}</strong> (SRComp p.22).</p><p>Take the minimum? (No rolls the dice normally.)</p>`,
      }));
    }

    let score;
    let cardContent;

    if (physical) {
      const entered = await SR3EActor.promptInitiative(this.name, base, dice);
      if (entered === null) return null;
      score = entered;
      cardContent = `
        <div class="sr-roll-card">
          <div class="sr-roll-header">⚡ Initiative — ${this.name}</div>
          <div class="sr-roll-meta">${base} base + ${dice}d6</div>
          ${woundNote}
          ${modeNote}
          ${efNote}
          <div class="sr-roll-dice"><span class="sr-die sr-hit" title="Physical dice">📋 ${score}</span></div>
          <div class="sr-roll-result">Score: <strong>${score}</strong></div>
        </div>`;
    } else {
      const rolls = takeMinimum ? para.dice : Array.from({ length: dice }, () => Math.floor(Math.random() * 6) + 1);
      const initiativeRoll = rolls.reduce((sum, r) => sum + r, 0);
      score = base + initiativeRoll;
      if (takeMinimum) efNote += `<div class="sr-roll-meta" style="color:var(--sr-amber)">🥶 Combat Paralysis: the minimum the dice allow (SRComp p.22)</div>`;
      const diceHtml = rolls.map(r =>
        `<span class="sr-die ${r === 6 ? 'sr-hit' : ''}" title="${r}">${r}</span>`
      ).join('');
      cardContent = `
        <div class="sr-roll-card">
          <div class="sr-roll-header">⚡ Initiative — ${this.name}</div>
          <div class="sr-roll-meta">${base} base + ${dice}d6</div>
          ${woundNote}
          ${modeNote}
          ${efNote}
          <div class="sr-roll-dice">${diceHtml}</div>
          <div class="sr-roll-result">
            Score: <strong>${score}</strong>
            <span style="font-size:11px;color:var(--sr-muted)">(${base} + ${initiativeRoll})</span>
          </div>
        </div>`;
    }

    await ChatMessage.create({
      speaker: ChatMessage.getSpeaker({ actor: this }),
      content: cardContent,
      style: CONST.CHAT_MESSAGE_STYLES.ROLL,
    });

    return score;
  }

  /**
   * Dispel a spell: roll Sorcery vs TN=Force, report successes vs original cast hits,
   * then post a drain card for the dispeller.
   */
  async rollDispel() {
    const magicBase = this.system.attributes?.magic?.base ?? 0;
    if (magicBase <= 0) {
      ui.notifications.warn(`${this.name} is not Awakened (Magic attribute is 0).`);
      return null;
    }

    // Find Sorcery skill and check Dispelling specialisation
    const sorcerySkill  = this.items.find(i => i.type === 'skill' && /sorcery/i.test(i.name));
    const sorceryRating = sorcerySkill?.system?.rating ?? 0;
    const specBonus     = SkillRules.specBonus(sorcerySkill?.system, /dispel/i);
    const hasDispelSpec = specBonus > 0;

    // Dialog: gather spell info
    let force = null, originalSuccesses = null, drainCode = '', dispelCategory = '', cancelled = true;
    await foundry.applications.api.DialogV2.wait({
      window: { title: `${this.name} — Dispel Spell` },
      content: `
        <p>Enter the details of the spell you are dispelling.</p>
        <div style="font-size:12px;margin-bottom:8px">
          Sorcery dice:
          <strong>${hasDispelSpec
            ? `${sorceryRating} <span style="color:var(--sr-accent)">(${sorceryRating + specBonus})</span> — Dispelling spec`
            : (sorceryRating || '(none)')
          }</strong>
        </div>
        <div style="display:grid;grid-template-columns:auto 1fr;align-items:center;gap:8px 12px">
          <label>Force:</label>
          <input type="number" id="dispel-force" value="4" min="1" max="99" style="width:70px"/>
          <label>Original Successes:</label>
          <input type="number" id="dispel-orig" value="1" min="0" max="99" style="width:70px"/>
          <label>Drain Code:</label>
          <input type="text" id="dispel-drain" value="" placeholder="e.g. (F/2)S" style="width:120px"/>
          <label>Spell category:</label>
          <select id="dispel-cat" style="width:150px"><option value="">(not stated)</option>${['Combat', 'Detection', 'Health', 'Illusion', 'Manipulation', 'Control', 'Elemental', 'Telekinetic', 'Transformation'].map(c => `<option value="${c}">${c}</option>`).join('')}</select>
        </div>
        <div style="font-size:11px;color:var(--sr-muted);margin-top:4px">A spell category focus adds its Force in dice to Dispelling a spell of its category (SR3 p.190); a specific spell focus cannot.</div>
      `,
      buttons: [
        {
          label: 'Roll Dispel',
          action: 'confirm',
          default: true,
          callback: (_e, _b, dialog) => {
            cancelled           = false;
            force               = Math.max(1, parseInt(dialog.element.querySelector('#dispel-force')?.value) || 1);
            originalSuccesses   = Math.max(0, parseInt(dialog.element.querySelector('#dispel-orig')?.value) || 0);
            drainCode           = dialog.element.querySelector('#dispel-drain')?.value?.trim() ?? '';
            dispelCategory      = dialog.element.querySelector('#dispel-cat')?.value ?? '';
          }
        },
        { label: 'Cancel', action: 'cancel' },
      ],
    });
    if (cancelled || force === null) return null;

    const sorceryDice = Math.max(0, sorceryRating + specBonus);

    const spBase    = SR3EActor.spellPoolFor(this.system.attributes ?? {}) ?? 0;   // F5
    const spTotal   = spBase + (this.system.spellPoolMod ?? 0);
    const spSpent   = this.system.spellPoolSpent ?? 0;
    const availSpell = Math.max(0, spTotal - spSpent);
    const maxSpell   = SpellPoolCap.sorceryTest(availSpell, sorceryDice);   // SR3 p.180

    let spellDice = 0;
    if (maxSpell > 0) {
      spellDice = null;   // Esc and ✕ stop the dispel; Skip rolls it without the pool
      await foundry.applications.api.DialogV2.wait({
        window: { title: `${this.name} — Spell Pool (Dispel)` },
        content: `
          <p>Allocate Spell Pool dice to the dispel roll.</p>
          <p style="font-size:11px;color:var(--sr-muted)">Available: <strong>${maxSpell}</strong> dice (0 = none)</p>
          <p style="font-size:11px;color:var(--sr-muted)">${SpellPoolCap.note(availSpell, sorceryDice)}</p>
          <input type="number" id="dispel-spell-dice" min="0" max="${maxSpell}" value="0" style="width:80px"/>
        `,
        buttons: [
          {
            label: 'Confirm',
            action: 'confirm',
            default: true,
            callback: (_e, _b, dialog) => {
              spellDice = Math.min(maxSpell, Math.max(0, parseInt(dialog.element.querySelector('#dispel-spell-dice')?.value) || 0));
            }
          },
          { label: 'Skip', action: 'skip', callback: () => { spellDice = 0; } },
          { label: 'Cancel', action: 'cancel' },
        ],
      });
      if (spellDice === null) return null;   // cancelled — nothing spent yet
      // Roll the grant, not the request — see tests/pool-spend.test.mjs.
      const dispelSpent = spellDice > 0 ? await this.spendSpellPool(spellDice) : 0;
      if (dispelSpent !== spellDice) {
        ui.notifications.warn(`${this.name}: only ${dispelSpent} of ${spellDice} Spell Pool dice were available.`);
      }
      spellDice = dispelSpent;
    }

    // A spell category focus adds dice to Dispelling a spell of its category (SR3 p.190) — asked, spent on the item.
    const dispelFocus = await game.sr3e.SR3EFoci.promptDice(this, { test: { kind: 'dispel', spell: { name: '', category: dispelCategory } } });
    const pool = Math.max(1, sorceryDice + spellDice + dispelFocus.dice);
    // Remaining spell pool for drain resist (spent is now updated)
    const spellPoolForDrain = Math.max(0, spTotal - (this.system.spellPoolSpent ?? 0));

    const sorceryLabel = hasDispelSpec
      ? `Sorcery ${sorceryRating} (${sorceryRating + specBonus}) — Dispelling`
      : `Sorcery ${sorceryRating}`;
    const label = `✦ ${this.name} — Dispel [F${force}] ${sorceryLabel}${dispelFocus.dice ? ` + ${dispelFocus.parts.join(', ')}` : ''}`;

    // Drain is Physical if Force > the Magic ATTRIBUTE — the effective one, as casting reads it (F5)
    const drainIsPhysical = SR3EActor.drainIsPhysical(force, this.system.attributes, { focusMagic: game.sr3e.SR3EFoci.powerMagic(this) });

    return this.rollPool(pool, force, label, {
      isDispelRoll:  true,
      dispelContext: {
        actorId:          actorRef(this),
        force,
        originalSuccesses,
        drainCode,
        drainIsPhysical,
        sorceryRating,
        spellPoolForDrain,
      },
    });
  }

  // ---------------------------------------------------------------------------
  // BANISHING
  // ---------------------------------------------------------------------------

  async rollBanish() {
    const magicBase = this.system.attributes?.magic?.base ?? 0;
    if (magicBase <= 0) {
      ui.notifications.warn(`${this.name} is not Awakened (Magic attribute is 0).`);
      return null;
    }

    // Find spirits in the active combat tracker
    const spiritCombatants = (game.combat?.combatants ?? [])
      .map(c => c.actor)
      // A flesh-form insect spirit cannot be banished (MitS p.128), so it is not offered.
      .filter(a => a && game.sr3e.SR3ESpiritSummoning._spiritFlag(a, 'isSpirit')
        && game.sr3e.SR3ESpiritSummoning._spiritFlag(a, 'insectForm') !== 'flesh');
    if (!spiritCombatants.length) {
      ui.notifications.warn('No banishable spirits found in the active combat tracker (flesh-form insect spirits cannot be banished).');
      return null;
    }

    // Spirit selection (auto-pick if only one)
    let spirit = spiritCombatants.length === 1 ? spiritCombatants[0] : null;
    if (!spirit) {
      const opts = spiritCombatants
        .map(s => `<option value="${actorRef(s)}">${s.name} [F${game.sr3e.SR3ESpiritSummoning._spiritFlag(s, 'force') ?? '?'}]</option>`)
        .join('');
      let cancelled = true;
      let spiritId = '';
      await foundry.applications.api.DialogV2.wait({
        window: { title: `${this.name} — Banish Spirit` },
        content: `<p>Select the spirit to banish:</p><select id="ban-spirit" style="width:100%">${opts}</select>`,
        buttons: [
          { label: 'Select', action: 'ok', default: true,
            callback: (_e, _b, dialog) => { cancelled = false; spiritId = dialog.element.querySelector('#ban-spirit')?.value; } },
          { label: 'Cancel', action: 'cancel' },
        ],
      });
      if (cancelled) return null;
      spirit = actorFrom(spiritId);
      if (!spirit) return null;
    }

    // A true-form insect spirit counts its Force doubled for banishing (MitS p.128).
    const rawForce     = game.sr3e.SR3ESpiritSummoning._spiritFlag(spirit, 'force') ?? 4;
    const doubled      = game.sr3e.SR3ESpiritSummoning._spiritFlag(spirit, 'spiritType') === 'insect';
    const spiritForce  = doubled ? InsectSpirits.banishForce(rawForce, game.sr3e.SR3ESpiritSummoning._spiritFlag(spirit, 'banishLeft')) : rawForce;
    const isSummoner   = game.sr3e.SR3ESpiritSummoning._spiritFlag(spirit, 'conjurerId') === this.id;
    const tempLoss     = SR3EActor.tempMagicLoss(this);
    // The spirit resists against the banisher's Magic ATTRIBUTE — the effective one (F5), which
    // already lacks anything a spirit has taken off it.
    const effectiveMagic = Math.max(1, SR3EActor.skillMagic(this.system.attributes));

    // Conjuring skill
    const conjSkill   = this.items.find(i => i.type === 'skill' && /conjuring/i.test(i.name));
    const conjRating  = conjSkill?.system?.rating ?? 0;
    const charisma    = this.system.attributes?.charisma?.base ?? 0;

    // Build dialog
    const poolPreview = conjRating + (isSummoner ? charisma : 0);
    let cancelled = true, conjDice = conjRating, chaDice = isSummoner ? charisma : 0;
    await foundry.applications.api.DialogV2.wait({
      window: { title: `${this.name} — Banish ${spirit.name}` },
      content: `
        <p style="font-size:12px;color:var(--sr-muted);margin-bottom:8px">
          Banishing: Conjuring vs TN = Force (${spiritForce}). Spirit resists with Force vs TN = your Magic (${effectiveMagic}${tempLoss > 0 ? `, reduced by ${tempLoss} for now` : ''}).
        </p>
        <div style="display:grid;grid-template-columns:auto 1fr;align-items:center;gap:6px 12px">
          <label>Conjuring dice:</label>
          <input type="number" id="ban-conj" value="${conjRating}" min="0" max="99" style="width:70px"/>
          ${isSummoner ? `
          <label>Charisma dice (you are the summoner):</label>
          <input type="number" id="ban-cha" value="${charisma}" min="0" max="99" style="width:70px"/>` : ''}
        </div>`,
      buttons: [
        { label: 'Roll Banish', action: 'ok', default: true,
          callback: (_e, _b, dialog) => {
            cancelled = false;
            conjDice  = Math.max(0, parseInt(dialog.element.querySelector('#ban-conj')?.value) || 0);
            chaDice   = isSummoner ? Math.max(0, parseInt(dialog.element.querySelector('#ban-cha')?.value) || 0) : 0;
          } },
        { label: 'Cancel', action: 'cancel' },
      ],
    });
    if (cancelled) return null;

    // A spirit focus (or a power focus) adds dice to controlling and banishing that type of spirit (SR3 p.190) — a Conjuring Test.
    const spiritKey  = game.sr3e.SR3ESpiritSummoning._spiritFlag(spirit, 'spiritTypeKey') ?? '';
    const banishFocus = await game.sr3e.SR3EFoci.promptDice(this, { test: { kind: 'conjuring',
      spirit: { typeKey: spiritKey, label: game.sr3e.SR3ESpiritSummoning.TYPES?.[spiritKey]?.label ?? spirit.name } } });
    const pool  = Math.max(1, conjDice + chaDice + banishFocus.dice);
    const parts = [`Conjuring ${conjDice}`];
    if (chaDice > 0) parts.push(`CHA ${chaDice} (summoner bonus)`);
    if (banishFocus.dice > 0) parts.push(...banishFocus.parts);
    const label = `🌀 ${this.name} — Banish ${spirit.name} [F${spiritForce}] — ${parts.join(' + ')}`;

    return this.rollPool(pool, spiritForce, label, {
      isBanishingRoll: true,
      banishContext: {
        banisherActorId: actorRef(this),
        spiritActorId:   actorRef(spirit),
        spiritLabel:     spirit.name,
        spiritForce,
        doubled,
        effectiveMagic,
        isSummoner,
      },
    });
  }

  // ---------------------------------------------------------------------------
  // ASTRAL COMBAT
  // ---------------------------------------------------------------------------

  async rollAstralCombat(options = {}) {
    const magicBase = this.system.attributes?.magic?.base ?? 0;
    if (magicBase <= 0) {
      ui.notifications.warn(`${this.name} is not Awakened and cannot initiate astral combat.`);
      return null;
    }

    const _getAstralInfo = (actor) => {
      // p.174: a projector adds the Astral Combat Pool; a perceiving / dual being adds the Combat Pool.
      const poolRule   = SR3EActor.astralAttackPool({ astralMode: actor.system.astralMode ?? '', derived: actor.system.derived });
      const astralPool = poolRule.available;
      const poolKind   = poolRule.kind;
      // The initiate's own pool (MitS p.58) — usable on Astral Combat "even when Sorcery is used"; 0 for a non-initiate.
      const initiatePool = actor.system.derived?.availableInitiatePool ?? 0;

      // Damage: the Astral Damage Codes Table (p.176) — see astralDamageCode.
      const weaponFocus = actor.items.find(i =>
        i.type === 'melee' && (i.system.isFocus ?? false) && (i.system.focusActive ?? false)
      );
      const spirits = game.sr3e.SR3ESpiritSummoning;
      const isSpirit = !!spirits?._spiritFlag(actor, 'isSpirit');
      const astralMode = actor.system.astralMode ?? '';
      const dmg = SR3EActor.astralDamageCode({
        astralMode,
        attributes: actor.system.attributes,
        weaponFocus: weaponFocus
          ? SR3EItem.parseDamageCode(weaponFocus.system.damage ?? '', AstralCombat.focusReader(actor, astralMode))
          : null,
        spiritForce: isSpirit ? spirits._spiritFlag(actor, 'force') : null,
      });
      const rawDamage = dmg.code;

      // Armed: the Armed Combat skill matching the focus's weapon category, resolved as in physical melee.
      // Unarmed: Unarmed Combat or a Martial Art. Either way Sorcery may be used instead (p.174).
      const weapon = weaponFocus ? SR3EItem._buildMeleePoolInfo(actor, weaponFocus) : null;
      const unarmedCandidates = actor.items.filter(i =>
        i.type === 'skill' && (i.name === 'Unarmed Combat' || /^MA:/i.test(i.name))
      );
      const bestUnarmed = unarmedCandidates.length
        ? unarmedCandidates.reduce((best, s) => (s.system.rating ?? 0) > (best.system.rating ?? 0) ? s : best)
        : null;

      const sorcery = actor.items.find(i => i.type === 'skill' && i.name.toLowerCase() === 'sorcery');
      let sorceryChoice = null;
      if (sorcery) {
        const rating  = (sorcery.system.rating ?? sorcery.system.skillRating ?? 1)
          + SR3EItem._skillBonusDice(actor, sorcery);
        const specDice = SkillRules.specBonus(sorcery.system, /^astral combat$/i);
        sorceryChoice = { name: specDice ? 'Sorcery (Astral Combat spec)' : 'Sorcery', dice: rating + specDice };
      }

      const choice = AstralCombat.skill({
        spiritForce: isSpirit ? spirits._spiritFlag(actor, 'force') : null,
        astralForm: astralMode === 'astral',
        weapon,
        unarmed: bestUnarmed ? { name: bestUnarmed.name, dice: bestUnarmed.system.rating ?? 0 } : null,
        sorcery: sorceryChoice,
        defaultDice: actor.system.attributes?.[AstralCombat.strengthAttr(astralMode)]?.base,
      });
      return {
        ...choice,
        defaultTnMod: 0,
        rawDamage,
        astralPool: choice.isDefault ? 0 : astralPool,
        poolKind,
        initiatePool: choice.isDefault ? 0 : initiatePool,
      };
    };

    const atkInfo     = _getAstralInfo(this);
    const targetActor = await SR3EItem._promptTarget(this);
    if (!targetActor) return null;

    const defInfo = _getAstralInfo(targetActor);

    // SR3 Default Table — either side may lack a usable skill. Prompt each defaulter (attacker first).
    const _applyAstralDefault = async (info, dActor, who) => {
      if (!info.isDefault) return true;
      const def = await SR3EItem.promptDefaultChoice(dActor, {
        linkedAttr: AstralCombat.strengthAttr(dActor.system.astralMode ?? ''),
        title:      `Defaulting — ${dActor.name} (${who})`,
        message:    `${dActor.name} has no <strong>Unarmed Combat</strong> or <strong>Sorcery</strong> skill — choose how to default:`,
      });
      if (!def) return false;   // cancelled
      info.skillDice    = def.pool;
      info.skillName    = def.label;
      info.defaultTnMod = def.tnMod;
      info.astralPool   = Math.min(SR3EActor.astralAttackPool({
        astralMode: dActor.system.astralMode ?? '', derived: dActor.system.derived }).available, def.poolCap);
      info.initiatePool = Math.min(dActor.system.derived?.availableInitiatePool ?? 0, def.poolCap);
      return true;
    };
    if (!await _applyAstralDefault(atkInfo, this, 'attacker'))         return null;
    if (!await _applyAstralDefault(defInfo, targetActor, 'defender'))  return null;

    // Defaulting, plus each fighter's own wounds — astral combat uses the melee rules (p.174), and
    // the Melee Modifiers Table carries "Character is wounded" (F3).
    // Sustained spells too — "all tests" (p.178).
    const atkTN = 4 + (atkInfo.defaultTnMod ?? 0) + SR3EActor.woundTN(this) + SR3EActor.standingTN(this);
    const defTN = 4 + (defInfo.defaultTnMod ?? 0) + SR3EActor.woundTN(targetActor) + SR3EActor.standingTN(targetActor);

    await SR3EActor.postAstralCard({
      attackerActorId: actorRef(this),
      defenderActorId: actorRef(targetActor),
      atkSkillName:    atkInfo.skillName,
      atkSkillDice:    atkInfo.skillDice,
      atkIsDefault:    atkInfo.isDefault,
      atkAstralPool:   atkInfo.astralPool,   // the dice offered — of the pool named by atkPoolKind
      atkPoolKind:     atkInfo.poolKind,
      atkInitiatePool: atkInfo.initiatePool ?? 0,
      atkRawDamage:    atkInfo.rawDamage,
      atkTN,
      defSkillName:    defInfo.skillName,
      defSkillDice:    defInfo.skillDice,
      defIsDefault:    defInfo.isDefault,
      defAstralPool:   defInfo.astralPool,
      defPoolKind:     defInfo.poolKind,
      defInitiatePool: defInfo.initiatePool ?? 0,
      defRawDamage:    defInfo.rawDamage,
      defTN,
    });
  }

  static async postAstralCard(ctx) {
    const atk = actorFrom(ctx.attackerActorId);
    const def = actorFrom(ctx.defenderActorId);
    if (!atk || !def) return;

    const payload = JSON.stringify(ctx).replace(/'/g, '&#39;');

    const _corner = (name, skillName, skillDice, isDefault, rawDamage, astralPool, tn, poolClass, tnClass, dmgClass, role, owner, initiatePool, initiateClass, poolKind) => `
      <div class="sr-melee-corner sr-astral-corner"
           data-corner-role="${role}" data-corner-owner="${owner ?? ''}" data-corner-label="${name}">
        <div class="sr-melee-name">${name}</div>
        <div class="sr-astral-skill-line">
          ${isDefault
            ? `<span style="color:var(--sr-amber)">${skillName} (${skillDice})</span>`
            : `${skillName} (${skillDice})`}
        </div>
        <div class="sr-astral-field-row">
          <label class="sr-astral-field-label" title="Astral Damage Codes Table, SR3 p.176 - editable">Damage</label>
          <input type="text" class="${dmgClass} sr-astral-input" value="${rawDamage}" style="width:60px"/>
        </div>
        <div class="sr-astral-field-row">
          <span class="sr-astral-field-label">Skill dice</span>
          <strong class="sr-astral-field-value">${skillDice}</strong>
        </div>
        <div class="sr-astral-field-row">
          <label class="sr-astral-field-label">+ ${poolKind === 'combat' ? 'Combat Pool' : 'Astral Combat Pool'} </label> ${PoolBadge.html(astralPool, poolKind === 'combat' ? 'Combat Pool' : 'Astral Combat Pool')}
          <input type="number" class="${poolClass} sr-astral-input" value="0" min="0" max="${astralPool}"/>
        </div>
        ${initiatePool > 0 ? `
        <div class="sr-astral-field-row">
          <label class="sr-astral-field-label" title="The initiate's own pool, grade dice (Magic in the Shadows p.58) — usable on Astral Combat even when Sorcery is used">+ Initiate Astral Pool (avail. ${initiatePool})</label>
          <input type="number" class="${initiateClass} sr-astral-input" value="0" min="0" max="${initiatePool}"/>
        </div>` : ''}
        <div class="sr-astral-field-row">
          <label class="sr-astral-field-label">TN</label>
          <input type="number" class="${tnClass} sr-astral-input" value="${tn}" min="2" max="30"/>
        </div>
      </div>`;

    await ChatMessage.create({
      speaker: { alias: 'Astral Combat' },
      content: `
        <div class="sr-roll-card sr-melee-card" data-twocorner="astral">
          <div class="sr-roll-header">✦ ASTRAL COMBAT — ${atk.name} vs ${def.name}</div>
          <div class="sr-melee-boxing">
            ${_corner(atk.name, ctx.atkSkillName, ctx.atkSkillDice, ctx.atkIsDefault, ctx.atkRawDamage,
                      ctx.atkAstralPool, ctx.atkTN, 'sr-astral-atk-pool', 'sr-astral-atk-tn', 'sr-astral-atk-damage',
                      'attacker', ctx.attackerActorId, ctx.atkInitiatePool ?? 0, 'sr-astral-atk-ipool', ctx.atkPoolKind)}
            <div class="sr-melee-vs">VS</div>
            ${_corner(def.name, ctx.defSkillName, ctx.defSkillDice, ctx.defIsDefault, ctx.defRawDamage,
                      ctx.defAstralPool, ctx.defTN, 'sr-astral-def-pool', 'sr-astral-def-tn', 'sr-astral-def-damage',
                      'defender', ctx.defenderActorId, ctx.defInitiatePool ?? 0, 'sr-astral-def-ipool', ctx.defPoolKind)}
          </div>
          <div style="margin:8px 0 4px;font-size:11px;color:var(--sr-muted)">
            <label style="display:flex;align-items:center;gap:6px">
              <input type="checkbox" class="sr-astral-physical-dmg"/>
              Physical Damage (unchecked = Stun)
            </label>
          </div>
          ${SR3EActor.cornerActions(payload, [
            { role: 'attacker', label: atk.name, owner: ctx.attackerActorId },
            { role: 'defender', label: def.name, owner: ctx.defenderActorId },
          ])}
        </div>`,
      style: CONST.CHAT_MESSAGE_STYLES.ROLL,
    });
  }

  static async handleAstralRoll(btn, shiftKey = false) {
    const physicalDice = SR3EActor.physicalMode(shiftKey);
    const ctx  = JSON.parse(btn.dataset.payload);
    const card = btn.closest('.sr-melee-card');

    btn.disabled    = true;
    btn.textContent = '⏳ Rolling…';

    // Each side's own submission first, this card's DOM only as a fallback (TODO 24).
    const sub = SR3EActor.meleeSubmissions(btn);
    const f   = (role, cls) => SR3EActor.cornerField(sub, role, cls, card);

    const atkAstralPool = parseInt(f('attacker', 'sr-astral-atk-pool')) || 0;
    const defAstralPool = parseInt(f('defender', 'sr-astral-def-pool')) || 0;
    // ✦ The initiate's own pool (MitS p.58) — a second, separate pool; absent from the corner unless an initiate.
    const atkInitiateWant = parseInt(f('attacker', 'sr-astral-atk-ipool')) || 0;
    const defInitiateWant = parseInt(f('defender', 'sr-astral-def-ipool')) || 0;
    let atkPool         = Math.max(1, (ctx.atkSkillDice ?? 1) + atkAstralPool);
    let defPool         = Math.max(1, (ctx.defSkillDice ?? 1) + defAstralPool);
    const atkTN         = SR3EActor.cornerTN(f('attacker', 'sr-astral-atk-tn'), ctx.atkTN);
    const defTN         = SR3EActor.cornerTN(f('defender', 'sr-astral-def-tn'), ctx.defTN);
    const atkRawDamage  = String(f('attacker', 'sr-astral-atk-damage') ?? '').trim() || ctx.atkRawDamage;
    const defRawDamage  = String(f('defender', 'sr-astral-def-damage') ?? '').trim() || ctx.defRawDamage;
    const isPhysical    = card.querySelector('.sr-astral-physical-dmg')?.checked ?? false;

    const atkActor = actorFrom(ctx.attackerActorId);
    const defActor = actorFrom(ctx.defenderActorId);
    // Same rule as melee — astral combat "uses the same rules as Melee Combat" (p.174), so
    // the pool grant is what gets rolled, not the request. See handleMeleeRoll.
    // Each corner charges the pool it was offered (p.174): Astral Combat Pool for a projector, Combat Pool for a dual being.
    // Older cards carry no kind — they were all Astral Combat Pool.
    const _chargeAstral = (actor, kind, n) => !(n > 0 && actor) ? 0
      : kind === 'combat' ? actor.spendCombatPool(n) : actor.spendAstralPool(n);
    const _poolName = kind => kind === 'combat' ? 'Combat Pool' : 'Astral Combat Pool';
    const atkAstralSpent = await _chargeAstral(atkActor, ctx.atkPoolKind, atkAstralPool);
    const defAstralSpent = await _chargeAstral(defActor, ctx.defPoolKind, defAstralPool);
    if (atkAstralSpent !== atkAstralPool) {
      ui.notifications.warn(`${atkActor?.name ?? 'Attacker'}: only ${atkAstralSpent} of ${atkAstralPool} ${_poolName(ctx.atkPoolKind)} dice were available.`);
    }
    if (defAstralSpent !== defAstralPool) {
      ui.notifications.warn(`${defActor?.name ?? 'Defender'}: only ${defAstralSpent} of ${defAstralPool} ${_poolName(ctx.defPoolKind)} dice were available.`);
    }
    atkPool = Math.max(1, (ctx.atkSkillDice ?? 1) + atkAstralSpent);
    defPool = Math.max(1, (ctx.defSkillDice ?? 1) + defAstralSpent);

    // Charge the initiate pool; what is rolled is what it GRANTED (the spend clamps on the GM).
    const atkInitSpent = (atkInitiateWant > 0 && atkActor) ? await atkActor.spendInitiatePool(atkInitiateWant) : 0;
    const defInitSpent = (defInitiateWant > 0 && defActor) ? await defActor.spendInitiatePool(defInitiateWant) : 0;
    const paid = [[atkActor, ctx.atkPoolKind === 'combat' ? 'combat' : 'astral', atkAstralSpent], [defActor, ctx.defPoolKind === 'combat' ? 'combat' : 'astral', defAstralSpent],
      [atkActor, 'initiate', atkInitSpent], [defActor, 'initiate', defInitSpent]];
    if (atkInitSpent !== atkInitiateWant) {
      ui.notifications.warn(`${atkActor?.name ?? 'Attacker'}: only ${atkInitSpent} of ${atkInitiateWant} Initiate Astral Pool dice were available.`);
    }
    if (defInitSpent !== defInitiateWant) {
      ui.notifications.warn(`${defActor?.name ?? 'Defender'}: only ${defInitSpent} of ${defInitiateWant} Initiate Astral Pool dice were available.`);
    }
    atkPool += atkInitSpent;
    defPool += defInitSpent;

    const atk = actorFrom(ctx.attackerActorId);
    const def = actorFrom(ctx.defenderActorId);
    if (!atk || !def) return;

    const atkRoll = await SR3EActor.firstDice(atk, atkPool, atkTN, { physical: physicalDice, label: `✦ ${atk.name} — Astral Combat` });
    if (!atkRoll) return false;
    const defRoll = await SR3EActor.firstDice(def, defPool, defTN, { physical: physicalDice, label: `✦ ${def.name} — Astral Combat` });
    if (!defRoll) return false;
    const { dice: atkDice, ones: atkOnes, glitch: atkGlitch } = atkRoll;
    const { dice: defDice, ones: defOnes, glitch: defGlitch } = defRoll;

    const astralCtx = { ...ctx, atkPool, atkTN, defPool, defTN, atkRawDamage, defRawDamage, isPhysical };
    // F4 — at TN 7+ the result waits for both sides' explosions.
    const opposed = await SR3EActor._openOpposed('astral', astralCtx, atkDice, defDice,
      { atkName: atk.name, defName: def.name, physicalDice });

    await atk._postWaveCard({
      actorId: actorRef(atk), label: `✦ ${atk.name} — Astral Combat`,
      tn: atkTN, pool: atkPool, wave: 0,
      dice: atkDice, ones: atkOnes, glitch: atkGlitch,
      physicalDice, physicalSuccesses: physicalDice ? atkDice.filter(d => d.success).length : undefined,
      isWeaponRoll: false, isMeleeAtk: true, meleeCtx: astralCtx,
      opposed: opposed?.atk ?? null,
    });

    await def._postWaveCard({
      actorId: actorRef(def), label: `✦ ${def.name} — Astral Combat`,
      tn: defTN, pool: defPool, wave: 0,
      dice: defDice, ones: defOnes, glitch: defGlitch,
      physicalDice, physicalSuccesses: physicalDice ? defDice.filter(d => d.success).length : undefined,
      isWeaponRoll: false, isMeleeDef: true, meleeCtx: astralCtx,
      opposed: opposed?.def ?? null,
    });

    if (!opposed) await SR3EActor._postAstralResult(astralCtx, atkDice, defDice);
  }

  static async _postAstralResult(ctx, atkDice, defDice) {
    const atkSuccesses = atkDice.filter(d => d.success).length;
    const defSuccesses = defDice.filter(d => d.success).length;
    // "Astral combat uses the same rules as Melee Combat" (p.174): a tie goes to the attacker (p.122),
    // at base damage.
    const { winnerIsAtk, net, tie } = SR3EActor.meleeOutcome(atkSuccesses, defSuccesses);

    const atk = actorFrom(ctx.attackerActorId);
    const def = actorFrom(ctx.defenderActorId);

    const winner      = winnerIsAtk ? atk : def;
    const loser       = winnerIsAtk ? def : atk;
    const winnerName  = winner?.name ?? 'Winner';
    const loserName   = loser?.name  ?? 'Loser';

    const winnerCha    = winner?.system?.attributes?.charisma?.base ?? 1;
    const isStun       = !(ctx.isPhysical ?? false);
    const winnerRaw    = winnerIsAtk ? (ctx.atkRawDamage || `${winnerCha}M`) : (ctx.defRawDamage || `${winnerCha}M`);
    const baseDamage   = SR3EItem.parseDamageCode(winnerRaw, winner) ?? { power: winnerCha, level: 'M', isStun: false };
    // "Astral combat uses the same rules as Melee Combat" (SR3 p.174), so the p.122
    // melee exception applies: past Deadly, leftover successes raise Power.
    const staged       = SR3EItem.stageDamage(baseDamage, net, { meleeRules: true });
    const finalIsStun  = isStun ?? staged.isStun;
    const trackLabel   = finalIsStun ? 'Stun' : 'Physical';

    const stagingHtml = `<div class="sr-staging-result">📊 ${winnerRaw} + ${net} net hit${net !== 1 ? 's' : ''} → <strong>${staged.power}${staged.level} ${trackLabel}</strong></div>`;

    const soakPayload = JSON.stringify({
      actorId:         actorRef(loser),
      attackerActorId: actorRef(winner),
      winnerCha,
      stagedPower:     staged.power,
      stagedLevel:     staged.level,
      isStun:          finalIsStun,
    }).replace(/'/g, '&#39;');

    const soakBtn = `
        <div class="sr-soak-action">
          <button class="sr-astral-soak-btn" data-payload='${soakPayload}'>
            🛡 ${loserName}: Resist Damage (Astral)
          </button>
        </div>`;

    const resultHtml = `
        <div class="sr-melee-result sr-melee-win">
          ✦ ${tie ? `Tie — goes to the attacker, ${winnerName}` : `${winnerName} wins!`} ${atkSuccesses} vs ${defSuccesses} (net ${net})
        </div>
        ${stagingHtml}
        ${soakBtn}`;

    await ChatMessage.create({
      speaker: { alias: 'Astral Result' },
      content: `
        <div class="sr-roll-card sr-melee-card">
          <div class="sr-roll-header">✦ ${atk?.name ?? ''} vs ${def?.name ?? ''} — Astral Result</div>
          ${resultHtml}
        </div>`,
      style: CONST.CHAT_MESSAGE_STYLES.ROLL,
    });
  }

  /**
   * The astral Damage Resistance TN · *SR3 p.170, p.172, p.175* — rules-check 0.6.0, Finding 5.
   *
   * > "Mystic Armor also protects against damage done in astral combat (p. 174)."  — p.170
   * > "Dual beings with natural physical armor gain the benefits of their armor in astral combat;
   * > the Power of the attack is reduced by the target's natural armor. Physical armor worn by a
   * > character has no effect in astral combat."  — p.175
   *
   * So the TN is the attack's Power less Mystic Armor, floored at 2 (p.112). ⚠ **Mystic Armor
   * only** — worn armour has no effect here, which is why this card never read `armorRatings`. The
   * ordinary soak card added Mystic Armor from the start; this one, the place p.170 names, never did.
   * ⚠ A troll's "natural armor" (p.172) is SR3's Dermal Armor, **+1 Body** (p.56) — already in Body,
   * so it is not a second deduction here.
   * ⚠ **Natural armour as a rating** (a critter's Armor power) has no other home, so it is the stored
   * `system.naturalArmor` (TODO 177), deducted like Mystic Armor — **for a dual being only**; the card
   * passes 0 for an astral being, since p.175 grants it to "Dual beings with natural physical armor".
   */
  static astralSoakTN({ power = 0, mysticArmor = 0, naturalArmor = 0 } = {}) {
    return Math.max(2, (Number(power) || 0) - Math.max(0, Number(mysticArmor) || 0)
      - Math.max(0, Number(naturalArmor) || 0));
  }

  /**
   * Which attribute resists astral damage · *SR3 p.174-175* — TODO 132.
   *
   * > "The Damage Resistance Test is resolved using Willpower or Force for astral beings, or Body
   * > for dual beings."  — p.175
   * > "Astrally perceiving characters and other dual beings use their normal physical Attributes,
   * > skills and Combat Pool in astral combat."  — p.174
   *
   * Only an actor set to **Astral Plane** (`astralMode === 'astral'`: projecting, or a spirit in
   * astral form) is an astral being. Everyone else who ends up in astral combat — Dual Natured,
   * or no mode set (an astrally perceiving character, a materialized spirit) — is a dual being:
   * Body, plus Combat Pool. A spirit in astral form resists with its Force. The pool stays
   * editable on the card, so a GM can override either choice.
   */
  static astralResistPool({ astralMode = '', attributes = {}, spiritForce = null } = {}) {
    const attr = key => Math.max(attributes?.[key]?.value ?? 0, attributes?.[key]?.base ?? 0, 1);
    if (astralMode === 'astral') {
      const force = Number(spiritForce) || 0;
      if (force > 0) return { key: 'force', label: 'Force (astral being)', value: force, combatPool: false };
      return { key: 'willpower', label: 'Willpower (astral being)', value: attr('willpower'), combatPool: false };
    }
    return { key: 'body', label: 'Body (dual being)', value: attr('body'), combatPool: true };
  }

  /**
   * Which pool a fighter adds in astral combat · *SR3 p.174* — the same split as `astralResistPool`.
   *
   * > "Astrally perceiving characters and other dual beings use their normal physical Attributes,
   * > skills and Combat Pool in astral combat." … "Projecting characters and spirits have an Astral
   * > Combat Pool equal to the sum of their Mental Attributes, divided by two and rounded down"
   *
   * Only `astralMode === 'astral'` is an astral being (the Astral Combat Pool); Dual Natured, Physical,
   * or no mode (a perceiving adept, a materialized spirit) is a dual being and adds the Combat Pool.
   * ⚠ The shipped bug offered every fighter the Astral Combat Pool. The initiate pool (MitS p.58) is a
   * separate pool and unchanged. Returns `{ kind: 'astral'|'combat', label, available }`.
   */
  static astralAttackPool({ astralMode = '', derived = {} } = {}) {
    if (astralMode === 'astral') {
      return { kind: 'astral', label: 'Astral Combat Pool', available: Math.max(0, derived?.availableAstralPool ?? 0) };
    }
    return { kind: 'combat', label: 'Combat Pool', available: Math.max(0, derived?.availableCombatPool ?? 0) };
  }

  /**
   * The damage code an astral fighter deals · *SR3 p.176*, the Astral Damage Codes Table:
   *
   * > Unarmed Attack — (Charisma)M · Armed Attack — (Charisma) + Weapon Focus Damage ·
   * > Dual Being — (Strength)M or by type · Spirit, Focus or Barrier — (Force)M
   *
   * An astral being (`astralMode === 'astral'`) uses Charisma; armed, the focus's own damage code with
   * Charisma standing in for Strength (p.191) - a (STR+3)M sword is (CHA+3)M, not CHA + STR + 3. Any other fighter is a dual being (p.174) and deals (Strength)M with EFFECTIVE Strength —
   * "or by type": armed, the weapon's own damage code as in physical melee. A spirit deals (Force)M.
   * `weaponFocus` is the focus's parsed `{ power, level }` (STR-relative codes already resolved, against
   * `AstralCombat.focusReader`) or null.
   * ⚠ The shipped bug gave every fighter (Charisma)M. Returns `{ code, basis, label }`; the card field
   * stays editable.
   */
  static astralDamageCode({ astralMode = '', attributes = {}, weaponFocus = null, spiritForce = null } = {}) {
    const force = Number(spiritForce) || 0;
    if (force > 0) return { code: `${force}M`, basis: 'force', label: 'Force (spirit)' };
    if (astralMode === 'astral') {
      const cha = Math.max(1, attributes?.charisma?.base ?? 1);
      if (weaponFocus) return { code: `${weaponFocus.power}${weaponFocus.level}`, basis: 'charisma', label: 'Focus damage with Charisma (astral being)' };
      return { code: `${cha}M`, basis: 'charisma', label: 'Charisma (astral being)' };
    }
    if (weaponFocus) return { code: `${weaponFocus.power}${weaponFocus.level}`, basis: 'weapon', label: 'Weapon damage (dual being)' };
    const str = Math.max(1, attributes?.strength?.value ?? attributes?.strength?.base ?? 1);
    return { code: `${str}M`, basis: 'strength', label: 'Strength (dual being)' };
  }

  static async postAstralSoakCard(actorId, payload) {
    const actor = actorFrom(actorId);
    if (!actor) return;
    return actor._postAstralSoakCard(payload);
  }

  async _postAstralSoakCard(payload) {
    const { stagedPower, stagedLevel, isStun, winnerCha } = payload;
    const trackLabel = isStun ? 'Stun' : 'Physical';

    this.prepareDerivedData();
    const spirits = game.sr3e.SR3ESpiritSummoning;
    const resist  = SR3EActor.astralResistPool({
      astralMode:  this.system.astralMode ?? '',
      attributes:  this.system.attributes,
      spiritForce: spirits?._spiritFlag(this, 'isSpirit') ? spirits._spiritFlag(this, 'force') : null,
    });
    const availPool = resist.combatPool ? Math.max(0, this.system.derived?.availableCombatPool ?? 0) : 0;
    // TN = Power of the attack — must reflect any weapon-focus bonus baked into stagedPower,
    // not just the winner's raw Charisma (which ignores that bonus entirely) — less Mystic Armor.
    const mysticArmor = Math.max(0, this.system.derived?.mysticArmor ?? 0);
    // p.175: natural armour counts for a DUAL being (Body resists) — never for an astral one. TODO 177.
    const naturalArmor = resist.key === 'body' ? Math.max(0, Number(this.system.naturalArmor) || 0) : 0;
    const soakTN  = SR3EActor.astralSoakTN({ power: stagedPower ?? winnerCha, mysticArmor, naturalArmor });

    const soakPayload = JSON.stringify({
      actorId:         actorRef(this),
      attackerActorId: payload.attackerActorId,
      stagedPower,
      stagedLevel,
      isStun,
      winnerCha,
      // Deadly Stun to an astral form disrupts it (SR3 p.176, TODO 424) — a projector only, not a dual being.
      astral:          this.system.astralMode === 'astral',
    }).replace(/'/g, '&#39;');

    await ChatMessage.create({
      speaker: ChatMessage.getSpeaker({ actor: this }),
      content: `
        <div class="sr-roll-card sr-astral-soak-card">
          <div class="sr-roll-header">✦ ${this.name} — Resist Astral Damage</div>
          <div class="sr-roll-meta">
            Incoming: <strong>${stagedPower}${stagedLevel} ${trackLabel}</strong>
          </div>
          ${availPool > 0 ? game.sr3e.SR3ESurprise?.banner(game.sr3e.SR3ESurprise.defenceNote(this, actorFrom(payload.attackerActorId))) ?? '' : ''}
          <div class="sr-soak-fields">
            <label class="sr-soak-label" title="SR3 p.175: Willpower or Force for astral beings, Body for dual beings">
              Resist Pool — ${resist.label} (${resist.value}):
              <input type="number" class="sr-astral-soak-pool" value="${resist.value}" min="1" max="30" style="width:55px"/>
            </label>
            ${availPool > 0 ? `<label class="sr-soak-label" title="SR3 p.174: dual beings use their Combat Pool in astral combat">
              Soak with ${PoolBadge.html(availPool)}:
              <input type="number" class="sr-astral-soak-cp" value="0" min="0" max="${availPool}" style="width:55px"/>
            </label>` : ''}
          ${mysticArmor > 0 ? `<div class="sr-roll-meta" style="color:var(--sr-gold);font-size:11px">
            ✨ Mystic Armor −${mysticArmor} Power — it protects in astral combat; worn armour does not (SR3 p.170, p.175)
          </div>` : ''}
          ${naturalArmor > 0 ? `<div class="sr-roll-meta" style="color:var(--sr-gold);font-size:11px">
            🛡 Natural armor −${naturalArmor} Power — a dual being's natural armor counts in astral combat (SR3 p.175)
          </div>` : ''}
            <label class="sr-soak-label">
              TN (Power of the attack${mysticArmor > 0 ? ` − Mystic Armor ${mysticArmor}` : ''}${naturalArmor > 0 ? ` − natural armor ${naturalArmor}` : ''} — ${soakTN}):
              <input type="number" class="sr-astral-soak-tn" value="${soakTN}" min="2" max="30" style="width:55px"/>
            </label>
          </div>
          <div class="sr-soak-action">
            <button class="sr-astral-soak-roll-btn" data-payload='${soakPayload}'>
              🎲 ${this.name}: Roll to Resist (Astral)
            </button>
          </div>
        </div>`,
      style: CONST.CHAT_MESSAGE_STYLES.ROLL,
    });
  }

  static async handleAstralSoakRoll(btn, shiftKey = false) {
    const payload = JSON.parse(btn.dataset.payload);
    const card    = btn.closest('.sr-astral-soak-card');
    const base    = parseInt(card.querySelector('.sr-astral-soak-pool')?.value) || 1;
    const wantCP  = Math.max(0, parseInt(card.querySelector('.sr-astral-soak-cp')?.value) || 0);
    const tn      = parseInt(card.querySelector('.sr-astral-soak-tn')?.value)   || 2;

    btn.disabled    = true;
    btn.textContent = '⏳ Rolling…';

    const actor = actorFrom(payload.actorId);
    if (!actor) return;

    // Clamp for the prompt only; spendCombatPool clamps authoritatively (as handleSoakRollClick).
    actor.prepareDerivedData();
    const useCP = Math.min(wantCP, actor.system.derived?.availableCombatPool ?? 0);
    const pool  = Math.max(1, base + useCP);

    const effectiveTN = Math.max(2, tn);
    const label       = useCP > 0
      ? `✦ ${actor.name} resists astral damage (${base} + ${useCP} Combat Pool)`
      : `✦ ${actor.name} resists astral damage`;

    const roll = await SR3EActor.firstDice(actor, pool, effectiveTN, { label, shift: shiftKey });
    // A cancel costs the actor nothing: pool dice are not yet spent, or are handed back.
    if (!roll) { btn.disabled = false; btn.textContent = 'Roll to Resist'; return false; }
    const { dice, ones, glitch, physical: physicalDice } = roll;

    // Charge after the roll is certain — the physical-dice prompt above can be cancelled.
    if (useCP > 0) {
      const spent = await actor.spendCombatPool(useCP);
      if (spent < useCP) {
        ui.notifications.warn(
          `${actor.name}: only ${spent} of ${useCP} Combat Pool dice were available — ` +
          `the roll used ${pool}. Adjust by hand if needed.`);
      }
    }

    await actor._postWaveCard({
      actorId:           payload.actorId,
      label,
      tn:                effectiveTN,
      pool,
      wave:              0,
      dice,
      ones,
      glitch,
      physicalDice,
      physicalSuccesses: physicalDice ? dice.filter(d => d.success).length : undefined,
      isWeaponRoll:      false,
      isSoakRoll:        true,
      soakPayload:       payload,
    });
  }

  // ---------------------------------------------------------------------------
  // ASSENSING
  // ---------------------------------------------------------------------------

  static async _postAssensingResult(successes, tn, actorName, { actorId = null, auraBonus = null, auraSuccesses = null } = {}) {
    const _li = text => `<li class="sr-assen-item">${text}</li>`;

    const TIER_1_2 = `
      <ul class="sr-assen-list">
        ${_li('The general state of the subject\'s health (healthy, injured, ill, etc.) along with the presence or absence of cyberware implants.')}
        ${_li('The subject\'s general emotional state or impression.')}
        ${_li('The class of a magical subject (fire elemental, manipulation spell, power focus, and so on).')}
        ${_li('Whether the subject is mundane or Awakened.')}
        ${_li('If you have seen the subject\'s aura before, you will recognise it regardless of physical disguises or alterations.')}
      </ul>`;

    const TIER_3_4_EXTRA = `
      <ul class="sr-assen-list sr-assen-extra">
        ${_li('Whether the subject\'s Essence and Magic Attribute are higher, lower, or equal to your own.')}
        ${_li('The general location of any implants.')}
        ${_li('A general diagnosis for any maladies (diseases or toxins) the subject suffers from.')}
        ${_li('The subject\'s <em>exact</em> emotional state or impression.')}
        ${_li('Whether the subject\'s Force is higher, lower, or equal to your Magic Attribute.')}
        ${_li('Any astral signatures present on the subject.')}
      </ul>`;

    const TIER_5_EXTRA = `
      <ul class="sr-assen-list sr-assen-extra">
        ${_li('The <strong>exact</strong> Essence, Magic Attribute, and Force of the subject.')}
        ${_li('The exact location of any implants.')}
        ${_li('An accurate diagnosis of any disease or toxin the subject suffers from.')}
        ${_li('The general cause of any emotional impression (a murder, a riot, a religious ceremony, and so on).')}
        ${_li('The general cause of any astral signature (combat spell, hearth spirit, and so on).')}
      </ul>`;

    let tierLabel, tierClass, bodyHtml;

    if (successes === 0) {
      tierLabel = 'No Information';
      tierClass = 'sr-assen-tier-fail';
      bodyHtml  = `
        <p class="sr-assen-fail-text">You learn nothing from this assensing attempt.</p>
        <p class="sr-assen-retry">💡 You may try again with a TN+2 penalty (retry at TN ${tn + 2}).</p>`;
    } else if (successes <= 2) {
      tierLabel = `${successes} Success${successes > 1 ? 'es' : ''} — Basic Reading`;
      tierClass = 'sr-assen-tier-low';
      bodyHtml  = TIER_1_2;
    } else if (successes <= 4) {
      tierLabel = `${successes} Successes — Detailed Reading`;
      tierClass = 'sr-assen-tier-mid';
      bodyHtml  = TIER_1_2 + `<div class="sr-assen-also">Additionally:</div>` + TIER_3_4_EXTRA;
    } else {
      tierLabel = `${successes} Successes — Full Aura Read`;
      tierClass = 'sr-assen-tier-high';
      bodyHtml  = TIER_1_2 + `<div class="sr-assen-also">Additionally:</div>` + TIER_3_4_EXTRA
                + `<div class="sr-assen-also">Furthermore:</div>` + TIER_5_EXTRA;
    }

    // Aura Reading bonus line (shown when a complementary roll was applied)
    const bonusHtml = auraBonus !== null
      ? `<div class="sr-assen-bonus">✦ Aura Reading: ${auraSuccesses} hit${auraSuccesses !== 1 ? 's' : ''} → +${auraBonus} bonus success${auraBonus !== 1 ? 'es' : ''}</div>`
      : '';

    // Complementary roll offer — only when 1–4 successes and not already a bonus result
    const canOfferAura = actorId && successes >= 1 && successes <= 4 && auraBonus === null;
    const auraPayload  = canOfferAura
      ? JSON.stringify({ actorId, originalSuccesses: successes }).replace(/'/g, '&#39;')
      : null;
    const auraBtn = canOfferAura
      ? `<div class="sr-soak-action">
           <button class="sr-aura-reading-btn" data-payload='${auraPayload}'>
             ✦ Roll Aura Reading (Complementary)
           </button>
         </div>`
      : '';

    await ChatMessage.create({
      speaker: { alias: actorName },
      content: `
        <div class="sr-roll-card sr-assen-card">
          <div class="sr-roll-header">👁 ASSENSING — ${actorName}</div>
          ${bonusHtml}
          <div class="sr-assen-tier ${tierClass}">${tierLabel}</div>
          <div class="sr-assen-body">${bodyHtml}</div>
          ${auraBtn}
          ${actorId && successes > 0 ? `<div class="sr-soak-action"><button class="sr-pierce-btn" data-payload='${JSON.stringify({ actorId }).replace(/'/g, '&#39;')}' title="A masked initiate's aura reads as mundane or non-initiate until the mask is seen through (MitS p.76)">🎭 The subject may be masked — see through it…</button></div>` : ''}
        </div>
      `,
    });
  }

  static async handleAuraReadingClick(btn, physicalDice = false) {
    const p     = JSON.parse(btn.dataset.payload);
    const actor = actorFrom(p.actorId);
    if (!actor) return;

    const skill = actor.items.find(i =>
      i.type === 'skill' && i.name.toLowerCase() === 'aura reading'
    );
    if (!skill) {
      ui.notifications.warn(`${actor.name} does not have the Aura Reading skill.`);
      btn.disabled    = false;
      btn.textContent = '✦ Roll Aura Reading (Complementary)';
      return false;
    }

    const rating   = (skill.system.skillRating ?? 1) + SR3EItem._skillBonusDice(actor, skill);
    const basePool = Math.max(1, rating);

    let opts = null;
    await foundry.applications.api.DialogV2.wait({
      window: { title: 'Aura Reading — Complementary Roll' },
      content: `
        <div style="padding:8px 0">
          <div style="margin-bottom:10px">
            <label>Dice Pool (Aura Reading ${rating}):
              <input type="number" id="ar-pool" value="${basePool}" min="1" max="30" style="width:60px;margin-left:8px"/>
            </label>
          </div>
          <div style="margin-bottom:10px">
            <label>Target Number:
              <input type="number" id="ar-tn" value="4" min="2" max="30" style="width:60px;margin-left:8px"/>
            </label>
          </div>
          <div style="color:var(--sr-muted);font-size:11px;margin-top:4px">Every 2 successes add 1 to the Assensing result</div>
        </div>
      `,
      buttons: [
        {
          label: 'Roll',
          action: 'roll',
          default: true,
          callback: (_e, _b, dialog) => {
            const html = dialog.element;
            opts = {
              pool: Math.max(1, parseInt(html.querySelector('#ar-pool')?.value) || 1),
              tn:   Math.max(2, parseInt(html.querySelector('#ar-tn')?.value)   || 4),
            };
          }
        },
        { label: 'Cancel', action: 'cancel' }
      ],
    });
    if (!opts) return false;

    await actor.rollPool(opts.pool, opts.tn, `Aura Reading (Complementary)`, {
      isAuraReadingRoll:  true,
      edgeSkill:          'Aura Reading',
      auraReadingContext: {
        originalSuccesses: p.originalSuccesses,
        actorId:           actorRef(actor),
        actorName:         actor.name,
      },
      physicalDice,
    });
  }

  // ---------------------------------------------------------------------------
  // UNIVERSAL CONTESTED ROLL
  // ---------------------------------------------------------------------------

  /**
   * Every attribute and skill an actor could roll in a contested test, with its dice.
   *
   * Static because BOTH the setup dialog and the card need it: the initiator picks their
   * own source in the dialog, and the opponent picks theirs in their own corner on the
   * card. It used to be a closure inside the dialog, which is why the opponent's source
   * could only ever be chosen by whoever opened it.
   */
  static contestedSources(a) {
    const attr    = a.system.attributes ?? {};
    const sources = [];
    const defs = a.type === 'vehicle'
      ? [['handling','Handling'],['speed','Speed'],['accel','Accel'],['body','Body'],['armor','Armor'],['sig','Sig'],['autonav','Autonav'],['pilot','Pilot'],['sensor','Sensor'],['cargo','Cargo'],['load','Load']]
      : [['body','Body'],['quickness','Quickness'],['strength','Strength'],['charisma','Charisma'],
         ['intelligence','Intelligence'],['willpower','Willpower'],['reaction','Reaction'],['essence','Essence']];
    for (const [key, label] of defs) {
      const val = attr[key]?.base ?? attr[key]?.value ?? 0;
      // Always include vehicle stats (even if 0); filter characters to non-zero only
      if (a.type === 'vehicle' || val > 0) sources.push({ group: 'attr', label: `${label} (${val})`, value: val });
    }
    if (a.type !== 'vehicle') {
      const mag = SR3EActor.magicAttribute(attr);   // the effective rating, not the starting one (F5)
      if (mag > 0) sources.push({ group: 'attr', label: `Magic (${mag})`, value: mag });
    }
    for (const sk of a.items.filter(i => i.type === 'skill').sort((x,y) => x.name.localeCompare(y.name))) {
      const rating = (sk.system.skillRating ?? sk.system.rating ?? 0)
        + SR3EItem._skillBonusDice(a, sk);
      sources.push({ group: 'skill', label: `${sk.name} (${rating})`, value: rating });
    }
    return sources;
  }

  /** `contestedSources` as grouped <option> markup. */
  static contestedSourceOptions(a, selectedValue = null) {
    const sources = SR3EActor.contestedSources(a);
    const opt = s => `<option value="${s.value}"`
      + `${selectedValue !== null && String(s.value) === String(selectedValue) ? ' selected' : ''}`
      + `>${s.label}</option>`;
    const ao = sources.filter(s => s.group === 'attr').map(opt).join('');
    const so = sources.filter(s => s.group === 'skill').map(opt).join('');
    return `${ao.length ? `<optgroup label="Attributes">${ao}</optgroup>` : ''}`
         + `${so.length ? `<optgroup label="Skills">${so}</optgroup>` : ''}`;
  }

  static async openContestedDialog(defaultActor, shiftKey = false) {
    const buildSources = a => SR3EActor.contestedSources(a);

    const buildOptions = (sources) => {
      const attrs  = sources.filter(s => s.group === 'attr');
      const skills = sources.filter(s => s.group === 'skill');
      const ao = attrs.map(s  => `<option value="${s.value}">${s.label}</option>`).join('');
      const so = skills.map(s => `<option value="${s.value}">${s.label}</option>`).join('');
      return `${ao.length ? `<optgroup label="Attributes">${ao}</optgroup>` : ''}
              ${so.length ? `<optgroup label="Skills">${so}</optgroup>` : ''}`;
    };

    // The actor the dialog was opened from, then live characters and NPCs on the scene — it listed
    // EVERY actor in the world, hosts, IC, vehicles and templates included (F2).
    const allActors    = [...new Set([defaultActor, ...game.sr3e.sceneFirst(game.actors.contents
      .filter(a => (a.type === 'character' || a.type === 'npc') && game.sr3e.isLiveActor(a)))])];
    const allActorData = {};
    for (const a of allActors) {
      const srcs = buildSources(a);
      allActorData[a.id] = { name: a.name, sources: srcs, firstVal: srcs[0]?.value ?? 4 };
    }

    const defaultAtkId   = defaultActor.id;
    const defaultAtkData = allActorData[defaultAtkId];
    const otherActors    = allActors.filter(a => a.id !== defaultAtkId);
    const defaultOppId   = otherActors[0]?.id ?? 'other';

    const atkActorOptions = allActors.map(a =>
      `<option value="${a.id}"${a.id === defaultAtkId ? ' selected' : ''}>${a.name}</option>`
    ).join('');
    const oppActorOptions = [
      '<option value="other">Other (manual)</option>',
      ...allActors.map(a => `<option value="${a.id}"${a.id === defaultOppId ? ' selected' : ''}>${a.name}</option>`),
    ].join('');

    let result = null;

    const ContestedDialog = class extends foundry.applications.api.DialogV2 {
      async _onRender(context, options) {
        await super._onRender(context, options);
        const el = this.element;

        el.querySelector('#atk-actor')?.addEventListener('change', (e) => {
          const data = allActorData[e.target.value];
          if (!data) return;
          el.querySelector('#atk-source').innerHTML = buildOptions(data.sources);
          el.querySelector('#atk-pool').value = data.firstVal ?? 4;
          // Their own wounds (SR3 p.125) follow the actor chosen.
          const picked = actorFrom(e.target.value);
          el.querySelector('#atk-tn').value = 4 + SR3EActor.woundTN(picked) + SR3EActor.standingTN(picked);
        });
        el.querySelector('#atk-source')?.addEventListener('change', (e) => {
          el.querySelector('#atk-pool').value = parseInt(e.target.value) || 1;
        });
        // No listener for the opponent select — naming them is all this dialog does with
        // that side. Their dice follow from their own choice, made on the card.
      }
    };

    const _side = (actorOptsHtml, defaultData, srcId, actorId, poolId, tnId, dmgId) => `
      <label style="display:block;margin-bottom:6px;font-size:12px;font-weight:bold">Actor:
        <select id="${actorId}" style="width:100%;margin-top:2px;font-weight:normal">${actorOptsHtml}</select>
      </label>
      <label style="display:block;margin-bottom:6px;font-size:12px">Pool source:
        <select id="${srcId}" style="width:100%;margin-top:2px">${defaultData ? buildOptions(defaultData.sources) : '<option value="4">Manual</option>'}</select>
      </label>
      <label style="display:block;margin-bottom:6px;font-size:12px">Pool:
        <input type="number" id="${poolId}" value="${defaultData?.firstVal ?? 4}" min="1" max="30" style="width:55px;margin-left:4px"/>
      </label>
      <label style="display:block;margin-bottom:6px;font-size:12px" title="4, plus the actor's own wound modifier (SR3 p.125)">TN:
        <input type="number" id="${tnId}" value="${4 + SR3EActor.woundTN(actorFrom(defaultAtkId)) + SR3EActor.standingTN(actorFrom(defaultAtkId))}" min="2" max="30" style="width:55px;margin-left:4px"/>
      </label>
      <label style="display:block;margin-bottom:0;font-size:12px">Damage:
        <input type="text" id="${dmgId}" value="4L" style="width:55px;margin-left:4px"/>
      </label>`;

    await new Promise(resolve => {
      new ContestedDialog({
        window: { title: 'Contested Roll Setup' },
        // ⚠ ONLY the initiator's side is configured here.
        //
        // This dialog used to set the OPPONENT's pool source, dice, TN and damage too — so
        // whoever clicked ⚔ Contested Roll chose how their opponent would fight. The button
        // is on the player's own sheet, so that was a player deciding another player's dice.
        //
        // Naming WHO is being contested is legitimate and stays: it is the same act as
        // picking a target. Everything else about that side now belongs to them, and they
        // choose it in their own corner on the card — including a Pool source dropdown of
        // their own attributes and skills.
        content: `
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:14px;padding:8px 0">
            <div>${_side(atkActorOptions, defaultAtkData, 'atk-source', 'atk-actor', 'atk-pool', 'atk-tn', 'atk-damage')}</div>
            <div>
              <label style="display:block;margin-bottom:6px;font-size:12px;font-weight:bold">Contesting against:
                <select id="opp-actor" style="width:100%;margin-top:2px;font-weight:normal">${oppActorOptions}</select>
              </label>
              <div style="font-size:11px;color:var(--sr-muted);line-height:1.4;margin-top:10px">
                They choose their own pool source, dice, TN and damage in their corner of the
                card. You will see their numbers once they submit.
                <div style="margin-top:6px;color:var(--sr-dim)">
                  The GM can resolve without them if they are away.
                </div>
              </div>
            </div>
          </div>`,
        buttons: [
          {
            label: shiftKey ? '✏ Enter Successes' : 'Continue',
            action: 'confirm',
            default: true,
            callback: (_e, _b, dialog) => {
              const el       = dialog.element;
              const atkSrc   = el.querySelector('#atk-source');
              const atkActId = el.querySelector('#atk-actor')?.value  ?? defaultAtkId;
              const oppActId = el.querySelector('#opp-actor')?.value  ?? 'other';

              // The opponent's numbers are STARTING POINTS shown in their corner, not
              // choices made here. Their first pool source (highest attribute/skill) seeds
              // the dice so the card is playable if they just hit Submit; they can change
              // source, dice, TN and damage before they do.
              const oppData = oppActId === 'other'
                ? null
                : SR3EActor.contestedSources(actorFrom(oppActId));

              result = {
                atkActorId:     atkActId,
                atkActorName:   actorFrom(atkActId)?.name ?? 'Actor',
                atkSourceLabel: atkSrc?.options[atkSrc.selectedIndex]?.text ?? '',
                atkPool:   Math.max(1, parseInt(el.querySelector('#atk-pool')?.value)   || 4),
                atkTN:     Math.max(2, parseInt(el.querySelector('#atk-tn')?.value)     || 4),
                atkDamage: el.querySelector('#atk-damage')?.value.trim() || '4L',
                oppActorId:     oppActId === 'other' ? null : oppActId,
                oppActorName:   oppActId === 'other' ? 'Other' : (actorFrom(oppActId)?.name ?? 'Other'),
                oppSourceLabel: oppData?.[0]?.label ?? '',
                oppPool:   Math.max(1, oppData?.[0]?.value || 4),
                // A starting point in their corner — their own wounds included (SR3 p.125).
                oppTN:     4 + SR3EActor.woundTN(actorFrom(oppActId)) + SR3EActor.standingTN(actorFrom(oppActId)),
                oppDamage: '4L',
                physicalDice: !!shiftKey && SR3EActor.physicalMode(shiftKey),
              };
              resolve();
            },
          },
          { label: 'Cancel', action: 'cancel', callback: () => resolve() },
        ],
      }).render(true);
    });

    if (!result) return;
    await SR3EActor.postContestedCard(result);
  }

  static async postContestedCard(ctx) {
    const payload = JSON.stringify(ctx).replace(/'/g, '&#39;');

    const INP = 'background:#1c2030;border:1px solid #3a9fd6;color:#dde1f0;border-radius:3px;padding:2px 5px;width:100%;box-sizing:border-box;';

    // Each corner carries its OWN pool-source dropdown, so a participant picks the
    // attribute or skill they are contesting with rather than inheriting whatever the
    // person who opened the setup dialog chose for them. The per-corner owner gate in
    // sr3e.js disables it (like every other field) for anyone but that participant, so
    // both sides stay VISIBLE to each other and only one side is editable.
    const _corner = (name, actorId, sourceLabel, pool, tn, damage, srcClass, poolClass, tnClass, dmgClass, color, role, owner) => {
      const actor = actorId ? actorFrom(actorId) : null;
      const opts  = actor ? SR3EActor.contestedSourceOptions(actor, pool) : '';
      return `
      <div class="sr-melee-corner"
           data-corner-role="${role}" data-corner-owner="${owner ?? ''}" data-corner-label="${name}">
        <div class="sr-melee-name" style="color:${color}">${name}</div>
        <div class="sr-contested-fields" style="display:grid;grid-template-columns:52px 1fr;gap:4px 8px;align-items:center;margin-top:8px;font-size:11px;color:#7880a0;">
          ${opts
            ? `<span>Source</span> <select class="${srcClass}" style="${INP}">${opts}</select>`
            : (sourceLabel ? `<span>Source</span> <span style="color:#7880a0">${sourceLabel}</span>` : '')}
          <span>Pool</span>   <input type="number" class="${poolClass}" value="${pool}" min="1" max="30" style="${INP}"/>
          <span>TN</span>     <input type="number" class="${tnClass}"   value="${tn}"   min="2" max="30" style="${INP}"/>
          <span>Damage</span> <input type="text"   class="${dmgClass}"  value="${damage}"                style="${INP}"/>
        </div>
      </div>`;
    };

    await ChatMessage.create({
      speaker: { alias: 'Contested Roll' },
      content: `
        <div class="sr-roll-card sr-melee-card" data-twocorner="contested">
          <div class="sr-roll-header">⚔ CONTESTED — ${ctx.atkActorName} vs ${ctx.oppActorName}</div>
          <div class="sr-melee-boxing">
            ${_corner(ctx.atkActorName, ctx.atkActorId, ctx.atkSourceLabel, ctx.atkPool, ctx.atkTN, ctx.atkDamage,
                      'sr-contested-atk-source', 'sr-contested-atk-pool', 'sr-contested-atk-tn', 'sr-contested-atk-damage',
                      'var(--sr-accent)', 'attacker', ctx.atkActorId)}
            <div class="sr-melee-vs">VS</div>
            ${_corner(ctx.oppActorName, ctx.oppActorId, ctx.oppSourceLabel, ctx.oppPool, ctx.oppTN, ctx.oppDamage,
                      'sr-contested-opp-source', 'sr-contested-opp-pool', 'sr-contested-opp-tn', 'sr-contested-opp-damage',
                      'var(--sr-red)', 'opponent', ctx.oppActorId)}
          </div>
          ${SR3EActor.cornerActions(payload, [
            { role: 'attacker', label: ctx.atkActorName, owner: ctx.atkActorId },
            { role: 'opponent', label: ctx.oppActorName, owner: ctx.oppActorId },
          ])}
        </div>`,
      style: CONST.CHAT_MESSAGE_STYLES.ROLL,
    });
  }

  // ---------------------------------------------------------------------------
  // STANDALONE RESIST DAMAGE
  // ---------------------------------------------------------------------------

  async resistDamagePrompt(shiftKey = false) {
    this.prepareDerivedData();
    const sys  = this.system;
    const attr = sys.attributes ?? {};

    const body  = attr.body?.value         ?? attr.body?.base         ?? 1;
    const qui   = attr.quickness?.value    ?? attr.quickness?.base    ?? 1;
    const str   = attr.strength?.value     ?? attr.strength?.base     ?? 1;
    const cha   = attr.charisma?.value     ?? attr.charisma?.base     ?? 1;
    const int_  = attr.intelligence?.value ?? attr.intelligence?.base ?? 1;
    const wil   = attr.willpower?.value    ?? attr.willpower?.base    ?? 1;
    const react = attr.reaction?.value     ?? 0;
    const mag   = attr.magic?.value        ?? attr.magic?.base        ?? 0;

    // Worn + implant armour, the same figure the soak card uses (TODO 75).
    const { ballistic: ball, impact: imp } = SR3EActor.armorRatings(this);

    const statOpts = [
      { label: `Body (${body})`,                                                    dice: body,          ad: 0        },
      { label: `Body + Ballistic Armour (${body} + ${ball} = ${body+ball})`,        dice: body + ball,   ad: ball     },
      { label: `Body + Impact Armour (${body} + ${imp} = ${body+imp})`,             dice: body + imp,    ad: imp      },
      { label: `Body + Ballistic + Impact (${body} + ${ball+imp} = ${body+ball+imp})`, dice: body+ball+imp, ad: ball+imp },
      { label: `Willpower (${wil})`,                                                dice: wil,           ad: 0        },
      { label: `Body + Willpower (${body + wil})`,                                  dice: body + wil,    ad: 0        },
      { label: `Intelligence (${int_})`,                                            dice: int_,          ad: 0        },
      { label: `Quickness (${qui})`,                                                dice: qui,           ad: 0        },
      { label: `Strength (${str})`,                                                 dice: str,           ad: 0        },
      { label: `Charisma (${cha})`,                                                 dice: cha,           ad: 0        },
      { label: `Reaction (${react})`,                                               dice: react,         ad: 0        },
    ];
    if (mag > 0) statOpts.push({ label: `Magic (${mag})`, dice: mag, ad: 0 });

    const optHtml = statOpts.map((o, i) =>
      `<option value="${i}" data-dice="${o.dice}" data-ad="${o.ad}">${o.label}</option>`
    ).join('');

    let config = null;

    const ResistDialog = class extends foundry.applications.api.DialogV2 {
      async _onRender(context, options) {
        await super._onRender(context, options);
        const el       = this.element;
        const statSel  = el.querySelector('#rd-stat');
        const dmgInput = el.querySelector('#rd-dmg');
        const diceInp  = el.querySelector('#rd-dice');
        const tnInp    = el.querySelector('#rd-tn');

        const recalc = () => {
          const sel  = statSel.selectedOptions[0];
          const ad   = parseInt(sel?.dataset.ad   ?? 0);
          const dice = parseInt(sel?.dataset.dice ?? 1);
          const pwr  = parseInt(dmgInput.value) || 0;
          diceInp.value = dice;
          if (pwr > 0) tnInp.value = Math.max(2, pwr - ad);
        };

        statSel.addEventListener('change', recalc);
        dmgInput.addEventListener('input', recalc);
      }
    };

    await new Promise(resolve => {
      new ResistDialog({
        window: { title: `${this.name} — Resist Damage` },
        content: `
          <div style="padding:8px 0">
            <div style="margin-bottom:10px">
              <label style="font-size:12px">Damage code (e.g. <em>9M</em>, <em>12S Stun</em>):
                <input type="text" id="rd-dmg" value="" placeholder="9M" style="width:80px;margin-left:8px"/>
              </label>
            </div>
            <div style="margin-bottom:10px">
              <label style="display:block;font-size:12px">Resist pool:
                <select id="rd-stat" style="width:100%;margin-top:4px">${optHtml}</select>
              </label>
            </div>
            <div style="display:flex;gap:16px;align-items:center;margin-bottom:4px">
              <label style="font-size:12px">Dice:
                <input type="number" id="rd-dice" value="${statOpts[0].dice}" min="1" max="50"
                       style="width:55px;margin-left:4px"/>
              </label>
              <label style="font-size:12px">TN:
                <input type="number" id="rd-tn" value="4" min="2" max="30"
                       style="width:55px;margin-left:4px"/>
              </label>
              <label style="font-size:12px">
                <input type="checkbox" id="rd-stun"/> Stun track
              </label>
            </div>
          </div>
        `,
        buttons: [
          {
            label: shiftKey ? '✏ Enter Successes' : '🎲 Roll',
            action: 'roll',
            default: true,
            callback: (_e, _b, dialog) => {
              const el2    = dialog.element;
              const code   = (el2.querySelector('#rd-dmg')?.value.trim() || '4M').toUpperCase();
              const parsed = game.sr3e.SR3EItem.parseDamageCode(code, this);
              config = {
                dice:   Math.max(1, parseInt(el2.querySelector('#rd-dice')?.value) || 1),
                tn:     Math.max(2, parseInt(el2.querySelector('#rd-tn')?.value)   || 4),
                isStun: el2.querySelector('#rd-stun')?.checked || (parsed?.isStun ?? false),
                power:  parsed?.power ?? (parseInt(code) || 4),
                level:  parsed?.level ?? 'M',
                code,
              };
              resolve();
            },
          },
          { label: 'Cancel', action: 'cancel', callback: () => resolve() },
        ],
      }).render(true);
    });

    if (!config) return;

    const trackLabel = config.isStun ? 'Stun' : 'Physical';
    await this.rollPool(config.dice, config.tn, `🛡 ${this.name} resists ${config.code} ${trackLabel}`, {
      isSoakRoll:  true,
      soakPayload: {
        actorId:     actorRef(this),
        stagedPower: config.power,
        stagedLevel: config.level,
        isStun:      config.isStun,
        rawDamage:   config.code,
      },
      physicalDice: shiftKey,
    });
  }

  static async handleContestedRoll(btn, physicalDice = false) {
    const ctx         = JSON.parse(btn.dataset.payload);
    // The roller's mode; an initiator who Shift-clicked for typed dice still gets them unless the roller Shift-clicks.
    const usePhysical = (ctx.physicalDice && !physicalDice) || SR3EActor.physicalMode(physicalDice);
    const card        = btn.closest('.sr-melee-card');

    btn.disabled    = true;
    btn.textContent = '⏳ Rolling…';

    // Each side's own submission first, this card's DOM only as a fallback (TODO 24).
    const sub = SR3EActor.meleeSubmissions(btn);
    const f   = (role, cls) => SR3EActor.cornerField(sub, role, cls, card);

    const atkPool   = Math.max(1, parseInt(f('attacker', 'sr-contested-atk-pool')) || ctx.atkPool);
    const oppPool   = Math.max(1, parseInt(f('opponent', 'sr-contested-opp-pool')) || ctx.oppPool);
    const atkTN     = SR3EActor.cornerTN(f('attacker', 'sr-contested-atk-tn'), ctx.atkTN);
    const oppTN     = SR3EActor.cornerTN(f('opponent', 'sr-contested-opp-tn'), ctx.oppTN);
    const atkDamage = String(f('attacker', 'sr-contested-atk-damage') ?? '').trim() || ctx.atkDamage;
    const oppDamage = String(f('opponent', 'sr-contested-opp-damage') ?? '').trim() || ctx.oppDamage;

    const atkActor = actorFrom(ctx.atkActorId);
    const oppActor = ctx.oppActorId ? actorFrom(ctx.oppActorId) : null;
    if (!atkActor) return;

    const atkRoll = await SR3EActor.firstDice(atkActor, atkPool, atkTN, { physical: usePhysical, label: `⚔ ${ctx.atkActorName}` });
    if (!atkRoll) return false;
    const oppRoll = await SR3EActor.firstDice(atkActor, oppPool, oppTN, { physical: usePhysical, label: `⚔ ${ctx.oppActorName}` });
    if (!oppRoll) return false;
    const atkDice = atkRoll.dice, oppDice = oppRoll.dice;

    const updatedCtx = { ...ctx, atkPool, oppPool, atkTN, oppTN, atkDamage, oppDamage };
    // F4 — at TN 7+ the result waits for both sides' explosions.
    const opposed = await SR3EActor._openOpposed('contested', updatedCtx, atkDice, oppDice,
      { atkName: ctx.atkActorName, defName: ctx.oppActorName, physicalDice: usePhysical });

    const atkOnes   = atkDice.filter(d => d.isOne).length;
    const oppOnes   = oppDice.filter(d => d.isOne).length;
    const atkGlitch = SR3EActor.isRuleOfOne(atkOnes, atkPool);
    const oppGlitch = SR3EActor.isRuleOfOne(oppOnes, oppPool);

    await atkActor._postWaveCard({
      actorId: ctx.atkActorId, label: `⚔ ${ctx.atkActorName}`,
      tn: atkTN, pool: atkPool, wave: 0,
      dice: atkDice, ones: atkOnes, glitch: atkGlitch,
      physicalDice: usePhysical, physicalSuccesses: usePhysical ? atkDice.filter(d => d.success).length : undefined,
      isWeaponRoll: false, isMeleeAtk: true, meleeCtx: updatedCtx,
      opposed: opposed?.atk ?? null,
    });

    const oppCardActorId = oppActor ? ctx.oppActorId : ctx.atkActorId;
    await atkActor._postWaveCard({
      actorId: oppCardActorId, label: `⚔ ${ctx.oppActorName}`,
      tn: oppTN, pool: oppPool, wave: 0,
      dice: oppDice, ones: oppOnes, glitch: oppGlitch,
      physicalDice: usePhysical, physicalSuccesses: usePhysical ? oppDice.filter(d => d.success).length : undefined,
      isWeaponRoll: false, isMeleeDef: true, meleeCtx: updatedCtx,
      opposed: opposed?.def ?? null,
    });

    if (!opposed) await SR3EActor._postContestedResult(updatedCtx, atkDice, oppDice);
  }

  static async _postContestedResult(ctx, atkDice, oppDice) {
    const atkSuccesses = atkDice.filter(d => d.success).length;
    const oppSuccesses = oppDice.filter(d => d.success).length;
    const net          = Math.abs(atkSuccesses - oppSuccesses);

    let resultHtml;

    if (atkSuccesses === oppSuccesses) {
      resultHtml = `
        <div class="sr-melee-result sr-melee-tie">
          🤝 Tie! ${atkSuccesses} vs ${oppSuccesses} — no effect.
        </div>`;
    } else {
      const winnerIsAtk  = atkSuccesses > oppSuccesses;
      const winnerName   = winnerIsAtk ? ctx.atkActorName : ctx.oppActorName;
      const loserName    = winnerIsAtk ? ctx.oppActorName : ctx.atkActorName;
      const winnerId     = winnerIsAtk ? ctx.atkActorId   : ctx.oppActorId;
      const loserId      = winnerIsAtk ? ctx.oppActorId   : ctx.atkActorId;
      const winnerDamage = winnerIsAtk ? ctx.atkDamage    : ctx.oppDamage;

      const winnerActor  = winnerId ? actorFrom(winnerId) : null;
      const winnerDmgBase = SR3EItem.parseDamageCode(winnerDamage ?? '4L', winnerActor);

      let stagingHtml = '';
      let soakBtn     = '';

      if (winnerDmgBase) {
        const staged     = SR3EItem.stageDamage(winnerDmgBase, net);
        const trackLabel = staged.isStun ? 'Stun' : 'Physical';

        if (net === 0) {
          stagingHtml = `<div class="sr-staging-result">${winnerDamage} — tie in net, no stage up → <strong>${staged.power}${staged.level} ${trackLabel}</strong></div>`;
        } else {
          stagingHtml = `<div class="sr-staging-result">📊 ${winnerDamage} + ${net} net hit${net !== 1 ? 's' : ''} → <strong>${staged.power}${staged.level} ${trackLabel}</strong></div>`;
        }

        if (loserId) {
          const soakPayload = JSON.stringify({
            attackerActorId: winnerId,
            targetActorId:   loserId,
            isMelee:         false,
            stagedPower:     staged.power,
            stagedLevel:     staged.level,
            isStun:          staged.isStun,
            rawDamage:       winnerDamage,
          }).replace(/'/g, '&#39;');
          soakBtn = `
            <div class="sr-soak-action">
              <button class="sr-soak-btn" data-payload='${soakPayload}'>
                🛡 ${loserName}: Resist Damage
              </button>
            </div>`;
        }
      }

      resultHtml = `
        <div class="sr-melee-result sr-melee-win">
          ⚔ ${winnerName} wins! ${atkSuccesses} vs ${oppSuccesses} (net ${net})
        </div>
        ${stagingHtml}
        ${soakBtn}`;
    }

    await ChatMessage.create({
      speaker: { alias: 'Contested Result' },
      content: `
        <div class="sr-roll-card sr-melee-card">
          <div class="sr-roll-header">⚔ ${ctx.atkActorName} vs ${ctx.oppActorName} — Result</div>
          ${resultHtml}
        </div>`,
      style: CONST.CHAT_MESSAGE_STYLES.ROLL,
    });
  }

  // ── Orthodox SR3 Matrix Rolls ───────────────────────────────────────────────

  /** Cybercombat Target Numbers table (SR3 p.224). */
  static _orthoCCTN = OrthodoxCybercombat.TARGET_NUMBERS;

  /** Damage level IC programs inflict (SR3 p.224). */
  static _orthoICDmgLevel = OrthodoxCybercombat.IC_DAMAGE_LEVEL;

  /**
   * Orthodox dump shock · SR3 p.227, the Dump Shock Damage Levels table p.226 — TODO 202.
   *
   * > "he risks Stun damage from dump shock. The Power of the damage equals the host's Security Value …
   * > The Damage Level is determined by the host's Security Code"
   *
   * ⚠ **Not the IC table** (`_orthoICDmgLevel`): dump shock is one step off it at both ends — Blue is
   * Light, Red is Deadly. ⚠ **Always Stun**, whatever the user mode (that is MDF's rule, p.27, which
   * the Defragged cards keep). A code off the table (e.g. Black) stays Serious and says so.
   *
   * @param {string} code   the host's `orthodoxSecurityCode`
   * @param {number} value  the host's `orthodoxSecurityValue`
   * @returns {{ power:number, level:'L'|'M'|'S'|'D', isStun:true, onTable:boolean }}
   */
  /** Subsystem rating bonus for an Orthodox host's alert — SR3 p.211: +2 from passive alert on. */
  static orthoAlertSubsystemMod(alertLevel) {
    return alertLevel === 'passive' || alertLevel === 'active' ? 2 : 0;
  }

  static orthoDumpShock(code, value) {
    const level = ({ Blue: 'L', Green: 'M', Orange: 'S', Red: 'D' })[code];
    return { power: Math.max(1, Number(value) || 0), level: level ?? 'S', isStun: true, onTable: !!level };
  }

  // ── Orthodox System Test ────────────────────────────────────────────────────

  async rollOrthodoxSystemTest(pre = {}) {
    game.sr3e.SR3EActionLedger?.begin(this);
    const sys  = this.system;
    const run  = sys.orthodoxRunState ?? {};
    const deck = sys.orthodoxDeck    ?? {};
    const d    = sys.derived         ?? {};

    const hostId = run.currentHostId ?? '';
    const host   = hostId ? actorFrom(hostId) : null;
    if (!host) {
      ui.notifications.warn('Not logged on to a host. Use the Matrix tab to set a host first.');
      return;
    }

    const subs = host.system.orthodoxSubsystems ?? {};
    const secVal = host.system.orthodoxSecurityValue ?? 0;
    if (!secVal) ui.notifications.warn('Host has no Security Value set — counter-roll will use 0 dice.');

    // Computer skill
    const compSkill     = WeaponSkill.computer(this.items);
    const compRating    = compSkill?.system?.rating ?? 0;
    const compLabel     = compSkill?.name ?? 'Computer (none)';
    // TODO 275: the one derived pool — it follows the world's Matrix ruleset and reads an Orthodox
    // decker's actor-held deck stats itself.
    const hackPool = d.availableHackingPool ?? 0;
    const hpMax    = HackingPool.cap(hackPool, compRating);   // SR3 p.44: no more than the skill dice
    const hpNote   = d.hackingPoolBlocked || HackingPool.capNote(hackPool, compRating);
    const detectFactor  = (() => {
      const m = deck.masking ?? 0, s = deck.sleazeRating ?? 0;
      return s > 0 ? Math.ceil((m + s) / 2) : Math.ceil(m / 2);
    })();

    const alertLevel = run.alertLevel ?? 'none';
    // SR3 p.211: "When a system goes on passive alert status, increase all Subsystem Ratings by 2" — and
    // nothing takes it away at active alert, which follows passive (0.6.3 rules check; was passive-only).
    const alertMod   = SR3EActor.orthoAlertSubsystemMod(alertLevel);
    const asistTN    = OrthodoxAsist.matrixTN(OrthodoxAsist.flagsOf(this), sys.matrixUserMode);
    const wormTN     = OrthodoxWorms.deathwormTN(OrthodoxWorms.of(this));   // TODO 441 — Matrix p.93

    const subsOpts = [
      ['access',  'Access',  subs.access  ?? 0],
      ['control', 'Control', subs.control ?? 0],
      ['index',   'Index',   subs.index   ?? 0],
      ['files',   'Files',   subs.files   ?? 0],
      ['slave',   'Slave',   subs.slave   ?? 0],
    ].map(([v, l, r]) => `<option value="${v}" data-rating="${r}"${v === pre.subsystem ? ' selected' : ''}>${l} (Rating ${r}${alertMod ? ` +${alertMod} alert` : ''})</option>`).join('');

    let confirmed = false, subsystem = 'access', opName = 'System Test', deckerDice = compRating, deckerTN = 0, utilMod = 0, hpAlloc = 0, efMatrix = { dice: 0, note: '' };

    await foundry.applications.api.DialogV2.wait({
      window: { title: `${this.name}: System Test` },
      content: `<div style="padding:8px 0;display:flex;flex-direction:column;gap:8px">
        <p style="margin:0;font-size:12px;color:var(--color-text-dark-secondary)">
          Host: <strong>${host.name}</strong> (Sec. Value ${secVal}) &nbsp;|&nbsp;
          Computer: <strong>${compRating}</strong> &nbsp;|&nbsp;
          Hacking Pool: <strong>${hackPool}</strong> &nbsp;|&nbsp;
          Detect. Factor: <strong>${detectFactor}</strong>
          ${SR3EActor.woundTN(this) ? `&nbsp;|&nbsp; <span style="color:var(--sr-amber)">Wound +${SR3EActor.woundTN(this)} TN</span>` : ''}
          ${asistTN.mod ? `&nbsp;|&nbsp; <span style="color:var(--sr-amber)">${asistTN.note} TN</span>` : ''}
          ${wormTN ? `&nbsp;|&nbsp; <span style="color:var(--sr-amber)">${game.user.isGM ? 'Deathworm' : 'Something slows the deck:'} +${wormTN} TN</span>` : ''}
        </p>
        <label>Subsystem:
          <select id="ost-sub" style="width:100%;margin-top:2px">${subsOpts}</select>
        </label>
        <label>Operation name:
          <input type="text" id="ost-op" value="${foundry.utils.escapeHTML(pre.opName ?? 'System Test')}" style="width:100%;margin-top:2px">
        </label>
        <div style="display:flex;gap:10px;flex-wrap:wrap">
          <label>Utility TN modifier (−):
            <input type="number" id="ost-util" value="${pre.util ?? 0}" min="0" max="10" style="width:55px;margin-left:4px">
          </label>
          <label>Hacking Pool (0–${hpMax}):
            <input type="number" id="ost-hp" value="0" min="0" max="${hpMax}" style="width:55px;margin-left:4px">
          </label>
        </div>
        ${hpNote ? `<p style="margin:0;font-size:11px;color:var(--sr-muted)">${hpNote}</p>` : ''}
      </div>`,
      buttons: [
        {
          label: 'Roll', action: 'ok', default: true,
          callback: (_e, _b, dlg) => {
            confirmed  = true;
            const sel  = dlg.element.querySelector('#ost-sub');
            subsystem  = sel?.value ?? 'access';
            const subR = parseInt(sel?.options[sel.selectedIndex]?.dataset.rating ?? 0);
            opName     = dlg.element.querySelector('#ost-op')?.value?.trim() || 'System Test';
            utilMod    = Math.max(0, parseInt(dlg.element.querySelector('#ost-util')?.value) || 0);
            hpAlloc    = HackingPool.cap(parseInt(dlg.element.querySelector('#ost-hp')?.value) || 0, hpMax);
            deckerDice = compRating + hpAlloc;
            // ⚖ Codeslinger / Cracker +1, Codeblock / Choker −1 on the subsystem or operation they name (SRComp p.28, TODO 434).
            efMatrix   = game.sr3e.SR3EEdgesFlaws.matrixFor(this, { subsystem, operation: opName });
            deckerDice = Math.max(1, deckerDice + efMatrix.dice);
            // The decker's own wounds (SR3 p.125 — every test but resisting or avoiding damage).
            deckerTN   = Math.max(2, subR + alertMod - utilMod + SR3EActor.woundTN(this) + SR3EActor.standingTN(this) + OrthodoxCybercombat.cmPenalty(this.system.orthodoxMatrixCM?.value) + asistTN.mod + wormTN);
          },
        },
        { label: 'Cancel', action: 'cancel' },
      ],
    });
    if (!confirmed) return;
    game.sr3e.SR3EActionLedger?.charge(this, 'matrixAction', 'System Test');   // All Matrix actions are Complex — MDF p.8 (warn only)

    if (hpAlloc > 0) await this.update({ 'system.hackingPoolSpent': (sys.hackingPoolSpent ?? 0) + hpAlloc });

    const ctx = {
      deckerActorId: actorRef(this),
      hostActorId:   hostId,
      deckerName:    this.name,
      hostName:      host.name,
      opName,
      subsystem,
      deckerDice:    Math.max(1, deckerDice),
      deckerTN,
      hostDice:      Math.max(1, secVal),
      hostTN:        Math.max(2, detectFactor),
      compLabel: efMatrix.note ? `${compLabel} (${efMatrix.note})` : compLabel,
      secVal,
      worm: pre.worm ?? null,   // TODO 441 — an Infect or Disinfect operation
    };
    const payload = JSON.stringify(ctx).replace(/'/g, '&#39;');
    const _corner = (name, skill, dice, tn, tnLabel, dcls, tcls, role, owner) => `
      <div class="sr-miji-corner"
           data-corner-role="${role}" data-corner-owner="${owner ?? ''}" data-corner-label="${name}">
        <div class="sr-miji-name">${name}</div>
        <div class="sr-miji-skill">${skill}</div>
        <div class="sr-melee-field-row"><span>Dice:</span>
          <input type="number" class="${dcls}" value="${dice}" min="1" max="40" style="width:44px"/></div>
        <div class="sr-melee-field-row"><span>${tnLabel}:</span>
          <input type="number" class="${tcls}" value="${tn}" min="2" max="30" style="width:40px"/></div>
      </div>`;

    await ChatMessage.create({
      speaker: { alias: 'System Test' },
      content: `<div class="sr-roll-card sr-miji-card" data-twocorner="ost">
        <div class="sr-roll-header">💻 ${opName} — ${this.name} on ${host.name}</div>
        <div style="font-size:11px;color:var(--sr-muted);text-align:center;margin-bottom:4px">
          Subsystem: <strong>${subsystem.toUpperCase()}</strong>
          ${hpAlloc > 0 ? ` &nbsp;|&nbsp; HP spent: ${hpAlloc}` : ''}
        </div>
        <div class="sr-melee-boxing">
          ${_corner(this.name, ctx.compLabel, ctx.deckerDice, ctx.deckerTN,
                    'TN (subsys.)', 'sr-ost-decker-dice', 'sr-ost-decker-tn', 'decker', this.id)}
          <div class="sr-melee-vs">VS</div>
          ${_corner(host.name, `Sec.Value ${secVal} dice`, ctx.hostDice, ctx.hostTN,
                    'TN (Det.Factor)', 'sr-ost-host-dice', 'sr-ost-host-tn', 'host', hostId)}
        </div>
        ${SR3EActor.cornerActions(payload, [
          { role: 'decker', label: this.name, owner: this.id },
          { role: 'host',   label: host.name, owner: hostId },
        ])}
      </div>`,
      style: CONST.CHAT_MESSAGE_STYLES.ROLL,
    });
  }

  static async handleOrthodoxSystemTestRoll(btn) {
    const ctx  = JSON.parse(btn.dataset.payload);
    const card = btn.closest('.sr-miji-card');
    btn.disabled = true; btn.textContent = '⏳ Rolling…';

    // Each side's own submission first, this card's DOM only as a fallback (TODO 24).
    const sub = SR3EActor.meleeSubmissions(btn);
    const f   = (role, cls) => SR3EActor.cornerField(sub, role, cls, card);

    const deckerDice = Math.max(1, parseInt(f('decker', 'sr-ost-decker-dice')) || ctx.deckerDice);
    const hostDice   = Math.max(1, parseInt(f('host',   'sr-ost-host-dice'))   || ctx.hostDice);
    const deckerTN   = SR3EActor.cornerTN(f('decker', 'sr-ost-decker-tn'), ctx.deckerTN);
    const hostTN     = SR3EActor.cornerTN(f('host',   'sr-ost-host-tn'), ctx.hostTN);

    const deckerActor = actorFrom(ctx.deckerActorId);
    const hostActor   = actorFrom(ctx.hostActorId);
    if (!deckerActor || !hostActor) { ui.notifications.warn('Orthodox System Test: missing actor.'); return; }

    // Explosions are rolled on wave cards, and the result waits for them.
    return SR3EActor.rollOpposedPair('ortho-system', ctx,
      { actor: deckerActor, pool: deckerDice, tn: deckerTN, label: `💻 ${ctx.deckerName} — ${ctx.opName}` },
      { actor: hostActor,   pool: hostDice,   tn: hostTN,   label: `💻 ${ctx.hostName} — System Test` });
  }

  static async _postOrthoSystemResult(ctx, deckerDice, hostDice) {
    const deckerActor = actorFrom(ctx.deckerActorId);
    const dRes = SR3EActor.diceResult(deckerDice);
    const hRes = SR3EActor.diceResult(hostDice);

    const dHits = dRes.successes, hHits = hRes.successes;
    const won   = dHits >= hHits;

    // Update Security Tally on decker actor if host scored any successes
    // A traced intruder carries 1 extra on every increase (Matrix p.105, TODO 404).
    const tallyAdd = OrthodoxIC.tracedTally(hHits, !!deckerActor?.getFlag('The2ndChumming3e', 'traced'));
    if (hHits > 0 && deckerActor) {
      const curTally = deckerActor.system.orthodoxRunState?.securityTally ?? 0;
      await deckerActor.update({ 'system.orthodoxRunState.securityTally': curTally + tallyAdd });
    }

    const _dice = r => r.dice.map(d =>
      `<span class="chase-die${d.success ? ' chase-die-best' : ''}">${d.total}</span>`
    ).join('');

    const result = won
      ? `<div class="sr-staging-result" style="color:var(--sr-green)">✓ Success — ${ctx.deckerName} wins by ${dHits - hHits} (${dHits} vs ${hHits})</div>`
      : `<div class="sr-staging-result" style="color:var(--sr-red)">✗ Failure — host wins by ${hHits - dHits} (${dHits} vs ${hHits})</div>`;
    const tallyNote = hHits > 0
      ? `<div style="font-size:11px;color:var(--sr-amber);margin-top:4px">⚠ Security Tally +${tallyAdd}${tallyAdd > hHits ? ' (traced: 1 extra)' : ''} → now ${(deckerActor?.system.orthodoxRunState?.securityTally ?? 0)}</div>`
      : `<div style="font-size:11px;color:var(--sr-muted);margin-top:4px">Security Tally unchanged.</div>`;

    await ChatMessage.create({
      speaker: { alias: 'System Test' },
      content: `<div class="sr-roll-card sr-miji-card">
        <div class="sr-roll-header">💻 ${ctx.opName} — Result</div>
        <div class="sr-miji-result-grid">
          <div><strong>${ctx.deckerName}</strong>: ${dHits} hit${dHits !== 1 ? 's' : ''}<br>${_dice(dRes)}</div>
          <div><strong>${ctx.hostName}</strong>: ${hHits} hit${hHits !== 1 ? 's' : ''}<br>${_dice(hRes)}</div>
        </div>
        ${result}
        ${tallyNote}
      </div>`,
      style: CONST.CHAT_MESSAGE_STYLES.ROLL,
    });
    // Probe IC tests on every System Test (SR3 p.228, TODO 404) — the GM is reminded, never rolled for.
    const hostForProbe = actorFrom(ctx.hostActorId);
    if (deckerActor && hostForProbe) await game.sr3e.SR3EOrthoIC.probeReminder(deckerActor, hostForProbe);
    await game.sr3e.SR3EOrthoWorms.afterSystemTest(ctx, won);   // TODO 441 — Infect, Disinfect, and an infested subsystem (Matrix pp.92, 98-99)
  }

  // ── Orthodox Cybercombat ────────────────────────────────────────────────────

  async rollOrthodoxCybercombat() {
    game.sr3e.SR3EActionLedger?.begin(this);
    const sys  = this.system;
    const run  = sys.orthodoxRunState ?? {};
    const d    = sys.derived         ?? {};

    const hostId = run.currentHostId ?? '';
    const host   = hostId ? actorFrom(hostId) : null;
    if (!host) {
      ui.notifications.warn('Not logged on to a host. Use the Matrix tab to set a host first.');
      return;
    }

    const secCode = host.system.orthodoxSecurityCode ?? 'Green';
    const secVal  = host.system.orthodoxSecurityValue ?? 0;
    // TODO 275: the one derived pool — it follows the world's Matrix ruleset and reads an Orthodox
    // decker's actor-held deck stats itself.
    const hackPool = d.availableHackingPool ?? 0;

    // Targets on this host: deployed IC, and (TODO 405) other deckers' personas for Attack, Black Hammer and Killjoy.
    const targets = game.sr3e.SR3EOrthoCyber.opponents(this);
    if (!targets.length) {
      ui.notifications.warn('No deployed IC or other decker on this host.');
      return;
    }

    // The decker attacks, so their own wounds count (SR3 p.125) and so does their own Condition Monitor (p.226); the target's
    // resistance takes none. Deployed IC is a Legitimate icon on its own host (p.226); another decker is Intruding unless the GM
    // says otherwise. A recorded position or parry bonus (p.225) is pre-filled; all of it is editable.
    const own      = SR3EActor.woundTN(this) + SR3EActor.standingTN(this) + OrthodoxCybercombat.cmPenalty(sys.orthodoxMatrixCM?.value)
      + OrthodoxAsist.matrixTN(OrthodoxAsist.flagsOf(this), sys.matrixUserMode).mod
      + OrthodoxWorms.deathwormTN(OrthodoxWorms.of(this));
    const tnFor    = (t, status) => OrthodoxCybercombat.targetTN(secCode, status) + own + game.sr3e.SR3EOrthoCyber.attackMods(this, t).tn;
    const powerFor = t => game.sr3e.SR3EOrthoCyber.attackMods(this, t).power;
    const statusOf = t => (t.type === 'ic' ? 'legitimate' : 'intruding');
    const targetOpts = targets.map(a => {
      const label = a.type === 'ic'
        ? `${a.name} [${a.system.orthodoxIcType ?? a.system.icType ?? 'IC'}, Rating ${a.system.rating ?? 0}${a.system.orthodoxProactive === false ? ', reactive' : ''}]`
        : `${a.name} [decker persona]`;
      // Slow is not a cybercombat attack roll: its TN is the Security Value (SR3 p.222), plus the decker's own modifiers.
      const tnSlow = OrthodoxManeuvers.slowTest({ rating: 0, securityValue: secVal, mods: own + game.sr3e.SR3EOrthoCyber.attackMods(this, a).tn }).deckerTN;
      return `<option value="${a.id}" data-status="${statusOf(a)}" data-tn-legitimate="${tnFor(a, 'legitimate')}" data-tn-intruding="${tnFor(a, 'intruding')}" data-tn-slow="${tnSlow}"
        data-power="${powerFor(a)}" data-note="${foundry.utils.escapeHTML(game.sr3e.SR3EOrthoCyber.attackMods(this, a).notes.join('; '))}">${label}</option>`;
    }).join('');
    const programs = OrthodoxCybercombat.offensivePrograms(this.items);
    const first    = programs[0] ?? { name: 'Attack', rating: 1, kind: 'attack', level: 'M' };
    const lvlOf    = p => p.level ?? OrthodoxCybercombat.icLevel(secCode);   // Black Hammer / Killjoy: the IC Damage Table (p.221, p.230)
    const progOpts = programs.map((p, i) => `<option value="${i}">${p.name} ${p.rating}</option>`).join('')
      + '<option value="">Other (type the rating)</option>';
    const levelOpts = sel => OrthodoxCybercombat.LEVELS
      .map(l => `<option value="${l}" ${l === sel ? 'selected' : ''}>${l}</option>`).join('');

    let confirmed = false, targetId = null, atkName = first.name, atkDice = first.rating, atkTN = 0,
      hpAlloc = 0, atkPower = first.rating, dmgLevel = lvlOf(first), prog = programs[0] ?? null;
    // Picking a utility fills its rating, Power and level; the pool's ceiling follows the rating (SR3 p.44);
    // picking a target (or its status) fills the Target Number and any position bonus to Power.
    const optionsTarget = id => targets.find(t => t.id === id && t.type === 'ic');
    const defendingOf = (ic, q) => OrthodoxICOptions.defending(ic.system, {
      securityValue: secVal, penetration: q('#occ-pen').checked, chaser: q('#occ-chaser').checked, area: q('#occ-area').checked });
    let utility = { penetration: false, chaser: false, area: false };
    const wireHpCap = (_app, html) => {
      const q = sel => html.querySelector(sel);
      const dice = q('#occ-dice'), hp = q('#occ-hp'), pwr = q('#occ-pwr');
      const sync = () => { hp.max = HackingPool.cap(hackPool, parseInt(dice.value) || 0); };
      const retarget = fromTarget => {
        const opt = q('#occ-target').selectedOptions[0];
        if (fromTarget) q('#occ-status').value = opt.dataset.status;
        const slowing = programs[q('#occ-prog')?.value]?.kind === 'slow';
        q('#occ-tn').value = opt.dataset[slowing ? 'tnSlow' : q('#occ-status').value === 'legitimate' ? 'tnLegitimate' : 'tnIntruding'];
        pwr.value = (parseInt(dice.value) || 0) + (parseInt(opt.dataset.power) || 0);
        // IC options (Matrix pp.83-86): named lines, added to the editable TN. Slow is not a test to hit.
        const ic = optionsTarget(opt.value);
        const opts = ic ? defendingOf(ic, q) : null;
        const slow = programs[q('#occ-prog')?.value]?.kind === 'slow';
        if (opts && !slow) q('#occ-tn').value = Number(q('#occ-tn').value) + opts.tn;
        const o = ic ? OrthodoxICOptions.read(ic.system) : null;
        q('#occ-util').style.display = o && (o.armor || o.shield || o.shift || OrthodoxICOptions.cluster(o)) ? '' : 'none';
        q('#occ-note').textContent = [opt.dataset.note ? `Recorded: ${opt.dataset.note}` : '',
          ...(opts && !slow ? [...opts.lines, ...opts.warnings] : [])].filter(Boolean).join(' · ');
      };
      for (const id of ['#occ-pen', '#occ-chaser', '#occ-area']) q(id).addEventListener('change', () => retarget(false));
      dice.addEventListener('input', () => { pwr.value = dice.value; sync(); retarget(false); });
      q('#occ-target').addEventListener('change', () => retarget(true));
      q('#occ-status').addEventListener('change', () => retarget(false));
      q('#occ-prog')?.addEventListener('change', ev => {
        const p = programs[ev.target.value];
        if (!p) return retarget(false);
        dice.value = p.rating;
        q('#occ-level').value = lvlOf(p);
        sync(); retarget(false);
      });
      retarget(true);
    };

    await foundry.applications.api.DialogV2.wait({
      window: { title: `${this.name}: Cybercombat Attack` },
      content: `<div style="padding:8px 0;display:flex;flex-direction:column;gap:8px">
        <p style="margin:0;font-size:12px;color:var(--color-text-dark-secondary)">
          Host: <strong>${host.name}</strong> (${secCode}, Sec.Value ${secVal}) &nbsp;|&nbsp;
          HP Available: <strong>${hackPool}</strong>
          ${d.hackingPoolBlocked ? `<br>${d.hackingPoolBlocked}` : ''}
        </p>
        <label>Target:
          <select id="occ-target" style="width:100%;margin-top:2px">${targetOpts}</select>
        </label>
        <label>Offensive utility${programs.length ? '' : ' (none loaded — type the rating)'}:
          <select id="occ-prog" style="width:100%;margin-top:2px">${progOpts}</select>
        </label>
        <div style="display:flex;gap:10px;flex-wrap:wrap">
          <label>Utility rating (attack dice):
            <input type="number" id="occ-dice" value="${first.rating}" min="1" max="30" style="width:55px;margin-left:4px">
          </label>
          <label>Damage Power:
            <input type="number" id="occ-pwr" value="${first.rating}" min="1" max="30" style="width:55px;margin-left:4px">
          </label>
          <label>Level:
            <select id="occ-level" style="margin-left:4px">${levelOpts(lvlOf(first))}</select>
          </label>
        </div>
        <label>Target is:
          <select id="occ-status" style="margin-left:4px">
            <option value="legitimate">Legitimate (logged on with a passcode)</option>
            <option value="intruding">Intruding</option>
          </select>
        </label>
        <label>Attack TN${SR3EActor.woundTN(this) ? ` (wound +${SR3EActor.woundTN(this)})` : ''}${OrthodoxCybercombat.cmPenalty(sys.orthodoxMatrixCM?.value) ? ` (Matrix CM +${OrthodoxCybercombat.cmPenalty(sys.orthodoxMatrixCM?.value)})` : ''}:
          <input type="number" id="occ-tn" value="4" min="2" max="30" style="width:55px;margin-left:4px">
        </label>
        <div id="occ-util" style="display:none;font-size:12px">The utility has (Matrix pp.83-85):
          <label><input type="checkbox" id="occ-pen"> Penetration</label>
          <label><input type="checkbox" id="occ-chaser"> Chaser</label>
          <label><input type="checkbox" id="occ-area"> Area</label>
        </div>
        <div id="occ-note" style="font-size:11px;color:var(--sr-amber)"></div>
        <label>Hacking Pool (no more than the utility rating, SR3 p.44):
          <input type="number" id="occ-hp" value="0" min="0" max="${HackingPool.cap(hackPool, first.rating)}" style="width:55px;margin-left:4px">
        </label>
        <p style="margin:0;font-size:11px;color:var(--sr-muted)">
          IC resists with the host's Security Value (${secVal}); a persona with its Bod and Armor, against the Power (SR3 p.226).
          Black Hammer and Killjoy are black IC aimed at a decker (SR3 p.221); Slow works on proactive IC (SR3 p.224).
        </p>
      </div>`,
      buttons: [
        {
          label: 'Attack', action: 'ok', default: true,
          callback: (_e, _b, dlg) => {
            const q = sel => dlg.element.querySelector(sel);
            confirmed = true;
            targetId  = q('#occ-target')?.value;
            prog      = programs[q('#occ-prog')?.value] ?? null;
            atkName   = prog?.name ?? 'Attack';
            atkDice   = Math.max(1, parseInt(q('#occ-dice')?.value) || 1);
            atkTN     = Math.max(2, parseInt(q('#occ-tn')?.value)   || 4);
            atkPower  = Math.max(1, parseInt(q('#occ-pwr')?.value)  || atkDice);
            dmgLevel  = q('#occ-level')?.value || lvlOf(first);
            utility   = { penetration: q('#occ-pen').checked, chaser: q('#occ-chaser').checked, area: q('#occ-area').checked };
            const hpWant = parseInt(q('#occ-hp')?.value) || 0;
            hpAlloc   = HackingPool.cap(hpWant, HackingPool.cap(hackPool, atkDice));
            if (hpWant > hpAlloc) ui.notifications.info(`Hacking Pool held to ${hpAlloc}: no more than the utility rating or the pool (SR3 p.44).`);
          },
        },
        { label: 'Cancel', action: 'cancel' },
      ],
      render: (_event, dialog) => wireHpCap(dialog, dialog.element),
    });
    if (!confirmed || !targetId) return;
    // Every cybercombat attack is a Simple Action (SR3 p.226) — Orthodox, so not the Complex of MDF p.8 (warn only).
    game.sr3e.SR3EActionLedger?.charge(this, 'orthoCybercombat', 'Cybercombat');

    if (hpAlloc > 0) await this.update({ 'system.hackingPoolSpent': (sys.hackingPoolSpent ?? 0) + hpAlloc });
    const totalAtkDice = atkDice + hpAlloc;

    const targetActor = actorFrom(targetId);
    if (!targetActor) return;
    await game.sr3e.SR3EOrthoCyber.spendStances(this, targetActor);   // the position and parry bonuses are spent by this attack (p.225)

    if (prog?.kind === 'slow') {
      if (targetActor.type !== 'ic') return void ui.notifications.warn('Slow works on proactive IC only (SR3 p.222) — pick an IC.');
      return game.sr3e.SR3EOrthoCyber.slow(this, targetActor, prog, { atkTN, rating: atkDice, atkHp: hpAlloc });
    }
    if (targetActor.type !== 'ic') {
      // A persona: the decker's own utility, with the target's Bod/Armor test in its own corner (SR3 p.226). Black Hammer and
      // Killjoy are black IC — the target resists them twice (p.230).
      const blackType = OrthodoxCybercombat.blackType(prog?.kind);
      return SR3EActor.postOrthoICAttackCard(this, host, targetActor, {
        code: secCode, dmgLevel, atkPower, atkDice: totalAtkDice, atkTN,
        icType: blackType ?? atkName, icRating: prog?.rating ?? atkDice, attackerIsDecker: true,
        atkLabel: `${atkName} (${atkDice}${hpAlloc > 0 ? `+${hpAlloc}HP` : ''})`,
      });
    }
    if (OrthodoxCybercombat.blackType(prog?.kind)) ui.notifications.warn(`${atkName} is aimed at a decker (SR3 p.221) — resolving it as an ordinary attack on the IC.`);

    const icActor = actorFrom(targetId);
    if (!icActor) return;
    const icType    = icActor.system.orthodoxIcType ?? icActor.system.icType ?? 'IC';
    const icRating  = icActor.system.rating ?? 0;
    // Damage Resistance (SR3 p.226): the host's Security Value against the Power — moved by the IC's options (Matrix pp.85-86).
    const icOpts    = OrthodoxICOptions.defending(icActor.system, { securityValue: secVal, ...utility });
    const soakPool  = icOpts.dice;
    const soakTN    = OrthodoxCybercombat.resistTN({ power: atkPower, armor: icOpts.armor });

    const ctx = {
      deckerActorId: actorRef(this),
      icActorId:     targetId,
      hostActorId:   hostId,
      deckerName:    this.name,
      icName:        icActor.name,
      icType,
      atkName,
      atkDice:       totalAtkDice,
      atkTN,
      atkPower,
      soakPool,
      soakTN,
      secCode,
      dmgLevel,
    };
    const payload = JSON.stringify(ctx).replace(/'/g, '&#39;');
    const _corner = (name, skill, dice, tn, tnLabel, dcls, tcls, role, owner) => `
      <div class="sr-miji-corner"
           data-corner-role="${role}" data-corner-owner="${owner ?? ''}" data-corner-label="${name}">
        <div class="sr-miji-name">${name}</div>
        <div class="sr-miji-skill">${skill}</div>
        <div class="sr-melee-field-row"><span>Dice:</span>
          <input type="number" class="${dcls}" value="${dice}" min="1" max="40" style="width:44px"/></div>
        <div class="sr-melee-field-row"><span>${tnLabel}:</span>
          <input type="number" class="${tcls}" value="${tn}" min="2" max="30" style="width:40px"/></div>
      </div>`;

    await ChatMessage.create({
      speaker: { alias: 'Cybercombat' },
      content: `<div class="sr-roll-card sr-miji-card" data-twocorner="occ">
        <div class="sr-roll-header">⚔ ${this.name} attacks ${icActor.name} [${icType}]</div>
        <div style="font-size:11px;color:var(--sr-muted);text-align:center;margin-bottom:4px">
          ${host.name} (${secCode}) &nbsp;|&nbsp; Base damage: <strong>${atkPower}${dmgLevel}</strong>
          ${hpAlloc > 0 ? ` &nbsp;|&nbsp; HP spent: ${hpAlloc}` : ''}
        </div>
        ${[...icOpts.lines, ...icOpts.warnings].map(l => `<div style="font-size:11px;color:var(--sr-amber);text-align:center">${l}</div>`).join('')}
        <div class="sr-melee-boxing">
          ${_corner(this.name, `${atkName} (${atkDice}${hpAlloc > 0 ? `+${hpAlloc}HP` : ''})`,
                    totalAtkDice, atkTN, 'TN (attack)', 'sr-occ-atk-dice', 'sr-occ-atk-tn', 'attacker', this.id)}
          <div class="sr-melee-vs">VS</div>
          ${_corner(icActor.name, `Damage Resistance (Sec.Val ${secVal}${soakPool !== secVal ? ` → ${soakPool} dice` : ''})`,
                    soakPool, soakTN, 'TN (Power)', 'sr-occ-soak-dice', 'sr-occ-soak-tn', 'defender', targetId)}
        </div>
        ${SR3EActor.cornerActions(payload, [
          { role: 'attacker', label: this.name,    owner: this.id },
          { role: 'defender', label: icActor.name, owner: targetId },
        ])}
      </div>`,
      style: CONST.CHAT_MESSAGE_STYLES.ROLL,
    });
  }

  // ── Orthodox IC Attack (IC → Decker) ───────────────────────────────────────

  async rollOrthodoxICAttack() {
    const sys  = this.system;
    // Tar IC does no damage: it tests against the utility the decker used (TODO 372, SR3 p.228).
    if (OrthodoxTarIC.kind(sys.orthodoxIcType)) return game.sr3e.SR3ETarIC.start(this);
    // Probe, scramble, crippler, ripper and trace do not fight like killer IC (TODO 404, SR3 pp.227-229, Matrix p.104).
    if (await game.sr3e.SR3EOrthoIC.start(this)) return;
    const host = sys.activeHostId ? actorFrom(sys.activeHostId) : null;
    if (!host) return void ui.notifications.warn('No host linked — open the IC sheet and use Set Host.');

    const code   = host.system.orthodoxSecurityCode ?? 'Green';
    const secVal = host.system.orthodoxSecurityValue ?? 0;
    // IC options (Matrix pp.85-86): expert offense / defense move the attack dice; cascading raises them and the Rating.
    const icOpts = OrthodoxICOptions.attacking(sys, { securityValue: secVal });
    const rating = icOpts.rating;
    const dmgLevel = OrthodoxCybercombat.icLevel(code);
    // The IC's own Condition Monitor modifies its tests (p.226); a Legitimate decker: the GM edits it (p.226)
    const cmTN     = OrthodoxCybercombat.cmPenalty(sys.orthodoxMatrixCM?.value);
    const atkTN    = OrthodoxCybercombat.targetTN(code, 'intruding') + cmTN;

    if (!secVal) return void ui.notifications.warn('Host Security Value is 0 — set it on the host sheet first.');

    // Target decker selection — the deckers running THIS host (Set Host writes
    // `orthodoxRunState.currentHostId`); every live character only when nobody is on it (F2).
    const live    = game.actors.filter(a =>
      (a.type === 'character' || a.type === 'npc') && game.sr3e.isLiveActor(a)
    );
    const onHost  = live.filter(a => a.system.orthodoxRunState?.currentHostId === host.id);
    const deckers = onHost.length ? onHost : live;
    if (!deckers.length) return void ui.notifications.warn('No valid decker targets in world.');

    // Name only. The `data-cc` / `data-hp` attributes that used to ride along existed
    // solely to feed the decker's own dice and Hacking Pool into this dialog; both belong
    // to the decker's corner now, so publishing them here would only tempt a re-add.
    // A recorded position or parry bonus (SR3 p.225) is pre-filled into the TN and Power fields below.
    const modsOf = a => game.sr3e.SR3EOrthoCyber.attackMods(this, a);
    // A traced intruder is attacked at −1 TN by proactive IC (Matrix p.105); a black IC's Rating counts +2 against an icon that is down (SR3 p.230).
    const tracedOf = a => !!a.getFlag('The2ndChumming3e', 'traced');
    const downOf   = a => OrthodoxBlackIC.kind(sys.orthodoxIcType) && (a.system.orthodoxMatrixCM?.value ?? 0) >= 10;
    // A scout IC's probing successes add dice to the next proactive attack on that intruder (Matrix p.104, TODO 430).
    const scoutOf  = a => a.getFlag('The2ndChumming3e', 'scoutDice')?.dice ?? 0;
    const noteOf   = a => [...modsOf(a).notes, tracedOf(a) ? 'traced −1 TN' : '', downOf(a) ? 'icon down: Rating +2' : '', scoutOf(a) ? `scouted: +${scoutOf(a)} dice` : ''].filter(Boolean).join('; ');
    const deckerOpts = deckers.map(a => `<option value="${a.id}" data-tn="${OrthodoxIC.tracedAttackTN(atkTN + icOpts.tn + modsOf(a).tn, tracedOf(a))}"
      data-power="${OrthodoxIC.blackRating(rating, downOf(a)) + modsOf(a).power}" data-dice="${OrthodoxIC.scoutAttackDice(icOpts.dice, scoutOf(a))}" data-note="${foundry.utils.escapeHTML(noteOf(a))}">${a.name}</option>`).join('');

    let confirmed = false, targetId = null;
    let atkDiceOverride = icOpts.dice, atkTNOverride = atkTN + icOpts.tn, atkPower = rating;

    // The `renderDialogV2` hook that lived here existed only to mirror the selected
    // decker's Cybercombat rating and Hacking Pool into fields the IC should never have
    // had. Both fields are gone, the select needs no wiring, and so the hook goes too —
    // one less global listener that could cross-wire two open dialogs.

    await foundry.applications.api.DialogV2.wait({
      window: { title: `${this.name}: Attack Decker` },
      content: `<div style="padding:8px 0;display:flex;flex-direction:column;gap:8px">
        <p style="margin:0;font-size:12px;color:var(--color-text-dark-secondary)">
          Host: <strong>${host.name}</strong> (${code}) &nbsp;|&nbsp;
          IC attack pool: <strong>${icOpts.dice}d6</strong>, TN <strong>${atkTN}</strong>
          &nbsp;|&nbsp; Base damage: <strong>${rating}${dmgLevel}</strong>
        </p>
        <label>Target decker:
          <select id="icia-target" style="width:100%;margin-top:2px">${deckerOpts}</select>
        </label>
        <div style="font-size:11px;color:var(--sr-muted);line-height:1.4">
          The decker sets their own Damage Resistance Test (Bod, Armor, Hacking Pool) in their corner of the card.
        </div>
        <div style="display:flex;gap:10px;flex-wrap:wrap">
          <label>IC attack dice (${icOpts.dice}):
            <input type="number" id="icia-atk-dice" value="${icOpts.dice}" min="1" max="30"
              style="width:54px;margin-left:4px">
          </label>
          <label>Attack TN (${atkTN} vs Intruding):
            <input type="number" id="icia-atk-tn" value="${atkTN + icOpts.tn}" min="2" max="30"
              style="width:54px;margin-left:4px">
          </label>
          <label>Power (${rating}):
            <input type="number" id="icia-pwr" value="${rating}" min="1" max="30"
              style="width:54px;margin-left:4px">
          </label>
        </div>
        <div id="icia-note" style="font-size:11px;color:var(--sr-amber)">${cmTN ? `${this.name}'s Matrix CM adds +${cmTN} to its TN.` : ''}</div>
      </div>`,
      render: (_event, dialog) => {
        const q = sel => dialog.element.querySelector(sel);
        const fill = () => {
          const opt = q('#icia-target').selectedOptions[0];
          q('#icia-atk-tn').value = opt.dataset.tn;
          q('#icia-pwr').value = opt.dataset.power;
          q('#icia-atk-dice').value = opt.dataset.dice;
          q('#icia-note').textContent = [cmTN ? `Matrix CM +${cmTN}` : '', ...icOpts.lines, ...icOpts.warnings, opt.dataset.note ? `Recorded: ${opt.dataset.note}` : ''].filter(Boolean).join(' · ');
        };
        q('#icia-target').addEventListener('change', fill);
        fill();
      },
      buttons: [
        {
          label: 'Post Card', action: 'ok', default: true,
          callback: (_e, _b, dlg) => {
            confirmed       = true;
            targetId        = dlg.element.querySelector('#icia-target')?.value;
            atkDiceOverride = Math.max(1, parseInt(dlg.element.querySelector('#icia-atk-dice')?.value)  || icOpts.dice);
            atkTNOverride   = Math.max(2, parseInt(dlg.element.querySelector('#icia-atk-tn')?.value)    || atkTN + icOpts.tn);
            atkPower        = Math.max(1, parseInt(dlg.element.querySelector('#icia-pwr')?.value)       || rating);
          },
        },
        { label: 'Cancel', action: 'cancel' },
      ],
    });
    if (!confirmed || !targetId) return false;

    const deckerActor = actorFrom(targetId);
    if (!deckerActor) return;
    if (deckerActor.getFlag('The2ndChumming3e', 'scoutDice')) await deckerActor.unsetFlag('The2ndChumming3e', 'scoutDice');   // the scout's extra dice are spent on this attack
    await game.sr3e.SR3EOrthoCyber.spendStances(this, deckerActor);   // an IC's position bonus and the decker's parry are spent (p.225)
    await SR3EActor.postOrthoICAttackCard(this, host, deckerActor, {
      code, dmgLevel, atkPower, atkDice: atkDiceOverride, atkTN: atkTNOverride,
      icType: sys.orthodoxIcType ?? '', icRating: rating,
    });
  }

  /**
   * The Orthodox attack-on-a-persona card — an IC's, or (TODO 405) a decker's own attack, Black Hammer or Killjoy. One side
   * configures the attacker; the target decker's corner is theirs (see the note below). `o` = { code, dmgLevel, atkPower, atkDice,
   * atkTN, icType, icRating, attackerIsDecker, atkLabel }.
   */
  static async postOrthoICAttackCard(attacker, host, deckerActor, o) {
    const { code, dmgLevel, atkPower, atkDice, atkTN, icType, icRating, attackerIsDecker = false } = o;
    const atkLabel = o.atkLabel ?? `Security Value (${atkDice}d6)`;
    /**
     * ⚠ NOTHING of the decker's is chosen or spent here.
     *
     * This dialog used to carry "Decker defense dice" and "Decker HP allocation", and then
     * committed the allocation with `deckerActor.update({ hackingPoolSpent })` — before the
     * decker had even seen the card. IC is GM-run, so that was the GM choosing a player's
     * defence AND spending their limited Hacking Pool for them. Of all eight cards this was
     * the worst instance, because Hacking Pool does not come back until the pools refresh.
     *
     * The decker's corner is theirs: dice seeded from their persona's Bod, Armor from the loaded
     * utility, a Hacking Pool field they fill in themselves, and the owner gate makes them read-only to
     * the IC. The spend happens in `handleOrthodoxICAttackRoll`, from what they submitted.
     */
    // SR3 p.226: no evasion — the icon makes a Damage Resistance Test with its Bod. No wound or spell
    // modifiers on it (p.126, p.178). Hardening only counts against black IC (p.206).
    const bod          = deckerActor.system.orthodoxDeck?.bod ?? 0;
    const armorProg    = OrthodoxCybercombat.armorProgram(deckerActor.items);
    const armor        = armorProg?.rating ?? 0;
    const hardening    = OrthodoxBlackIC.kind(icType) ? SR3EActor.hardeningOf(deckerActor) : 0;
    const totalDefDice = Math.max(1, bod);
    const defSkillDice = bod;
    const defHpAvail   = HackingPool.cap(deckerActor.system.derived?.availableHackingPool ?? 0, defSkillDice);
    const wormTN       = OrthodoxWorms.deathwormTN(OrthodoxWorms.of(deckerActor));   // Resistance Tests too, Matrix p.93
    const defTN        = OrthodoxCybercombat.resistTN({ power: atkPower, armor, hardening }) + wormTN;
    const baseCode     = `${atkPower}${dmgLevel}`;

    const ctx = {
      icActorId:     actorRef(attacker),
      deckerActorId: actorRef(deckerActor),
      hostActorId:   actorRef(host),
      icName:        attacker.name,
      deckerName:    deckerActor.name,
      secCode:       code,
      dmgLevel,
      atkPower,
      atkDice,
      atkTN,
      defDice:       totalDefDice,
      defSkillDice,   // SR3 p.44 — the Hacking Pool cap on the resistance test: the Bod dice
      armor,
      armorProgramId: armorProg?.id ?? '',
      hardening,
      baseCode,
      icType:        icType ?? '',
      attackerIsDecker,   // SR3 p.230 — a black IC hit adds the decker's own Resistance Test
      icRating,
    };
    const payload = JSON.stringify(ctx).replace(/'/g, '&#39;');

    // `extra` is the decker's own rows (Hacking Pool, Armor). IC has neither, and an inert box there
    // would invite someone to fill it in. `tn === ''` leaves the field computed from Power and Armor.
    const _corner = (name, skill, dice, tn, tnLabel, dcls, tcls, role, owner, extra = '', tnHint = '') => `
      <div class="sr-miji-corner"
           data-corner-role="${role}" data-corner-owner="${owner ?? ''}" data-corner-label="${name}">
        <div class="sr-miji-name">${name}</div>
        <div class="sr-miji-skill">${skill}</div>
        <div class="sr-melee-field-row"><span>Dice:</span>
          <input type="number" class="${dcls}" value="${dice}" min="1" max="40" style="width:44px"/></div>
        ${extra}
        <div class="sr-melee-field-row"><span>${tnLabel}:</span>
          <input type="number" class="${tcls}" value="${tn}" placeholder="${tnHint}" min="2" max="30" style="width:40px"/></div>
      </div>`;
    const deckerRows = `
        <div class="sr-melee-field-row"><span>Armor:</span>
          <input type="number" class="sr-icia-def-armor" value="${armor}" min="0" max="30" style="width:44px"/></div>
        <div class="sr-melee-field-row"><span>Hack pool:</span>
          <input type="number" class="sr-icia-def-hp" value="0" min="0" max="${defHpAvail}" style="width:44px"/>
          <span style="font-size:10px;color:var(--sr-muted)">/ ${defHpAvail}</span></div>`;

    await ChatMessage.create({
      speaker: { alias: 'Cybercombat' },
      content: `<div class="sr-roll-card sr-miji-card" data-twocorner="icia">
        <div class="sr-roll-header">⚔ ${attacker.name} attacks ${deckerActor.name}</div>
        <div style="font-size:11px;color:var(--sr-muted);text-align:center;margin-bottom:4px">
          ${host.name} (${code}) &nbsp;|&nbsp; Base damage: <strong>${baseCode}</strong>
          &nbsp;|&nbsp; Resist TN = Power ${atkPower} − Armor${hardening ? ` − Hardening ${hardening}` : ''} (SR3 p.226)
        </div>
        <div class="sr-melee-boxing">
          ${_corner(attacker.name, atkLabel,
                    atkDice, atkTN, 'TN', 'sr-icia-atk-dice', 'sr-icia-atk-tn', 'attacker', attacker.id)}
          <div class="sr-melee-vs">VS</div>
          ${_corner(deckerActor.name, bod ? `Damage Resistance (Bod ${bod})` : 'Damage Resistance (Bod not set)',
                    totalDefDice, '', 'TN', 'sr-icia-def-dice', 'sr-icia-def-tn', 'defender', actorRef(deckerActor),
                    deckerRows, defTN)}
        </div>
        ${SR3EActor.cornerActions(payload, [
          { role: 'attacker', label: attacker.name,    owner: attacker.id },
          { role: 'defender', label: deckerActor.name, owner: actorRef(deckerActor) },
        ])}
      </div>`,
      style: CONST.CHAT_MESSAGE_STYLES.ROLL,
    });
  }

  static async handleOrthodoxICAttackRoll(btn) {
    const ctx  = JSON.parse(btn.dataset.payload);
    const card = btn.closest('.sr-miji-card');
    btn.disabled = true; btn.textContent = '⏳ Rolling…';

    // Each side's own submission first, this card's DOM only as a fallback (TODO 24).
    const sub = SR3EActor.meleeSubmissions(btn);
    const f   = (role, cls) => SR3EActor.cornerField(sub, role, cls, card);

    const atkDice = Math.max(1, parseInt(f('attacker', 'sr-icia-atk-dice')) || ctx.atkDice);
    const defDice = Math.max(0, parseInt(f('defender', 'sr-icia-def-dice')) || ctx.defDice);
    const atkTN   = SR3EActor.cornerTN(f('attacker', 'sr-icia-atk-tn'), ctx.atkTN);
    // A blank TN is computed from the Armor the decker submitted (SR3 p.226).
    const armorRaw = parseInt(f('defender', 'sr-icia-def-armor'));
    const armor    = Number.isFinite(armorRaw) ? Math.max(0, armorRaw) : (ctx.armor ?? 0);
    const defTN    = SR3EActor.cornerTN(f('defender', 'sr-icia-def-tn'),
      OrthodoxCybercombat.resistTN({ power: ctx.atkPower, armor, hardening: ctx.hardening }) + OrthodoxWorms.deathwormTN(OrthodoxWorms.of(actorFrom(ctx.deckerActorId))));

    const icActor     = actorFrom(ctx.icActorId);
    const deckerActor = actorFrom(ctx.deckerActorId);
    if (!icActor || !deckerActor) { ui.notifications.warn('Orthodox IC Attack: missing actor.'); return; }

    // The decker's Hacking Pool is charged HERE, from what the decker themselves submitted,
    // and only what they actually have is deducted and rolled. It used to be committed by
    // the IC's setup dialog with a bare `update`, before the decker had seen the card.
    const defHpWant  = HackingPool.cap(parseInt(f('defender', 'sr-icia-def-hp')) || 0, ctx.defSkillDice ?? ctx.defDice);
    const defHpSpent = defHpWant > 0 ? await deckerActor.spendHackingPool(defHpWant) : 0;

    return SR3EActor.rollOpposedPair('ortho-ic', { ...ctx, armor },
      { actor: icActor,     pool: atkDice,              tn: atkTN, label: `⚔ ${ctx.icName} attacks` },
      { actor: deckerActor, pool: defDice + defHpSpent, tn: defTN, label: `🛡 ${ctx.deckerName} resists` });
  }

  /**
   * Black IC's second Resistance Test, on the decker's own track (SR3 p.230): Body (lethal, Physical) or Willpower
   * (non-lethal, Stun); Hardening off the Power; no Hacking Pool. Plus the jack-out rule. Offered, never applied.
   * The icon's own test is the Matrix CM assign below, as against killer IC. Empty for any other IC.
   */
  static _orthoBlackICHtml(ctx, staged) {
    const listed = OrthodoxBlackIC.kind(ctx.icType);
    if (!listed) return '';
    const decker = actorFrom(ctx.deckerActorId);
    // A tortoise's icon takes the hit; its user cannot be hurt, so no second test, last shot or side effect (SR3 p.208).
    if (OrthodoxMode.isShockImmune(decker?.system?.matrixUserMode)) {
      return `<div class="sr-staging-result">${OrthodoxMode.IMMUNE_NOTE} Only the icon takes this hit.</div>
        ${game.sr3e.SR3EOrthoAsist.jackOutButton(ctx.deckerActorId, ctx.icRating, ctx.deckerName)}`;
    }
    const hardening = SR3EActor.hardeningOf(decker);
    // Lethal black IC only kills a user on a HOT ASIST; on a cold one it acts as non-lethal (Matrix p.109).
    const kind = OrthodoxIC.effectiveBlack(listed, decker?.system?.matrixUserMode);
    const r = OrthodoxBlackIC.deckerResist(kind, staged, hardening);
    const soakCtx = {
      attackerActorId: ctx.icActorId,
      targetActorId:   ctx.deckerActorId,
      isMelee:         false,
      stagedPower:     r.power,
      stagedLevel:     r.level,
      isStun:          r.isStun,
      rawDamage:       `${r.power}${r.level}`,
      resistAttr:      r.resistAttr,
      noArmor:         true,
      noArmorNote:     `Black IC: Hardening already taken off the Power; no Hacking Pool (Karma Pool allowed) — ${OrthodoxBlackIC.PAGE}`,
      noKnockdown:     true,
    };
    // An ICCM filter gives a second test with the other attribute; the decker keeps the better (Matrix p.21).
    const iccm = !!decker && OrthodoxAsist.flagsOf(decker).iccm;
    const soakButtons = OrthodoxAsist.resistAttrs(r.resistAttr, iccm).map(a => `<div class="sr-soak-action"><button class="sr-soak-btn" data-payload='${
      JSON.stringify({ ...soakCtx, resistAttr: a }).replace(/'/g, '&#39;')
    }'>🛡 ${ctx.deckerName}: Resist the black IC (${a === 'body' ? 'Body' : 'Willpower'})</button></div>`).join('\n      ');
    return `<div class="sr-staging-result" style="color:var(--sr-red)">☠ ${kind === 'lethal' ? 'Lethal' : 'Non-lethal'} black IC:
        <strong>${r.power}${r.level} ${r.isStun ? 'Stun (Mental)' : 'Physical'}</strong> to ${ctx.deckerName} as well as the icon (${OrthodoxBlackIC.PAGE})</div>
      <div class="sr-roll-meta" style="font-size:11px">Jacking out now takes a Complex Action and a Willpower (${OrthodoxBlackIC.jackOutTN(ctx.icRating)}) Test,
        and the IC gets one more attack first; with the icon down its Rating counts +2.</div>
      ${kind !== listed ? `<div class="sr-roll-meta" style="font-size:11px">${ctx.deckerName} is on a cold ASIST: lethal black IC acts as non-lethal (Matrix p.109).</div>` : ''}
      ${iccm ? `<div class="sr-roll-meta" style="font-size:11px">ICCM filter: roll both, use the better and assign only that wound; Karma Pool dice go on the one chosen (Matrix p.21).</div>` : ''}
      ${soakButtons}
      ${game.sr3e.SR3EOrthoAsist.jackOutButton(ctx.deckerActorId, ctx.icRating, ctx.deckerName)}
      ${game.sr3e.SR3EOrthoIC.variantHtml(ctx, staged)}
      ${game.sr3e.SR3EOrthoIC.blackPartingShot(ctx)}`;
  }

  static async _postOrthoICAttackResult(ctx, icDice, deckerDice) {
    const aRes = SR3EActor.diceResult(icDice);
    const dRes = SR3EActor.diceResult(deckerDice);

    const aHits = aRes.successes, dHits = dRes.successes;

    const _dice = r => r.dice.map(d =>
      `<span class="chase-die${d.success ? ' chase-die-best' : ''}">${d.total}</span>`
    ).join('');

    const res = OrthodoxCybercombat.resolve({ atkHits: aHits, resHits: dHits, level: ctx.dmgLevel });
    let outcome;
    if (!res.hit) {
      outcome = `<div class="sr-staging-result" style="color:var(--sr-green)">✓ ${ctx.icName} misses (no successes)</div>`;
    } else {
      // Black IC tests the decker too, from the attack's own successes (p.230) — whatever the icon resisted.
      outcome = SR3EActor._orthoBlackICHtml(ctx, { power: ctx.atkPower, level: OrthodoxCybercombat.stagedUp(ctx.dmgLevel, aHits) });
      if (!res.damaged) {
        outcome += `<div class="sr-staging-result" style="color:var(--sr-green)">
          ✓ ${ctx.deckerName}'s icon resists all of it (${dHits} vs ${aHits})</div>`;
      } else {
        const finalCode = `${ctx.atkPower}${res.level}`;
        const assignCtx = JSON.stringify({
          deckerActorId: ctx.deckerActorId,
          deckerName:    ctx.deckerName,
          hostActorId:   ctx.hostActorId,
          dmgCode:       finalCode,
          boxes:         res.boxes,
          // TODO 404 — what a crash adds depends on the IC (blaster, sparky, black IC)
          icActorId:     ctx.icActorId, icName: ctx.icName, icType: ctx.icType, icRating: ctx.icRating,
          attackerIsDecker: !!ctx.attackerIsDecker,
        }).replace(/'/g, '&#39;');
        const s_ = res.boxes !== 1 ? 'es' : '';
        outcome += `<div class="sr-staging-result" style="color:var(--sr-red)">
          ✗ Hit! ${SR3EActor._stageText(res.stages)} → <strong>${finalCode}</strong> (${res.boxes} box${s_}) on ${ctx.deckerName}'s icon
        </div>
        ${game.sr3e.SR3EOrthoCyber.overloadButton({ ...ctx, blackIC: !!OrthodoxBlackIC.kind(ctx.icType) }, res.level)}
        <div class="sr-soak-action">
          <button class="sr-icia-assign-btn" data-payload='${assignCtx}'>
            💻 Assign ${res.boxes} box${s_} to ${ctx.deckerName}'s Matrix CM
          </button>
        </div>`;
        // Armor loses a point each time damage gets through (p.222) — offered, never applied.
        if (ctx.armorProgramId && ctx.armor > 0) {
          const armorCtx = JSON.stringify({ deckerActorId: ctx.deckerActorId, programId: ctx.armorProgramId })
            .replace(/'/g, '&#39;');
          outcome += `<div class="sr-soak-action">
            <button class="sr-armor-degrade-btn" data-payload='${armorCtx}'>
              🛡 Lower ${ctx.deckerName}'s Armor utility by 1 (SR3 p.222)
            </button>
          </div>`;
        }
      }
    }

    // A cascading IC that missed, or whose hit did nothing, offers its step (Matrix p.85).
    if (!ctx.attackerIsDecker) outcome += game.sr3e.SR3EOrthoIC.cascadeOffer(ctx.icActorId, { attackHits: aHits, neutralised: res.hit && !res.damaged });

    await ChatMessage.create({
      speaker: { alias: 'Cybercombat' },
      content: `<div class="sr-roll-card sr-miji-card">
        <div class="sr-roll-header">⚔ IC Attack Result — ${ctx.icName} vs ${ctx.deckerName}</div>
        <div class="sr-miji-result-grid">
          <div><strong>${ctx.icName}</strong> (attack): ${aHits} hit${aHits !== 1 ? 's' : ''}<br>${_dice(aRes)}</div>
          <div><strong>${ctx.deckerName}</strong> (resist): ${dHits} hit${dHits !== 1 ? 's' : ''}<br>${_dice(dRes)}</div>
        </div>
        ${outcome}
      </div>`,
      style: CONST.CHAT_MESSAGE_STYLES.ROLL,
    });
  }

  /** "2 net up" / "1 stage down" — how the Damage Level moved (SR3 p.226). */
  static _stageText(stages) {
    if (!stages) return 'Base level';
    const n = Math.abs(stages);
    return `${n} stage${n !== 1 ? 's' : ''} ${stages > 0 ? 'up' : 'down'}`;
  }

  /** The offered Armor loss after a hit (SR3 p.222). */
  static async handleOrthodoxArmorDegrade(btn) {
    const ctx  = JSON.parse(btn.dataset.payload);
    btn.disabled = true;
    const prog = actorFrom(ctx.deckerActorId)?.items.get(ctx.programId);
    if (!prog) return void ui.notifications.warn('Armor utility not found.');
    const rating = OrthodoxCybercombat.degradedArmor(prog.system.rating);
    await prog.update({ 'system.rating': rating });
    ui.notifications.info(`${prog.name}: rating ${rating}. A Swap Memory operation loads a fresh copy.`);
  }

  static async handleOrthodoxICAssign(btn) {
    const ctx         = JSON.parse(btn.dataset.payload);
    btn.disabled      = true;
    const deckerActor = actorFrom(ctx.deckerActorId);
    if (!deckerActor) { ui.notifications.warn('Target decker not found.'); return; }

    const cur    = deckerActor.system.orthodoxMatrixCM?.value ?? 0;
    const newVal = Math.min(10, cur + ctx.boxes);
    await deckerActor.update({ 'system.orthodoxMatrixCM.value': newVal }, { sr3eCrashCard: true });   // this handler posts the crash card itself

    if (newVal >= 10 && cur < 10) {
      // Cyberdeck just crashed — trigger dumpshock
      const host      = ctx.hostActorId ? actorFrom(ctx.hostActorId) : null;
      const secCode   = host?.system?.orthodoxSecurityCode ?? 'Green';
      // SR3 p.226-227: Stun, Power = Security Value, level by Security Code (TODO 202).
      const ds        = SR3EActor.orthoDumpShock(secCode, host?.system?.orthodoxSecurityValue ?? 6);
      const soakCtx    = JSON.stringify({
        attackerActorId: null,
        targetActorId:   ctx.deckerActorId,
        isMelee:         false,
        stagedPower:     ds.power,
        stagedLevel:     ds.level,
        isStun:          true,
        rawDamage:       `${ds.power}${ds.level}`,
        resistAttr:      'willpower',   // the maintainer's ruling, 2026-09-27 (TODO 201)
        noArmor:         true,          // no armour against dump shock — the maintainer's ruling, 2026-09-28
        noArmorNote:     'Dump shock — no armour applies',
      }).replace(/'/g, '&#39;');

      const immune = OrthodoxMode.isShockImmune(deckerActor.system.matrixUserMode);
      // What the crashing IC adds (TODO 404): a blaster's or sparky's shot at the MPCP; black IC leaves the connection UP (SR3 p.230).
      const extras = game.sr3e.SR3EOrthoIC.crashExtras(ctx);
      await ChatMessage.create({
        speaker: { alias: 'Matrix' },
        content: `<div class="sr-roll-card">
          <div class="sr-roll-header" style="color:var(--sr-red)">${extras.iconDown ? '☠ Icon Down' : '⚡ Cyberdeck Crashed'} — ${ctx.deckerName}</div>
          <div class="sr-staging-result">
            ${immune ? `Matrix CM full — ${ctx.deckerName}'s icon crashes. ${OrthodoxMode.IMMUNE_NOTE}` : `${extras.iconDown
              ? `Matrix CM full. Dump shock (${secCode} host) waits for the moment ${ctx.deckerName} jacks out or the connection is cut:`
              : `Matrix CM full — ${ctx.deckerName} is forcibly disconnected.
            Dump shock (${secCode} host):`} <strong>${ds.power}${ds.level} Stun</strong> (SR3 p.226-227)`}
          </div>
          ${extras.html}
          ${ds.onTable || immune ? '' : `<div class="sr-roll-meta" style="font-size:11px;color:var(--sr-amber)">
            ${secCode} is not on the Dump Shock Damage Levels table (Blue–Red) — Serious shown; adjust by hand.</div>`}
          ${immune ? '' : `<div class="sr-soak-action">
            <button class="sr-soak-btn" data-payload='${soakCtx}'>
              🛡 ${ctx.deckerName}: Resist Dumpshock (Willpower)
            </button>
          </div>`}
        </div>`,
        style: CONST.CHAT_MESSAGE_STYLES.ROLL,
      });
    } else if (newVal > cur) {
      ui.notifications.info(`${ctx.deckerName}: Matrix CM ${cur} → ${newVal}/10 (${ctx.dmgCode})`);
    }
  }

  static async handleOrthodoxCybercombatRoll(btn) {
    const ctx  = JSON.parse(btn.dataset.payload);
    const card = btn.closest('.sr-miji-card');
    btn.disabled = true; btn.textContent = '⏳ Rolling…';

    // Each side's own submission first, this card's DOM only as a fallback (TODO 24).
    const sub = SR3EActor.meleeSubmissions(btn);
    const f   = (role, cls) => SR3EActor.cornerField(sub, role, cls, card);

    const atkDice  = Math.max(1, parseInt(f('attacker', 'sr-occ-atk-dice'))  || ctx.atkDice);
    const soakDice = Math.max(1, parseInt(f('defender', 'sr-occ-soak-dice')) || ctx.soakPool);
    const atkTN    = SR3EActor.cornerTN(f('attacker', 'sr-occ-atk-tn'), ctx.atkTN);
    const soakTN   = SR3EActor.cornerTN(f('defender', 'sr-occ-soak-tn'), ctx.soakTN);

    const deckerActor = actorFrom(ctx.deckerActorId);
    const icActor     = actorFrom(ctx.icActorId);
    if (!deckerActor || !icActor) { ui.notifications.warn('Orthodox Cybercombat: missing actor.'); return; }

    return SR3EActor.rollOpposedPair('ortho-cc', ctx,
      { actor: deckerActor, pool: atkDice,  tn: atkTN,  label: `⚔ ${ctx.deckerName} — ${ctx.atkName}` },
      { actor: icActor,     pool: soakDice, tn: soakTN, label: `🛡 ${ctx.icName} resists` });
  }

  static async _postOrthoCCResult(ctx, deckerDice, icDice) {
    const CC_CRASH = lvl => (OrthodoxCybercombat.crashesOutright(lvl) ? ' — Deadly crashes it' : '');
    const aRes = SR3EActor.diceResult(deckerDice);
    const sRes = SR3EActor.diceResult(icDice);

    const aHits = aRes.successes, sHits = sRes.successes;

    const _dice = r => r.dice.map(d =>
      `<span class="chase-die${d.success ? ' chase-die-best' : ''}">${d.total}</span>`
    ).join('');

    const res = OrthodoxCybercombat.resolve({ atkHits: aHits, resHits: sHits, level: ctx.dmgLevel });
    let outcome;
    if (!res.hit) {
      outcome = `<div class="sr-staging-result" style="color:var(--sr-green)">✓ The attack misses (no successes)</div>`;
    } else if (!res.damaged) {
      outcome = `<div class="sr-staging-result" style="color:var(--sr-green)">✓ ${ctx.icName} resists all of it (${sHits} vs ${aHits})</div>`;
    } else {
      outcome = `<div class="sr-staging-result" style="color:var(--sr-red)">
        ✗ Hit! ${SR3EActor._stageText(res.stages)} → <strong>${ctx.atkPower}${res.level}</strong>
        (${res.boxes} box${res.boxes !== 1 ? 'es' : ''}) on ${ctx.icName}
      </div>
      <div class="sr-soak-action">
        <button class="sr-icmonitor-btn" data-payload='${JSON.stringify({ icActorId: ctx.icActorId, deckerName: ctx.deckerName, dmgCode: `${ctx.atkPower}${res.level}`, boxes: res.boxes }).replace(/'/g, '&#39;')}'>
          💻 Assign ${res.boxes} box${res.boxes !== 1 ? 'es' : ''} to ${ctx.icName}'s Matrix CM${CC_CRASH(res.level)}
        </button>
      </div>`;
    }

    await ChatMessage.create({
      speaker: { alias: 'Cybercombat' },
      content: `<div class="sr-roll-card sr-miji-card">
        <div class="sr-roll-header">⚔ Cybercombat Result — ${ctx.deckerName} vs ${ctx.icName}</div>
        <div class="sr-miji-result-grid">
          <div><strong>${ctx.deckerName}</strong> (${ctx.atkName}): ${aHits} hit${aHits !== 1 ? 's' : ''}<br>${_dice(aRes)}</div>
          <div><strong>${ctx.icName}</strong> (resist): ${sHits} hit${sHits !== 1 ? 's' : ''}<br>${_dice(sRes)}</div>
        </div>
        ${outcome}
      </div>`,
      style: CONST.CHAT_MESSAGE_STYLES.ROLL,
    });
  }
}

/* TODO 439: every pool spend THIS client starts is noted, so a cancelled typed-dice window can hand it back. A spend
 * made on a player's behalf (`remote`, the sr3e.pool.spend query on the GM) is that player's to note, not the GM's. */
for (const [pool, fn] of [['combat', 'spendCombatPool'], ['spell', 'spendSpellPool'], ['astral', 'spendAstralPool'],
  ['initiate', 'spendInitiatePool'], ['hacking', 'spendHackingPool']]) {
  const spend = SR3EActor.prototype[fn];
  SR3EActor.prototype[fn] = async function (amount, { remote = false } = {}) {
    const spent = await spend.call(this, amount);
    if (!remote) RollClicks.spent(this, pool, spent);
    return spent;
  };
}
