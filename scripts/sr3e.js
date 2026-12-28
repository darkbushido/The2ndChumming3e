import { MagicalPower } from './data/magical-power.mjs';
import { SkillDescriptions } from './data/skill-descriptions.mjs';
import { RollClicks } from './data/roll-mode.mjs';
import { CharacterData, NpcData, VehicleData, ICData, HostData, AgentData, WardData } from './data/ActorDataModels.js';
import {
  MeleeData, ProjectileData, ThrownData, FirearmData, AmmunitionData,
  ArmorData, GearData, SkillData, CyberwareData, BiowareData,
  SpellData, ComplexFormData, SummoningData, AdeptPowerData, VehicleWeaponData, VehicleModData, ProgramData, CyberdeckData, ContactData,
  DrugData, MedicalData, EdgeFlawData,
} from './data/ItemDataModels.js';
import { SR3EActor } from './documents/SR3EActor.js';
import { SR3EMigrations } from './SR3EMigrations.js';
import { SR3EPackRepair } from './SR3EPackRepair.js';
import { AmmoStock } from './data/ammo-stock.mjs';
import { ThrownWeapons } from './data/thrown-weapons.mjs';
import { restockImage, restockActorImage, mountIconUpdates } from './data/item-icons.mjs';
import { SkillRules } from './data/skill-rules.mjs';
import { EssenceHoles } from './data/essence-holes.mjs';
import { SR3EStress } from './SR3EStress.js';
import { Stress } from './data/stress.mjs';
import { MoveByWire } from './data/move-by-wire.mjs';
import { Cyberzombie } from './data/cyberzombie.mjs';
import { CyberSlots } from './data/cyber-slots.mjs';
import { ItemRating, ratingOnCreate } from './data/item-rating.mjs';
import { ModRatings } from './data/mod-ratings.mjs';
import { MacroRefresh } from './data/macro-refresh.mjs';
import { sceneFirst } from './data/actor-scope.mjs';
import { ActorRef, actorFrom, actorRef } from './data/actor-ref.mjs';
import { MdfRules } from './data/mdf-rules.mjs';
import { SR3ENpcReset } from './SR3ENpcReset.js';
import { SR3EMatrixGenerator } from './SR3EMatrixGenerator.js';
import { DumpShock } from './data/dump-shock.mjs';
import { TokenLink } from './data/token-link.mjs';
import { HandOfGod } from './data/hand-of-god.mjs';
import { SR3EItem } from './documents/SR3EItem.js';
import { SR3EActorSheet } from './sheets/SR3EActorSheet.js';
import { SR3EVehicleSheet } from './sheets/SR3EVehicleSheet.js';
import { SR3EItemSheet } from './sheets/SR3EItemSheet.js';
import { SR3EHostSheet } from './sheets/SR3EHostSheet.js';
import { SR3EHostSheetOrthodox } from './sheets/SR3EHostSheetOrthodox.js';
import { SR3EICSheet } from './sheets/SR3EICSheet.js';
import { SR3EICSheetOrthodox } from './sheets/SR3EICSheetOrthodox.js';
import { SR3EWardSheet } from './sheets/SR3EWardSheet.js';
import { SR3EAgentSheet } from './sheets/SR3EAgentSheet.js';
import { SR3E } from './config.js';
import { SR3ECombat } from './documents/SR3ECombat.js';
import { SR3ECombatant } from './documents/SR3ECombatant.js';
import { SR3ESpiritSummoning } from './documents/SR3ESpiritSummoning.js';
import { SR3EWard } from './documents/SR3EWard.js';
import { SR3EVehicleChase } from './SR3EVehicleChase.js';
import { SR3ECollision } from './SR3ECollision.js';
import { SR3EWeaponDamage } from './SR3EWeaponDamage.js';
import { SR3EWallBarrier } from './SR3EWallBarrier.js';
import { WallBarrier, FLAGS as WALL_FLAGS } from './data/wall-barrier.mjs';
import { SR3EConcealment } from './SR3EConcealment.js';
import { SR3EVisibleThreat, THREAT_FLAG } from './SR3EVisibleThreat.js';
import { SR3EItemMods } from './SR3EItemMods.js';
import { SR3EDesignImport } from './SR3EDesignImport.js';
import { SR3ELegwork } from './SR3ELegwork.js';
import { SR3EDataSearch } from './SR3EDataSearch.js';
import { SR3EMIJI } from './SR3EMIJI.js';
import { SR3EClocks } from './SR3EClocks.js';
import { SR3EAstralDomains } from './SR3EAstralDomains.js';
import { SR3EControl } from './SR3EControl.js';
import { SR3EMagicGroups, groupList, recordBreach } from './SR3EMagicGroups.js';
import { MagicGroups } from './data/magic-group.mjs';
import { MagicLoss } from './data/magic-loss.mjs';
import { SR3EInitiation } from './SR3EInitiation.js';
import { SR3EInitiationTests } from './SR3EInitiationTests.js';
import { SR3EFoci } from './SR3EFoci.js';
import { SR3ERitual } from './SR3ERitual.js';
import { SR3EConjuring } from './SR3EConjuring.js';
import { SR3EMagicPlaces } from './SR3EMagicPlaces.js';
import { SR3EMetamagic } from './SR3EMetamagic.js';
import { SR3EAnchoring } from './SR3EAnchoring.js';
import { SR3EPossession } from './SR3EPossession.js';
import { SR3EInsectHive } from './SR3EInsectHive.js';
import { SR3ESpiritKarma } from './SR3ESpiritKarma.js';
import { SR3ESpellLearning } from './SR3ESpellLearning.js';
import { SR3EVehicleDesigner } from './SR3EVehicleDesigner.js';
import { SR3EDeckDesigner } from './SR3EDeckDesigner.js';   // TODO 322 / 323
import { SR3EOrders } from './SR3EOrders.js';
import { SR3ECalendar } from './SR3ECalendar.js';   // 📅 TODO 318
import { SR3EUpkeep } from './SR3EUpkeep.js';       // 💴 TODO 190
import { SR3ESurprise } from './SR3ESurprise.js';   // ⚡ TODO 440 — who is surprised by whom (SR3 p.109)
import { SR3EEdgesFlaws } from './SR3EEdgesFlaws.js';   // ⚖ TODO 432 — Edges and Flaws (SRComp pp.15-31)
import { EdgesFlaws } from './data/edges-flaws.mjs';
import { NullsheenMagic, NullsheenVehicles, NullsheenLog } from './data/nullsheen-map.mjs';   // TODO 303 — the importer and the exporter share Nullsheen's names
import { NullsheenChargen } from './data/nullsheen-chargen.mjs';   // what a Nullsheen character spent, and its foci
import { NullsheenEdges } from './data/nullsheen-edges.mjs';   // TODO 434 — the importer makes real Edge and Flaw items
import { CreationCheck } from './data/creation-check.mjs';   // TODO 437 — the import report's creation rules check
import { SR3EContactRules } from './SR3EContactRules.js';   // 🤝 TODO 431 — the Companion's contact upkeep, raising, Wrong Party, enemies
import { SR3EMeetContact } from './SR3EMeetContact.js';
import { SR3EGenericNpc } from './SR3EGenericNpc.js';
import { TokenScale } from './data/token-scale.mjs';
import { SR3EHealing } from './SR3EHealing.js';
import { SR3EPerception } from './SR3EPerception.js';
import { SR3ETraining } from './SR3ETraining.js';
import { SR3ETokenNudge } from './SR3ETokenNudge.js';
import { TokenNudge } from './data/token-nudge.mjs';
import { SR3EDrugs } from './SR3EDrugs.js';
import { SR3EActionLedger } from './SR3EActionLedger.js';
import { SR3EDroneNetwork } from './SR3EDroneNetwork.js';
import { Ledger } from './data/ledger.mjs';
import { KarmaPool, GoodKarma } from './data/karma-uses.mjs';
import { KarmaAward } from './data/karma-award.mjs';
import { SR3EKarmaAward } from './SR3EKarmaAward.js';
import { SR3EOpenTest } from './SR3EOpenTest.js';
import { SR3EPurchase } from './SR3EPurchase.js';
import { SR3EStreet } from './SR3EStreet.js';
import { SR3EModdedBuy } from './SR3EModdedBuy.js';
import { Purchasing } from './data/purchasing.mjs';
import { ReadyWeapon } from './data/ready-weapon.mjs';
import { TakeAim } from './data/take-aim.mjs';
import { VehicleMods } from './data/vehicle-mods.mjs';
import { Hands } from './data/hands.mjs';
import { SR3ESourceBooks } from './SR3ESourceBooks.js';
import { SR3EStatusEffects } from './SR3EStatusEffects.js';
import { SR3EMoveRuler } from './SR3EMoveRuler.js';   // TODO 429 — the walk/run ruler
import { SR3EOpenSteps } from './SR3EOpenSteps.js';
import { SR3ETarIC } from './SR3ETarIC.js';       // TODO 372 — Orthodox tar IC
import { SR3EOrthoIC } from './SR3EOrthoIC.js';   // TODO 404 — Orthodox IC that does not fight like killer IC
import { SR3EOrthoAsist } from './SR3EOrthoAsist.js';   // TODO 441 — the jack-out test
import { SR3EOrthoWorms } from './SR3EOrthoWorms.js';   // TODO 441 — worms, Matrix pp.92-94
import { SR3EOrthoCyber } from './SR3EOrthoCyber.js';   // TODO 403/405 — Orthodox maneuvers, Slow, simsense overload, the IC's monitor
import { SR3EOrthoHost } from './SR3EOrthoHost.js';   // TODO 441 — the host side: shutdown, paydata, random sheaf (Matrix pp.49-50, 112-116)
import { SR3EHostRun } from './SR3EHostRun.js';   // TODO 120 — the Defragged host run
import { SR3EHostMap } from './SR3EHostMap.js';   // TODO 307 — the visual host map
import { OpenSteps, STEP_BUTTONS } from './data/open-steps.mjs';
import { CyberWeapons } from './data/cyber-weapons.mjs';
import { RiggerShock } from './data/rigger-shock.mjs';
import { SR3ECompendiumDirectory } from './SR3ECompendiumDirectory.js';
import { SR3EQuery, SR3EQueue, SR3EGMUnavailable } from './SR3EQuery.js';
import * as Sustaining from './data/sustaining.mjs';
import { Blast } from './data/blast.mjs';
import { ChunkySalsa } from './data/chunky-salsa.mjs';
import { Barrier } from './data/barrier.mjs';
import { NpcAmmo } from './data/npc-ammo.mjs';
import { SR3ESenses } from './SR3ESenses.js';
import { TokenSenses } from './data/token-senses.mjs';
import { InTurn } from './data/in-turn.mjs';
import { InvisibilityRules, IMPROVED_INVISIBLE, SILENCED, SILENCED_PHYSICAL } from './data/invisibility.mjs';

Hooks.once('init', () => {
  console.log('SR3E | Initialising');

  // Register the GM-authoritative query handlers FIRST, and in `init` rather
  // than `ready`: a fast click during world load must not reach a verb that
  // nobody is listening for.
  SR3EQuery.register();
  SR3EWallBarrier.register();   // the wall config's Barrier Rating fields (TODO 209)
  SR3EActionLedger.register();   // sr3e.action.charge — TODO 48
  SR3ECombat.registerQuickStrike();   // sr3e.combat.quickStrike — TODO 78
  SR3ECombat.registerNextTurn();      // sr3e.combat.nextTurn — a player's End Turn, TODO 241
  SR3ESurprise.registerQueries();     // sr3e.surprise.record / .set — TODO 440
  SR3EOrders.registerSettings();      // ⏱ Downtime / In session and what is waiting — TODO 288
  SR3EOrders.registerQueries();       // sr3e.orders.place / sr3e.orders.recover — TODO 288

  async function buildSkillsCompendium() {
    const PACK_ID = 'The2ndChumming3e.sr3e-skills';
    const pack = game.packs.get(PACK_ID);
    if (!pack) { ui.notifications.error('sr3e-skills pack not found — restart Foundry after the system.json change.'); return; }

    const existing = await pack.getDocuments();
    if (existing.length > 0) {
      let proceed = false;
      await foundry.applications.api.DialogV2.wait({
        window: { title: 'Rebuild Skills Compendium?' },
        content: `<p>The Skills compendium already contains ${existing.length} entries. Delete them and repopulate?</p>`,
        buttons: [
          { label: 'Repopulate', action: 'yes', default: true, callback: () => { proceed = true; } },
          { label: 'Cancel', action: 'cancel', default: false },
        ],
      });
      if (!proceed) return;
    }

    await pack.configure({ locked: false });
    for (const doc of await pack.getDocuments()) await doc.delete();

    let created = 0;
    for (const [cat, skills] of Object.entries(SR3E.skills)) {
      for (const s of skills) {
        try {
          const tmpItem = await Item.create({
            name: s.name, type: 'skill',
            system: { category: cat, skillType: SR3E.skillTypeForCategory(cat),
                      skillName: s.name, linkedAttribute: s.linkedAttribute, rating: 1,
                      description: SkillDescriptions.for({ name: s.name, category: cat, skillType: SR3E.skillTypeForCategory(cat) }) },
          }, { renderSheet: false });
          await pack.importDocument(tmpItem);
          await tmpItem.delete();
          created++;
        } catch (err) {
          console.error(`SR3E | Failed to create skill "${s.name}":`, err);
        }
      }
    }

    await pack.configure({ locked: true });
    ui.notifications.info(`SR3E: ${created} skills added to the compendium.`);
  }

  // Returns true when an actor should appear in selection/targeting dialogs.
  // Fresh world actors (no compendiumSource): shown unless explicitly marked template.
  // Compendium imports (has compendiumSource): hidden unless explicitly marked live.
  function isLiveActor(a) {
    return a._stats?.compendiumSource
      ? a.getFlag('The2ndChumming3e', 'isTemplate') === false
      : a.getFlag('The2ndChumming3e', 'isTemplate') !== true;
  }

  game.sr3e = { SR3E, SR3EActor, SR3EItem, SR3ESpiritSummoning, SR3EVehicleChase, SR3ECollision, SR3EConcealment, SR3EVehicleSheet, SR3EMIJI, SR3EClocks, SR3EMagicGroups, SR3EInitiation, SR3EInitiationTests, SR3EFoci, SR3ERitual, SR3EConjuring, SR3EMagicPlaces, SR3EContactRules, SR3EMoveRuler, SR3EEdgesFlaws, EdgesFlaws, NullsheenEdges, CreationCheck, NullsheenChargen, NullsheenMagic, NullsheenVehicles, NullsheenLog, SR3EHealing, SR3EPerception, SR3ETraining, SR3ETokenNudge, SR3EDrugs, SR3EActionLedger, SR3EOpenSteps, ReadyWeapon, Hands, SR3EWard, SR3ESourceBooks, SR3EControl, SR3EAstralDomains, buildSkillsCompendium, isLiveActor, sceneFirst, SR3EQuery, SR3EQueue, SR3EGMUnavailable, SR3EMigrations, SR3EPackRepair, AmmoStock, ItemRating, ModRatings, EssenceHoles, SR3EStress, Stress, MoveByWire, Cyberzombie, CyberSlots, Ledger, SR3EPurchase, SR3EStreet, SR3EModdedBuy, Purchasing, SR3ESpellLearning, KarmaPool, GoodKarma, HandOfGod, ActorRef, SR3EStatusEffects, SR3EMeetContact, SR3ELegwork, SR3EDataSearch, SR3EGenericNpc, SR3EItemMods, SR3EDesignImport, SR3EVehicleDesigner, SR3EDeckDesigner, SR3EOrders, SR3ECalendar, SR3EUpkeep, SR3ESenses, TokenSenses, SR3EVisibleThreat, SR3EMetamagic, SR3EAnchoring, SR3EPossession, SR3EInsectHive, SR3EWeaponDamage, SR3EOpenTest, SR3EWallBarrier };
  game.sr3e.SR3ESpiritKarma = SR3ESpiritKarma;   // TODO 219 — own line, so other branches' additions do not conflict
  game.sr3e.SR3ETarIC = SR3ETarIC;       // TODO 372 — Orthodox Tar Baby / Tar Pit
  game.sr3e.SR3EOrthoIC = SR3EOrthoIC;   // TODO 404 — probe, scramble, crippler, ripper, trace, the MPCP shots
  game.sr3e.SR3EOrthoAsist = SR3EOrthoAsist;
  game.sr3e.SR3EOrthoWorms = SR3EOrthoWorms;
  game.sr3e.SR3EOrthoCyber = SR3EOrthoCyber;   // TODO 403/405 — Orthodox cybercombat extras
  game.sr3e.SR3EHostRun = SR3EHostRun;   // TODO 120 — own line, so other branches' additions above do not conflict
  game.sr3e.SR3EHostMap = SR3EHostMap;   // TODO 307
  game.sr3e.SR3EDroneNetwork = SR3EDroneNetwork;   // TODO 231
  game.sr3e.SR3ESurprise = SR3ESurprise;   // TODO 440
  game.sr3e.releaseClaim = _releaseClaim;   // TODO 439

  // TODO 260: name an actor on a card by actorRef (a token actor's uuid, else its id) and read it back with
  // actorFrom (a plain id resolves exactly as game.actors.get did). An unlinked token's actor shares its sidebar
  // actor's id, so game.actors.get(actorId) reached the sidebar NPC — and every unlinked copy of it. Modules
  // import both from data/actor-ref.mjs; these are for macros and the console.
  game.sr3e.actorRef  = actorRef;
  game.sr3e.actorFrom = actorFrom;

  // When THIS client loaded the system's code.
  //
  // Foundry hands GM-authoritative work (every pool spend, every card.mark) to whichever
  // client is `game.users.activeGM` — frequently not the client that started the action.
  // A GM who has had their tab open since before the last edit therefore executes the OLD
  // code on everyone's behalf, and the symptom appears in the CALLER: a spend that returns
  // 0 for no visible reason. Serving fresh files does not help; that browser already has
  // the module.
  //
  // Exposed so the e2e preflight can compare it against the files' mtime and say "reload
  // the GM's tab" instead of leaving a correct fix looking broken. Cost: one timestamp.
  game.sr3e.loadedAt = Date.now();
  game.sr3e.openChunkySalsa = _openChunkySalsaCalculator; // (function declaration, hoisted)

  // Data models (replace template.json defaults)
  CONFIG.Actor.dataModels.character = CharacterData;
  CONFIG.Actor.dataModels.npc       = NpcData;
  CONFIG.Actor.dataModels.vehicle   = VehicleData;
  CONFIG.Actor.dataModels.host      = HostData;
  CONFIG.Actor.dataModels.ic        = ICData;
  CONFIG.Actor.dataModels.agent     = AgentData;
  CONFIG.Actor.dataModels.ward      = WardData;

  CONFIG.Item.dataModels.melee        = MeleeData;
  CONFIG.Item.dataModels.projectile   = ProjectileData;
  CONFIG.Item.dataModels.thrown       = ThrownData;
  CONFIG.Item.dataModels.firearm      = FirearmData;
  CONFIG.Item.dataModels.ammunition   = AmmunitionData;
  CONFIG.Item.dataModels.armor        = ArmorData;
  CONFIG.Item.dataModels.gear         = GearData;
  CONFIG.Item.dataModels.drug         = DrugData;
  CONFIG.Item.dataModels.medical      = MedicalData;
  CONFIG.Item.dataModels.skill        = SkillData;
  CONFIG.Item.dataModels.cyberware    = CyberwareData;
  CONFIG.Item.dataModels.bioware      = BiowareData;
  CONFIG.Item.dataModels.spell        = SpellData;
  CONFIG.Item.dataModels.complex_form = ComplexFormData;
  CONFIG.Item.dataModels.summoning    = SummoningData;
  CONFIG.Item.dataModels.adeptpower   = AdeptPowerData;
  CONFIG.Item.dataModels.vehicleweapon = VehicleWeaponData;
  CONFIG.Item.dataModels.vehiclemod    = VehicleModData;
  // A rated item's level is its rating, not its name (TODO 261) — the index carries it so lists can show "[N]".
  if (!CONFIG.Item.compendiumIndexFields.includes('system.rating')) CONFIG.Item.compendiumIndexFields.push('system.rating');
  CONFIG.Item.dataModels.program      = ProgramData;
  CONFIG.Item.dataModels.cyberdeck    = CyberdeckData;
  CONFIG.Item.dataModels.contact      = ContactData;
  CONFIG.Item.dataModels.edgeflaw     = EdgeFlawData;   // TODO 432

  // Foundry's own status ids, captured BEFORE ours go in — the setting below only ever hides these (TODO 247).
  SR3EStatusEffects.captureCore();

  // SR3 token status conditions. The auto-synced ones (astral/dual/VR/full-defense) are
  // driven from system state by an updateActor hook; the rest are manual GM toggles.
  CONFIG.statusEffects.push(
    { id: 'sr3e-sustaining',  name: 'Sustaining a Spell', img: 'icons/svg/daze.svg' },
    { id: 'sr3e-fulldefense', name: 'Full Defense',       img: 'icons/svg/shield.svg' },
    { id: 'sr3e-dumpshock',   name: 'Dumpshocked',        img: 'icons/svg/lightning.svg' },
    { id: 'sr3e-astral',      name: 'Astral Projection',  img: 'icons/svg/aura.svg' },
    { id: 'sr3e-dual',        name: 'Dual-Natured',       img: 'icons/svg/eye.svg', hud: false },   // set from the 👁 vision column, which gates who may (TODO 299)
    { id: 'sr3e-vr',          name: 'Jacked In (VR)',     img: 'icons/svg/net.svg' },
    // Stunned by a shock weapon (SR3 p.124-125): +2 to all tests. Marked from the result card; counts down in combat.
    { id: 'sr3e-stunned',     name: 'Stunned (shock weapon)', img: 'icons/svg/lightning.svg' },
    // Improved Invisibility (SR3 p.195): rides WITH core `invisible` (which does the hiding) and marks that cameras
    // and other sensors are fooled too. Set by the spell; the GM may tick it by hand (data/invisibility.mjs).
    { id: 'sr3e-improved-invisible', name: 'Improved Invisibility', img: 'icons/svg/invisible.svg' },
    // Silence (SR3 p.196; M&M p.18): hides its subject from ultrasound. `sr3e-silenced-physical` rides with it for the
    // physical spell, which fools every ultrasound; alone it is a mana Silence, which fools only Essence-bought ultrasound.
    { id: 'sr3e-silenced', name: 'Silenced', img: 'icons/svg/silenced.svg' },
    { id: 'sr3e-silenced-physical', name: 'Silenced (physical spell)', img: 'icons/svg/silenced.svg' },
  );

  // Token Status Effects (TODO 247): the GM picks which CORE statuses the Token HUD offers (default: the SR3
  // set in data/status-effects.mjs). Hidden = `hud: false`, never removed — toggleStatusEffect and
  // specialStatusEffects keep working, and a token already carrying one can still clear it. Live, no reload.
  SR3EStatusEffects.register();
  SR3EMoveRuler.register();   // TODO 429 — world setting + the coloured TokenRuler

  // SR3 senses on the canvas — low-light, thermographic, ultrasound, astral (TODO 299). Vision and detection
  // modes, the sight polygon (glass, wards) and the 👁 Token HUD dialog: scripts/SR3ESenses.js.
  SR3ESenses.register();
  SR3EMagicPlaces.register();   // TODO 433 — astral-only tiles, the astral barrier warning
  SR3EAstralDomains.register();   // projection cards and leaving a domain — TODO 371

  // Default icons for each item type (must reference paths that exist in Foundry v14)
  CONFIG.Item.typeIcons = {
    melee:        'icons/svg/sword.svg',
    projectile:   'icons/svg/thrust.svg',
    thrown:       'icons/svg/target.svg',
    firearm:      'icons/svg/combat.svg',
    ammunition:   'icons/svg/skull.svg',
    armor:        'icons/svg/shield.svg',
    gear:         'icons/svg/chest.svg',
    skill:        'icons/svg/book.svg',
    cyberware:    'icons/svg/upgrade.svg',
    bioware:      'icons/svg/biohazard.svg',
    spell:        'icons/svg/fire.svg',
    complex_form: 'icons/svg/net.svg',
    summoning:    'icons/svg/angel.svg',
    adeptpower:   'icons/svg/lightning.svg',
    vehicleweapon:'icons/svg/explosion.svg',
    vehiclemod:   'icons/svg/clockwork.svg',
    program:      'icons/svg/net.svg',
    cyberdeck:    'icons/svg/portal.svg',
    contact:      'icons/svg/mystery-man.svg',
    edgeflaw:     'icons/svg/aura.svg',
  };

  CONFIG.Actor.documentClass = SR3EActor;
  CONFIG.Item.documentClass = SR3EItem;
  CONFIG.Combat.documentClass = SR3ECombat;
  CONFIG.Combatant.documentClass = SR3ECombatant;

  // Source books — which books' compendium content is in play. Hidden books are
  // filtered out of the sidebar (via the CompendiumDirectory subclass below) and out
  // of the item pickers (SR3EItem._packsForType). Packs declare their book with
  // flags.The2ndChumming3e.book; packs without it are system content, always shown.
  SR3ESourceBooks.register();
  CONFIG.ui.compendium = SR3ECompendiumDirectory;

  // Matrix ruleset — registered first so it can gate host-sheet selection below.
  // Changing this setting triggers a page reload (requiresReload) which re-runs
  // init and registers the correct sheet class.
  game.settings.register('The2ndChumming3e', 'matrixRuleset', {
    name: 'Matrix Ruleset',
    hint: 'Choose the matrix rules for your campaign. Defragged v2 is the default simplified ruleset. Orthodox uses the standard SR3 core-book hacking rules. Changing this reloads Foundry.',
    scope: 'world',
    config: true,
    requiresReload: true,
    type: String,
    choices: {
      'defragged': 'Matrix Defragged v2',
      'orthodox':  'Orthodox SR3 Matrix',
    },
    default: 'defragged',
  });
  const _orthodoxMatrix = game.settings.get('The2ndChumming3e', 'matrixRuleset') === 'orthodox';

  // Register sheets
  foundry.documents.collections.Actors.unregisterSheet('core', foundry.appv1.sheets.ActorSheet);
  foundry.documents.collections.Actors.registerSheet('The2ndChumming3e', SR3EActorSheet, {
    types: ['character', 'npc'],
    makeDefault: true,
    label: 'SR3E Character Sheet'
  });

  foundry.documents.collections.Actors.registerSheet('The2ndChumming3e', SR3EVehicleSheet, {
    types: ['vehicle'],
    makeDefault: true,
    label: 'SR3E Vehicle Sheet'
  });

  foundry.documents.collections.Actors.registerSheet('The2ndChumming3e',
    _orthodoxMatrix ? SR3EHostSheetOrthodox : SR3EHostSheet, {
    types: ['host'],
    makeDefault: true,
    label: _orthodoxMatrix ? 'SR3E Host Sheet (Orthodox)' : 'SR3E Host Sheet (Defragged v2)',
  });

  foundry.documents.collections.Actors.registerSheet('The2ndChumming3e',
    _orthodoxMatrix ? SR3EICSheetOrthodox : SR3EICSheet, {
    types: ['ic'],
    makeDefault: true,
    label: _orthodoxMatrix ? 'SR3E IC Sheet (Orthodox)' : 'SR3E IC Sheet (Defragged v2)',
  });

  foundry.documents.collections.Actors.registerSheet('The2ndChumming3e', SR3EAgentSheet, {
    types: ['agent'],
    makeDefault: true,
    label: 'SR3E Agent Sheet'
  });

  foundry.documents.collections.Actors.registerSheet('The2ndChumming3e', SR3EWardSheet, {
    types: ['ward'],
    makeDefault: true,
    label: 'SR3E Ward Sheet'
  });

  foundry.documents.collections.Items.unregisterSheet('core', foundry.appv1.sheets.ItemSheet);
  foundry.documents.collections.Items.registerSheet('The2ndChumming3e', SR3EItemSheet, {
    makeDefault: true,
    label: 'SR3E Item Sheet'
  });

  // Register system setting for initiative mode
  // TODO 309 — which book's training rule Spend Karma's optional "Train first…" roll uses.
  game.settings.register('The2ndChumming3e', 'trainingRule', {
    name: 'Training Rule',
    hint: 'Spend Karma\'s optional "Train first…" roll. Core: a Skill Test against twice the rating sought (SR3 p.245). Shadowrun Companion: training time in days, divided by the test\'s successes, with instructor fees (SC p.48-50). Never blocks a purchase.',
    scope: 'world',
    config: true,
    type: String,
    choices: { core: 'Core rules (SR3 p.245)', companion: 'Shadowrun Companion (training time and fees)' },
    default: 'core',
  });

  game.settings.register('The2ndChumming3e', 'initiativeMode', {
    name: 'Initiative Mode',
    hint: 'SR3: Everyone acts once in order, then fast characters get additional passes. SR2: Pure descending order, subtract 10 per pass.',
    scope: 'world',
    config: true,
    type: String,
    choices: {
      'sr3': 'SR3 (Everyone acts once, then extra passes)',
      'sr2': 'SR2 (Pure descending order)'
    },
    default: 'sr3'
  });

  // Optional ammunition tracking — when on, firing decrements the loaded ammo's
  // rounds-remaining counter. Off by default; behaves as before when disabled.
  game.settings.register('The2ndChumming3e', 'gmApprovesTN', {
    name: 'GM sets the Target Number',
    hint: 'When the GM\'s modifier window opens to set the TN of a ranged or melee attack. "Whenever a player\'s character is involved" (default) opens it when a player attacks AND when the GM attacks a player\'s character, and skips it for NPC against NPC. "Always" opens it for every attack. "Off" — the attacker sets their own TN and no GM window opens.',
    scope: 'world',
    config: true,
    type: String,
    // ⚠ The stored key stays 'player' so existing worlds keep their choice; only its meaning
    // widened (TODO 94) — from "a player is attacking" to "a player's character is involved".
    choices: {
      off:    'Off — attacker sets the TN',
      player: 'Whenever a player\'s character is involved (recommended)',
      always: 'Always, including NPC against NPC',
    },
    default: 'player',
  });

  // TODO 373 — the optional grenade / explosives damage rule, SR3 p.119. Off: the thrower's successes stage the level.
  game.settings.register('The2ndChumming3e', 'optionalGrenadeDamage', {
    name: 'Optional grenade damage rule',
    hint: 'SR3 p.119: instead of the thrower\'s successes, the GM rolls half the grenade Power (round up) against TN 4 and those successes stage the Damage Level.',
    scope: 'world',
    config: true,
    type: Boolean,
    default: false,
  });

  game.settings.register('The2ndChumming3e', 'trackAmmo', {
    name: 'Track Ammunition',
    hint: 'Guns hold what was loaded into them: firing spends rounds (1 SS/SA, 3 BF, N FA, plus walked rounds), an empty gun cannot fire, and ↻ Reload loads from the ammunition the character carries. Off: ammunition is not counted.',
    scope: 'world',
    config: true,
    type: Boolean,
    // ON for a new world (TODO 55). A world from before 0.6 that never set it keeps OFF —
    // SR3EMigrations.DEFAULT_CHANGES writes the old default into it, or every gun there would read empty.
    default: true,
  });

  /* Pain Editor concealment · M&M p.71 — "the player should not be told how much damage has
   * been inflicted upon his character. The gamemaster should secretly keep track."
   *
   * ⚠ **Off by default, and it is a CURTAIN, not a lock.** Foundry sends owned actor data to
   * the client, so a player who opens the console can always read `actor.system.wounds`. This
   * hides the sheet display; it cannot hide the data, and it is not trying to. The book asks
   * for a GM bookkeeping convention, not enforcement — this just stops the number being the
   * first thing a player sees when they open their own sheet mid-fight.
   *
   * ⚠ There is NO damage threshold in the rules. Concealment is total while the editor is
   * engaged; the book's ways out are a Biotech (4) Test, a biomonitor, or falling unconscious
   * at Deadly Physical. Stun never knocks the character out while it is running.
   */
  // TODO 439 — each player's own choice, on their own browser. Read in one place: SR3EActor.physicalMode.
  game.settings.register('The2ndChumming3e', 'physicalDice', {
    name: 'Physical dice — type in my rolls',
    hint: 'Your rolls ask for the successes on your own dice (initiative: the total) instead of rolling. Shift-click a '
        + 'roll to swap for that one roll. Roll explosions yourself: typed rolls have no 💥 button and cannot be held '
        + 'for Karma. Whoever makes a roll uses their own setting, both sides of an opposed card included. Still rolled '
        + 'for you: Open Tests (chase Driver Points), and automatic side rolls such as durations, grenade scatter, a '
        + 'spirit resisting banishment and IC defending against a program.',
    scope: 'client',
    config: true,
    type: Boolean,
    default: false,
  });
  document.addEventListener('click', event => {
    if (!event.isTrusted) return;   // a card that clicks itself is not the player's click
    const control = event.target?.closest?.('button, [data-action], a') ?? null;
    // Shift counts on a control only: a GM Shift-clicks tokens to select several, and the next automatic roll is not theirs to type.
    RollClicks.note({ shift: event.shiftKey && !!control, inDialog: !!event.target?.closest?.('dialog'), control });
  }, true);

  game.settings.register('The2ndChumming3e', 'painEditorHidesWounds', {
    name: 'Pain Editor and Damage Compensators hide wounds from players',
    hint: 'While a Pain Editor is engaged, or whenever Damage Compensators are installed (M&M '
        + 'p.71), that character\'s wound tracks are concealed on '
        + 'their own sheet and the boxes cannot be clicked. The GM always sees the real '
        + 'numbers. ⚠ A display convention only — a player who opens the browser console can '
        + 'still read the values, so this works by agreement rather than by enforcement.',
    scope: 'world',
    config: true,
    type: Boolean,
    default: false,
  });

  // GM Threat Clocks — persisted shared state, edited via game.sr3e.SR3EClocks.open().
  // World migrations — see SR3EMigrations. Registered here so the stored version exists
  // before the `ready` hook tries to read it.
  SR3EMigrations.registerSettings();
  // Open combat steps (TODO 147) — the "collapse finished cards" client setting, and the hooks that
  // keep the Waiting-on panel and the chat-tab count current.
  SR3EOpenSteps.registerSettings();
  SR3EOpenSteps.registerHooks();
  SR3EOrthoHost.registerHooks();   // TODO 441 — a new combat round reminds the GM of a running shutdown

  // Magical groups (MitS pp.62-65, TODO 378) — one shared record per group, edited by the GM's Magical Groups window.
  game.settings.register('The2ndChumming3e', 'magicGroups', {
    scope: 'world',
    config: false,
    type: Array,
    default: [],
  });

  // Sunrise and sunset (SR3 p.186, TODO 387) — when the world clock passes them the GM is offered the 🌅 list.
  game.settings.register('The2ndChumming3e', 'sunriseHour', {
    name: 'Sunrise (hour of the day)', hint: 'Nature spirits vanish at sunrise and sunset (SR3 p.186). 6 = 06:00, 5.5 = 05:30.',
    scope: 'world', config: true, type: Number, default: 6, range: { min: 0, max: 23.5, step: 0.25 },
  });
  game.settings.register('The2ndChumming3e', 'sunsetHour', {
    name: 'Sunset (hour of the day)', hint: 'Advancing the 📅 world date past this offers to send nature spirits away.',
    scope: 'world', config: true, type: Number, default: 18, range: { min: 0, max: 23.5, step: 0.25 },
  });

  game.settings.register('The2ndChumming3e', 'clocks', {
    scope: 'world',
    config: false,
    type: Array,
    default: [],
  });

  console.log('SR3E | Ready');
});

// Threat Clocks live across all connected clients — re-render any open instance whenever
// the GM edits the shared world-setting state.
Hooks.on('updateSetting', setting => {
  if (setting.key !== 'The2ndChumming3e.magicGroups') return;
  SR3EMagicGroups.refresh();
  // Members' Magic tabs list their group.
  for (const app of foundry.applications.instances.values()) if (app.actor) app.render();
});

Hooks.on('updateSetting', setting => {
  if (setting.key !== 'The2ndChumming3e.clocks') return;
  SR3EClocks.refresh();
});

// Auto-create GM utility macros on first load
Hooks.once('ready', async () => {
  if (!game.user.isGM) return;

  // Bring documents already in play up to date. Gated to the ACTIVE GM inside; safe to await
  // here because it is a no-op on every load after the first one that needs it.
  await SR3EMigrations.migrate();
  // Clean the broken (_id: null) entries an older build left in the packs (TODO 145). Never blocks the world.
  try { await SR3EPackRepair.run(); } catch (err) { console.warn('SR3E | Compendium cleanup failed:', err); }

  const macros = [
    {
      name: 'Import Nullsheen 3e Character json',
      path: 'scripts/macros/import-sr3-character.js',
      img:  'icons/svg/mystery-man.svg',
    },
    {
      name: 'SR3E Chrome Threat Generator',
      path: 'scripts/macros/generate-chrome-threat.js',
      img:  'icons/svg/skull.svg',
    },
    {
      name: 'SR3E Vehicle Designer',               // TODO 287
      path: 'scripts/macros/vehicle-designer.js',
      img:  'icons/svg/wing.svg',
    },
    {
      name: 'SR3E Deck Designer',                 // TODO 322 / 323
      path: 'scripts/macros/deck-designer.js',
      img:  'icons/svg/circuit.svg',
    },
    {
      name: 'SR3E Import Gear Design',            // TODO 298
      path: 'scripts/macros/import-gear-design.js',
      img:  'icons/svg/down.svg',
    },
    // ⚠ The populate-agents / populate-hosts macros used to be created here too. They wrote to
    // `sr3e-agents` / `sr3e-hosts`, packs gone since the book split, so every GM got two macros
    // that could only fail. Agents and hosts ship in `sr3e-mdf-agents` / `sr3e-mdf-hosts` (TODO 1).
  ];

  // Create each managed macro, and REFRESH one a world already holds (TODO 261): a macro keeps the command text it
  // was created with, so a fix to scripts/macros never reached an older world. Managed = flagged with its path, or
  // an old script macro of exactly the managed name (adopted). The GM's own macros are never touched. Rules:
  // `MacroRefresh` (scripts/data/macro-refresh.mjs). A fetch failure is logged and never blocks the load.
  const refreshed = [];
  // Active GM only — two GM tabs would otherwise write the same macro twice.
  const isActiveGM = game.users.activeGM?.id === game.user.id;
  for (const def of isActiveGM ? macros : []) {
    try {
      // fetch() resolves for 404s too, and the body is Foundry's HTML error page.
      // Without this check that HTML is handed to Macro.create as script source,
      // which fails validation with a bewildering "Unexpected token '<'".
      const res = await fetch(`systems/The2ndChumming3e/${def.path}`);
      if (!res.ok) throw new Error(`${res.status} ${res.statusText} fetching ${def.path}`);
      const src = await res.text();
      const existing = MacroRefresh.find(def, game.macros);
      const action = MacroRefresh.decide(def, existing, src);
      if (action === 'create') {
        await Macro.create(MacroRefresh.createData(def, src));
        ui.notifications.info(`SR3E: "${def.name}" macro added to your macro library.`);
      } else if (action !== 'skip') {
        await existing.update(MacroRefresh.changes(def, existing, src));
        refreshed.push(def.name);
      }
    } catch (err) {
      console.warn(`SR3E | Could not create or refresh macro "${def.name}":`, err);
    }
  }
  if (refreshed.length) console.log(`SR3E | Refreshed world macro${refreshed.length === 1 ? '' : 's'} from the system: ${refreshed.join(', ')}`);

  // Auto-create organisational folders for non-character actor types.
  // These folders keep the world actors directory tidy — IC, agents, hosts,
  // and vehicles live in folders rather than mixing with runner characters.
  const ACTOR_FOLDERS = [
    { name: 'IC & Agents',      color: '#1a3a5c' },
    { name: 'DataHosts',        color: '#2a1a3a' },
    { name: 'Vehicles & Drones', color: '#1c2a1c' },
  ];
  for (const fd of ACTOR_FOLDERS) {
    if (!game.folders.find(f => f.type === 'Actor' && f.name === fd.name)) {
      await Folder.create({ name: fd.name, type: 'Actor', color: fd.color });
    }
  }
});

// Deleting a ward actor should also clean up its boundary marker (Region or local PIXI
// fallback) — same lifecycle the grenade/spell-AoE "🧹 Clear" buttons handle manually.
Hooks.on('deleteActor', async (actor) => {
  if (actor.type !== 'ward') return;
  await SR3EWard._clearBoundary(actor);
});

/* A new GEAR item gets its rating in the FIELD (TODO 118).
 *
 * Gear's `system.rating` is nullable and null means no rating (the maintainer, 2026-09-14), so a
 * gear item created with none — imported, typed by hand as "Medkit [6]", or dragged from a not-yet-
 * patched install pack (legacy `0`) — would read as unrated. One hook fills every path: when the
 * creator gave NO rating (absent, or the legacy 0), take the name's `[N]`, else the generator's
 * Rating column (`knownRating`: a plain *Medkit* is 3). An explicit null is left alone. Cyberware
 * and bioware are out of scope (TODO 122). Pure rule: `ratingOnCreate`. */
Hooks.on('preCreateItem', (document, data) => {
  const fill = ratingOnCreate(document.type, data?.system?.rating, document.name);
  if (fill !== undefined) document.updateSource({ 'system.rating': fill });
});

/* An owned or world item's NAME follows its level (TODO 261, the maintainer 2026-10-24): the packs name an item
 * plainly ("Medkit"), a copy reads "Medkit [5]". `ModRatings.syncName` swaps the trailing bracket; a custom name
 * keeps its text. ⚠ NEVER for a compendium document — `options.pack`, `document.pack`, or an item inside a pack
 * actor — the packs stay plain. Pre-hooks run on the client doing the write, and `updateSource` / editing `changes`
 * re-fires nothing, so there is no loop. Registered AFTER the rating fill above, so it sees the filled rating. */
Hooks.on('preCreateItem', (document, _data, options) => {
  if (ModRatings.inPack(document, options)) return;
  const delta = ModRatings.createDelta(document);
  if (delta) document.updateSource(delta);
});
// Magical Power can never be regained once Magic loss took it to 0 (MitS p.22, TODO 397): said, never refused.
Hooks.on('createItem', (document, _options, userId) => {
  if (userId !== game.user?.id || !MagicalPower.isPower(document)) return;
  const actor = document.parent;
  if (actor?.documentName === 'Actor' && actor.system?.magicalPowerLost) {
    ui.notifications.warn(`${actor.name}: ${MagicalPower.regainWarning(true)}`);
  }
});
Hooks.on('preUpdateItem', (document, changes, options) => {
  if (ModRatings.inPack(document, options)) return;
  // A levelled adept power with no printed levels ("Improved Ability", hasLevels) keeps its name: only a collapsed
  // fixed-level power (2026-10-25) reads "Combat Sense [2]".
  if (document.type === 'adeptpower' && !ModRatings.levelsOf(document)) return;
  // The level's field: `system.rating`, or an adept power's `system.level` (`ModRatings.levelField`).
  const path = `system.${ModRatings.levelField(document)}`;
  const hasName = foundry.utils.hasProperty(changes, 'name');
  const hasRating = foundry.utils.hasProperty(changes, path);
  if (!hasName && !hasRating) return;
  const rating = hasRating ? foundry.utils.getProperty(changes, path) : ModRatings.levelValue(document);
  const current = hasName ? changes.name : document.name;
  const name = ModRatings.syncName(current, rating, document.type);
  if (name !== current) changes.name = name;
});

/* Nothing arrives in hand (TODO 135/136). `system.ready` starts true so sheets from before Ready
 * Weapon keep fighting, which also made every NEW weapon — a starting character's whole kit, every
 * grenade — read as drawn. A weapon created on a character or NPC starts put away; armour starts off.
 * ⚠ Only embedded creates fire this: copying a whole actor (`sr3e.actor.create`) keeps its state. */
/* A vehicle mod priced from its vehicle (TODO 265, R3R pp.126-135; the maintainer, 2026-10-27: "worked out on install"):
 * landing on a vehicle with no cost, it takes what it costs on THAT vehicle. Filled once; the item keeps it, editable. */
Hooks.on('preCreateItem', (document) => {
  const vehicle = document.parent?.documentName === 'Actor' && document.parent.type === 'vehicle' ? document.parent : null;
  if (!vehicle || document.type !== 'vehiclemod' || Number(document.system?.cost) > 0) return;
  const price = VehicleMods.price(document, vehicle, vehicle.items);
  if (price != null) document.updateSource({ 'system.cost': price });
});

Hooks.on('preCreateItem', (document) => {
  const parentType = document.parent?.documentName === 'Actor' ? document.parent.type : null;
  if (ReadyWeapon.putAwayOnCreate(document, parentType)) document.updateSource({ 'system.ready': false });
  if (parentType && document.type === 'armor' && document.getFlag('The2ndChumming3e', 'worn')) {
    document.updateSource({ 'flags.The2ndChumming3e.worn': false });
  }
  // One knife or grenade dragged onto a character is one to throw, not none.
  const start = parentType ? ThrownWeapons.starting(document, SR3E.thrownCategories) : null;
  if (start) document.updateSource({ system: start });
});

/* No Foundry white icons (2026-09-26): an item created with a stock picture — Foundry's item bag, or
 * the type's own — gets its type's drawn icon or painted texture (`scripts/data/item-icons.mjs`), and
 * ammunition follows its gun class once a gun states one (`reload` stamps `gunClass`, SR3 p.279).
 * ⚠ A picture someone chose is never touched (`isStockImage`). */
Hooks.on('preCreateItem', (document) => {
  const img = restockImage(document);
  if (img) document.updateSource({ img });
});
// …and an IC, host or agent created with a stock picture gets its Matrix icon (hostile IC and hosts,
// friendly agents); the GM marks a system the other way by picking the other scheme's file.
Hooks.on('preCreateActor', (document) => {
  const img = restockActorImage(document);
  if (img) document.updateSource({ img });
});
Hooks.on('preUpdateItem', (document, changes) => {
  if (document.type !== 'ammunition' || !foundry.utils.hasProperty(changes, 'system') || 'img' in changes) return;
  const img = restockImage(foundry.utils.mergeObject(document.toObject(), changes, { inplace: false }));
  if (img) changes.img = img;
});

// A renamed firearm takes its spare clips with it (SR3 p.281, TODO 203) — they name the weapon model.
Hooks.on('preUpdateItem', (item, changes, options) => {
  if (item.type === 'firearm' && changes.name && changes.name !== item.name) options.sr3eOldName = item.name;
});
Hooks.on('updateItem', async (item, changes, options, userId) => {
  if (userId !== game.user.id || !options?.sr3eOldName || !item.actor) return;
  const ids = AmmoStock.renamedClips(item.actor.items, options.sr3eOldName, item.name);
  if (ids.length) await item.actor.updateEmbeddedDocuments('Item', ids.map(_id => ({ _id, 'system.forWeapon': item.name })));
});

// Mount badges (TODO 332): when a weapon's mount link changes, or a mount is added or removed, the active GM re-picks the
// drawn icons of that actor's weapons — a stock picture only, a chosen one is never touched (`mountIconUpdates`).
// Idempotent, so the update it makes re-fires this hook once and finds nothing.
const _mountIconsChanged = (item, changes) => {
  if (game.users.activeGM?.id !== game.user.id || !(item.parent instanceof Actor)) return;
  if (changes && !foundry.utils.hasProperty(changes, 'system.mountId') && item.type !== 'vehiclemod') return;
  if (!['firearm', 'vehicleweapon', 'vehiclemod'].includes(item.type)) return;
  const updates = mountIconUpdates(item.parent.items);
  if (updates.length) item.parent.updateEmbeddedDocuments('Item', updates).catch(err => console.error('SR3E | mount icons:', err));
};
Hooks.on('updateItem', (item, changes) => _mountIconsChanged(item, changes));
Hooks.on('createItem', item => _mountIconsChanged(item, null));
Hooks.on('deleteItem', item => _mountIconsChanged(item, null));

// Generic NPCs (TODO 273): an unlinked token of a race-agnostic archetype is rolled as its own person. The hook is
// SYNCHRONOUS (Foundry does not await it); the portrait index was loaded at `ready` (`SR3EGenericNpc.warm`).
Hooks.on('preCreateToken', (token) => {
  try { SR3EGenericNpc.prepareToken(token); } catch (err) { console.error('SR3E | generic NPC token:', err); }
});
// Vehicles to scale (TODO 297): a vehicle's footprint in metres ÷ this scene's grid distance — "always to scale" (the
// maintainer, 2026-11-10). Only a token still at its prototype's size; a hand-sized prototype is left alone.
Hooks.on('preCreateToken', (token) => {
  try {
    const size = TokenScale.forToken(token, token.actor, token.parent?.grid ?? {}, 'The2ndChumming3e');
    if (size) token.updateSource(size);
    // Rideable (optional module): its seat count is the vehicle's Seating.
    const ride = game.modules.get('Rideable')?.active ? TokenScale.rideable(token, token.actor) : null;
    if (ride) token.updateSource({ flags: { Rideable: ride } });
  } catch (err) { console.error('SR3E | vehicle token scale:', err); }
});
// …and a vehicle remembers its footprint from birth, so a renamed copy still scales (the maintainer, 2026-11-11).
Hooks.on('preCreateActor', (document) => {
  try {
    const fp = TokenScale.stamp(document);
    if (fp) document.updateSource({ 'flags.The2ndChumming3e.sizeM': fp });
  } catch (err) { console.error('SR3E | vehicle footprint:', err); }
});
Hooks.once('ready', () => { SR3EGenericNpc.warm(); });
// 📅 The clock moved (our tool, core, or a calendar module): relabel the tool, re-render what counts days (TODO 318).
Hooks.on('updateWorldTime', (worldTime, delta) => { SR3ECalendar.relabel(); SR3ECalendar.onWorldTime(worldTime, delta); });
Hooks.on('updateWorldTime', () => SR3EPossession.checkClock());   // TODO 393 — a possessor whose hours are up (MitS p.77)
// 💴 A new character (an archetype, a copy, a blank) tracks the DocWagon / lifestyle gear it carries, paid until
// today + one period (TODO 190, ruled 2026-12-04). Only the creating client writes; the NullSheen importer adds its
// items afterwards and calls `trackCarried` itself.
Hooks.on('createActor', (actor, options, userId) => {
  if (userId !== game.user.id || actor.type !== 'character' || options.pack || actor.pack) return;
  SR3EUpkeep.trackCarried(actor).catch(err => console.error('SR3E | upkeep:', err));
});
// …and the GM's way in: Actor Directory → right-click → Make Generic NPC…
Hooks.on('getActorContextOptions', (app, options) => {
  options.push({
    name: 'Make Generic NPC…',
    icon: '<i class="fa-solid fa-dice"></i>',
    condition: li => game.user.isGM && ['npc', 'character'].includes(app.collection.get(li.dataset?.entryId ?? li.dataset?.documentId)?.type),
    callback: li => SR3EGenericNpc.mark(app.collection.get(li.dataset?.entryId ?? li.dataset?.documentId)),
  });
});

// A skill's rating changes (Spend Karma, a sheet edit): its specialisations keep their OWN ratings -
// SR3 p.245 "Specializations do not automatically increase when the base skill increases". An update
// that carries the specialisations itself (an Undo, an import, the item sheet) is left as written.
Hooks.on('preUpdateItem', (document, changes) => {
  if (document.type !== 'skill') return;
  const rating = foundry.utils.getProperty(changes, 'system.rating');
  if (rating === undefined || foundry.utils.hasProperty(changes, 'system.specialisations')) return;
  const next = SkillRules.specsAfterRatingChange(SkillRules.specs(document.system), document.system.rating, rating);
  if (next) foundry.utils.setProperty(changes, 'system.specialisations', next);
});

// Auto-assign newly created Matrix/vehicle actors to their organisational folder,
// and stamp fresh world actors with isTemplate:false so they appear in selection dialogs.
// Compendium imports are left unmarked (isTemplate:undefined) — GM must explicitly
// click "Mark as Live" on each one before it appears in targeting/linking dialogs.
Hooks.on('preCreateActor', (document, _data, options, _userId) => {
  if (options.pack) return; // compendium creates don't use world folders

  if (!document.folder) {
    const folderMap = {
      ic:      'IC & Agents',
      agent:   'IC & Agents',
      host:    'DataHosts',
      vehicle: 'Vehicles & Drones',
    };
    const folderName = folderMap[document.type];
    if (folderName) {
      const folder = game.folders?.find(f => f.type === 'Actor' && f.name === folderName);
      if (folder) document.updateSource({ folder: folder.id });
    }
  }

  // A duplicate starts with an empty 📒 Ledger — the source's history is not the copy's (TODO 193).
  if (Ledger.inherited(_data)) document.updateSource({ 'system.ledger': [] });

  // Fresh world creates (not imported from a compendium) are live actors.
  if (!_data._stats?.compendiumSource) {
    document.updateSource({ flags: { 'The2ndChumming3e': { isTemplate: false } } });
  }

  // Tokens are linked by default so token sheet === world actor sheet — except an NPC's (TODO 267): each goon on
  // the map is its own copy, so what it spends, burns or takes stays on that token (data/token-link.mjs).
  const linked = TokenLink.linked({ type: document.type, notes: document.system?.notes });
  if (!!_data.prototypeToken?.actorLink !== linked) {
    document.updateSource({ prototypeToken: { actorLink: linked } });
  }

  // Default token bars to the wound tracks (fill as damage rises). Owners see them on hover.
  if (['character', 'npc'].includes(document.type) && !_data.prototypeToken?.bar1) {
    document.updateSource({ prototypeToken: {
      bar1: { attribute: 'wounds.physical' },
      bar2: { attribute: 'wounds.stun' },
      displayBars: CONST.TOKEN_DISPLAY_MODES.OWNER_HOVER,
    } });
  }

  // Vision on by default for every new actor (the maintainer, 2026-10-25) — only when the data does
  // not say: a token someone set to blind, or a pack entry's explicit `false`, is left alone.
  if (_data.prototypeToken?.sight?.enabled === undefined) {
    document.updateSource({ prototypeToken: { sight: { enabled: true } } });
  }
});

// TODO 270 — a stat block made into a world actor with `trackAmmo` on starts with its guns loaded and 3–6
// reloads each (the maintainer, 2026-10-25). Rules in `data/npc-ammo.mjs`: an actor that already carries
// ammunition is left alone. Runs on the creating client only (a GM: players cannot create actors), once.
Hooks.on('createActor', async (actor, options, userId) => {
  if (userId !== game.user.id || options.pack || actor.pack) return;
  if (!['character', 'npc'].includes(actor.type)) return;
  const trackAmmo = game.settings.get('The2ndChumming3e', 'trackAmmo');
  const { guns, ammo } = NpcAmmo.plan(actor.items.map(i => ({ _id: i.id, name: i.name, type: i.type, system: i.system })),
    { trackAmmo });
  if (!guns.length) return;
  await actor.updateEmbeddedDocuments('Item', guns);
  await actor.createEmbeddedDocuments('Item', ammo);
});

/**
 * 🍀 Refresh Karma Pools — the GM's call (SR3 p.246): *"Karma Pools refresh on an abstract basis,
 * determined by the gamemaster … roughly every new 'scene' … In most cases, Karma Pool should refresh
 * at the beginning of each gaming session"*. Everything SPENT comes back; burned points left the
 * pool's size and stay gone. Player characters, then the NPC tokens on this scene that have a pool (TODO 267);
 * nobody ticked to start (TODO 96), "All" ticks them.
 */
async function _openKarmaRefreshDialog() {
  const pcs = game.actors.filter(a => a.type === 'character' && game.sr3e.isLiveActor(a)
    && game.sr3e.SR3EQuery.isPlayerCharacter(a));
  /* NPCs on this scene with a pool (SR3 p.248, TODO 267) — by TOKEN, because an NPC's token is its own copy
   * (unlinked), so its spent points live on the token, not the sidebar sheet. */
  const npcTokens = (canvas?.scene?.tokens?.contents ?? []).filter(t => t.actor
    && !game.sr3e.SR3EQuery.isPlayerCharacter(t.actor) && KarmaPool.state(t.actor.system).size > 0);
  if (!pcs.length && !npcTokens.length) {
    ui.notifications.warn('No player characters found — assign a character to a player, or give a player Owner of it.');
    return;
  }
  const row = (ref, name, a) => {
    const { size, spent } = KarmaPool.state(a.system);
    return `<label style="display:flex;align-items:center;gap:8px;margin:3px 0;cursor:pointer;">
      <input type="checkbox" data-actor-id="${ref}"/>
      <span>${name}</span>
      <span style="color:var(--sr-muted);font-size:11px">(${size - spent} of ${size} left${spent ? `, ${spent} to come back` : ''})</span>
    </label>`;
  };
  const rows = pcs.map(a => row(a.id, a.name, a)).join('')
    + (npcTokens.length
      ? `<p style="margin:8px 0 2px;font-size:11px;color:var(--sr-muted)">NPCs on this scene (each token its own pool):</p>`
        + npcTokens.map(t => row(actorRef(t.actor), t.name, t.actor)).join('')
      : '');
  let ids = null;
  await foundry.applications.api.DialogV2.wait({
    window: { title: '🍀 Refresh Karma Pools' },
    content: `
      <div style="padding:8px 0">
        <p style="margin:0 0 6px;font-size:12px">Give back every Karma Pool point SPENT. Burned points stay gone (SR3 p.246).</p>
        <p style="margin:0 0 6px;font-size:11px;color:var(--sr-muted)">Refresh:
          <label style="margin-left:10px;cursor:pointer"><input type="checkbox" id="sr-kp-all"/> All</label></p>
        <div>${rows}</div>
      </div>`,
    render: (_event, dialog) => {
      const all = dialog.element.querySelector('#sr-kp-all');
      const boxes = [...dialog.element.querySelectorAll('[data-actor-id]')];
      all?.addEventListener('change', () => boxes.forEach(cb => { cb.checked = all.checked; }));
    },
    buttons: [
      { label: 'Refresh', action: 'refresh', default: true,
        callback: (_e, _b, dialog) => { ids = [...dialog.element.querySelectorAll('[data-actor-id]:checked')].map(cb => cb.dataset.actorId); } },
      { label: 'Cancel', action: 'cancel' },
    ],
  });
  if (!ids) return;
  if (!ids.length) { ui.notifications.warn('Refresh Karma Pools: nobody was ticked, so nothing changed.'); return; }
  for (const id of ids) await actorFrom(id)?.refreshKarmaPool();
  ui.notifications.info(`Karma Pool refreshed for ${ids.length} character${ids.length !== 1 ? 's' : ''}.`);
}

async function _openSessionRewardDialog() {
  // F2 (reported in play, 2026-09-14): PLAYER characters only. `isLiveActor` alone listed every
  // character the GM keeps — Chrome Threats, deployed contacts — beside the party.
  const allPCs = game.actors.filter(a => (a.type === 'character' || a.type === 'npc')
    && game.sr3e.isLiveActor(a) && game.sr3e.SR3EQuery.isPlayerCharacter(a));

  if (!allPCs.length) {
    ui.notifications.warn('No player characters found — assign a character to a player, or give a player Owner of it.');
    return;
  }

  // TODO 96 — nobody starts ticked (reported in play: the GM had to untick everyone not
  // involved). "All" is one click for the usual whole-party award.
  // Sacrifice (MitS p.63): a member of such a group gives 1 Karma up — pre-ticked, untick to keep it (a violation).
  const groups = groupList();
  const pcRows = allPCs.map(a => {
    const sac = MagicGroups.sacrificeGroup(groups, actorRef(a));
    return `
    <label style="display:flex;align-items:center;gap:8px;margin:3px 0;cursor:pointer;">
      <input type="checkbox" data-actor-id="${a.id}"/>
      <span>${a.name}</span>
      <span style="color:var(--sr-muted);font-size:11px">(${game.sr3e.SR3EActor.hasGoodKarma(a) ? `${a.system.karma ?? 0} karma` : 'no karma — NPC'} | ¥${(a.system.nuyen ?? 0).toLocaleString()})</span>
    </label>
    <details class="karma-award-table" style="margin:0 0 4px 26px;font-size:11px" data-ind-for="${a.id}" data-name="${foundry.utils.escapeHTML(a.name)}"><summary>Individual awards <b class="ka-ind-total">+0</b></summary>
      ${SR3EKarmaAward.individualHtml(a.id)}
      <label style="display:block"><input type="checkbox" class="ka-dead"/> Did not survive (no team share, p.244)</label></details>${sac ? `
    <label style="display:block;margin:0 0 4px 26px;font-size:11px;cursor:pointer" title="Untick to let them keep the point — that breaks the stricture (MitS p.63).">
      <input type="checkbox" data-sacrifice-id="${a.id}" checked/> Sacrifice −1 (${foundry.utils.escapeHTML(sac.name)})
    </label>` : ''}`;
  }).join('');

  let karma = 0, nuyen = 0, gearNotes = '', selectedIds = [], proceed = false, gave = new Set(), kept = new Set();
  const indiv = {};   // per character: the table's individual Karma (TODO 232)

  await foundry.applications.api.DialogV2.wait({
    window: { title: 'Session Rewards' },
    content: `
      <div style="padding:8px 0">
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;margin-bottom:12px">
          <label>Karma reward (team share, each):
            <input type="number" id="sr-karma-reward" value="0" min="0" style="width:70px;margin-left:6px"/>
          </label>
          <label>Nuyen reward:
            <input type="number" id="sr-nuyen-reward" value="0" min="0" style="width:80px;margin-left:6px"/>
          </label>
        </div>
        <div style="font-size:11px;color:var(--sr-muted)">The table suggests the team share (SR3 p.242, p.244); the number is yours to overwrite. Individual awards are added per character below.</div>
        ${SR3EKarmaAward.teamHtml()}
        <div id="sr-karma-warn"></div>
        <label style="display:block;margin-bottom:12px">Gear / notes (text only):
          <textarea id="sr-gear-notes" rows="2" style="width:100%;margin-top:4px;box-sizing:border-box;resize:vertical;"></textarea>
        </label>
        <p style="margin:0 0 6px;font-size:11px;color:var(--sr-muted)">Award to:
          <label style="margin-left:10px;cursor:pointer"><input type="checkbox" id="sr-reward-all"/> All</label>
        </p>
        <div>${pcRows}</div>
      </div>`,
    render: (_event, dialog) => {
      const all = dialog.element.querySelector('#sr-reward-all');
      const pcs = [...dialog.element.querySelectorAll('[data-actor-id]')];
      const share = dialog.element.querySelector('#sr-karma-reward'), warn = dialog.element.querySelector('#sr-karma-warn');
      const refresh = () => {
        for (const d of dialog.element.querySelectorAll('[data-ind-for]')) {
          const ind = SR3EKarmaAward.individualOf(d.querySelector('.ka-ind-box'));
          d.querySelector('.ka-ind-total').textContent = `+${ind}`;
        }
        warn.innerHTML = [...dialog.element.querySelectorAll('[data-ind-for]')].map(d => {
          const ind = SR3EKarmaAward.individualOf(d.querySelector('.ka-ind-box'));
          const name = d.dataset.name ?? '';
          return ind ? SR3EKarmaAward.warnHtml((parseInt(share.value) || 0) + ind).replace('⚠ ', `⚠ ${name}: `) : '';
        }).join('');
      };
      dialog.element.querySelector('.ka-team-box')?.querySelectorAll('.ka-team').forEach(i => i.addEventListener('input', () => {
        share.value = KarmaAward.team(SR3EKarmaAward.readTeam(dialog.element)); refresh();
      }));
      share.addEventListener('input', refresh);
      for (const d of dialog.element.querySelectorAll('[data-ind-for]')) SR3EKarmaAward.wire(d, refresh);
      all?.addEventListener('change', () => pcs.forEach(cb => { cb.checked = all.checked; }));
      pcs.forEach(cb => cb.addEventListener('change', () => { if (all) all.checked = pcs.every(c => c.checked); }));
    },
    buttons: [
      {
        label: 'Award',
        action: 'award',
        default: true,
        callback: (_e, _b, dialog) => {
          proceed = true;
          karma       = Math.max(0, parseInt(dialog.element.querySelector('#sr-karma-reward')?.value) || 0);
          nuyen       = Math.max(0, parseInt(dialog.element.querySelector('#sr-nuyen-reward')?.value) || 0);
          gearNotes   = dialog.element.querySelector('#sr-gear-notes')?.value.trim() ?? '';
          selectedIds = [...dialog.element.querySelectorAll('[data-actor-id]:checked')].map(cb => cb.dataset.actorId);
          for (const d of dialog.element.querySelectorAll('[data-ind-for]')) {
            const ind = SR3EKarmaAward.individualOf(d.querySelector('.ka-ind-box'));
            indiv[d.dataset.indFor] = { ind, dead: !!d.querySelector('.ka-dead')?.checked, picks: SR3EKarmaAward.readPicks(d.querySelector('.ka-ind-box')).picks };
          }
          gave = new Set([...dialog.element.querySelectorAll('[data-sacrifice-id]:checked')].map(cb => cb.dataset.sacrificeId));
          kept = new Set([...dialog.element.querySelectorAll('[data-sacrifice-id]:not(:checked)')].map(cb => cb.dataset.sacrificeId));
        },
      },
      { label: 'Cancel', action: 'cancel' },
    ],
  });

  if (!proceed) return;
  // With nothing pre-ticked, Award with no one chosen is now a likely slip — say so.
  if (!selectedIds.length) { ui.notifications.warn('Session Rewards: no characters were ticked, so nothing was awarded.'); return; }

  /* ⚠ **This wrote karma into `system.karmaPool` until 2026-09-01** — the LUCK DICE POOL
   * (p.246), not the spendable Good Karma the players were being awarded. A 5-karma session
   * handed everyone 5 reroll dice, a resource SR3 grows by one point per twenty career karma,
   * and left them nothing to spend. `_onAwardKarma` had the right shape all along but no
   * button rendered, so this was the only reachable award path and nothing in the system added
   * Good Karma at all. See TODO 81.
   *
   * Both paths now go through the same pure rule, which also applies p.244's split — the
   * twentieth point (TENTH for humans, p.246) goes to the Pool INSTEAD of Good Karma. */
  const targets = allPCs.filter(a => selectedIds.includes(a.id));
  const split   = [];
  /* ⚠ A player-owned NPC is listed (it can take nuyen) but has no karma fields (TODO 83): the data
   * model dropped the write and the card named it among those awarded (Karma audit, 2026-10-25). */
  const noKarma = [];
  // TODO 232: the team share (not for one who did not survive, p.244) plus that character's individual awards.
  const karmaFor = a => (indiv[a.id]?.dead ? 0 : karma) + (indiv[a.id]?.ind ?? 0);
  for (const actor of targets) {
    const updates = {};
    const mine = karmaFor(actor);
    if (mine && !game.sr3e.SR3EActor.hasGoodKarma(actor)) noKarma.push(actor.name);
    else if (mine) {
      const award = gave.has(actor.id) ? MagicGroups.sacrificed(mine) : mine;
      const sac = kept.has(actor.id) ? MagicGroups.sacrificeGroup(groups, actorRef(actor)) : null;
      if (sac) await recordBreach(actor, sac.id, 'sacrifice', `kept the Karma from a ${mine}-point award`);
      const r = game.sr3e.SR3EActor.karmaAward(actor.system.totalKarma ?? 0, award, actor.system.metatype);
      updates['system.karma']      = (actor.system.karma ?? 0) + r.goodKarma;
      updates['system.totalKarma'] = r.newTotal;
      if (r.poolGained) updates['system.karmaPool'] = (actor.system.karmaPool ?? 0) + r.poolGained;
      split.push({ actor, name: actor.name, award, ...r });
    }
    if (nuyen)  updates['system.nuyen'] = (actor.system.nuyen ?? 0) + nuyen;
    // The ledger reads this reason (TODO 79) — every write is recorded either way, but a blank
    // "why" column is only half an answer to "where did that 40 karma go?".
    // What it added rides on the Total Karma line, for the GM's ↺ (TODO 267) — a karma award only: with no karma
    // there is no Total Karma line to carry it. Plain keys — Foundry expands dotted ones in update options.
    const sp = split.find(x => x.actor === actor);
    const ledgerRevert = sp ? { award: { karma: sp.goodKarma, totalKarma: sp.award, karmaPool: sp.poolGained, nuyen } } : null;
    if (Object.keys(updates).length) await actor.update(updates, { ledgerReason: 'Session rewards', ledgerRevert });
  }

  /* Name anyone whose award crossed a Karma Pool threshold, since that point did NOT reach
   * their Good Karma and the difference is otherwise invisible on the card. */
  const lines = targets.map(a => {
    const sp = split.find(x => x.actor === a);
    const sacNote = sp && sp.award < karmaFor(a) ? ' (Sacrifice −1)' : '';
    const why = KarmaAward.describe(indiv[a.id]?.picks ?? {}).join(', ');
    const own = karmaFor(a) !== karma || why ? ` — ${karmaFor(a)} Karma${indiv[a.id]?.dead ? ' (no team share)' : ''}${why ? `: ${why}` : ''}` : '';
    return sp && sp.poolGained
      ? `<li>${a.name}${own} — ${sp.goodKarma} Good Karma, +${sp.poolGained} Karma Pool${sacNote}</li>`
      : `<li>${a.name}${own}${sacNote}</li>`;
  }).join('');
  const anyKarma = karma || Object.values(indiv).some(i => i.ind);
  const karmaLine = anyKarma
    ? `<div><strong>Karma:</strong> ${karma ? `+${karma} team share` : 'individual awards'}
         <span style="font-size:11px;color:var(--sr-muted)">to Good Karma, less any twentieth
         point (tenth for humans) that goes to the Karma Pool instead — SR3 p.242</span></div>`
    : '';
  const noKarmaLine = noKarma.length
    ? `<div style="font-size:11px;color:var(--sr-amber)">No karma for ${noKarma.join(', ')} — an NPC carries no karma fields.</div>`
    : '';
  const nuyenLine = nuyen ? `<div><strong>Nuyen:</strong> +¥${nuyen.toLocaleString()}</div>` : '';
  const gearLine  = gearNotes ? `<div><strong>Gear:</strong> ${gearNotes}</div>` : '';

  await ChatMessage.create({
    speaker: { alias: 'GM' },
    content: `
      <div class="sr-roll-card">
        <div class="sr-roll-header" style="background:var(--sr-gold,#c8a040);color:#0a0a0a">🎖 Session Rewards</div>
        <div class="sr-roll-body" style="padding:8px">
          ${karmaLine}${noKarmaLine}${nuyenLine}${gearLine}
          <div style="margin-top:6px;font-size:11px;color:var(--sr-muted)">Awarded to:</div>
          <ul style="margin:4px 0 0;padding-left:18px;font-size:12px">${lines}</ul>
        </div>
      </div>`,
    style: CONST.CHAT_MESSAGE_STYLES.OTHER,
  });
}

// opts (optional): { power, level, actorIds, returnOnly, falloff }
//   - falloff: Power lost per metre (SR3 p.119; default 1 — an Offensive grenade, a Defensive is 2)
//   - power/level seed the blast; actorIds limits/places the participants
//   - returnOnly: resolve and RETURN [{actorId,name,power,level,waves}] instead of posting to chat
async function _openChunkySalsaCalculator(opts = {}) {
  const FALLOFF = Number(opts.falloff) > 0 ? Number(opts.falloff) : Blast.DEFAULT_PER_METRE;
  // ── Constants ──────────────────────────────────────────────────────────────
  const CW = 420, CH = 420, CX = 210, CY = 210;
  const SCALE = 25;          // pixels per metre
  const MAX_R = 195;         // max rendered radius in px  (~7.8 m)
  const HIT   = 11;          // hit-test radius in px
  const ACTOR_COLORS = ['#e06060','#60a0e0','#60c060','#e0c060','#c060e0','#e09060','#60c0c0','#d0a060'];

  // ── Coordinate helpers ─────────────────────────────────────────────────────
  const toMx  = px => (px - CX) / SCALE;
  const toMy  = py => (py - CY) / SCALE;
  const toPx  = mx => CX + mx * SCALE;
  const toPy  = my => CY + my * SCALE;
  const hypot = (x, y) => Math.sqrt(x * x + y * y);

  function distPtSeg(px, py, ax, ay, bx, by) {
    const dx = bx - ax, dy = by - ay, len2 = dx * dx + dy * dy;
    if (len2 < 1e-9) return hypot(px - ax, py - ay);
    const t = Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / len2));
    return hypot(px - (ax + t * dx), py - (ay + t * dy));
  }

  // ── Blast physics (all in metres, blast at origin) — the rules live in scripts/data/chunky-salsa.mjs (TODO 204)
  const calcBlastM = (amx, amy, ws, pw) => ChunkySalsa.waves(amx, amy, ws, pw, FALLOFF);

  // ── Mutable state ──────────────────────────────────────────────────────────
  /* TODO 204 — opened by the grenade flow on a scene, the tool is seeded from the map: the blast centre is where the grenade
   * landed, each target stands at its token's offset in metres, and the movement walls within the blast's reach come in with their
   * Barrier Ratings. All of it stays draggable/editable. `opts.scene` = { centre, pxPerMetre, targets:[{ref, at}] }. */
  const scene = opts.scene?.centre ? opts.scene : null;
  const seed = scene ? ChunkySalsa.seed({
    centre: scene.centre, pxPerMetre: scene.pxPerMetre, power: opts.power ?? 10, falloff: FALLOFF,
    walls: SR3EWallBarrier.blastWalls(scene.centre, ChunkySalsa.reach(opts.power ?? 10, FALLOFF) * scene.pxPerMetre),
    actors: scene.targets ?? [],
  }) : null;
  let actors;
  if (seed && seed.actors.length) {
    // One row per TOKEN, keyed by actorRef: two unlinked goons share an actor id but not a token (TODO 260).
    actors = seed.actors.map((t, i) => {
      const a = actorFrom(t.ref);
      return a ? { id: t.ref, ref: t.ref, name: a.name, color: ACTOR_COLORS[i % ACTOR_COLORS.length], mx: t.mx, my: t.my, checked: !!scene } : null;
    }).filter(Boolean);
  } else {
    let eligible = game.actors.filter(a => (a.type === 'character' || a.type === 'npc') && game.sr3e.isLiveActor(a));
    // The blast's own list when the grenade flow opened it; otherwise whoever is on the scene (F2).
    eligible = opts.actorIds?.length ? eligible.filter(a => opts.actorIds.includes(a.id)) : game.sr3e.sceneFirst(eligible);
    actors = eligible.map((a, i) => {
      const angle = (2 * Math.PI * i / Math.max(eligible.length, 1)) - Math.PI / 2;
      /* TODO 96 — opened from the Rollable Tables tab the list is everyone on the scene (everyone
       * at all with no tokens down), so it starts unticked and the GM opts in the people actually
       * near the blast. Opened by the grenade flow with `actorIds`, the list is already the actors
       * the blast caught, so they start ticked. */
      return { id: a.id, ref: actorRef(a), name: a.name, color: ACTOR_COLORS[i % ACTOR_COLORS.length],
               mx: 3 * Math.cos(angle), my: 3 * Math.sin(angle), checked: !!opts.actorIds?.length };
    });
  }
  const walls = seed ? seed.walls : [];
  let power = opts.power ?? 10, level = opts.level ?? 'S';
  let mode = 'idle'; // idle | draw_wall | drag_actor | drag_wall_end | drag_wall_mid
  let drag = null, wallStart = null, prevPx = 0, prevPy = 0;

  // ── Canvas draw ────────────────────────────────────────────────────────────
  function draw(canvas) {
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, CW, CH);

    // Background
    ctx.fillStyle = '#0c0c0c';
    ctx.fillRect(0, 0, CW, CH);

    // Grid lines (1 m)
    ctx.strokeStyle = 'rgba(255,255,255,0.04)';
    ctx.lineWidth = 1;
    for (let x = CX % SCALE; x < CW; x += SCALE) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, CH); ctx.stroke(); }
    for (let y = CY % SCALE; y < CH; y += SCALE) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(CW, y); ctx.stroke(); }

    // Blast radial fill
    const blastR = Math.min((power / FALLOFF) * SCALE + 30, MAX_R + 60);
    const grd = ctx.createRadialGradient(CX, CY, 0, CX, CY, blastR);
    grd.addColorStop(0,   'rgba(255,80,0,0.20)');
    grd.addColorStop(0.6, 'rgba(255,140,0,0.07)');
    grd.addColorStop(1,   'rgba(0,0,0,0)');
    ctx.fillStyle = grd;
    ctx.beginPath(); ctx.arc(CX, CY, blastR, 0, 2 * Math.PI); ctx.fill();

    // Distance rings
    const maxRing = Math.ceil(MAX_R / SCALE) + 1;
    for (let r = 1; r <= maxRing; r++) {
      const rpx = r * SCALE;
      const rem = Blast.power(power, r, FALLOFF);
      const major = r % 2 === 0;
      ctx.strokeStyle = rem > 0
        ? `hsla(${(rem / power) * 120},70%,55%,${major ? 0.40 : 0.14})`
        : 'rgba(120,120,120,0.08)';
      ctx.lineWidth = major ? 1.5 : 0.7;
      ctx.setLineDash(rem > 0 ? [] : [3, 3]);
      ctx.beginPath(); ctx.arc(CX, CY, rpx, 0, 2 * Math.PI); ctx.stroke();
      ctx.setLineDash([]);
      if (major && rem > 0 && rpx <= MAX_R) {
        ctx.fillStyle = `hsla(${(rem / power) * 120},70%,65%,0.65)`;
        ctx.font = '8px monospace'; ctx.textAlign = 'left';
        ctx.fillText(`${r}m`, CX + rpx + 3, CY - 3);
      }
    }

    // Walls
    for (const w of walls) {
      const px1 = toPx(w.x1), py1 = toPy(w.y1), px2 = toPx(w.x2), py2 = toPy(w.y2);
      const mpx = (px1 + px2) / 2, mpy = (py1 + py2) / 2;
      // A wall that FALLS reflects nothing (TODO 204): drawn red and dashed.
      ctx.strokeStyle = w.holds === false ? '#d05050' : '#8888cc'; ctx.lineWidth = 3;
      ctx.setLineDash(w.holds === false ? [5, 4] : []);
      ctx.beginPath(); ctx.moveTo(px1, py1); ctx.lineTo(px2, py2); ctx.stroke();
      ctx.setLineDash([]);
      // Endpoint handles
      ctx.fillStyle = '#aaaaee';
      for (const [ex, ey] of [[px1, py1], [px2, py2]]) { ctx.beginPath(); ctx.arc(ex, ey, 5, 0, 2 * Math.PI); ctx.fill(); }
      // Midpoint handle
      ctx.fillStyle = '#ccccff';
      ctx.beginPath(); ctx.arc(mpx, mpy, 4, 0, 2 * Math.PI); ctx.fill();
      // Distance label
      const Wm = distPtSeg(0, 0, w.x1, w.y1, w.x2, w.y2);
      ctx.fillStyle = 'rgba(170,170,255,0.85)'; ctx.font = '9px monospace'; ctx.textAlign = 'center';
      ctx.fillText(`${Wm.toFixed(1)}m`, mpx, mpy - 8);
    }

    // Wall preview while drawing
    if (mode === 'draw_wall' && wallStart) {
      ctx.strokeStyle = 'rgba(170,170,220,0.4)'; ctx.lineWidth = 2;
      ctx.setLineDash([6, 4]);
      ctx.beginPath(); ctx.moveTo(toPx(wallStart.mx), toPy(wallStart.my)); ctx.lineTo(prevPx, prevPy); ctx.stroke();
      ctx.setLineDash([]);
    }

    // Blast centre marker
    ctx.fillStyle = '#ff5010';
    ctx.beginPath(); ctx.arc(CX, CY, 9, 0, 2 * Math.PI); ctx.fill();
    ctx.strokeStyle = '#fff'; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.arc(CX, CY, 9, 0, 2 * Math.PI); ctx.stroke();
    ctx.fillStyle = '#fff'; ctx.font = 'bold 10px monospace'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('G', CX, CY);
    ctx.textBaseline = 'alphabetic';

    // Actors
    for (const ac of actors) {
      if (!ac.checked) continue;
      const px = toPx(ac.mx), py = toPy(ac.my);
      const D  = hypot(ac.mx, ac.my);

      // Dashed line to centre
      ctx.strokeStyle = ac.color + '44'; ctx.lineWidth = 1; ctx.setLineDash([3, 3]);
      ctx.beginPath(); ctx.moveTo(CX, CY); ctx.lineTo(px, py); ctx.stroke();
      ctx.setLineDash([]);

      // Distance tag on the line
      const lx = (CX + px) / 2, ly = (CY + py) / 2;
      const dtxt = `${D.toFixed(1)}m`;
      ctx.font = '8px monospace';
      const dtw = ctx.measureText(dtxt).width;
      ctx.fillStyle = 'rgba(0,0,0,0.7)'; ctx.fillRect(lx - dtw / 2 - 2, ly - 9, dtw + 4, 11);
      ctx.fillStyle = ac.color; ctx.textAlign = 'center'; ctx.fillText(dtxt, lx, ly);

      // Actor disc
      ctx.fillStyle = ac.color;
      ctx.beginPath(); ctx.arc(px, py, 11, 0, 2 * Math.PI); ctx.fill();
      ctx.strokeStyle = '#fff'; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.arc(px, py, 11, 0, 2 * Math.PI); ctx.stroke();

      // Damage label below disc
      const waves  = calcBlastM(ac.mx, ac.my, walls, power);
      const totalP = ChunkySalsa.total(waves);
      const dmgStr = waves.length ? `${totalP}${level}` : '—';
      const short  = ac.name.length > 11 ? ac.name.slice(0, 10) + '…' : ac.name;
      ctx.font = '9px monospace';
      const lw = Math.max(ctx.measureText(short).width, ctx.measureText(dmgStr).width) + 10;
      ctx.fillStyle = 'rgba(0,0,0,0.75)'; ctx.fillRect(px - lw / 2, py + 13, lw, 25);
      ctx.fillStyle = '#ddd'; ctx.textAlign = 'center'; ctx.fillText(short, px, py + 23);
      ctx.fillStyle = waves.length ? '#ff8060' : '#70c070';
      ctx.font = 'bold 10px monospace'; ctx.fillText(dmgStr, px, py + 34);
      ctx.textAlign = 'left';
    }

    // Status bar
    ctx.fillStyle = 'rgba(0,0,0,0.65)'; ctx.fillRect(0, CH - 18, CW, 18);
    ctx.fillStyle = 'rgba(150,150,150,0.85)'; ctx.font = '9px monospace'; ctx.textAlign = 'left';
    ctx.fillText(
      mode === 'draw_wall'
        ? 'Click to place second endpoint  ·  Right-click to cancel'
        : 'Click to draw wall  ·  Drag actors & walls  ·  Right-click wall to delete',
      6, CH - 5
    );
  }

  // ── Hit testing ────────────────────────────────────────────────────────────
  const hitActor   = (px, py) => actors.find(a => a.checked && hypot(px - toPx(a.mx), py - toPy(a.my)) < HIT) ?? null;
  const hitWallEP  = (px, py) => { for (const w of walls) { if (hypot(px - toPx(w.x1), py - toPy(w.y1)) < HIT) return { wall: w, end: 1 }; if (hypot(px - toPx(w.x2), py - toPy(w.y2)) < HIT) return { wall: w, end: 2 }; } return null; };
  const hitWallMid = (px, py) => walls.find(w => hypot(px - (toPx(w.x1) + toPx(w.x2)) / 2, py - (toPy(w.y1) + toPy(w.y2)) / 2) < HIT) ?? null;
  const hitWall    = (px, py) => walls.find(w => distPtSeg(px, py, toPx(w.x1), toPy(w.y1), toPx(w.x2), toPy(w.y2)) < 6) ?? null;

  // ── Interaction handlers ───────────────────────────────────────────────────
  function onDown(e, canvas) {
    const r = canvas.getBoundingClientRect();
    const px = e.clientX - r.left, py = e.clientY - r.top;

    if (e.button === 2) {
      e.preventDefault();
      if (mode === 'draw_wall') { mode = 'idle'; wallStart = null; }
      else { const w = hitWall(px, py); if (w) { walls.splice(walls.indexOf(w), 1); refreshWalls(); } }
      draw(canvas); return;
    }

    if (mode === 'draw_wall') {
      if (wallStart) {
        walls.push({ id: null, x1: wallStart.mx, y1: wallStart.my, x2: toMx(px), y2: toMy(py), rating: null, holds: true, unrated: true, overridden: false });
        refreshWalls();
        mode = 'idle'; wallStart = null;
      }
      draw(canvas); return;
    }

    const ac = hitActor(px, py);
    if (ac) { mode = 'drag_actor'; drag = { ac }; return; }

    const ep = hitWallEP(px, py);
    if (ep) { mode = 'drag_wall_end'; drag = ep; return; }

    const wm = hitWallMid(px, py);
    if (wm) { mode = 'drag_wall_mid'; drag = { wall: wm, x1s: wm.x1, y1s: wm.y1, x2s: wm.x2, y2s: wm.y2, mxs: toMx(px), mys: toMy(py) }; return; }

    // Start wall
    mode = 'draw_wall'; wallStart = { mx: toMx(px), my: toMy(py) }; prevPx = px; prevPy = py;
    draw(canvas);
  }

  function onMove(e, canvas) {
    const r = canvas.getBoundingClientRect();
    const px = e.clientX - r.left, py = e.clientY - r.top;
    const mx = toMx(px), my = toMy(py);
    switch (mode) {
      case 'drag_actor':    drag.ac.mx = mx; drag.ac.my = my; break;
      case 'drag_wall_end': drag.end === 1 ? (drag.wall.x1 = mx, drag.wall.y1 = my) : (drag.wall.x2 = mx, drag.wall.y2 = my); break;
      case 'drag_wall_mid': { const d = drag, dmx = mx - d.mxs, dmy = my - d.mys; d.wall.x1 = d.x1s + dmx; d.wall.y1 = d.y1s + dmy; d.wall.x2 = d.x2s + dmx; d.wall.y2 = d.y2s + dmy; break; }
      case 'draw_wall':     prevPx = px; prevPy = py; break;
    }
    canvas.style.cursor = mode !== 'idle' ? 'crosshair'
      : (hitActor(px, py) || hitWallEP(px, py) || hitWallMid(px, py)) ? 'grab' : 'crosshair';
    if (mode !== 'idle') draw(canvas);
  }

  function onUp(e, canvas) {
    if (mode === 'drag_actor' || mode === 'drag_wall_end' || mode === 'drag_wall_mid') {
      const wasWall = mode !== 'drag_actor';
      mode = 'idle'; drag = null;
      if (wasWall) refreshWalls();
      draw(canvas);
    }
  }

  // ── Dialog ─────────────────────────────────────────────────────────────────
  let proceed = false, finalPower = 0, finalLevel = 'S', finalTargets = [];

  // ── Walls panel (TODO 204): each wall's rating and its holds/falls verdict, editable ─────────────────────
  // Re-suggest the verdicts after the blast or a wall moved; a verdict the GM flipped by hand is kept.
  function refreshWalls() {
    walls.forEach((w, i) => { walls[i] = Object.assign(w, ChunkySalsa.resuggest(w, power, FALLOFF)); });
    const host = document.getElementById('cs-walls');
    if (host) host._render?.();
  }
  const bindWallRows = (el, canvas) => {
    const host = el.querySelector('#cs-walls');
    if (!host) return;
    host._render = () => {
      if (!walls.length) { host.innerHTML = '<div style="font-size:11px;color:var(--sr-muted)">No walls. Click the sketch to draw one.</div>'; return; }
      host.innerHTML = walls.map((w, i) => `
        <div style="display:flex;gap:6px;align-items:center;font-size:11px;margin-top:2px;flex-wrap:wrap" data-i="${i}">
          <span style="min-width:150px">${w.id ? '🧱' : '✏'} Wall ${i + 1} · ${Number(w.distance ?? distPtSeg(0, 0, w.x1, w.y1, w.x2, w.y2)).toFixed(1)} m · Power there ${Math.round(w.atWall ?? 0)}</span>
          <label>BR <input type="number" class="cs-wall-br" min="0" step="1" value="${w.rating ?? ''}" placeholder="—" style="width:46px"/></label>
          <select class="cs-wall-holds" title="Suggested from the Barrier Effect Table (SR3 p.119, p.124): the wall falls when the blast breaches it. Yours to change.">
            <option value="1"${w.holds !== false ? ' selected' : ''}>holds — reflects</option>
            <option value="0"${w.holds === false ? ' selected' : ''}>falls — no rebound</option>
          </select>
          ${w.unrated ? '<span style="color:var(--sr-amber)" title="No Barrier Rating on this wall — set one with 🧱 Wall Barriers, or type one here">⚠ unrated, assumed to hold</span>'
            : w.holds === false ? '<span style="color:var(--sr-red)">falls (' + (w.result ?? '') + ')</span>' : ''}
          ${w.overridden ? '<span style="color:var(--sr-gold)">your call</span>' : ''}
        </div>`).join('');
      host.querySelectorAll('[data-i]').forEach(row => {
        const w = walls[Number(row.dataset.i)];
        row.querySelector('.cs-wall-br').addEventListener('change', e => {
          const v = e.target.value === '' ? null : Math.max(0, parseInt(e.target.value) || 0);
          w.rating = v; refreshWalls(); draw(canvas);
        });
        row.querySelector('.cs-wall-holds').addEventListener('change', e => {
          w.holds = e.target.value === '1'; w.overridden = true; host._render(); draw(canvas);
        });
      });
    };
    host._render();
  };

  const SALSA_TITLE = '💥 Chunky Salsa — Confined Space Blast';
  const wireSalsa = (app, html) => {
    const el = html?.querySelector ? html : (html?.[0] ?? null);
    if (!el) return;
    // Canvas stripped by Foundry's sanitizer — inject it programmatically
    const container = el.querySelector('#cs-canvas-container');
    if (!container) return;
    const canvas = document.createElement('canvas');
    canvas.width  = CW;
    canvas.height = CH;
    canvas.style.cssText = 'display:block;cursor:crosshair;border:1px solid var(--sr-border);border-radius:var(--r);';
    container.appendChild(canvas);
    el.querySelector('#cs-power')?.addEventListener('input',  e => { power = Math.max(1, parseInt(e.target.value) || 1); refreshWalls(); draw(canvas); });
    el.querySelector('#cs-level')?.addEventListener('change', e => { level = e.target.value; draw(canvas); });
    el.querySelectorAll('.cs-actor-toggle').forEach(cb => cb.addEventListener('change', e => {
      const a = actors.find(a => a.id === e.target.dataset.id);
      if (a) { a.checked = e.target.checked; draw(canvas); }
    }));
    canvas.addEventListener('mousedown',   e => { e.preventDefault(); onDown(e, canvas); });
    canvas.addEventListener('mousemove',   e => onMove(e, canvas));
    canvas.addEventListener('mouseup',     e => onUp(e, canvas));
    canvas.addEventListener('contextmenu', e => e.preventDefault());
    bindWallRows(el, canvas);
    draw(canvas);
  };

  await foundry.applications.api.DialogV2.wait({
    render: (_event, dialog) => wireSalsa(dialog, dialog.element),
    window:   { title: SALSA_TITLE },
    position: { width: 478 },
    content: `
      <div style="padding:4px 0">
        <div style="display:flex;gap:14px;align-items:center;margin-bottom:6px;">
          <label style="display:flex;align-items:center;gap:6px;font-size:13px;">Power:
            ${/* TODO 205: seeded from the grenade (opts.power / opts.level), not hard-coded — the box
                * read 10 while the damage used the grenade's own Power, and typing replaced it. */ ''}
            <input type="number" id="cs-power" value="${power}" min="1" max="30" style="width:58px;"/>
          </label>
          <label style="display:flex;align-items:center;gap:6px;font-size:13px;">Level:
            <select id="cs-level">
              ${['L', 'M', 'S', 'D'].map(l => `<option value="${l}"${l === level ? ' selected' : ''}>${l}</option>`).join('')}
            </select>
          </label>
          <span style="font-size:10px;color:var(--sr-muted);line-height:1.3;">Drag actors · click to draw walls<br/>Right-click wall to delete</span>
        </div>
        <div id="cs-canvas-container"></div>
        ${scene ? `<div style="font-size:10px;color:var(--sr-muted);margin-top:4px">Seeded from the scene (TODO 204): blast at where the grenade landed, targets at their tokens, ${walls.length} wall${walls.length === 1 ? '' : 's'} within the blast's ${seed.reach.toFixed(1)} m reach${seed.dropped ? ` (${seed.dropped} farther wall${seed.dropped === 1 ? '' : 's'} left out)` : ''}. A wall that holds reflects the blast back (SR3 p.119); one that falls does not, and takes its Barrier Rating off the Power that gets through.</div>` : ''}
        <div id="cs-walls" style="margin-top:6px"></div>
        ${actors.length ? `<div style="margin-top:6px;display:flex;flex-wrap:wrap;gap:5px 14px;">
          ${actors.map(a => `<label style="display:flex;align-items:center;gap:5px;font-size:12px;cursor:pointer;">
            <input type="checkbox" class="cs-actor-toggle" data-id="${a.id}" ${a.checked ? 'checked' : ''}/>
            <span style="width:9px;height:9px;border-radius:50%;background:${a.color};display:inline-block;flex-shrink:0;"></span>${a.name}
          </label>`).join('')}
        </div>` : ''}
      </div>`,
    buttons: [
      {
        label: 'Post to Chat', action: 'post', default: true,
        callback: () => {
          proceed = true; finalPower = power; finalLevel = level;
          finalTargets = actors.filter(a => a.checked).flatMap(a => {
            const waves = calcBlastM(a.mx, a.my, walls, power);
            if (!waves.length) return [];
            return [{ actorId: a.ref, name: a.name, level, power: ChunkySalsa.total(waves), waves: waves.map(w => ({ ...w, power: Math.round(w.power) })) }];
          });
        }
      },
      { label: 'Cancel', action: 'cancel' },
    ],
  });

  // Nobody starts ticked from the sidebar (TODO 96), so posting with no one chosen is a likely
  // slip rather than an intent — say so instead of doing nothing silently.
  if (proceed && !opts.returnOnly && !actors.some(a => a.checked)) {
    ui.notifications.warn('Chunky Salsa: no actors were ticked, so nothing was posted.');
  }
  if (!proceed || !finalTargets.length) return opts.returnOnly ? [] : undefined;

  // Return the computed per-target damage codes to the caller (e.g. an AoE attack)
  // instead of posting soak cards.
  if (opts.returnOnly) {
    return finalTargets.map(t => ({ actorId: t.actorId, name: t.name, power: t.power, level: t.level, waves: t.waves }));
  }

  // ── Chat output ────────────────────────────────────────────────────────────
  const targetSections = finalTargets.map(t => {
    const waveDetail = t.waves.length > 1
      ? t.waves.map(w => `<div style="font-size:11px;color:var(--sr-muted);padding-left:8px;">• ${w.label}: ${w.power}${t.level}</div>`).join('')
      : '';
    const breakdown    = t.waves.length > 1 ? ` (${t.waves.map(w => w.power).join('+')}=)` : '';
    // The soak card's own field names; `areaBlast` picks Impact armour (SR3 p.119).
    const soakPayload  = JSON.stringify({ targetActorId: t.actorId, stagedPower: t.power, stagedLevel: t.level, isStun: false, rawDamage: `${t.power}${t.level}`, areaBlast: true });
    return `
      <div style="margin-bottom:8px;padding-bottom:6px;border-bottom:1px solid var(--sr-border);">
        <div style="font-size:12px;font-weight:bold;margin-bottom:2px;">${t.name}</div>
        ${waveDetail}
        <div style="font-size:12px;margin:3px 0;"><strong>→ ${t.power}${t.level}</strong>${breakdown}</div>
        <button class="sr-soak-btn" data-payload='${soakPayload}' style="width:100%;padding:4px 0;margin-top:2px;">💥 Resist Damage (${t.power}${t.level})</button>
      </div>`;
  }).join('');

  await ChatMessage.create({
    speaker: { alias: 'GM' },
    content: `
      <div class="sr-roll-card">
        <div class="sr-roll-header" style="background:#5a1a10;color:#ffcca0;">💥 Chunky Salsa — Confined Blast (${finalPower}${finalLevel} base · ${finalTargets.length} target${finalTargets.length !== 1 ? 's' : ''})</div>
        <div class="sr-roll-body" style="padding:8px">${targetSections}</div>
      </div>`,
    style: CONST.CHAT_MESSAGE_STYLES.OTHER,
  });
}

async function _openBarrierDamageCalculator() {
  const MATERIALS = game.sr3e.SR3E.barrierRatings;   // the Barrier Rating Table, SR3 p.124

  const matOpts   = MATERIALS.map((m, i) => `<option value="${i}">${m.name} (BR ${m.br})</option>`).join('');
  const actorOpts = game.sr3e.sceneFirst(game.actors.filter(a => (a.type === 'character' || a.type === 'npc') && game.sr3e.isLiveActor(a)))
    .map(a => `<option value="${a.id}">${a.name}</option>`).join('');
  // One radio per attack kind — its multiplier comes from Barrier.ATTACKS (SR3 p.119, p.125).
  const attackRadios = Object.entries(Barrier.ATTACKS).map(([key, a], i) => `
          <label style="display:flex;align-items:center;gap:6px;margin-bottom:4px;font-size:12px;">
            <input type="radio" name="br-attack" value="${key}"${i === 0 ? ' checked' : ''}/> ${a.label}
            <span style="color:var(--sr-muted)">· BR ×${a.mult}, ${a.page}</span>
          </label>`).join('');
  const doorOpts = Object.entries(Barrier.DOORS).map(([key, d]) => `<option value="${key}">${d.label}</option>`).join('');
  // A wall selected on the canvas supplies its own Barrier Rating (TODO 209) — read, not asked; still editable here.
  const selWall  = canvas?.walls?.controlled?.length === 1 ? canvas.walls.controlled[0].document : null;
  const selRead  = selWall ? SR3EWallBarrier.rating(selWall) : null;
  const selIdx   = selRead?.rating != null ? Math.max(0, MATERIALS.findIndex(m => m.name === selRead.material)) : 0;
  const ammoOpts = Object.entries(game.sr3e.SR3E.ammoTypes).map(([k, a]) => `<option value="${k}">${a.label}</option>`).join('');

  const TITLE = '🧱 Barrier Damage';
  const wireDialog = (app, html) => {
    const el = html?.querySelector ? html : (html?.[0] ?? null);
    if (!el) return;

    function updateEffLabel() {
      const br   = parseInt(el.querySelector('#br-current')?.value) || 0;
      const att  = el.querySelector('input[name="br-attack"]:checked')?.value ?? 'blast';
      const mult = Barrier.multiplier(att);
      const lbl  = el.querySelector('#br-eff-label');
      if (lbl) lbl.textContent = `Effective BR: ${br * mult}${mult !== 1 ? ` (${br} × ${mult})` : ''}`;
      const door = el.querySelector('#br-door')?.value ?? '';
      el.querySelector('#br-door-row').style.display = door ? '' : 'none';
    }

    // Picking a material or a door kind sets both ratings; the GM can still type over either (a damaged door).
    function fillRatings() {
      const m    = MATERIALS[parseInt(el.querySelector('#br-material')?.value)];
      const door = el.querySelector('#br-door')?.value ?? '';
      if (!m) return;
      const br = Barrier.doorRating(m.br, door);
      el.querySelector('#br-current').value  = br;
      el.querySelector('#br-original').value = br;
    }

    el.querySelector('#br-material')?.addEventListener('change', () => { fillRatings(); updateEffLabel(); });
    el.querySelector('#br-door')?.addEventListener('change', () => { fillRatings(); updateEffLabel(); });
    el.addEventListener('change', e => {
      if (e.target.name === 'br-attack') {
        const isDemo = e.target.value === 'demolitions';
        el.querySelector('#br-ranged-row').style.display = e.target.value === 'ranged' ? '' : 'none';
        el.querySelector('#br-power-row').style.display = isDemo ? 'none' : '';
        el.querySelector('#br-demo-rows').style.display = isDemo ? '' : 'none';
      }
      updateEffLabel();
    });
    el.addEventListener('input', updateEffLabel);
    updateEffLabel();
  };

  let res = null;
  await foundry.applications.api.DialogV2.wait({
    render: (_event, dialog) => wireDialog(dialog, dialog.element),
    window: { title: TITLE },
    content: `
      <div style="padding:4px 0">
        <div style="display:grid;grid-template-columns:1fr auto;gap:8px;align-items:end;margin-bottom:6px;">
          <label style="font-size:12px;">Material:
            <select id="br-material" style="width:100%;margin-top:2px;">${matOpts.replace(`value="${selIdx}"`, `value="${selIdx}" selected`)}</select>
          </label>
          <label style="font-size:12px;">Current BR:
            <input type="number" id="br-current" value="${selRead?.rating ?? 2}" min="0" max="200" style="width:60px;margin-top:2px;"/>
          </label>
        </div>
        <div style="display:grid;grid-template-columns:1fr auto;gap:8px;align-items:end;margin-bottom:6px;">
          <label style="font-size:12px;">Door:
            <select id="br-door" style="width:100%;margin-top:2px;">${doorOpts.replace(`value="${selRead?.door ?? ''}"`, `value="${selRead?.door ?? ''}" selected`)}</select>
          </label>
          <label id="br-door-row" style="font-size:12px;display:none;">Undamaged BR:
            <input type="number" id="br-original" value="${selWall?.getFlag('The2ndChumming3e', WALL_FLAGS.base) ?? selRead?.rating ?? 2}" min="0" max="200" style="width:60px;margin-top:2px;"/>
          </label>
        </div>
        <div style="font-size:11px;color:${selRead?.rating != null ? 'var(--sr-green)' : 'var(--sr-muted)'};margin-bottom:4px;">${selRead?.rating != null
          ? `🧱 Using the selected wall: rating ${selRead.rating}${selRead.source === 'scene' ? ' (the scene default)' : ''} — change it below if the GM rules otherwise. The card will offer to write the result back.`
          : 'Select one map wall on the canvas to read its Barrier Rating (🧱 Wall Barriers sets them).'}</div>
        <div id="br-eff-label" style="font-size:11px;color:var(--sr-muted);margin-bottom:10px;"></div>
        <div style="margin-bottom:10px;">${attackRadios}
        </div>
        <div id="br-ranged-row" style="display:none;margin-bottom:6px;font-size:12px;">
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;align-items:end">
            <label>Ammunition (SR3 p.116):<select id="br-ammo" style="width:100%;margin-top:2px;">${ammoOpts}</select></label>
            <label>Armour of a target behind it:<input type="number" id="br-armor" value="0" min="0" style="width:60px;margin-left:6px;"/></label>
          </div>
          <label style="display:flex;gap:6px;align-items:center;margin-top:4px"><input type="checkbox" id="br-transparent"/> The barrier is transparent (no +8 Blind Fire; SR3 p.124)</label>
        </div>
        <div id="br-power-row" style="margin-bottom:6px;">
          <label style="font-size:12px;">Power (a blast's after distance reduction):
            <input type="number" id="br-power" value="10" min="0" style="width:60px;margin-left:6px;"/>
          </label>
        </div>
        <div id="br-demo-rows" style="display:none;">
          <div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:8px;margin-bottom:8px;">
            <label style="font-size:12px;">Base Power:<br/><input type="number" id="br-demo-power" value="10" min="0" style="width:100%;"/></label>
            <label style="font-size:12px;">Demo Pool:<br/><input type="number" id="br-demo-pool" value="4" min="1" style="width:100%;"/></label>
            <label style="font-size:12px;">TN:<br/><input type="number" id="br-demo-tn" value="2" min="2" max="30" style="width:100%;"/></label>
          </div>
          <label style="font-size:12px;">Attacker (for roll):
            <select id="br-demo-actor" style="width:100%;margin-top:2px;">
              ${actorOpts || '<option value="">No actors in world</option>'}
            </select>
          </label>
        </div>
      </div>`,
    buttons: [
      {
        label: 'Post / Roll', action: 'confirm', default: true,
        callback: (_e, _b, dialog) => {
          const el   = dialog.element;
          const att  = el.querySelector('input[name="br-attack"]:checked')?.value ?? 'blast';
          const br   = parseInt(el.querySelector('#br-current')?.value) || 0;
          const mat  = MATERIALS[parseInt(el.querySelector('#br-material')?.value) || 0]?.name ?? 'Unknown';
          const door = el.querySelector('#br-door')?.value ?? '';
          const originalBR = door ? (parseInt(el.querySelector('#br-original')?.value) || 0) : br;
          if (att !== 'demolitions') {
            res = { type: att, power: parseInt(el.querySelector('#br-power')?.value) || 0, br, mat, door, originalBR,
              ammo: att === 'ranged' ? (el.querySelector('#br-ammo')?.value ?? '') : '',
              armor: parseInt(el.querySelector('#br-armor')?.value) || 0, transparent: !!el.querySelector('#br-transparent')?.checked };
          } else {
            res = { type: 'demolitions', basePower: parseInt(el.querySelector('#br-demo-power')?.value) || 0,
              pool: parseInt(el.querySelector('#br-demo-pool')?.value) || 1,
              tn:   parseInt(el.querySelector('#br-demo-tn')?.value) || 2,
              actorId: el.querySelector('#br-demo-actor')?.value, br, mat, door, originalBR, ammo: '' };
          }
        }
      },
      { label: 'Cancel', action: 'cancel' },
    ],
  });

  if (!res) return;

  if (res.type !== 'demolitions') {
    // Ammunition against a barrier (SR3 p.116): APDS halves it, flechette doubles it, explosive reads the table at half its rating.
    const ammo   = res.type === 'ranged' ? WallBarrier.ammo(res.ammo, res.br) : { damageAs: res.br, note: '' };
    const effect = Barrier.effect(res.power, ammo.damageAs, res.type);
    const through = res.type === 'ranged'
      ? WallBarrier.firingThrough({ power: res.power, armor: res.armor, br: res.br, ammoType: res.ammo, transparent: res.transparent }) : null;
    await game.sr3e.SR3EActor._postBarrierDamageCard(effect, res.mat, res.br, res.power, 0,
      { attack: res.type, door: res.door, originalBR: res.originalBR, ammoType: res.ammo, ammoNote: ammo.note, through,
        wall: selWall ? { sceneId: selWall.parent.id, wallId: selWall.id, impact: SR3EWallBarrier.centreOf(selWall) } : null });
  } else {
    const actor = actorFrom(res.actorId);
    if (!actor) { ui.notifications.warn('Select an actor to roll demolitions.'); return; }
    await actor.rollPool(res.pool, res.tn, 'Demolitions Test', {
      barrierContext: { basePower: res.basePower, currentBR: res.br, material: res.mat, door: res.door, originalBR: res.originalBR,
        wall: selWall ? { sceneId: selWall.parent.id, wallId: selWall.id, impact: SR3EWallBarrier.centreOf(selWall) } : null },
    });
  }
}

async function _openFallingDamageCalculator() {
  const actorOpts = game.sr3e.sceneFirst(game.actors
    .filter(a => (a.type === 'character' || a.type === 'npc') && game.sr3e.isLiveActor(a)))
    .map(a => `<option value="${a.id}">${a.name}</option>`).join('');

  if (!actorOpts) { ui.notifications.warn('No characters or NPCs in the world.'); return; }

  const TITLE = '🪂 Falling Damage';
  const wireDialog = (app, html) => {
    const el = html?.querySelector ? html : (html?.[0] ?? null);
    if (!el) return;

    function updatePreview() {
      const actorId  = el.querySelector('#fall-actor')?.value;
      const distance = parseInt(el.querySelector('#fall-distance')?.value) || 0;
      const actor    = actorId ? actorFrom(actorId) : null;

      let impactArmor = 0, athleticsPool = 0, isDefaulting = false;
      if (actor) {
        actor.prepareDerivedData();
        // Worn + implant Impact armour (TODO 75) — the same figure the soak card uses.
        impactArmor = game.sr3e.SR3EActor.armorRatings(actor).impact;
        const skill = actor.items.find(i => i.type === 'skill' && i.name.toLowerCase() === 'athletics');
        if (skill) {
          athleticsPool = skill.system.rating;
        } else {
          const body    = actor.system.attributes?.body?.value ?? actor.system.attributes?.body?.base ?? 0;
          athleticsPool = Math.max(1, body);   // defaulting: full attribute
          isDefaulting  = true;
        }
      }

      const power       = Math.floor(distance / 2);
      const armorReduce = Math.floor(impactArmor / 2);
      const netPower    = Math.max(0, power - armorReduce);
      const level       = distance >= 21 ? 'D' : distance >= 7 ? 'S' : distance >= 3 ? 'M' : distance >= 1 ? 'L' : '—';

      el.querySelector('#fp-power').textContent     = distance >= 1 ? power : '—';
      el.querySelector('#fp-armor').textContent     = distance >= 1 ? armorReduce : '—';
      el.querySelector('#fp-net').textContent       = distance >= 1 ? netPower : '—';
      el.querySelector('#fp-level').textContent     = level;
      el.querySelector('#fp-code').textContent      = distance >= 1 ? `${netPower}${level}` : '—';
      el.querySelector('#fp-athletics').textContent = isDefaulting ? `defaulting — choose at roll` : athleticsPool;
      el.querySelector('#fp-tn').textContent        = distance >= 1 ? `${distance}${isDefaulting ? ' + default mod' : ''}` : '—';
    }

    el.querySelector('#fall-actor')?.addEventListener('change', updatePreview);
    el.querySelector('#fall-distance')?.addEventListener('input', updatePreview);
    updatePreview();
  };

  let res = null;
  await foundry.applications.api.DialogV2.wait({
    render: (_event, dialog) => wireDialog(dialog, dialog.element),
    window: { title: TITLE },
    content: `
      <div style="padding:4px 0">
        <div style="display:grid;grid-template-columns:1fr auto;gap:8px;align-items:end;margin-bottom:10px;">
          <label style="font-size:12px;">Faller:
            <select id="fall-actor" style="width:100%;margin-top:2px;">${actorOpts}</select>
          </label>
          <label style="font-size:12px;">Distance (m):
            <input type="number" id="fall-distance" value="5" min="1" style="width:60px;margin-top:2px;"/>
          </label>
        </div>
        <div style="background:var(--sr-surface);border:1px solid var(--sr-border);border-radius:var(--r);padding:8px;font-size:12px;">
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:4px;">
            <div>Power (distance ÷ 2): <strong id="fp-power">—</strong></div>
            <div>Impact armour ÷ 2: <strong id="fp-armor">—</strong></div>
            <div>Net power: <strong id="fp-net">—</strong></div>
            <div>Damage level: <strong id="fp-level">—</strong></div>
          </div>
          <div style="margin-top:6px;border-top:1px solid var(--sr-border);padding-top:6px;">
            Damage code: <strong id="fp-code">—</strong>
            &nbsp;·&nbsp; Athletics pool: <strong id="fp-athletics">—</strong>
            &nbsp;·&nbsp; TN: <strong id="fp-tn">—</strong>
          </div>
        </div>
        <div style="font-size:11px;color:var(--sr-muted);margin-top:6px;">Athletics test TN = distance; each success reduces Power by 1. No Athletics skill defaults to full Body, +4 TN.</div>
      </div>`,
    buttons: [
      {
        label: '🎲 Roll Athletics', action: 'confirm', default: true,
        callback: (_e, _b, dialog) => {
          const el       = dialog.element;
          const actorId  = el.querySelector('#fall-actor')?.value;
          const distance = parseInt(el.querySelector('#fall-distance')?.value) || 0;
          const actor    = actorFrom(actorId);
          if (!actor || distance < 1) return;

          actor.prepareDerivedData();
          const impactArmor = game.sr3e.SR3EActor.armorRatings(actor).impact;
          const netPower    = Math.max(0, Math.floor(distance / 2) - Math.floor(impactArmor / 2));
          const level       = distance >= 21 ? 'D' : distance >= 7 ? 'S' : distance >= 3 ? 'M' : 'L';
          const skill       = actor.items.find(i => i.type === 'skill' && i.name.toLowerCase() === 'athletics');
          let pool, defaulting = false;
          if (skill) {
            pool = skill.system.rating;
          } else {
            const body = actor.system.attributes?.body?.value ?? actor.system.attributes?.body?.base ?? 0;
            pool = Math.max(1, body);   // defaulting: full attribute
            defaulting = true;
          }

          res = { actorId, distance, netPower, level, pool, defaulting };
        }
      },
      { label: 'Cancel', action: 'cancel' },
    ],
  });

  if (!res) return;

  const actor = actorFrom(res.actorId);
  if (!actor) { ui.notifications.warn('Actor not found.'); return; }

  if (res.netPower <= 0) {
    await ChatMessage.create({
      content: `<div class="sr-roll-card"><div class="sr-roll-header">🪂 Falling — ${actor.name}</div><div class="sr-roll-result" style="color:var(--sr-green)">Armour fully absorbs the impact — no damage taken.</div></div>`,
      style: CONST.CHAT_MESSAGE_STYLES.OTHER,
    });
    return;
  }

  // SR3 Default Table — if no Athletics skill, let the user choose how to default.
  let fallPool = res.pool;
  let fallTn   = res.distance;
  if (res.defaulting) {
    const def = await game.sr3e.SR3EItem.promptDefaultChoice(actor, {
      linkedAttr: 'body',
      title:      `Defaulting — ${actor.name}`,
      message:    `${actor.name} has no <strong>Athletics</strong> skill — choose how to default:`,
    });
    if (!def) return;
    fallPool = def.pool;
    fallTn  += def.tnMod;
  }

  await actor.rollPool(fallPool, fallTn, `🪂 ${actor.name}: Athletics (Falling)`, {
    fallingContext: { distance: res.distance, netPower: res.netPower, level: res.level, actorId: res.actorId },
  });
}

async function _openEscapeArtistCalculator() {
  const RESTRAINTS = [
    { name: 'Ropes',                tn: 4  },
    { name: 'Handcuffs',            tn: 6  },
    { name: 'Straitjacket',         tn: 8  },
    { name: 'Containment Manacles', tn: 10 },
  ];

  const actorOpts = game.sr3e.sceneFirst(game.actors
    .filter(a => (a.type === 'character' || a.type === 'npc') && game.sr3e.isLiveActor(a)))
    .map(a => `<option value="${a.id}">${a.name}</option>`).join('');

  if (!actorOpts) { ui.notifications.warn('No characters or NPCs in the world.'); return; }

  const TITLE = '🔓 Escape Artist';
  const wireDialog = (app, html) => {
    const el = html?.querySelector ? html : (html?.[0] ?? null);
    if (!el) return;

    function updatePreview() {
      const actorId = el.querySelector('#ea-actor')?.value;
      const rIdx    = parseInt(el.querySelector('#ea-restraint')?.value) || 0;
      const tnMod   = parseInt(el.querySelector('#ea-tn-mod')?.value) || 0;
      const actor   = actorId ? actorFrom(actorId) : null;
      const r       = RESTRAINTS[rIdx];

      let pool = 0, spec = 0, isDefaulting = false;
      if (actor) {
        actor.prepareDerivedData();
        const skill = actor.items.find(i => i.type === 'skill' && i.name.toLowerCase() === 'athletics');
        if (skill) {
          spec = SkillRules.specBonus(skill.system, /escape/i);
          pool = skill.system.rating + spec;
        } else {
          const body = actor.system.attributes?.body?.value ?? actor.system.attributes?.body?.base ?? 0;
          pool        = Math.max(1, body);   // defaulting: full attribute
          isDefaulting = true;
        }
      }

      const effectiveTN = Math.max(2, (r?.tn ?? 4) - tnMod);   // defaulting mod chosen at roll
      const baseTime    = 5 * (r?.tn ?? 4);

      let poolLabel;
      if (isDefaulting)    poolLabel = `defaulting — choose at roll`;
      else if (spec)       poolLabel = `${pool} (Athletics +${spec} spec)`;
      else                 poolLabel = pool;

      el.querySelector('#ea-preview-pool').textContent = poolLabel;
      el.querySelector('#ea-preview-tn').textContent   = `${effectiveTN}${isDefaulting ? ' + default mod' : ''}`;
      el.querySelector('#ea-preview-time').textContent = `${baseTime} min`;
    }

    el.querySelector('#ea-actor')?.addEventListener('change', updatePreview);
    el.querySelector('#ea-restraint')?.addEventListener('change', updatePreview);
    el.querySelector('#ea-tn-mod')?.addEventListener('input', updatePreview);
    updatePreview();
  };

  const restraintOpts = RESTRAINTS.map((r, i) => `<option value="${i}">${r.name} (TN ${r.tn})</option>`).join('');

  let res = null;
  await foundry.applications.api.DialogV2.wait({
    render: (_event, dialog) => wireDialog(dialog, dialog.element),
    window: { title: TITLE },
    content: `
      <div style="padding:4px 0">
        <div style="display:grid;grid-template-columns:1fr auto;gap:8px;align-items:end;margin-bottom:10px;">
          <label style="font-size:12px;">Escapee:
            <select id="ea-actor" style="width:100%;margin-top:2px;">${actorOpts}</select>
          </label>
          <label style="font-size:12px;">TN modifier:
            <input type="number" id="ea-tn-mod" value="0" min="-10" max="10" style="width:60px;margin-top:2px;" title="Positive = easier (e.g. Pain Resistance); negative = harder"/>
          </label>
        </div>
        <label style="font-size:12px;display:block;margin-bottom:10px;">Restraint:
          <select id="ea-restraint" style="width:100%;margin-top:2px;">${restraintOpts}</select>
        </label>
        <div style="background:var(--sr-surface);border:1px solid var(--sr-border);border-radius:var(--r);padding:8px;font-size:12px;">
          <div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:4px;">
            <div>Pool: <strong id="ea-preview-pool">—</strong></div>
            <div>TN: <strong id="ea-preview-tn">—</strong></div>
            <div>Base time: <strong id="ea-preview-time">—</strong></div>
          </div>
        </div>
        <div style="font-size:11px;color:var(--sr-muted);margin-top:6px;">TN modifier: positive for Pain Resistance or other bonuses. No Athletics defaults to full Body, +4 TN. Spec bonus (+2) auto-detected.</div>
      </div>`,
    buttons: [
      {
        label: '🎲 Roll', action: 'confirm', default: true,
        callback: (_e, _b, dialog) => {
          const el      = dialog.element;
          const actorId = el.querySelector('#ea-actor')?.value;
          const rIdx    = parseInt(el.querySelector('#ea-restraint')?.value) || 0;
          const tnMod   = parseInt(el.querySelector('#ea-tn-mod')?.value) || 0;
          const actor   = actorFrom(actorId);
          if (!actor) return;

          const r           = RESTRAINTS[rIdx];

          actor.prepareDerivedData();
          const skill = actor.items.find(i => i.type === 'skill' && i.name.toLowerCase() === 'athletics');
          let pool, defaulting = false;
          if (skill) {
            pool = skill.system.rating + SkillRules.specBonus(skill.system, /escape/i);
          } else {
            const body = actor.system.attributes?.body?.value ?? actor.system.attributes?.body?.base ?? 0;
            pool = Math.max(1, body);   // defaulting: full attribute
            defaulting = true;
          }

          const effectiveTN = Math.max(2, r.tn - tnMod);   // +4 for defaulting applied by rollPool
          const baseTime    = 5 * r.tn;

          res = { actorId, restraintName: r.name, effectiveTN, baseTime, pool, defaulting };
        }
      },
      { label: 'Cancel', action: 'cancel' },
    ],
  });

  if (!res) return;

  const actor = actorFrom(res.actorId);
  if (!actor) { ui.notifications.warn('Actor not found.'); return; }

  // SR3 Default Table — if no Athletics skill, let the user choose how to default.
  let eaPool = res.pool;
  let eaTn   = res.effectiveTN;
  if (res.defaulting) {
    const def = await game.sr3e.SR3EItem.promptDefaultChoice(actor, {
      linkedAttr: 'body',
      title:      `Defaulting — ${actor.name}`,
      message:    `${actor.name} has no <strong>Athletics</strong> skill — choose how to default:`,
    });
    if (!def) return;
    eaPool = def.pool;
    eaTn   = Math.max(2, res.effectiveTN + def.tnMod);
  }

  await actor.rollPool(eaPool, eaTn, `🔓 ${actor.name}: Escape Artist (${res.restraintName})`, {
    escapeContext: { restraintName: res.restraintName, baseTime: res.baseTime, actorId: res.actorId },
  });
}

// Vehicle Chase button + drone/VCR labels in the combat tracker sidebar
Hooks.on('renderCombatTracker', (_app, html) => {
  const el  = html instanceof HTMLElement ? html : html[0];
  SR3EMoveRuler.decorateTracker(el);   // TODO 429 — Walk / Run / Stationary per row (guarded per row)
  SR3ESurprise.decorateTracker(game.combat, el);   // TODO 440 — who is surprised, and the GM's ⚡ window

  // Label drone and jumped-in combatants
  const combat = game.combat;
  if (combat) {
    el.querySelectorAll('[data-combatant-id]').forEach(row => {
      const cid  = row.dataset.combatantId;
      const cbt  = combat.combatants.get(cid);
      if (!cbt?.actor) return;

      // Vehicle in combat: show RCD / VCR mode tag
      if (cbt.actor.type === 'vehicle') {
        const controlMode  = cbt.actor.system.controlMode ?? '';
        const driverActId  = cbt.actor.system.driverActorId?.trim() ?? '';
        const pilotActor   = driverActId ? actorFrom(driverActId) : null;
        const pilotName    = pilotActor?.name ?? '';
        const tag = document.createElement('span');
        tag.style.cssText = 'font-size:10px;font-weight:bold;padding:1px 5px;border-radius:3px;margin-left:4px;';
        if (!driverActId) {
          tag.textContent  = 'Auto';
          tag.style.background = '#2a2010';
          tag.style.color      = '#c8a040';
        } else if (controlMode === 'vcr') {
          tag.textContent  = `★ Primary · VCR: ${pilotName}`;   // one primary drone, SR3 p.154 (TODO 237)
          tag.classList.add('sr-primary-drone');
          tag.style.background = '#1a3a5c';
          tag.style.color      = '#5ab4f5';
        } else {
          tag.textContent  = 'RCD';
          tag.style.background = '#1c2a1c';
          tag.style.color      = '#7db87d';
        }
        const nameEl = row.querySelector('.combatant-name, .token-name, h4');
        if (nameEl) nameEl.appendChild(tag);
      }

      // Jacked-in decker: show VR mode badge
      const matrixMode = cbt.actor.system?.matrixUserMode ?? '';
      if (matrixMode === 'VR-Cold' || matrixMode === 'VR-Hot') {
        const tag = document.createElement('span');
        tag.style.cssText = 'font-size:10px;font-weight:bold;padding:1px 5px;border-radius:3px;margin-left:4px;';
        tag.textContent   = matrixMode === 'VR-Hot' ? 'VR-Hot 🔥' : 'VR-Cold';
        tag.style.background = matrixMode === 'VR-Hot' ? '#3a1a1a' : '#1a2a3a';
        tag.style.color      = matrixMode === 'VR-Hot' ? '#f57070' : '#70b8f5';
        const nameEl = row.querySelector('.combatant-name, .token-name, h4');
        if (nameEl) nameEl.appendChild(tag);
      }

      // Astral state badge
      const astralMode = cbt.actor.system?.astralMode ?? '';
      if (astralMode) {
        const tag = document.createElement('span');
        tag.style.cssText = 'font-size:10px;font-weight:bold;padding:1px 5px;border-radius:3px;margin-left:4px;';
        if (astralMode === 'astral') {
          tag.textContent      = 'Astral';
          tag.style.background = '#2a1a3a';
          tag.style.color      = '#c070f5';
        } else if (astralMode === 'dual') {
          tag.textContent      = 'Dual Nat.';
          tag.style.background = '#2a2200';
          tag.style.color      = '#c8a040';
        } else if (astralMode === 'physical') {
          tag.textContent      = 'Physical';
          tag.style.background = '#1a1a1a';
          tag.style.color      = '#888';
        }
        const nameEl = row.querySelector('.combatant-name, .token-name, h4');
        if (nameEl) nameEl.appendChild(tag);
      }

      // Full Defense badge
      if (cbt.actor.system?.fullDefense) {
        const fdPool = cbt.actor.system.fullDefensePool ?? 0;
        const tag = document.createElement('span');
        tag.style.cssText = 'font-size:10px;font-weight:bold;padding:1px 5px;border-radius:3px;margin-left:4px;background:var(--sr-accent,#3a7abf);color:#fff;';
        tag.textContent = `Full Def${fdPool > 0 ? ` (${fdPool})` : ''}`;
        const nameEl = row.querySelector('.combatant-name, .token-name, h4');
        if (nameEl) nameEl.appendChild(tag);
      }

      // VCR rigger: reminder badge — vehicle bonus and non-vehicle penalty
      const jumpedInto = cbt.flags?.The2ndChumming3e?.jumpedInto;
      if (jumpedInto) {
        const vcrRating = cbt.actor?.system?.derived?.vcrRating ?? 0;
        const tnBonus   = vcrRating * 2;
        const tag = document.createElement('span');
        tag.style.cssText = 'font-size:10px;color:var(--sr-accent);margin-left:6px;';
        const bonusPart = tnBonus ? ` veh TN−${tnBonus}` : '';
        tag.textContent = `VCR: ${jumpedInto} |${bonusPart} non-veh TN+8`;
        const nameEl = row.querySelector('.combatant-name, .token-name, h4');
        if (nameEl) nameEl.appendChild(tag);
      }

      // Initiative display badge — SR3: "P2 | 12" / SR2: "@23"
      const initMode = game.settings.get?.('The2ndChumming3e', 'initiativeMode') ?? 'sr3';
      if (initMode === 'sr3') {
        const flags   = cbt.flags?.The2ndChumming3e ?? {};
        const passNum = flags.passNumber ?? 1;
        const curInit = flags.currentInitiative ?? (cbt.initiative ?? 0);
        if (cbt.initiative != null) {
          const passTag = document.createElement('span');
          if (curInit > 0) {
            passTag.style.cssText = 'font-size:10px;font-weight:bold;padding:1px 5px;border-radius:3px;margin-left:4px;background:#0a1a10;color:#7db87d;font-family:monospace;letter-spacing:0.03em;';
            passTag.textContent = `P${passNum} | ${curInit}`;
          } else {
            passTag.style.cssText = 'font-size:10px;font-weight:bold;padding:1px 5px;border-radius:3px;margin-left:4px;background:#1a1a1a;color:#555;font-family:monospace;';
            passTag.textContent = 'Done';
          }
          const nameEl = row.querySelector('.combatant-name, .token-name, h4');
          if (nameEl) nameEl.appendChild(passTag);

          // The initiative column shows THIS phase's score (16 → 6 in Phase 2), not the roll. The input still edits
          // the roll (`initiative`, the source of truth): focusing it swaps the roll back in, so a GM edit never
          // writes the phase score over it.
          const shown = Math.max(0, curInit);
          const base  = cbt.initiative;
          if (shown !== base) {
            const input = row.querySelector('.token-initiative input');
            if (input && !input.dataset.sr3eCur) {
              input.dataset.sr3eCur = '1';
              input.value = String(shown);
              input.title = `Phase ${passNum} score ${shown} — rolled ${base}. Edit to change the roll.`;
              input.addEventListener('focus', () => { input.value = String(base); input.select?.(); });
              input.addEventListener('blur',  () => { if (input.value === String(base)) input.value = String(shown); });
            } else if (!input) {
              const span = row.querySelector('.token-initiative .initiative');
              if (span) { span.textContent = String(shown); span.title = `Phase ${passNum} — rolled ${base}`; }
            }
          }
        }
      } else if (initMode === 'sr2' && combat) {
        const queue = combat.flags?.The2ndChumming3e?.sr2Queue ?? [];
        const qIdx  = combat.flags?.The2ndChumming3e?.sr2QueueIndex ?? 0;
        // Active slot is queue[qIdx - 1] (just activated). Next for each combatant from qIdx onward.
        const activeSlot = qIdx > 0 ? queue[qIdx - 1] : null;
        const isActive   = activeSlot?.id === cid;
        const slotScore  = isActive
          ? activeSlot.score
          : (queue.slice(qIdx).find(s => s.id === cid)?.score ?? null);
        if (slotScore != null) {
          const slotTag = document.createElement('span');
          slotTag.style.cssText = `font-size:10px;font-weight:bold;padding:1px 5px;border-radius:3px;margin-left:4px;background:#0a1a10;color:${isActive ? '#7db87d' : '#3d6640'};font-family:monospace;`;
          slotTag.textContent = `@${slotScore}`;
          const nameEl = row.querySelector('.combatant-name, .token-name, h4');
          if (nameEl) nameEl.appendChild(slotTag);
        }
      }

      // Pool tooltip — hover over any combatant row to see available pools
      if (cbt.actor) {
        const d     = cbt.actor.system?.derived ?? {};
        const parts = [];
        const cpAvail = d.availableCombatPool ?? d.combatPool ?? 0;
        const cpTotal = d.combatPool ?? 0;
        parts.push(`Combat Pool: ${cpAvail}/${cpTotal}`);
        if ((d.magicPool ?? 0) > 0) {
          const mpAvail = d.availableMagicPool ?? 0;
          parts.push(`Magic Pool: ${mpAvail}/${d.magicPool}`);
        }
        const hackMode = cbt.actor.system?.matrixUserMode ?? '';
        if (hackMode === 'VR-Hot' || hackMode === 'VR-Cold') {
          const hpAvail = d.availableHackingPool ?? 0;
          const hpTotal = d.hackingPool ?? 0;
          parts.push(`Hacking Pool: ${hpAvail}/${hpTotal}`);
        }
        row.title = parts.join('  |  ');
      }
    });
  }

  // Replace d20 icon with bolt to match actor sheet style.
  // Before the encounter begins, initiative is established only via "Begin Encounter" —
  // disable the per-combatant roll icons so nobody (esp. players) rolls ad-hoc beforehand.
  const combatStarted = !!combat?.started;
  el.querySelectorAll('[data-action="rollInitiative"]').forEach(btn => {
    const icon = btn.querySelector('i');
    if (icon) icon.className = 'fas fa-bolt';
    if (!combatStarted) {
      btn.style.opacity       = '0.3';
      btn.style.pointerEvents = 'none';
      btn.title               = 'Initiative is rolled when you Begin Encounter';
    } else {
      btn.style.opacity       = '';
      btn.style.pointerEvents = '';
      btn.title               = 'Roll Initiative (Shift: physical dice)';
    }
  });

  // Shift-click initiative buttons → physical dice mode
  el.querySelectorAll('[data-action="rollInitiative"]').forEach(btn => {
    btn.addEventListener('click', async event => {
      if (!event.shiftKey) return;
      event.preventDefault();
      event.stopImmediatePropagation();
      if (!game.combat?.started) return; // initiative is rolled via Begin Encounter

      const row = btn.closest('[data-combatant-id]');
      if (!row) return;
      const cbt = game.combat?.combatants.get(row.dataset.combatantId);
      if (!cbt?.actor) return;

      await cbt.actor.clearSpellDefense?.();
      const score = await cbt.actor.rollInitiative({ physicalDice: true });
      if (score === null || score === undefined) return;

      await cbt.update({
        initiative: score,
        flags: {
          The2ndChumming3e: {
            baseInitiative:    score,
            currentInitiative: score,
            passesRemaining:   Math.ceil(score / 10),
          }
        }
      });
      // Re-order the round against the new score, holding position (the updateCombatant
      // hook above covers GM edits; this covers the shift-click physical-dice entry).
      await game.combat?.rebuildQueue?.();
      if (ui.combat) ui.combat.render();
    }, true); // capture phase so we intercept before Foundry's bubble handler
  });

  // Intercept "Begin Encounter" → show multi-actor initiative selector
  const startBtn = el.querySelector('[data-action="startCombat"]');
  if (startBtn && combat) {
    startBtn.addEventListener('click', async event => {
      event.preventDefault();
      event.stopImmediatePropagation();

      let combatants = combat.combatants.contents;

      // No combatants yet — let the GM pick tokens from the scene first
      if (!combatants.length) {
        const sceneTokens = (canvas.tokens?.placeables ?? []).filter(t => t.actor);

        if (!sceneTokens.length) {
          ui.notifications.warn('No actors selected for combat.');
          return;
        }

        const addRows = sceneTokens.map(t => `
          <label style="display:flex;align-items:center;gap:8px;margin:4px 0;cursor:pointer;">
            <input type="checkbox" data-token-id="${t.id}" data-actor-id="${t.actorId ?? ''}"/>
            <span>${t.name}</span>
          </label>
        `).join('');

        let toAdd = [];
        let addProceed = false;
        await foundry.applications.api.DialogV2.wait({
          window: { title: 'Add Actors to Encounter' },
          content: `
            <p style="margin:0 0 8px;color:var(--sr-muted);font-size:11px;">
              No actors are in the encounter. Select tokens to add.
            </p>
            <div>${addRows}</div>
          `,
          buttons: [
            {
              label: 'Add & Continue',
              action: 'add',
              default: true,
              callback: (_e, _b, dialog) => {
                addProceed = true;
                toAdd = [...dialog.element.querySelectorAll('[data-token-id]:checked')]
                  .map(cb => ({ tokenId: cb.dataset.tokenId, actorId: cb.dataset.actorId || undefined, sceneId: canvas.scene?.id }));
              }
            },
            { label: 'Cancel', action: 'cancel' },
          ],
        });

        if (!addProceed) return;
        if (!toAdd.length) {
          ui.notifications.warn('No actors selected for combat.');
          return;
        }

        await combat.createEmbeddedDocuments('Combatant', toAdd);
        combatants = combat.combatants.contents;
      }

      const rows = combatants.map(c => `
        <label style="display:flex;align-items:center;gap:8px;margin:4px 0;cursor:pointer;">
          <input type="checkbox" data-cbt-id="${c.id}" checked/>
          <span>${c.actor?.name ?? c.name}</span>
        </label>
      `).join('');

      let selectedIds = [];
      let proceed = false;
      await foundry.applications.api.DialogV2.wait({
        window: { title: 'Roll Initiative & Begin Encounter' },
        content: `
          <p style="margin:0 0 8px;color:var(--sr-muted);font-size:11px;">
            Select combatants to roll initiative for before starting the encounter.
          </p>
          <div>${rows}</div>
        `,
        buttons: [
          {
            label: 'Auto-roll Initiative',
            action: 'roll',
            default: true,
            callback: (_e, _b, dialog) => {
              proceed = true;
              selectedIds = [...dialog.element.querySelectorAll('[data-cbt-id]:checked')]
                .map(cb => cb.dataset.cbtId);
              if (!selectedIds.length) {
                const random = combatants[Math.floor(Math.random() * combatants.length)];
                selectedIds = [random.id];
              }
            }
          },
          {
            label: 'Roll Initiative',
            action: 'skip',
            callback: () => { proceed = true; }
          },
          { label: 'Cancel', action: 'cancel' },
        ],
      });

      if (!proceed) return;
      // Pools refresh BEFORE initiative is rolled — RAW p.104 orders the Combat Turn
      // Sequence that way, and _newRound() already follows it for rounds 2+.
      //
      // It matters here for a concrete reason: rollInitiative() ends by posting the Spell
      // Defense declaration card, and that card caps its Spell Pool input at
      // availableSpellPool as computed WHEN THE CARD IS BUILT. Refreshing afterwards would
      // leave a mage who arrived with a depleted pool looking at a stale, too-low cap and
      // unable to declare dice they actually have.
      await combat._endOfTurnReset();
      if (selectedIds.length) await combat.rollInitiative(selectedIds);
      await combat.startCombat();
    }, true); // capture phase — intercepts before Foundry's bubble handler
  }

  // Action Tracker (TODO 48) — pips for everyone, the GM's buttons beside them. The state is a
  // combatant flag (SR3EActionLedger), so a player sees what they have spent and a reload keeps it.
  SR3EActionLedger.renderTracker(combat, el);
  // ⚡ Quick Strike (MITS p.151, TODO 78) — on each row whose adept holds it.
  SR3ECombat.renderQuickStrike(combat, el);
  // ⏳ Waiting on… (TODO 147) — every open step in this fight and who owes it.
  SR3EOpenSteps.renderPanel(el);

  // GM tool buttons (Chase Scene, Session Rewards, Chunky Salsa, Barrier/Falling Damage,
  // Escape Artist) live on the Rollable Tables sidebar tab — see renderRollTableDirectory below.
});

// A GM editing an initiative value in the tracker (or via Update Combatant) must re-order
// the round, not just change the number shown. The action queue is built from the
// `initiative` field, so rebuild it — holding position, so an edit mid-round does not
// restart the round. GM client only, since it writes.
Hooks.on('updateCombatant', (combatant, changed) => {
  if (!('initiative' in changed)) return;
  if (!game.users?.activeGM?.isSelf) return;
  const combat = combatant.parent;
  if (!combat?.started || typeof combat.rebuildQueue !== 'function') return;
  if (combat.rollingInitiative) return;   // the roll rebuilds the queue itself when every score is in
  // Re-point `turn` at the acting slot afterwards: the tie-break writes re-sort the tracker's rows (TODO 242,
  // `_sortCombatants`), and `turn` is a row index.
  combat.rebuildQueue().then(async queue => {
    const index = combat.flags?.The2ndChumming3e?.queueIndex ?? 0;
    if (queue?.length && index < queue.length) await combat._applySlot(queue, index);
    ui.combat?.render();
  });
});

// A combatant removed mid-round (the GM taking out someone knocked out) must leave the round's queue too, or
// its slots stay behind: the next combatant acts twice, and a leftover slot hands someone an extra turn
// (TODO 251). Pruned as it leaves, holding position; if the ACTING combatant left, the next one acts now —
// which is also the row Foundry's tracker has already moved to. GM client only, since it writes.
Hooks.on('deleteCombatant', combatant => {
  if (!game.users?.activeGM?.isSelf) return;
  const combat = combatant.parent;
  if (!combat?.started || typeof combat.pruneQueue !== 'function') return;
  combat.pruneQueue().then(async r => {
    // Re-point the tracker at the slot the index now names (its row may have shifted too). Index past the end:
    // the round is over, and the next End Turn starts the next one.
    if (r && r.index < r.queue.length) await combat._applySlot(r.queue, r.index);
    ui.combat?.render();
  }).catch(err => console.warn('SR3E | pruning the round queue failed', err));
});

// Action Tracker state resets whenever the combat turn or round changes (covers both the
// tracker's own buttons and the default next-turn arrow).
/* A cloud's texture goes with its Region (TODO 164). Regions carry no texture in Foundry v14, so a smoke, gas or
 * flash marker is a Region plus a pattern-filled Drawing; whichever way the Region ends — it expires, the 🧹
 * button, the wind, or the GM deletes it by hand — the active GM's client removes the Drawing with it. */
Hooks.on('deleteRegion', region => {
  if (!game.users?.activeGM?.isSelf) return;
  const id = region.getFlag?.('The2ndChumming3e', 'decorDrawingId');
  if (id && region.parent?.drawings?.has(id)) region.parent.deleteEmbeddedDocuments('Drawing', [id]).catch(() => {});
});

Hooks.on('updateCombat', (_combat, changed) => {
  // Per-combat-round upkeep (GM client only): count down infiltrations; refresh IVIS Pools;
  // expire Attribute Boosts. ⚠ A Foundry ROUND is an SR3 Combat Turn, which is the unit
  // p.168 counts a boost's duration in — per-pass would evaporate a 3-success boost inside
  // a single turn.
  if ('round' in changed && game.users?.activeGM?.isSelf) {
    SR3EActor.tickAttributeBoosts();
    SR3EActor.tickAugmentations();
    SR3EActor.expireAreaMarkers(_combat.round).catch(err => console.warn('SR3E | area marker expiry failed', err));   // smoke and gas end (TODO 155)
    for (const a of game.actors) {
      if (a.type === 'vehicle') {
        const left = a.system?.infiltration?.turnsRemaining ?? 0;
        if (left > 0) a.update({ 'system.infiltration.turnsRemaining': left - 1 });
      } else if (a.type === 'character' || a.type === 'npc') {
        const ip = a.system?.ew?.ivisPool;
        if (ip && (ip.max ?? 0) > 0 && (ip.value ?? 0) < ip.max) {
          a.update({ 'system.ew.ivisPool.value': ip.max });
        }
      }
    }
  }
});


/* An IC's turn comes up → a GM prompt card, never an automatic attack (maintainer ruling 2026-11-07, MDF p.23:
 * triggered IC "activate (rolling into initiative)"). The GM clicks to open the IC's own attack dialog. The key
 * keeps a turn that fires updateCombat twice (turn + queue flag) to ONE card. */
let _lastICPrompt = '';
Hooks.on('updateCombat', async (combat, changed) => {
  if (!game.users?.activeGM?.isSelf) return;
  const f = changed.flags?.The2ndChumming3e;
  if (!('turn' in changed) && !('round' in changed) && !(f && 'queueIndex' in f)) return;
  const actor = combat.combatant?.actor;
  if (!actor || (actor.type !== 'ic' && actor.type !== 'agent')) return;
  if (SR3EHostRun.current(combat)) return;   // a host run posts its own, fuller IC card (TODO 120)
  const key = `${combat.id}|${combat.round}|${combat.flags?.The2ndChumming3e?.queueIndex ?? combat.turn}|${combat.combatant.id}`;
  if (key === _lastICPrompt) return;
  _lastICPrompt = key;
  const payload = JSON.stringify({ icActorId: actorRef(actor) }).replace(/'/g, '&#39;');
  await ChatMessage.create({
    content: `<div class="sr-roll-card">
      <div class="sr-roll-header" style="color:var(--sr-red)">💻 ${actor.name} acts</div>
      <div class="sr-roll-result">Initiative Pass ${combat.flags?.The2ndChumming3e?.queue?.[combat.flags?.The2ndChumming3e?.queueIndex ?? 0]?.pass ?? 1} — choose its target and attack, or let it pass.</div>
      <button class="sr-ic-turn-btn" data-payload='${payload}'>⚔ ${actor.name}: Attack…</button></div>`,
    style: CONST.CHAT_MESSAGE_STYLES.OTHER,
    whisper: game.users.filter(u => u.isGM).map(u => u.id),
  });
});

/* 🗺 The host map redraws live when the host, its IC or a decker on it changes (TODO 307). */
Hooks.on('updateActor', (actor, changed) => SR3EHostMap.onActorUpdate(actor, changed));

// Aiming over more than one Combat Phase, any dice pool dice spent lose it (SR3 p.107, TODO 341).
// Caught on the write, so every spender is covered — dodge, soak, spell defense, a hand-edited box.
// Putting an IC or agent on a host gives it the host's Security Tier, so its Initiative dice (MDF p.36). Editable after.
Hooks.on('preUpdateActor', (actor, changes) => {
  const tier = MdfRules.deployTier(actor, changes, id => actorFrom(id), game.sr3e.SR3EActor.matrixIsOrthodox());
  if (tier) changes.system.hostSecurityTier = tier;
});

Hooks.on('preUpdateActor', (actor, changes, options) => {
  const aim = actor.system?.aim;
  if (!aim?.points || !TakeAim.lostToPool(aim, SR3EActionLedger.phaseOf(actor), actor.system, changes.system)) return;
  changes.system.aim = TakeAim.none();
  options.sr3eAimLost = aim.points;
});
Hooks.on('updateActor', (actor, _changes, options) => {
  if (!options.sr3eAimLost || !actor.isOwner) return;
  ui.notifications.warn(`${actor.name}: aim lost (${options.sr3eAimLost}) — pool dice spent while aiming over more than one Combat Phase (SR3 p.107).`);
});

/* 💻 The host run (TODO 120): on a Matrix icon's turn in a run, the active GM posts its run card. */
Hooks.on('updateCombat', async (combat, changed) => {
  const f = changed.flags?.The2ndChumming3e;
  if (!('turn' in changed) && !('round' in changed) && !(f && ('queueIndex' in f || 'hostRun' in f))) return;
  await SR3EHostRun.postTurnCard(combat);
});

// 🛠 Design a vehicle — the Actors directory header, for everyone (TODO 287; the maintainer, 2026-11-07).
Hooks.on('renderActorDirectory', (_app, html) => {
  const el = html instanceof HTMLElement ? html : html?.[0];
  if (!el || el.querySelector('.sr3e-design-vehicle-btn')) return;
  const b = document.createElement('button');
  b.type = 'button';
  b.className = 'sr3e-design-vehicle-btn';
  b.textContent = '🛠 Design a vehicle';
  b.addEventListener('click', () => SR3EVehicleDesigner.open());
  const header = el.querySelector('.directory-header .header-actions') ?? el.querySelector('.directory-header');
  if (header) header.appendChild(b);
  else el.prepend(b);
});

// 💻 Design a deck / 📀 Write a program — the Actors directory header, for everyone (TODO 322 / 323; the maintainer, 2026-11-24).
Hooks.on('renderActorDirectory', (_app, html) => {
  const el = html instanceof HTMLElement ? html : html?.[0];
  if (!el || el.querySelector('.sr3e-design-deck-btn')) return;
  const header = el.querySelector('.directory-header .header-actions') ?? el.querySelector('.directory-header');
  for (const [cls, label, fn] of [['sr3e-design-deck-btn', '💻 Design a deck', 'openDeck'], ['sr3e-program-calc-btn', '📀 Write a program', 'openProgram']]) {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = cls;
    b.textContent = label;
    b.addEventListener('click', () => SR3EDeckDesigner[fn]());
    if (header) header.appendChild(b);
    else el.prepend(b);
  }
});

// 💻 ✅ Charge & create / 🎁 Create free, and 📀 Create program — the GM's (TODO 322 / 323: the GM approves).
Hooks.on('renderChatMessageHTML', (message, html) => {
  const mid = message.id;
  for (const [sel, key, run] of [
    ['.sr3e-deck-create-btn', 'deckcreate', (pl, btn) => SR3EDeckDesigner.createDeck(pl, { charge: btn.dataset.charge === '1' })],
    ['.sr3e-program-create-btn', 'progcreate', pl => SR3EDeckDesigner.createProgram(pl)],
  ]) {
    html.querySelectorAll(sel).forEach(btn => {
      if (!_checkBtn(btn, mid, key, 0)) return;   // one deck per card: ✅ and 🎁 share index 0
      const pl = _payload(btn);
      if (!pl) return;
      if (!game.user.isGM) return _denyBtn(btn, 'The GM approves this.');
      btn.addEventListener('click', async event => {
        event.preventDefault();
        event.stopPropagation();
        if (!_claimBtn(btn, mid, key, 0)) return;
        html.querySelectorAll(sel).forEach(b => { b.disabled = true; });
        const ok = await run(pl, btn);
        if (ok === false) { _usedButtons.delete(`${mid}|${key}|0`); html.querySelectorAll(sel).forEach(b => { b.disabled = false; }); }
      });
    });
  }
});

// 👂 Wrong Party Test (a GM rolls it) and ⬆ approve a contact raise (the GM approves) — the Companion, TODO 431 (SRComp pp.60, 63).
Hooks.on('renderChatMessageHTML', (message, html) => {
  const mid = message.id;
  for (const [sel, key, deny, run] of [
    ['.sr-wrongparty-btn', 'wrongparty', 'Only the GM rolls the Wrong Party Test.', pl => game.sr3e.SR3EContactRules.rollWrongParty(pl)],
    ['.sr-contact-raise-btn', 'contactraise', 'The GM approves a raise.', pl => game.sr3e.SR3EContactRules.approveRaise(pl)],
    ['.sr-edgeflaw-btn', 'edgeflaw', 'The GM decides about Edges and Flaws.', pl => game.sr3e.SR3EEdgesFlaws.press(pl)],   // ⚖ TODO 432
  ]) {
    html.querySelectorAll(sel).forEach((btn, i) => {
      if (!_checkBtn(btn, mid, key, i)) return;
      const pl = _payload(btn);
      if (!pl) return;
      if (!game.user.isGM) return _denyBtn(btn, deny);
      btn.addEventListener('click', async event => {
        event.preventDefault();
        event.stopPropagation();
        if (!_claimBtn(btn, mid, key, i)) return;
        const ok = await run(pl);
        if (ok === false) { _usedButtons.delete(`${mid}|${key}|${i}`); _reviveBtn(btn, mid); }   // declined or out of date: leave it pressable
      });
    });
  }
});

// 📥 Import a design from the web gear designer — the Items directory header, for everyone (TODO 298).
Hooks.on('renderItemDirectory', (_app, html) => {
  const el = html instanceof HTMLElement ? html : html?.[0];
  if (!el || el.querySelector('.sr3e-import-design-btn')) return;
  const b = document.createElement('button');
  b.type = 'button';
  b.className = 'sr3e-import-design-btn';
  b.textContent = '📥 Import design';
  b.addEventListener('click', () => SR3EDesignImport.open());
  const header = el.querySelector('.directory-header .header-actions') ?? el.querySelector('.directory-header');
  if (header) header.appendChild(b);
  else el.prepend(b);
});


// SR3E GM tools — injected into the Rollable Tables sidebar tab.
// Chase Scene is available to all players; the rest are GM-only.
Hooks.on('renderRollTableDirectory', (_app, html) => {
  const el = html instanceof HTMLElement ? html : html?.[0];
  if (!el || el.querySelector('.sr3e-table-tools')) return;

  const tools = document.createElement('div');
  tools.className = 'sr3e-table-tools';
  tools.style.cssText = 'display:flex;flex-direction:column;gap:4px;padding:6px 8px;border-top:1px solid var(--sr-border,#333);';

  const mk = (cls, label, handler, gmOnly) => {
    if (gmOnly && !game.user.isGM) return;
    const b = document.createElement('button');
    b.type        = 'button';
    b.className    = cls;
    b.textContent = label;
    b.style.cssText = 'display:block;box-sizing:border-box;width:100%;margin:0;';
    b.addEventListener('click', handler);
    tools.appendChild(b);
  };

  mk('sr3e-chase-btn',   '🚗 Chase Scene',     () => game.sr3e.SR3EVehicleChase.open(), false);
  mk('sr3e-driving-btn', '🏎 Driving Test',    () => SR3EVehicleSheet.promptVehicleDrivingTest(), false);
  mk('sr3e-clocks-btn',  '🕐 Threat Clocks',   () => game.sr3e.SR3EClocks.open(), false);
  mk('sr3e-groups-btn',  '🔮 Magical Groups',  () => SR3EMagicGroups.open(),       true);    // TODO 378
  mk('sr3e-heal-btn',    '🩹 Healing',         () => SR3EHealing.openPicker(),    false);
  // ⏱ The time toggle and 📦 what is waiting on it (TODO 288) — GM only; the label shows the mode.
  mk('sr3e-timemode-btn', SR3EOrders.toolLabels().mode,   () => SR3EOrders.toggle(), true);
  mk('sr3e-orders-btn',   SR3EOrders.toolLabels().orders, () => SR3EOrders.open(),   true);
  mk('sr3e-sunrise-btn', '🌅 Sunrise / Sunset', () => SR3EAstralDomains.openSunrise(), true);   // TODO 371
  // 📅 The world date (TODO 318) — GM only; moving it offers what came due (orders, recoveries, upkeep).
  mk('sr3e-calendar-btn', SR3ECalendar.toolLabel(), () => SR3ECalendar.open(), true);
  mk('sr3e-reward-btn',  '🎖 Session Rewards', _openSessionRewardDialog,     true);
  mk('sr3e-karma-refresh-btn', '🍀 Refresh Karma Pools', _openKarmaRefreshDialog, true);
  mk('sr3e-salsa-btn',   '💥 Chunky Salsa',    _openChunkySalsaCalculator,   true);
  mk('sr3e-barrier-btn', '🧱 Barrier Damage',  _openBarrierDamageCalculator, true);
  mk('sr3e-wallbarrier-btn', '🧱 Wall Barriers', () => SR3EWallBarrier.openTool(), true);   // TODO 209
  mk('sr3e-weapon-damage-btn', '🔫 Weapon Damage', () => SR3EWeaponDamage.open({}), true);   // TODO 367
  mk('sr3e-falling-btn', '🪂 Falling Damage',  _openFallingDamageCalculator, true);
  mk('sr3e-escape-btn',  '🔓 Escape Artist',   _openEscapeArtistCalculator,  true);
  mk('sr3e-legwork-btn', '🔎 Legwork',         () => SR3ELegwork.open(),      true);   // TODO 268
  mk('sr3e-conceal-btn', '👁 Concealment',     () => SR3EConcealment.open(), true);
  mk('sr3e-npc-reset-btn', '🧹 Reset shared NPCs', () => SR3ENpcReset.open(), true);   // TODO 260

  if (!tools.childElementCount) return; // non-GM with nothing to show

  // Pin below the directory header so the tools stay visible above the (scrolling) table list.
  const header = el.querySelector('.directory-header');
  if (header) header.insertAdjacentElement('afterend', tools);
  else el.prepend(tools);
});


// 🎲 Matrix generator — GM-only buttons in the Actors directory (TODO 128, `SR3EMatrixGenerator.js`).
Hooks.on('renderActorDirectory', (_app, html) => {
  if (!game.user.isGM) return;
  const el = html instanceof HTMLElement ? html : html?.[0];
  if (!el || el.querySelector('.sr3e-matrix-gen')) return;
  const tools = document.createElement('div');
  tools.className = 'sr3e-matrix-gen';
  tools.style.cssText = 'display:flex;gap:4px;padding:6px 8px;';
  const mk = (cls, label, handler) => {
    const b = document.createElement('button');
    b.type = 'button'; b.className = cls; b.textContent = label;
    b.style.cssText = 'flex:1;box-sizing:border-box;margin:0;';
    b.addEventListener('click', handler);
    tools.appendChild(b);
  };
  mk('sr3e-gen-host-btn',     '🎲 Generate Host',  () => SR3EMatrixGenerator.openHost());
  mk('sr3e-gen-scenario-btn', '🎲 Test Scenario',  () => SR3EMatrixGenerator.openScenario());
  const header = el.querySelector('.directory-header');
  if (header) header.insertAdjacentElement('afterend', tools);
  else el.prepend(tools);
});


// 💥 A decker's crash offers Dumpshock — the Matrix Condition Monitor filling (MDF p.26-27; SR3 p.226-227) · TODO 128.
// Defragged keeps the monitor on the cyberdeck item, Orthodox on the actor. A track is the crash only on the save that FILLS it
// (`DumpShock.crossedFull`), so re-saving a full monitor does not repeat it; the previous value rides `options` from the pre-hook.
// The Orthodox IC-damage card posts its own crash card and passes `sr3eCrashCard` so it is not announced twice.
const _isActiveGM = () => game.user?.id === game.users?.activeGM?.id;
const _matrixRuleset = () => { try { return game.settings.get('The2ndChumming3e', 'matrixRuleset'); } catch { return 'defragged'; } };
const _changed = (changes, path) => foundry.utils.getProperty(changes, path) ?? changes?.[path];
Hooks.on('preUpdateItem', (item, changes, options) => {
  if (item.type !== 'cyberdeck' || _changed(changes, 'system.damage.matrixConditionMonitor.current') === undefined) return;
  options.sr3eCmBefore = item.system.damage?.matrixConditionMonitor?.current ?? 0;
});
Hooks.on('updateItem', async (item, changes, options) => {
  if (!_isActiveGM() || item.type !== 'cyberdeck' || _matrixRuleset() === 'orthodox') return;
  const now = _changed(changes, 'system.damage.matrixConditionMonitor.current');
  if (now === undefined || options?.sr3eCmBefore === undefined) return;
  if (!DumpShock.crossedFull(options.sr3eCmBefore, now, item.system.damage?.matrixConditionMonitor?.boxes ?? 10)) return;
  const decker = item.parent;
  if (!decker || decker.documentName !== 'Actor') return;
  const host = actorFrom(decker.system.activeHostId ?? '');
  await decker._postDefraggedDumpshock(host?.system?.systemRating ?? 6, {
    headline: '💥 Persona crashed — Dumpshock',
    why: `Matrix Condition Monitor full (MDF p.26).${host ? '' : ' No host is linked, so Power is read as 6 — correct it if the host that dumped them rates differently.'}`,
  });
});
// 🎲 Daredevil's "Used this session" box cleared by hand ends the session's point (SRComp p.29, the maintainer 2026-12-20). The module's own writes
// carry `sr3eDaredevil` so the point is not taken twice. Only the one client that made the change acts (Ledger lines are GM-routed by the actor update).
Hooks.on('updateItem', async (item, changes, options, userId) => {
  if (userId !== game.user?.id || options?.sr3eDaredevil || _changed(changes, 'system.active') !== false) return;
  const actor = item.parent;
  if (!actor || actor.documentName !== 'Actor' || !game.sr3e?.EdgesFlaws?.daredevil(game.sr3e.EdgesFlaws.rows([item])).has) return;
  await game.sr3e.SR3EEdgesFlaws.endDaredevilSession(actor, { boxAlreadyClear: true, why: '"Used this session" cleared' });
});
// 🧱 The cornered +2 ends when the token next moves (SR3 p.124). The nudge that set it moved the token BEFORE the flag, so it is not undone by itself.
Hooks.on('updateToken', async (doc, changes, _options, userId) => {
  if (userId !== game.user?.id || !TokenNudge.movesAway(changes)) return;
  const actor = doc.actor;
  if (actor?.getFlag?.('The2ndChumming3e', TokenNudge.CORNERED_FLAG)) await actor.unsetFlag('The2ndChumming3e', TokenNudge.CORNERED_FLAG);
});
Hooks.on('preUpdateActor', (actor, changes, options) => {
  if (_changed(changes, 'system.orthodoxMatrixCM.value') === undefined) return;
  options.sr3eOrthoCmBefore = actor.system.orthodoxMatrixCM?.value ?? 0;
});
Hooks.on('updateActor', async (actor, changes, options) => {
  if (!_isActiveGM() || options?.sr3eCrashCard || _matrixRuleset() !== 'orthodox') return;
  if (actor.type === 'ic') return;   // an IC icon crashing is no dump shock (TODO 403): its card tells the GM what it does
  const now = _changed(changes, 'system.orthodoxMatrixCM.value');
  if (now === undefined || options?.sr3eOrthoCmBefore === undefined) return;
  if (!DumpShock.crossedFull(options.sr3eOrthoCmBefore, now, 10)) return;
  const host = actorFrom(actor.system.orthodoxRunState?.currentHostId ?? '');
  await actor._postOrthoDumpshock(host?.system?.orthodoxSecurityCode ?? 'Green', host?.system?.orthodoxSecurityValue ?? 6);
});


// ── Canvas weapon access ──────────────────────────────────────────────────────
// "Ready" weapons for quick canvas attacks: firearms with ammo loaded (when tracking),
// the equipped melee weapon, ready thrown weapons, and bows.
function _sr3eReadyWeapons(actor) {
  const trackAmmo = game.settings.get('The2ndChumming3e', 'trackAmmo');
  const awakened   = (actor.system.attributes?.magic?.value ?? actor.system.attributes?.magic?.base ?? 0) > 0;
  const out = [];
  for (const i of actor.items) {
    if (i.type === 'firearm') {
      if (!trackAmmo || (i.system.loadedRounds ?? 0) > 0) out.push(i);
    } else if (i.type === 'melee') {
      // The equipped weapon, and every body weapon — a spur or hand razors need no Equip (TODO 151).
      if (actor.system.equippedMelee === i.id || ReadyWeapon.isBodyWeapon(i)) out.push(i);
    } else if (i.type === 'thrown' || i.type === 'projectile') {
      const consumable = ThrownWeapons.isConsumed(i, game.sr3e.SR3E.thrownCategories ?? []);   // not a sling (TODO 363)
      if (i.type === 'projectile' && i._usesNockedAmmo?.()) {        // bow / crossbow (nocked)
        if (!trackAmmo || (i.system.loadedRounds ?? 0) > 0) out.push(i);
      } else if (!consumable) {
        out.push(i);                                                 // sling / non-depleting bow
      } else if (!trackAmmo || (i.system.quantity ?? 0) > 0) {
        out.push(i);                                                 // thrown w/ quantity
      }
    } else if (i.type === 'spell') {
      // Combat / damaging spells (those with a damage code), Awakened actors only.
      if (awakened && (i.system.damage ?? '').trim() !== '') out.push(i);
    }
  }
  // Built-in unarmed attack — always available (not a real item).
  const unarmed = game.sr3e.SR3EItem._unarmedWeapon(actor);
  unarmed._actor = actor;
  out.push(unarmed);
  return out;
}

function _sr3eFireWeapon(item) {
  if (item._unarmed) return game.sr3e.SR3EItem.rollMeleeAttack(item._actor, item);
  if (item.type === 'spell') return item.rollSpell();
  return item.type === 'melee' ? item.rollMelee() : item.rollWeapon();
}

// Open the ready-weapon picker for an actor and fire the chosen weapon.
async function _sr3eQuickAttack(actor) {
  const weapons = _sr3eReadyWeapons(actor);
  if (!weapons.length) { ui.notifications.warn(`${actor.name} has no ready weapons (load/equip one).`); return; }
  if (weapons.length === 1) return _sr3eFireWeapon(weapons[0]);

  const opts = weapons.map(w => `<option value="${w.id}">${w.name} (${w.system.damage || '—'})</option>`).join('');
  let chosen = null;
  await foundry.applications.api.DialogV2.wait({
    window: { title: `${actor.name} — Attack` },
    content: `<div style="padding:6px 0"><label style="font-size:12px;color:var(--sr-muted)">Weapon
      <select id="qa-weapon" style="width:100%;margin-top:4px">${opts}</select></label></div>`,
    buttons: [
      { label: 'Attack', action: 'fire', default: true, callback: (_e, _b, d) => { chosen = d.element.querySelector('#qa-weapon')?.value; } },
      { label: 'Cancel', action: 'cancel' },
    ],
  });
  if (!chosen) return;
  const item = weapons.find(w => w.id === chosen);
  if (item) _sr3eFireWeapon(item);
}

// Token HUD: core's enter/exit combat toggle moves to the LEFT column (maintainer, 2026-11-24) — away from
// Target and Attack, which stay together on the right. Moved, not copied: core's own click handler goes with it.
Hooks.on('renderTokenHUD', (_hud, html) => {
  const el = html instanceof HTMLElement ? html : html?.[0];
  const toggle = el?.querySelector('.col.right [data-action="combat"]');
  const left = el?.querySelector('.col.left');
  if (toggle && left) left.appendChild(toggle);
});

// Token HUD: the movement declaration (TODO 429) — one per Combat Turn, offered here and on the tracker row.
Hooks.on('renderTokenHUD', (hud, html) => SR3EMoveRuler.decorateHUD(hud, html instanceof HTMLElement ? html : html?.[0]));

// The walk/run ruler's two offers (TODO 429): switch a walker who passed the walking rate; declare at a first activation.
Hooks.on('moveToken', (doc, movement, operation, user) => { SR3EMoveRuler.onMoveToken(doc, movement, operation, user).catch(e => console.warn('SR3E | move offer failed', e)); });
Hooks.on('updateCombat', combat => { SR3EMoveRuler.onActivation(combat).catch(e => console.warn('SR3E | move prompt failed', e)); });

// Token HUD: add an Attack button on owned character/npc tokens.
Hooks.on('renderTokenHUD', (hud, html) => {
  const actor = hud.object?.actor;
  if (!actor || !actor.isOwner) return;
  if (!['character', 'npc'].includes(actor.type)) return;
  const el = html instanceof HTMLElement ? html : html?.[0];
  if (!el || el.querySelector('.sr3e-attack-hud')) return;

  const btn = document.createElement('div');
  btn.className = 'control-icon sr3e-attack-hud';
  btn.innerHTML = '<i class="fas fa-crosshairs"></i>';
  btn.dataset.tooltip = 'Attack with a weapon';
  btn.addEventListener('click', ev => { ev.preventDefault(); ev.stopPropagation(); _sr3eQuickAttack(actor); });

  // Attack sits in the RIGHT column with core's Target — the opposite side from the enter/exit combat
  // toggle (moved left above), so the two are never mis-clicked for each other (maintainer, 2026-11-24).
  const col = el.querySelector('.col.right') ?? el.querySelector('.col.left') ?? el;
  col.appendChild(btn);

  // Change Position (SR3 p.106, TODO 373) — stand up / go prone, a Simple Action.
  const down = actor.statuses?.has('prone') === true;
  const pos = document.createElement('div');
  pos.className = 'control-icon sr3e-position-hud';
  pos.innerHTML = `<i class="fas ${down ? 'fa-person' : 'fa-person-falling'}"></i>`;
  pos.dataset.tooltip = down ? 'Stand up (Simple Action)' : 'Go prone (Simple Action)';
  pos.addEventListener('click', ev => { ev.preventDefault(); ev.stopPropagation(); game.sr3e.SR3EActor.changePosition(actor); });
  (el.querySelector('.col.left') ?? col).appendChild(pos);

  // Riggers (have Small Unit Tactics / Vehicle Tactics) get an IVIS Test button.
  const hasSUT = actor.items.some(i => i.type === 'skill'
    && /small unit tactics|vehicle tactics/i.test(i.system.skillName || i.name || ''));
  if (hasSUT && !el.querySelector('.sr3e-ivis-hud')) {
    const ivis = document.createElement('div');
    ivis.className = 'control-icon sr3e-ivis-hud';
    ivis.innerHTML = '<i class="fas fa-tower-broadcast"></i>';
    ivis.dataset.tooltip = 'IVIS Test (BattleTac)';
    ivis.addEventListener('click', ev => { ev.preventDefault(); ev.stopPropagation(); game.sr3e.SR3EMIJI.openIVIS(actor); });
    col.appendChild(ivis);
  }
});

// Vehicle tools available from the token HUD (and reusable elsewhere). Add new entries here —
// the HUD button nests them in a single picker so it never sprawls.
const _sr3eVehicleTools = [
  { label: '🚗 Driving Test',        run: (a) => SR3EVehicleSheet.runDrivingTest(a) },
  { label: '📡 Drone Comprehension', run: (a) => SR3EVehicleSheet.runDroneComprehension(a) },
  { label: '💥 Crash',               run: (a) => SR3EVehicleSheet.runCrash(a) },
  { label: '🚗 Collision (person, vehicle, barrier)', run: (a) => SR3ECollision.open({ vehicle: a }) },
];

async function _sr3eVehicleToolMenu(actor) {
  const opts = _sr3eVehicleTools.map((t, i) => `<option value="${i}">${t.label}</option>`).join('');
  let chosen = null;
  await foundry.applications.api.DialogV2.wait({
    window: { title: `${actor.name} — Vehicle Tools` },
    content: `<div style="padding:6px 0"><label style="font-size:12px;color:var(--sr-muted)">Tool
      <select id="vt-tool" style="width:100%;margin-top:4px">${opts}</select></label></div>`,
    buttons: [
      { label: 'Open', action: 'go', default: true, callback: (_e, _b, d) => { chosen = d.element.querySelector('#vt-tool')?.value; } },
      { label: 'Cancel', action: 'cancel' },
    ],
  });
  if (chosen === null) return;
  return _sr3eVehicleTools[parseInt(chosen)]?.run(actor);
}

// Token HUD — vehicle/drone tokens get a nested Vehicle Tools button.
Hooks.on('renderTokenHUD', (hud, html) => {
  const actor = hud.object?.actor;
  if (!actor || !actor.isOwner || actor.type !== 'vehicle') return;
  const el = html instanceof HTMLElement ? html : html?.[0];
  if (!el || el.querySelector('.sr3e-vehicle-hud')) return;

  const btn = document.createElement('div');
  btn.className = 'control-icon sr3e-vehicle-hud';
  btn.innerHTML = '<i class="fas fa-satellite-dish"></i>';
  btn.dataset.tooltip = 'Vehicle Tools (Driving Test, Drone Comprehension…)';
  btn.addEventListener('click', ev => { ev.preventDefault(); ev.stopPropagation(); _sr3eVehicleToolMenu(actor); });

  const col = el.querySelector('.col.left') ?? el.querySelector('.col.right') ?? el;
  col.appendChild(btn);
});

// Token HUD — "Step 1 m": nudge any owned token without changing its facing (TODO 313). Same dialog as the
// Knockdown card's ↩ button.
Hooks.on('renderTokenHUD', (hud, html) => {
  const doc = hud.object?.document;
  if (!doc || !doc.actor?.isOwner) return;
  const el = html instanceof HTMLElement ? html : html?.[0];
  if (!el || el.querySelector('.sr3e-nudge-hud')) return;

  const btn = document.createElement('div');
  btn.className = 'control-icon sr3e-nudge-hud';
  btn.innerHTML = '<i class="fas fa-arrows-up-down-left-right"></i>';
  btn.dataset.tooltip = 'Step 1 m (does not turn the token)';
  btn.addEventListener('click', ev => { ev.preventDefault(); ev.stopPropagation(); SR3ETokenNudge.open(doc); });

  const col = el.querySelector('.col.left') ?? el.querySelector('.col.right') ?? el;
  col.appendChild(btn);
});

// Hotbar: dropping a weapon item creates a one-click "fire this weapon" macro.
Hooks.on('hotbarDrop', (_hotbar, data, slot) => {
  if (data?.type !== 'Item' || !data.uuid) return;
  (async () => {
    const item = await fromUuid(data.uuid);
    if (!item || !['firearm', 'melee', 'projectile', 'thrown'].includes(item.type)) return;
    const command =
      `const it = await fromUuid("${data.uuid}");\n` +
      `if (!it) return ui.notifications.warn("SR3E: weapon not found.");\n` +
      `if (it.type === "melee") it.rollMelee(); else it.rollWeapon();`;
    let macro = game.macros.find(m => m.name === `Fire: ${item.name}` && m.command === command);
    if (!macro) {
      macro = await Macro.create({
        name: `Fire: ${item.name}`,
        type: 'script',
        img:  item.img || 'icons/svg/target.svg',
        command,
        flags: { 'The2ndChumming3e': { weaponMacro: true } },
      });
    }
    await game.user.assignHotbarMacro(macro, slot);
  })();
  return false; // we handled the drop
});

/**
 * Invisibility / Improved Invisibility → the core `invisible` status on whoever the spell covers · SR3 p.195,
 * `data/invisibility.mjs`. Re-checks the caster, every name a sustained invisibility covers, and every actor
 * the SYSTEM marked before (flag `invisFromSpell`) — so a dropped spell clears its old target. A status the GM
 * set by hand (no flag) is never removed. Active GM only (called from the updateActor hook).
 */
async function _syncInvisibility(caster) {
  const SYS = 'The2ndChumming3e';
  const pool = [...game.actors.filter(a => game.sr3e.isLiveActor(a))];
  for (const t of canvas?.scene?.tokens ?? []) if (t.actor && !t.actorLink) pool.push(t.actor);
  const sustainers = pool.filter(a => (a.system?.sustainedSpells ?? []).length)
    .map(a => ({ name: a.name, sustainedSpells: a.system.sustainedSpells }));
  const names = new Set([caster.name, ...sustainers.flatMap(s => InvisibilityRules.namesTouched(s.sustainedSpells, s.name))]
    .map(n => String(n).toLowerCase()));
  // Silence (M&M p.18) has its own pair of statuses, re-checked for everyone below.
  for (const a of pool) {
    const quiet = InvisibilityRules.silenceOn(a.name, sustainers);
    const hadQuiet = !!a.getFlag(SYS, 'silenceFromSpell');
    if (quiet || hadQuiet) {
      if (quiet) {
        if (!a.statuses?.has(SILENCED)) await a.toggleStatusEffect(SILENCED, { active: true });
        const phys = quiet === 'physical';
        if (!!a.statuses?.has(SILENCED_PHYSICAL) !== phys) await a.toggleStatusEffect(SILENCED_PHYSICAL, { active: phys });
        if (a.getFlag(SYS, 'silenceFromSpell') !== quiet) await a.setFlag(SYS, 'silenceFromSpell', quiet);
      } else {
        await a.toggleStatusEffect(SILENCED, { active: false });
        await a.toggleStatusEffect(SILENCED_PHYSICAL, { active: false });
        await a.unsetFlag(SYS, 'silenceFromSpell');
      }
    }
    const ours = !!a.getFlag(SYS, 'invisFromSpell');
    if (!ours && !names.has(String(a.name).toLowerCase())) continue;
    const kind = InvisibilityRules.invisibilityOn(a.name, sustainers);
    if (kind) {
      if (!a.statuses?.has('invisible')) await a.toggleStatusEffect('invisible', { active: true });
      const improved = kind === 'improved';
      if (!!a.statuses?.has(IMPROVED_INVISIBLE) !== improved) await a.toggleStatusEffect(IMPROVED_INVISIBLE, { active: improved });
      if (a.getFlag(SYS, 'invisFromSpell') !== kind) await a.setFlag(SYS, 'invisFromSpell', kind);
    } else if (ours) {
      await a.toggleStatusEffect('invisible', { active: false });
      await a.toggleStatusEffect(IMPROVED_INVISIBLE, { active: false });
      await a.unsetFlag(SYS, 'invisFromSpell');
    }
  }
}

// Auto-sync token status icons from system state, and auto-mark combatants defeated when down.
// Runs only on the active GM's client to avoid every client racing to apply effects.
// One change at a time: Foundry does not wait for an async hook, and two at once lost a status (data/in-turn.mjs).
const _statusTurn = InTurn.queue();
Hooks.on('updateActor', (actor, changes) => {
  if (!game.users.activeGM?.isSelf) return;
  const sys = changes.system;
  if (!sys) return;
  return _statusTurn(() => _syncStatuses(actor, sys));
});

async function _syncStatuses(actor, sys) {
  const set = (id, active, overlay = false) => actor.toggleStatusEffect(id, { active, overlay });

  if ('astralMode' in sys) {
    await set('sr3e-astral', sys.astralMode === 'astral');
    await set('sr3e-dual',   sys.astralMode === 'dual');
  }
  if ('matrixUserMode' in sys) {
    await set('sr3e-vr', sys.matrixUserMode === 'VR-Cold' || sys.matrixUserMode === 'VR-Hot');
  }
  if ('fullDefense' in sys) {
    await set('sr3e-fulldefense', !!sys.fullDefense);
  }
  if ('sustainedSpells' in sys) {
    await set('sr3e-sustaining', (actor.system.sustainedSpells ?? []).length > 0);
    await _syncInvisibility(actor);
  }

  // Auto-defeated / down / dead from the wound tracks (reversible on healing).
  if (sys.wounds && ['character', 'npc'].includes(actor.type)) {
    const w        = actor.system.wounds ?? {};
    const body     = actor.system.attributes?.body?.value ?? actor.system.attributes?.body?.base ?? 6;
    const physFull = (w.physical?.value ?? 0) >= (w.physical?.max ?? 10);
    const stunFull = (w.stun?.value ?? 0) >= (w.stun?.max ?? 10);
    const dead     = physFull && game.sr3e.SR3EActor.deadFromOverflow(w.overflow?.value, EdgesFlaws.deathThreshold(body, actor.system.derived?.edgeFlaw));   // Will to Live (SRComp p.22)

    /* ⚠ An engaged Pain Editor prevents a Stun knockout · M&M p.71 — "The character will not
     * be rendered unconscious from Stun damage, though he might fall unconscious if he
     * reaches or surpasses Deadly Physical damage." A full PHYSICAL track still drops them.
     *
     * ⚠ This is the third and last clause of the editor's rule; the other two (ignoring Stun
     * wound modifiers, and +1 WIL / -1 INT) live in the derivation. All three are the same
     * item, so a future change to one should check the others. */
    const painEditor = (actor.system.derived?.activeAugmentations ?? [])
      .some(a => a.kind === 'toggle' && /pain editor/i.test(a.name ?? ''));
    const down     = physFull || (stunFull && !painEditor);

    // A master who falls with an elemental present leaves it uncontrolled: offer its Force (6) Test once per fall (SR3 p.186, TODO 421).
    if (down) await game.sr3e.SR3EConjuring.masterDown(actor, { dead });
    else if (actor.getFlag('The2ndChumming3e', 'masterDownOffered')) await actor.unsetFlag('The2ndChumming3e', 'masterDownOffered');
    await set('dead', dead, true);                // skull overlay
    await set('unconscious', down && !dead);      // KO when down but not dead
    // An unlinked token's actor shares its sidebar actor's id, so match it by TOKEN — else one goon down marks
    // every combatant copied from the same NPC defeated (TODO 260).
    const mine = c => actor.isToken ? c.tokenId === actor.token?.id : c.actorId === actor.id;
    for (const cbt of (game.combat?.combatants ?? []).filter(mine)) {
      if (cbt.isDefeated !== down) await cbt.update({ defeated: down });
    }
  }
}


// The GM takes the Stunned status off a token by hand (SR3 p.124-125) → the count ends with it, so the +2 stops.
// Active GM only; the count is cleared, never the other way (turning the icon on by hand stuns with no count).
Hooks.on('deleteActiveEffect', (effect) => {
  if (!game.users.activeGM?.isSelf) return;
  const actor = effect.parent;
  if (!(actor instanceof Actor) || !effect.statuses?.has?.('sr3e-stunned')) return;
  if (game.sr3e.SR3EActor.stunTurns(actor) > 0) actor.unsetFlag('The2ndChumming3e', 'stunTurns');
});

// Took damage while sustaining a spell → the Sorcery Test to keep each one (SR3 p.178). Detected in
// preUpdate, which still sees the old boxes, on the client MAKING the change; that same client posts
// the card, so it needs no GM. Nothing drops by itself — the card offers the tests.
Hooks.on('preUpdateActor', (actor, changes, options) => {
  const w = changes.system?.wounds;
  if (!w || !(actor.system?.sustainedSpells ?? []).length) return;
  if (Sustaining.woundsRose(actor.system.wounds, w)) options.sr3eSustainCheck = true;
});
Hooks.on('updateActor', (actor, _changes, options, userId) => {
  if (options?.sr3eSustainCheck && userId === game.user.id) SR3EActor.postSustainCheckCard(actor);
});

// A rigged vehicle reached Serious or Destroyed → its jacked-in rigger resists 6M / 6S Physical with
// Willpower (SR3 p.145, TODO 199). Same shape as the sustaining check: preUpdate sees the old boxes,
// and the client making the change posts the card. Offered, never applied.
Hooks.on('preUpdateActor', (actor, changes, options) => {
  if (actor.type !== 'vehicle') return;
  const next = changes.system?.damage?.value;
  if (next === undefined || actor.system?.controlMode !== 'vcr' || !actor.system?.driverActorId) return;
  const stage = RiggerShock.feedbackStage(
    SR3EActor.vehicleDamageLevel(actor.system.damage?.value ?? 0), SR3EActor.vehicleDamageLevel(next));
  if (stage) options.sr3eRiggerFeedback = stage;
});
Hooks.on('updateActor', (actor, _changes, options, userId) => {
  if (options?.sr3eRiggerFeedback && userId === game.user.id) {
    SR3EActor.postRiggerFeedbackCard(actor, options.sr3eRiggerFeedback);
  }
});

// Re-render combat tracker when a vehicle actor's control mode changes so the
// VCR / RCD / Auto badge in the sidebar stays current without needing a turn advance.
Hooks.on('updateActor', (actor, changes) => {
  if (actor.type !== 'vehicle') return;
  const sys = changes?.system ?? {};
  if ('controlMode' in sys || 'driverActorId' in sys) {
    ui.combat?.render();
  }
});


// Sync actor currentMatrixNode / matrixMarks → host activeUsers entry.
// Runs only on the GM's client so host updates always have permission.
// The _sr3eSync flag on the options object prevents recursive loops.
Hooks.on('updateActor', async (actor, changes, options) => {
  if (options?._sr3eSync) return;
  if (!game.user?.isGM) return;
  if (actor.type === 'host' || actor.type === 'ic' || actor.type === 'agent') return;

  const hostId = actor.system?.activeHostId ?? '';
  if (!hostId) return;
  const host = actorFrom(hostId);
  if (!host) return;

  const users = foundry.utils.deepClone(host.system.activeUsers ?? []);
  const entry = users.find(u => u.actorId === actor.id);
  if (!entry) return;

  let changed = false;
  if (changes.system?.currentMatrixNode !== undefined) {
    entry.currentNodeId = changes.system.currentMatrixNode;
    changed = true;
  }
  if (changes.system?.matrixMarks !== undefined) {
    entry.marks = [...(changes.system.matrixMarks ?? [])];
    changed = true;
  }
  if (changed) await host.update({ 'system.activeUsers': users }, { _sr3eSync: true });
});

// ── One-shot button guard ────────────────────────────────────────────────────
// Prevents a button from firing twice when both the Foundry pop-up notification
// and the main chat log render the same card with live buttons simultaneously.
// Key = messageId|class|index. In-memory only; clears on page reload.
// ⚠ TODO 221: kept on `globalThis`, not just in this module. A module evaluated twice (a hot
// reload during a play-test) registers its hooks again; with a Set of its own each copy would
// believe it was the first to see a button and both would act. Shared, the second one stands down.
const _usedButtons = (globalThis.__sr3eUsedButtons ??= new Set());

// ── Unsubmitted corner edits, held across re-renders ─────────────────────────
// A two-corner card is rebuilt from its payload every time the message updates — and the
// other side submitting IS a message update (it writes the `acted` flag). Without this,
// dialling in your dice and then waiting for your opponent silently threw your numbers
// away and re-rendered the card's defaults, so you submitted values you never chose.
//
// Key = messageId|role. In-memory only, and cleared once that role has submitted: after
// that the ledger is the record and the DOM no longer matters.
const _cornerDrafts = new Map();

// Action Tracker state — per active combatant, this turn only. Keyed by combatant id,
// value { firstSimpleUsed }. Cleared whenever the combat turn/round changes (below).

function _checkBtn(btn, mid, cls, idx) {
  if (!_usedButtons.has(`${mid}|${cls}|${idx}`)) return true;
  btn.disabled = true;
  return false;
}

function _claimBtn(btn, mid, cls, idx) {
  const key = `${mid}|${cls}|${idx}`;
  if (_usedButtons.has(key)) { btn.disabled = true; return false; }
  _usedButtons.add(key);
  // TODO 439: kept until a roll lands, so a cancelled typed-dice window can release the button.
  RollClicks.claim({ messageId: mid, key, btn, html: btn.innerHTML });
  btn.disabled = true;
  return true;
}

/**
 * Hand a button back after its window was cancelled (release the claim FIRST). ⚠ Not just `btn.disabled = false`: anything that
 * marks the message meanwhile redraws the card — `btn` is then a discarded node, and the one on screen was drawn spent, with no
 * click handler. So a card that was redrawn is drawn once more. ⚠ A ⏳ step whose window can be cancelled must also be
 * `recordsItself` in open-steps.mjs, or the press alone marks it done for good (found live 2026-12-24).
 */
function _reviveBtn(btn, mid) {
  btn.disabled = false;
  const message = btn.isConnected ? null : game.messages.get(mid);
  if (message) ui.chat?.updateMessage?.(message);
}

/**
 * Press a card button whose window can be cancelled. `run` answers `false` when it was: the button then gets its label back and works
 * again, and nothing counts as done. Until 2026-12-24 a cancelled Knockdown, Spell Defense, crash or healing test could never be rolled.
 * `step`: the button's class when it is a ⏳ step (those are `recordsItself`, since the press alone must not mark them).
 */
async function _runOrRevive(btn, mid, key, i, run, step = null) {
  const face = btn.dataset.face ?? btn.innerHTML;
  if (await run() === false) {
    _usedButtons.delete(`${mid}|${key}|${i}`);
    btn.innerHTML = face;
    _reviveBtn(btn, mid);
    return false;
  }
  if (step) {
    const who = actorFrom(OpenSteps.ownerId(_payload(btn) ?? {}))?.name;
    await SR3EOpenSteps.mark(mid, OpenSteps.key(step, i), who ? `${STEP_BUTTONS[step].label} — ${who}` : STEP_BUTTONS[step].label);
  }
  return true;
}

/**
 * A typed-dice window was cancelled (TODO 439): the claimed button is live again here, and its ⏳ step comes off the card.
 * ⚠ Not a corner's Submit: both corners stay in and the GM's ⚔ Resolve now rolls it, as a cancelled opposed roll does.
 */
async function _releaseClaim({ messageId, key, btn, html, marks }) {
  if (key.includes('|csubmit-')) return;
  _usedButtons.delete(key);
  delete btn.dataset.sr3eStepMarked;
  try {
    if (marks.length) await game.sr3e.SR3EQuery.asGM('sr3e.card.unmark', { messageId, roles: marks });
  } catch (err) { console.warn('SR3E | could not take the step back off the card:', err); }
  // Deferred: the cancelled handler still has its own "Rolling…" reset to run, and this has the last word.
  setTimeout(() => { btn.innerHTML = html; _reviveBtn(btn, messageId); }, 0);
}

/* ── Shared "who has acted" state (TODO 42) ──────────────────────────────────
 *
 * `_usedButtons` above is per client and always will be — it exists to stop ONE
 * browser double-firing when the pop-up notification and the chat log render the
 * same card at once, which no amount of synced state can do.
 *
 * What it cannot do is tell the table. These helpers put the fact of having acted
 * into a MESSAGE FLAG, which is document data: Foundry syncs it and re-renders the
 * card everywhere, so the GM stops having to infer progress from downstream cards.
 *
 * The two mechanisms are complementary and both are needed. Deleting either
 * reintroduces a distinct bug.
 */

/*
 * A 💥 is rolled ONCE — recorded on the message, not just in `_usedButtons`. That in-memory set
 * resets on reload by design, so an old wave card's 💥 could be clicked again after an F5 and post
 * a fresh wave for a roll long since finished; two clients (the owner and the GM) could also each
 * roll the same wave. `sr3e.card.mark` is append-only and GM-serialised: the first claim stands.
 */
const _explodeRole = (cls, i) => `${cls}:${i}`;

function _explosionRolled(message, cls, i) {
  return !!message?.getFlag?.('The2ndChumming3e', 'acted')?.[_explodeRole(cls, i)];
}

function _spentExplodeBtn(btn) {
  btn.disabled    = true;
  btn.textContent = '💥 Explosions rolled';
  btn.title       = 'Already rolled — the next wave is below.';
}

/** Claim this 💥 on the message. False = someone already rolled it, so it must not roll again. */
async function _claimExplosion(mid, cls, i) {
  const res = await _markActed(mid, _explodeRole(cls, i), 'explosions rolled');
  // null = the GM could not be reached: roll anyway — bookkeeping never blocks the action.
  return !res?.already;
}

/** Record that `role` has acted on this card. Routed to the GM; safe to await. */
async function _markActed(messageId, role, label, data) {
  try {
    const res = await game.sr3e.SR3EQuery.asGM('sr3e.card.mark', { messageId, role, label, data });
    if (!res?.already) RollClicks.marked(messageId, role);
    return res;
  } catch (err) {
    // Never let bookkeeping break the action the user actually asked for.
    console.warn('SR3E | could not record card progress:', err);
    return null;
  }
}

/** Read the acted-ledger off a message. `{}` when nothing has happened yet. */
function _actedOn(message) {
  return message?.getFlag?.('The2ndChumming3e', 'acted') ?? {};
}

/**
 * Render (or refresh) the progress strip on a card, and grey any button whose role
 * is already claimed — on EVERY client, not just the one that clicked.
 *
 * `roles` is the full cast the card is waiting on, in reading order:
 *   [{ key, label, btnClass }]
 * A role with no `btnClass` is display-only (it has no button to disable).
 */
function _renderActedStrip(message, html, roles) {
  if (!roles?.length) return;
  const acted = _actedOn(message);

  // Disable claimed buttons everywhere. This is what makes the strip trustworthy:
  // without it a second client could still fire an action the ledger says is done.
  for (const r of roles) {
    if (!r.btnClass || !acted[r.key]) continue;
    html.querySelectorAll(`.${r.btnClass}`).forEach(b => {
      b.disabled = true;
      b.title    = `${acted[r.key].label} has already acted.`;
    });
  }

  const done    = roles.filter(r => acted[r.key]);
  const waiting = roles.filter(r => !acted[r.key]);
  if (!done.length) return;   // nothing to report yet — keep the card quiet

  const strip = document.createElement('div');
  strip.className = 'sr-acted-strip';
  strip.style.cssText = 'margin:6px 0 2px;padding:4px 6px;border-radius:var(--r,3px);'
    + 'background:color-mix(in srgb,var(--sr-green) 12%,transparent);'
    + 'font-size:11px;line-height:1.4;color:var(--sr-muted)';
  strip.innerHTML =
    done.map(r => `<span style="color:var(--sr-green)">✓ ${acted[r.key].label}</span>`).join(' · ')
    + (waiting.length
      ? ` · <span style="color:var(--sr-amber)">waiting for ${waiting.map(r => r.label).join(', ')}</span>`
      : ' · <span style="color:var(--sr-green)">all in</span>');

  const card = html.querySelector('.sr-roll-card') ?? html;
  const old  = card.querySelector('.sr-acted-strip');
  if (old) old.replaceWith(strip); else card.appendChild(strip);
}

/**
 * May this client act for the payload's actor at all? A SET — any owner, or a GM.
 * Used for buttons that merely post a card onward.
 */
/**
 * Which actor a chat payload is *about*. Different cards name it differently, and
 * the order matters: `actorId` is the roller on a wave payload and the damaged
 * actor on a soak/assign payload, both of which are the actor whose owner should
 * be acting. `attackerActorId` is deliberately absent — an attacker must not
 * inherit rights over their target's card.
 */
function _payloadActorId(p) {
  return p?.actorId ?? p?.icActorId ?? p?.vehicleActorId ?? p?.wardActorId ?? p?.targetActorId ?? null;
}

/**
 * May this client act on this payload's actor? A SET — any owner, or a GM.
 * Fails CLOSED when no actor can be resolved: the GM can always still click.
 */
function _mine(p) {
  if (game.user.isGM) return true;
  const id = _payloadActorId(p);
  if (!id) return false;
  return actorFrom(id)?.isOwner === true;
}

/**
 * Is this client THE decider for the payload's actor? Exactly ONE user, resolved
 * by the same `deciderFor` that routed the decision in the first place.
 *
 * Used for buttons that actually ROLL. `_mine` is deliberately broader, and
 * gating a rolling button on it would let two co-owners of a party drone both
 * click "roll to dodge" for the same attack.
 *
 * Computed live rather than read from a stamped payload id: it cannot drift out
 * of agreement with `deciderFor`, and if the decider disconnects mid-exchange it
 * re-resolves to the GM so the roll can still be finished.
 */
function _isDecider(p) {
  if (game.user.isGM) return true;
  return _isTheDecider(p);
}

/**
 * Strictly THE decider — no GM shortcut.
 *
 * `_isDecider` lets a GM click anything, which is right for an override but wrong
 * for deciding whose screen a prompt should open on: with the GM shortcut the GM
 * would have every player's decision thrust at them.
 */
function _isTheDecider(p) {
  const a = actorFrom(_payloadActorId(p));
  if (!a) return false;                    // fail CLOSED — no fail-open `!a` branch
  return game.sr3e.SR3EQuery.deciderFor(a) === game.user.id;
}

/**
 * One-shot guard for prompts this client opens by itself.
 *
 * Separate from `_usedButtons`: that marks a button as *spent*, whereas this marks
 * it as *already offered*. `renderChatMessageHTML` fires for both the pop-up
 * notification and the chat log, so without this the same decision opens twice.
 */
const _autoOpened = (globalThis.__sr3eAutoOpened ??= new Set());   // shared across module copies — TODO 221
function _claimAuto(key) {
  if (_autoOpened.has(key)) return false;
  _autoOpened.add(key);
  return true;
}

/**
 * The two predicates above, but for a payload that names its actor under a key
 * `_payloadActorId` does not know.
 *
 * Most cards do not use `actorId`. Auditing every chat button turned up eleven that
 * carry `deckerActorId`, `conjurerActorId`, `passengerActorId`, `targetVehicleId`,
 * `defenderActorId`, `atkActorId`/`oppActorId` or `intruderRiggerId`. Passing the id
 * explicitly is deliberate: widening `_payloadActorId` to swallow them all would drag
 * `attackerActorId` in by the back door on the cards that carry both, and an attacker
 * must never inherit rights over their target's card.
 */
function _mineId(actorId) {
  if (game.user.isGM) return true;
  if (!actorId) return false;
  return actorFrom(actorId)?.isOwner === true;
}

function _isDeciderId(actorId) {
  if (game.user.isGM) return true;
  const a = actorId ? actorFrom(actorId) : null;
  if (!a) return false;                    // fail CLOSED
  return game.sr3e.SR3EQuery.deciderFor(a) === game.user.id;
}

/**
 * Either side of a two-corner card may act.
 *
 * A stopgap, not a fix. The astral, contested and MIJI cards carry BOTH participants and
 * one button rolls the whole exchange — the same structural flaw as the melee boxing card
 * (see TODO #24). Narrowing "anyone at the table" to "one of the two people involved" is
 * a real improvement; it does not make each side edit only its own corner.
 */
function _mineAny(...actorIds) {
  return actorIds.some(id => _mineId(id));
}

/** Parse a button's payload, or null if it is unreadable. Callers leave those alone. */
function _payload(btn) {
  try { return JSON.parse(btn.dataset.payload ?? '{}'); }
  catch { return null; }
}

/** Dim a button this client must not press, with the reason on hover. */
function _denyBtn(btn, why) {
  btn.disabled = true;
  btn.title    = why;
  btn.style.opacity = '0.45';
}


/**
 * Persist Essence loss when cyberware is installed. It is PERMANENT (SR3 p.90).
 *
 * ⚠ **This ACCUMULATES; it is not a running maximum.** An earlier attempt stored
 * `max(lost, currentlyInstalled)`, which is wrong the moment anything is removed: rip out
 * 2.0 of wired reflexes, fit 0.5 of cybereyes, and the max is still 2.0 — the new chrome
 * cost nothing. Installing always deepens the loss, whatever came out before it.
 *
 * So: `lost = max(lost, installedBeforeThisItem) + thisCost`. The `max` handles actors
 * saved before `lost` existed — they arrive with 0 and their fitted hardware seeds the
 * mark on the first install, which is why no migration script is needed.
 *
 * ⚠ There is deliberately NO delete hook. Removal must not touch the mark at all; a hook
 * there could only ever lower it, which is the refund this exists to prevent.
 *
 * Gated to the active GM: every connected client sees these hooks and would otherwise
 * race to make the same write.
 *
 * `built` is a new implant fitted straight into this limb or eye (`SR3EItemMods.install`): `{ cost, name, slot }`. The limb
 * is not new, so only the built-in is charged. Nothing recorded it until 2026-12-24.
 */
function _ratchetEssenceOnInstall(item, built = null) {
  const actor = item?.actor;
  if (!actor || !game.users.activeGM?.isSelf) return;
  if (item.type !== 'cyberware') return;
  if (actor.type !== 'character' && actor.type !== 'npc') return;

  // Bio-Rejection (SRComp p.19, TODO 432): the body rejects all cyberware. Said, never refused.
  if (EdgesFlaws.rows(actor.items).some(r => r.key === 'bio-rejection')) {
    ui.notifications?.warn(`${actor.name} has the Bio-Rejection Flaw: cyberware is rejected, and replacement parts must be cloned from their own cells (SRComp p.19).`);
  }
  const name = built?.name ?? item.name;
  let cost = built ? Number(built.cost) : SR3EActor.installEssenceCharge(item);   // after the grade (M&M p.45), as installedEssenceCost counts it
  if (!(cost > 0)) return;

  // M&M p.150's Essence Slot (TODO 53): this implant was fitted into the hole an earlier one left, so
  // that hole's Essence comes off its cost. ⚠ Opt-in per implant, and the hole is consumed whole.
  let holeUpdate = null;
  if (built ? built.slot : item.system?.essenceSlot) {
    // The hole is filled only as far as this implant needs; the rest stays for the next one.
    const fit = EssenceHoles.fill(EssenceHoles.of(actor.system), cost);
    if (fit.discount > 0) {
      cost = fit.charge;
      holeUpdate = fit.hole;
      ui.notifications?.info(`${actor.name}: ${name} fitted into the Essence hole — ${fit.discount} Essence off`
        + `${fit.charge ? `, ${fit.charge} still to pay` : ''}; ${fit.hole} of the hole left (${EssenceHoles.PAGE}).`);
    } else {
      ui.notifications?.warn(`${actor.name}: ${name} is marked Essence Slot but there is no hole to fit it into (${EssenceHoles.PAGE}).`);
    }
  }
  if (cost <= 0) {
    if (holeUpdate !== null) actor.update({ 'system.essenceHole': holeUpdate }).catch(err => console.error('SR3E | essence hole update failed:', err));
    return;
  }

  // The item is already attached by the time this fires, so subtract it back out to get
  // the "before" total the seed needs.
  const installedNow    = SR3EActor.installedEssenceCost(actor.items);
  const installedBefore = Math.max(0, parseFloat((installedNow - cost).toFixed(2)));
  // `null` here means nothing has been recorded yet, so the hardware already fitted is
  // the correct starting point — that is the seed the `max` below provides.
  const recorded        = actor.system?.attributes?.essence?.lost;
  const lost            = (recorded === null || recorded === undefined) ? 0 : recorded;

  // Sensitive System (SRComp p.21, TODO 432): all Essence lost to cyberware is doubled. The install's own cost above is
  // unchanged, so `installedBefore` stays right; only what is RECORDED as lost is multiplied.
  const efSummary = EdgesFlaws.summarize(EdgesFlaws.rows(actor.items));
  const next = parseFloat((Math.max(lost, installedBefore) + EdgesFlaws.essenceLoss(cost, efSummary)).toFixed(2));
  if (next <= lost) return;

  const changes = { 'system.attributes.essence.lost': next };
  if (holeUpdate !== null) changes['system.essenceHole'] = holeUpdate;
  actor.update(changes)
    .catch(err => console.error('SR3E | essence ratchet failed:', err));
}

/**
 * Cyberware removed leaves an Essence HOLE · M&M p.150 (TODO 53).
 *
 * ⚠ **This never touches `essence.lost`** — removal refunds nothing (M&M p.147), and the long-standing
 * warning against a delete hook is about a hook that LOWERS the mark. This one only records what was
 * taken out, so a later implant can be fitted into the gap with the Essence Slot surgery option.
 */
function _recordEssenceHoleOnRemoval(item) {
  const actor = item?.actor;
  if (!actor || !game.users.activeGM?.isSelf) return;
  if (item.type !== 'cyberware') return;
  if (actor.type !== 'character' && actor.type !== 'npc') return;

  const amount = SR3EActor.gradedEssenceCost(SR3EActor.baseEssenceCost(item), item.system?.grade);
  if (!(amount > 0)) return;
  const hole = EssenceHoles.add(EssenceHoles.of(actor.system), amount);
  actor.update({ 'system.essenceHole': hole })
    .then(() => ui.notifications?.info(`${actor.name}: removing ${item.name} adds ${amount} to the Essence hole (now ${hole}). `
      + `Essence is NOT refunded (M&M p.147); a new implant can be fitted into it with the Essence Slot option `
      + `(+${EssenceHoles.THRESHOLD_MOD} Threshold, ${EssenceHoles.PAGE}).`))
    .catch(err => console.error('SR3E | essence hole record failed:', err));
}

/**
 * An implanted weapon gets its weapon entry (TODO 151) — the `melee` (CYB) or `firearm` item the weapons
 * list, the attack picker and the melee flow read. Gated to the active GM like the Essence hooks above,
 * so one client makes the write; an implant fitted with no GM online is offered on the weapons tab.
 */
function _armImplant(item) {
  const actor = item?.actor;
  if (!actor || !game.users.activeGM?.isSelf) return;
  if (!CyberWeapons.installed(item)) return;
  // The implant itself, and any weapon built into it (a spur in a cyberarm — TODO 276, `CyberWeapons.implants`).
  const data = CyberWeapons.missingFor(item.id, [...actor.items]).map(i => CyberWeapons.weaponData(i));
  if (data.length) actor.createEmbeddedDocuments('Item', data)
    .catch(err => console.error('SR3E | implant weapon create failed:', err));
}

/** Removing the implant removes the weapon entries made for it and its built-ins — linked ones only, never by name. */
function _disarmImplant(item) {
  const actor = item?.actor;
  if (!actor || !game.users.activeGM?.isSelf) return;
  if (item.type !== 'cyberware' && item.type !== 'bioware') return;
  const ids = CyberWeapons.orphans(item.id, actor.items).map(w => w.id);
  if (ids.length) actor.deleteEmbeddedDocuments('Item', ids)
    .catch(err => console.error('SR3E | implant weapon delete failed:', err));
}

/**
 * A limb's built-ins changed (TODO 276): a weapon installed into it is armed, one taken out loses its entry. A spur MOVED
 * from the inventory into an arm loses its old entry with the loose copy and gets a new one linked to the built-in.
 */
function _rearmHost(item, changes) {
  if (foundry.utils.getProperty(changes, 'system.installed') === undefined) return;
  if (item.type !== 'cyberware' && item.type !== 'bioware') return;
  _disarmImplant(item);
  _armImplant(item);
}

// ⚠ Not for an implant MOVED into or out of a cyberlimb / eye (TODO 276, `SR3EItemMods` marks it `sr3eModMove`): it never
// left the body, so it is neither a new install nor a removal. Seen live 2026-10-27 (§77g): a smartlink put into an arm
// was recorded as an Essence hole.
// Nor for `sr3eDataFix`, a migration correcting what a contact was shipped with (the Trid Pirate, LBB p.42).
Hooks.on('createItem', (item, options) => { if (!options?.sr3eModMove && !options?.sr3eDataFix) _ratchetEssenceOnInstall(item); });
Hooks.on('deleteItem', (item, options) => { if (!options?.sr3eModMove && !options?.sr3eDataFix) _recordEssenceHoleOnRemoval(item); });
Hooks.on('updateItem', (item, _changes, options) => { if (options?.sr3eEssenceCharge) _ratchetEssenceOnInstall(item, options.sr3eEssenceCharge); });
Hooks.on('createItem', (item) => _armImplant(item));
Hooks.on('deleteItem', (item) => _disarmImplant(item));
Hooks.on('updateItem', (item, changes) => _rearmHost(item, changes));

// Inject red warning below the matrixRuleset setting in Configure Settings.
Hooks.on('renderSettingsConfig', (_app, html) => {
  const input = html.querySelector('[name="The2ndChumming3e.matrixRuleset"]');
  if (!input) return;
  const formGroup = input.closest('.form-group');
  if (!formGroup) return;
  const warn = document.createElement('p');
  warn.className = 'notes';
  warn.style.cssText = 'color:#cc2222;font-weight:bold;margin-top:4px';
  warn.textContent = '⚠ Changing Matrix rules midgame could break your game.';
  formGroup.appendChild(warn);
});

// Attach action button handlers to each chat message as it renders.
// renderChatMessageHTML fires for every render (new message AND pop-up notification),
// so the guard above is what prevents double-firing across the two DOM instances.
// ⚠ No "[N]" in a compendium window (TODO 261): a rated item is ONE document there, its level picked on the
// item sheet or when bought, so the stored level of a collapsed document means nothing in a list. (A
// `renderCompendium` hook used to append it; it is gone on purpose — tests/mod-ratings.test.mjs.)

// 👁 Scan for threats (TODO 321): the whispered scan card draws its rings on THIS client.
// ⚠ Every client RECEIVES a whisper — Foundry only hides its text — so ask whether this user may read it.
Hooks.on('createChatMessage', message => {
  const scan = message.getFlag('The2ndChumming3e', THREAT_FLAG);
  if (scan && message.isContentVisible) SR3EVisibleThreat.draw(scan);
});
Hooks.on('canvasTearDown', () => SR3EVisibleThreat.clear());
Hooks.on('renderChatMessageHTML', (message, html, _data) => {
  html.querySelectorAll('.sr-threat-clear-btn').forEach(btn => btn.addEventListener('click', () => SR3EVisibleThreat.clear()));
});

Hooks.on('renderChatMessageHTML', (message, html, _data) => {
  const mid = message.id;

  // Shared progress strip (TODO 42). Runs on EVERY client because the state lives in a
  // message flag, so setting it re-renders this card everywhere — which is the whole
  // point: the GM previously had to infer "has anyone answered yet?" from whether a
  // downstream card had appeared.
  //
  // Declared per card type rather than globally: the roles differ, and a card nobody is
  // being waited on has nothing to report. `_renderActedStrip` stays silent until at
  // least one role has acted, so unremarkable cards are unchanged.
  if (html.querySelector('.sr-dodge-declare-btn')) {
    _renderActedStrip(message, html, [
      { key: 'defender', label: 'defender', btnClass: 'sr-dodge-declare-btn' },
    ]);
  }
  if (html.querySelector('.sr-soak-roll-btn')) {
    _renderActedStrip(message, html, [
      { key: 'soaker', label: 'target', btnClass: 'sr-soak-roll-btn' },
    ]);
  }

  // Clear-blast-marker button — removes the grenade's landing marker. Two kinds:
  //  • data-region-id → a Region document (visible to all); deleted via the document API
  //    (Region is NOT deprecated, so this is warning-free).
  //  • data-marker-id → a local non-persisted placeable (fallback); destroyed via PIXI.
  // Idempotent; harmless no-op on clients that don't hold the target.
  html.querySelectorAll('.sr-clear-blast-btn').forEach(btn => {
    btn.addEventListener('click', async event => {
      event.preventDefault();
      event.stopPropagation();
      const regionId = btn.dataset.regionId;
      const markerId = btn.dataset.markerId;
      if (regionId) {
        const scene  = game.scenes?.get(btn.dataset.sceneId) ?? canvas?.scene;
        const region = scene?.regions?.get(regionId);
        if (region) { try { await region.delete(); } catch { /* already gone */ } }
      } else if (markerId) {
        const marker = game.sr3e?._blastMarkers?.get(markerId);
        if (marker) {
          try { marker.destroy(); } catch { /* already gone */ }
          game.sr3e._blastMarkers.delete(markerId);
        }
      }
      btn.disabled    = true;
      btn.textContent = '🧹 Cleared';
    });
  });

  // 🎓 Training card's 💴 instructor fee (TODO 309) — offered, confirmed, then debited.
  html.querySelectorAll('.sr-train-pay-btn').forEach((btn, i) => {
    if (!_checkBtn(btn, mid, 'trainpay', i)) return;
    const p = _payload(btn);
    if (!_mine(p)) return _denyBtn(btn, 'Only this character\'s owner (or the GM) can pay this fee.');
    btn.addEventListener('click', async event => {
      event.preventDefault();
      event.stopPropagation();
      if (!_claimBtn(btn, mid, 'trainpay', i)) return;
      btn.disabled = true;
      // Cancelled → the button comes back (the claim is released by a reload only, so re-enable it here).
      if (!await game.sr3e.SR3ETraining.pay(p)) { _usedButtons.delete(`${mid}|trainpay|${i}`); _reviveBtn(btn, mid); }
    });
  });

  // 🔮 A Magic Loss check, offered by a card (SR3 p.160): a sworn member who left (MitS p.62), drug abuse, astral disruption
  // (p.176), straying from the totem's path (TODO 236) — always the player's own roll, never rolled for them.
  html.querySelectorAll('.sr-group-magicloss-btn, .sr-magicloss-btn').forEach((btn, i) => {
    if (!_checkBtn(btn, mid, 'grouploss', i)) return;
    const p = _payload(btn);
    if (!_isDecider(p)) return _denyBtn(btn, 'Only this character\'s player (or the GM) rolls the check.');
    btn.addEventListener('click', async event => {
      event.preventDefault();
      event.stopPropagation();
      if (!_claimBtn(btn, mid, 'grouploss', i)) return;
      const actor = actorFrom(p.actorId);
      if (!actor) return;
      const magic = (actor.system.attributes?.magic?.value ?? 0) + SR3EActor.tempMagicLoss(actor);   // the check is against the full rating, not what a spirit left of it
      const roll = await new Roll('2d6').evaluate();
      const lost = MagicLoss.lost(roll.total, magic);
      await roll.toMessage({ speaker: ChatMessage.getSpeaker({ actor }),
        flavor: `Magic loss check${MagicLoss.trigger(p.reason) ? ` (${MagicLoss.trigger(p.reason).label}, ${MagicLoss.trigger(p.reason).page})` : ''}: 2D6 ${roll.total} vs Magic ${magic} — ${lost ? 'a point is lost (take a geas or not on the Magic tab\'s dialog)' : 'no loss'}` });
      if (lost) await SR3EInitiation.losePoint(actor);
    });
  });

  // 🔎 Data search fees · Matrix p.130 (TODO 441): the searcher's owner or the GM. The claim is recorded on the
  // message, so a second client cannot pay again. (👂 on the same card is the Wrong Party button, GM-only.)
  html.querySelectorAll('.sr-search-pay-btn').forEach((btn, i) => {
    if (_actedOn(message).searchPay) return _denyBtn(btn, 'These search fees have been paid.');
    if (!_checkBtn(btn, mid, 'searchPay', i)) return;
    const p = _payload(btn);
    if (!p) return;
    if (!_mine(p)) return _denyBtn(btn, 'Only this character\'s owner (or the GM) pays these fees.');
    btn.addEventListener('click', async event => {
      event.preventDefault();
      event.stopPropagation();
      if (!_claimBtn(btn, mid, 'searchPay', i)) return;
      const claim = async () => !(await _markActed(mid, 'searchPay', 'fees paid'))?.already;
      if (!await SR3EDataSearch.pay(p, { claim }) && !_actedOn(game.messages.get(mid)).searchPay) {   // cancelled
        _usedButtons.delete(`${mid}|searchPay|${i}`);
        _reviveBtn(btn, mid);
      }
    });
  });

  // Rule of Six explosion button
  html.querySelectorAll('.sr-explode-btn').forEach((btn, i) => {
    if (!_checkBtn(btn, mid, 'explode', i)) return;
    // Already rolled — recorded on the MESSAGE, so it survives a reload and holds on every client.
    if (_explosionRolled(message, 'explode', i)) return _spentExplodeBtn(btn);
    // Continuing someone's roll is continuing THEIR roll — the card is visible to
    // the whole table, but only the roller's owner (or the GM) may advance it.
    try {
      if (!_mine(JSON.parse(btn.dataset.payload ?? '{}'))) {
        return _denyBtn(btn, 'Only this actor\'s owner (or the GM) can roll these explosions.');
      }
    } catch { /* unreadable payload — leave the button alone */ }
    btn.addEventListener('click', async event => {
      event.preventDefault();
      event.stopPropagation();
      if (!_claimBtn(btn, mid, 'explode', i)) return;
      const payload = btn.dataset.payload;
      if (!payload) return;
      btn.disabled    = true;
      btn.textContent = '\u23f3 Rolling\u2026';
      if (!await _claimExplosion(mid, 'explode', i)) return _spentExplodeBtn(btn);
      await SR3EActor.handleExplosionClick(payload);
    });
  });

  /* 🍀 A roll held for Karma Pool (SR3 p.246) — re-roll failures, avoid a disaster, buy successes,
   * or ✔ Done. The roll is the card's `karmaHold` flag. ONE claim covers every button on the card:
   * whichever is clicked first ends this card (a re-roll or a buy posts a fresh one), recorded on the
   * message like a 💥 so a reload or a second client cannot spend the same roll twice. Re-rolling is
   * rolling, so only the roller decides (`_isDeciderId`, the GM included). */
  {
    const held = message.getFlag?.('The2ndChumming3e', 'karmaHold');
    const kBtns = [...html.querySelectorAll('.sr-karma-btn, .sr-karma-done-btn')];
    if (held && kBtns.length) {
      const spent = () => kBtns.forEach(b => { b.disabled = true; b.title = 'Already decided — see the card below.'; });
      if (_explosionRolled(message, 'karmahold', 0) || !_checkBtn(kBtns[0], mid, 'karmahold', 0)) spent();
      else if (!_isDeciderId(held.actorId)) kBtns.forEach(b => _denyBtn(b, 'Only the roller decides how their Karma Pool is spent.'));
      else kBtns.forEach(btn => btn.addEventListener('click', async event => {
        event.preventDefault();
        event.stopPropagation();
        if (!_claimBtn(kBtns[0], mid, 'karmahold', 0)) return;
        spent();
        if (!await _claimExplosion(mid, 'karmahold', 0)) return;
        const action = btn.classList.contains('sr-karma-done-btn') ? 'done' : btn.dataset.karma;
        const n = parseInt(html.querySelector('.sr-karma-buy-n')?.value) || 1;
        await SR3EActor.handleKarmaHold(held, action, { n });
        // Any choice settles this card's ⏳ step, not only ✔ Done (whose own click records it).
        if (action !== 'done') {
          await SR3EOpenSteps.mark(mid, OpenSteps.key('sr-karma-done-btn', 0), 'Karma Pool used');
        }
      }));
    }
  }

  // Chase Scene Driver Points — an Open Test's 💥 (SR3 p.40). The chase's state lives in the
  // window of the user who rolled, so only that user's click can land it.
  html.querySelectorAll('.sr-chase-open-explode-btn').forEach((btn, i) => {
    if (!_checkBtn(btn, mid, 'chaseexplode', i)) return;
    if (_explosionRolled(message, 'chaseexplode', i)) return _spentExplodeBtn(btn);
    let pl;
    try { pl = JSON.parse(btn.dataset.payload ?? '{}'); } catch { return; }
    if (pl.userId !== game.user.id) {
      return _denyBtn(btn, 'Only the player who rolled can roll these explosions — the Chase Scene is open on their screen.');
    }
    btn.addEventListener('click', async event => {
      event.preventDefault();
      event.stopPropagation();
      if (!_claimBtn(btn, mid, 'chaseexplode', i)) return;
      // The chase window must be open BEFORE the claim is recorded — a closed window hands the
      // button back, and a claim already on the message would lock it for good.
      if (!game.sr3e.SR3EVehicleChase.instance?.rendered) {
        ui.notifications.warn('Open the Chase Scene to finish this roll.');
        _usedButtons.delete(`${mid}|chaseexplode|${i}`);
        _reviveBtn(btn, mid);
        return;
      }
      btn.textContent = '⏳ Rolling…';
      if (!await _claimExplosion(mid, 'chaseexplode', i)) return _spentExplodeBtn(btn);
      await game.sr3e.SR3EVehicleChase.handleOpenTestExplode(pl);
    });
  });

  // "Resist Damage" button — posts soak card for the identified target
  html.querySelectorAll('.sr-soak-btn').forEach((btn, i) => {
    if (!_checkBtn(btn, mid, 'soak', i)) return;
    try {
      if (!_mine(JSON.parse(btn.dataset.payload ?? '{}'))) {
        return _denyBtn(btn, 'Only the target or the GM can resist this damage.');
      }
    } catch { /* unreadable payload — leave the button alone and let the handler warn */ }
    btn.addEventListener('click', async event => {
      event.preventDefault();
      event.stopPropagation();
      if (!_claimBtn(btn, mid, 'soak', i)) return;
      const payload = btn.dataset.payload;
      if (!payload) return;
      btn.disabled    = true;
      btn.textContent = '\u23f3 Preparing\u2026';
      const p = JSON.parse(payload);
      await SR3EActor.postSoakCard(p.targetActorId, p);
    });
  });

  // Rigger dump shock — the disorientation Willpower Test (SR3 p.156, TODO 198). It ROLLS, so one user.
  html.querySelectorAll('.sr-rigger-disorient-btn').forEach((btn, i) => {
    if (!_checkBtn(btn, mid, 'riggerdisorient', i)) return;
    const pl = _payload(btn);
    if (pl && !_isDecider(pl)) return _denyBtn(btn, 'Only the rigger\'s player (or the GM) rolls this test.');
    btn.addEventListener('click', async event => {
      event.preventDefault();
      event.stopPropagation();
      if (!_claimBtn(btn, mid, 'riggerdisorient', i)) return;
      btn.disabled = true;
      await SR3EActor.handleRiggerDisorientClick(btn);
    });
  });

  // Shock weapon (SR3 p.124-125): the target's Body or Willpower Test against TN 4 to shorten the stun. It ROLLS,
  // so exactly one user (_isDeciderId); the result card's Mark button is the owner's or the GM's (_mineId).
  html.querySelectorAll('.sr-shock-stun-btn').forEach((btn, i) => {
    if (!_checkBtn(btn, mid, 'shockstun', i)) return;
    const pl = _payload(btn);
    if (pl && !_isDeciderId(pl.actorId)) return _denyBtn(btn, 'Only the target’s player (or the GM) rolls this test.');
    btn.addEventListener('click', async event => {
      event.preventDefault();
      event.stopPropagation();
      if (!_claimBtn(btn, mid, 'shockstun', i)) return;
      btn.disabled = true;
      await SR3EActor.handleShockStunClick(btn);
    });
  });
  html.querySelectorAll('.sr-shock-stun-mark-btn').forEach((btn, i) => {
    if (!_checkBtn(btn, mid, 'shockstunmark', i)) return;
    const pl = _payload(btn);
    if (pl && !_mineId(pl.actorId)) return _denyBtn(btn, 'Only the stunned character’s owner (or the GM) marks this.');
    btn.addEventListener('click', async event => {
      event.preventDefault();
      event.stopPropagation();
      if (!_claimBtn(btn, mid, 'shockstunmark', i)) return;
      btn.disabled = true;
      await SR3EActor.handleShockStunMarkClick(btn);
    });
  });

  // Shock Glove / Shock Hand charges (TODO 239, SR3 p.276, M&M p.42). Spending a charge writes the weapon, so only its owner or the
  // GM (_mineId); delivering a spent glove's extra anyway is the GM's call alone.
  html.querySelectorAll('.sr-shock-charge-btn').forEach((btn, i) => {
    if (!_checkBtn(btn, mid, 'shockcharge', i)) return;
    const pl = _payload(btn);
    if (pl && !_mineId(pl.actorId)) return _denyBtn(btn, 'Only the weapon’s owner (or the GM) spends its charge.');
    btn.addEventListener('click', async event => {
      event.preventDefault();
      event.stopPropagation();
      if (!_claimBtn(btn, mid, 'shockcharge', i)) return;
      btn.disabled = true;
      await SR3EActor.handleShockChargeClick(btn);
    });
  });
  html.querySelectorAll('.sr-shock-override-btn').forEach((btn, i) => {
    if (!_checkBtn(btn, mid, 'shockoverride', i)) return;
    if (!game.user.isGM) return _denyBtn(btn, 'Only the GM delivers the shock of a spent weapon.');
    btn.addEventListener('click', async event => {
      event.preventDefault();
      event.stopPropagation();
      if (!_claimBtn(btn, mid, 'shockoverride', i)) return;
      btn.disabled = true;
      await SR3EActor.handleShockOverrideClick(btn);
    });
  });

  // Dodge roll button — triggered by player after seeing attack hits
  // Post-roll defence declaration (SR3 sequence step 4). The defender decides
  // AFTER seeing the attack successes — dodge, or save the pool for the Damage
  // Resistance Test. Gated to the defender: it spends their pool.
  // Full Defense stage 2 — the defender's Combat-Pool-only Dodge Test (SR3 p.124).
  // Gated with `_isDecider`, not `_mine`: this button ROLLS, so exactly one user owns it.
  // The payload carries `targetActorId` = the defender, which `_payloadActorId` resolves;
  // `attackerActorId` is deliberately never inherited from.
  // Quickness test after a failed Charging Attack (CC p.86). `_isDecider` — it rolls.
  html.querySelectorAll('.sr-charge-quickness-btn').forEach((btn, i) => {
    if (!_checkBtn(btn, mid, 'chargequick', i)) return;
    try {
      if (!_isDecider(JSON.parse(btn.dataset.payload ?? '{}'))) {
        return _denyBtn(btn, 'Only the charging character (or the GM) makes this test.');
      }
    } catch { /* unreadable payload — leave the button alone */ }
    btn.addEventListener('click', async event => {
      event.preventDefault();
      event.stopPropagation();
      if (!_claimBtn(btn, mid, 'chargequick', i)) return;
      btn.disabled    = true;
      btn.textContent = '⏳ Rolling…';
      await SR3EActor.handleChargeQuickness(btn);
    });
  });

  // ⓘ full dice breakdown. NO permission gate, deliberately: it is read-only and explains a
  // number already printed on a public card. Gating it would hide the explanation from the
  // people most likely to be confused by the roll.
  html.querySelectorAll('.sr-dice-info-btn').forEach(btn => {
    btn.addEventListener('click', async event => {
      event.preventDefault();
      event.stopPropagation();
      await SR3EActor.showDiceBreakdown(btn);
    });
  });

  // Knockdown Test (SR3 p.124). `_isDecider` — it rolls, so exactly one user owns it.
  html.querySelectorAll('.sr-knockdown-btn').forEach((btn, i) => {
    if (!_checkBtn(btn, mid, 'knockdown', i)) return;
    try {
      if (!_isDecider(JSON.parse(btn.dataset.payload ?? '{}'))) {
        return _denyBtn(btn, 'Only the target (or the GM) makes this Knockdown Test.');
      }
    } catch { /* unreadable payload — leave the button alone */ }
    btn.addEventListener('click', async event => {
      event.preventDefault();
      event.stopPropagation();
      if (!_claimBtn(btn, mid, 'knockdown', i)) return;
      btn.dataset.face = btn.innerHTML;
      btn.textContent  = '⏳ Testing…';
      await _runOrRevive(btn, mid, 'knockdown', i, () => SR3EActor.handleKnockdown(btn), 'sr-knockdown-btn');
    });
  });

  // Mark prone. `_mine` rather than `_isDecider`: this only toggles a status effect, and the
  // GM applying it for a player is the ordinary case — the same reasoning as damage assignment.
  // Stand up after a Willpower (2) Test (TODO 373) — offered, never applied.
  html.querySelectorAll('.sr-stand-btn').forEach((btn, i) => {
    if (!_checkBtn(btn, mid, 'stand', i)) return;
    try {
      if (!_mine(JSON.parse(btn.dataset.payload ?? '{}'))) {
        return _denyBtn(btn, 'Only the character\u2019s owner (or the GM) can stand them up.');
      }
    } catch { /* unreadable payload */ }
    btn.addEventListener('click', async event => {
      event.preventDefault();
      event.stopPropagation();
      if (!_claimBtn(btn, mid, 'stand', i)) return;
      const actor = actorFrom(JSON.parse(btn.dataset.payload ?? '{}').actorId);
      if (!actor) return;
      await actor.toggleStatusEffect('prone', { active: false });
      btn.disabled    = true;
      btn.textContent = '🧍 Standing';
    });
  });

  html.querySelectorAll('.sr-prone-btn').forEach((btn, i) => {
    if (!_checkBtn(btn, mid, 'prone', i)) return;
    try {
      if (!_mine(JSON.parse(btn.dataset.payload ?? '{}'))) {
        return _denyBtn(btn, 'Only the target\u2019s owner (or the GM) can mark them prone.');
      }
    } catch { /* unreadable payload — leave the button alone */ }
    btn.addEventListener('click', async event => {
      event.preventDefault();
      event.stopPropagation();
      if (!_claimBtn(btn, mid, 'prone', i)) return;
      const { actorId } = JSON.parse(btn.dataset.payload ?? '{}');
      const actor = actorFrom(actorId);
      if (!actor) return;
      // `prone` is a CORE status, already in CONFIG.statusEffects — no custom id needed.
      await actor.toggleStatusEffect('prone', { active: true });
      btn.disabled    = true;
      btn.textContent = '🔻 Prone';
    });
  });

  // ↩ Move back 1 m — the Knockdown card's "driven back" outcome (SR3 p.124, TODO 313). `_mine`: it only moves a
  // token, an owner or the GM may. Optional, like Mark prone. Opens a dialog; x/y only, never facing.
  html.querySelectorAll('.sr-pushback-btn').forEach((btn, i) => {
    if (!_checkBtn(btn, mid, 'pushback', i)) return;
    try {
      if (!_mine(JSON.parse(btn.dataset.payload ?? '{}'))) {
        return _denyBtn(btn, 'Only the target’s owner (or the GM) can move them.');
      }
    } catch { /* unreadable payload — leave the button alone */ }
    btn.addEventListener('click', async event => {
      event.preventDefault();
      event.stopPropagation();
      if (!_claimBtn(btn, mid, 'pushback', i)) return;
      const { actorId, attackerRef } = JSON.parse(btn.dataset.payload ?? '{}');
      const doc = SR3ETokenNudge.tokenDocFor(actorFrom(actorId));
      let moved = null;
      try { moved = await SR3ETokenNudge.open(doc, { attackerRef }); }
      catch (err) { console.error('SR3E | token nudge failed', err); ui.notifications?.error(err.message); }
      // Cancelled or failed → usable again, and the claim released so it can be pressed.
      if (SR3ETokenNudge.settleButton(btn, moved)) _usedButtons.delete(`${mid}|pushback|${i}`);
    });
  });

  // 🧱 +2 TN, can't step back — offered by a push that stopped at a wall (SR3 p.124). Owner or GM; one click.
  html.querySelectorAll('.sr-cornered-btn').forEach((btn, i) => {
    if (!_checkBtn(btn, mid, 'cornered', i)) return;
    try {
      if (!_mine(JSON.parse(btn.dataset.payload ?? '{}'))) return _denyBtn(btn, 'Only the target’s owner (or the GM) can say so.');
    } catch { /* unreadable payload — leave the button alone */ }
    btn.addEventListener('click', async event => {
      event.preventDefault();
      event.stopPropagation();
      if (!_claimBtn(btn, mid, 'cornered', i)) return;
      let ok = false;
      try { ok = await SR3ETokenNudge.applyCornered(JSON.parse(btn.dataset.payload ?? '{}')); }
      catch (err) { console.error('SR3E | cornered failed', err); ui.notifications?.error(err.message); }
      if (ok) { btn.disabled = true; btn.textContent = '🧱 +2 TN applied'; } else _usedButtons.delete(`${mid}|cornered|${i}`);
    });
  });

  html.querySelectorAll('.sr-fd-dodge-btn').forEach((btn, i) => {
    if (!_checkBtn(btn, mid, 'fddodge', i)) return;
    try {
      if (!_isDecider(JSON.parse(btn.dataset.payload ?? '{}'))) {
        return _denyBtn(btn, 'Only the defender (or the GM) may make this Dodge Test.');
      }
    } catch { /* unreadable payload — leave the button alone */ }
    btn.addEventListener('click', async event => {
      event.preventDefault();
      event.stopPropagation();
      if (!_claimBtn(btn, mid, 'fddodge', i)) return;
      btn.dataset.face = btn.innerHTML;
      btn.textContent  = '⏳ Dodging…';
      await _runOrRevive(btn, mid, 'fddodge', i, () => SR3EActor.handleFullDefenseDodge(btn), 'sr-fd-dodge-btn');
    });
  });

  html.querySelectorAll('.sr-dodge-declare-btn').forEach((btn, i) => {
    if (!_checkBtn(btn, mid, 'dodgedeclare', i)) return;
    try {
      if (!_isDecider(JSON.parse(btn.dataset.payload ?? '{}'))) {
        return _denyBtn(btn, 'Only the defender (or the GM) declares this defence.');
      }
    } catch { /* unreadable payload — leave the button alone */ }
    btn.addEventListener('click', async event => {
      event.preventDefault();
      event.stopPropagation();
      if (!_claimBtn(btn, mid, 'dodgedeclare', i)) return;
      const payload = btn.dataset.payload;
      if (!payload) return;
      btn.disabled    = true;
      btn.textContent = '⏳ Declaring…';
      const _p = JSON.parse(payload);
      // Tell the table BEFORE the dialog opens. Declaring a defence involves a human
      // deciding how much pool to burn, which is exactly the interval the GM was
      // previously unable to distinguish from nobody having noticed the card.
      // ⚠ TODO 221: this claim is also the ONE-SHOT for the declaration itself. `sr3e.card.mark`
      // is append-only and GM-serialised, so the first claim stands and every later one comes
      // back `already` — from a second copy of the card, a second client, or a second
      // registration of this hook. `_usedButtons` knows only this module instance in this
      // browser; on Full Defense (no dialog to wait on) a second run announced the auto-commit,
      // spent the reserve and rolled the dodge again. Null = the GM could not be reached:
      // declare anyway — bookkeeping never blocks the action.
      const claimed = await _markActed(mid, 'defender',
        actorFrom(_payloadActorId(_p))?.name ?? 'Defender');
      if (claimed?.already) {
        btn.textContent = '✓ Defence already declared';
        return;
      }
      await SR3EActor.handleDodgeDeclare(_p);
    });

    // Come to the defender rather than waiting to be spotted. The attack is
    // already resolved and everything downstream is blocked on this answer, so a
    // button the defender has to notice in a scrolling chat log is the wrong
    // shape. Strictly the decider — a GM must not have every player's defence
    // decision thrust at them, though they can still click it as an override.
    try {
      const p = JSON.parse(btn.dataset.payload ?? '{}');
      if (_isTheDecider(p) && _claimAuto(`${mid}|dodgeauto|${i}`)) {
        // Deferred so the card finishes rendering first, and routed through the
        // button's own click so the _claimBtn guard still applies exactly once.
        setTimeout(() => { if (!btn.disabled) btn.click(); }, 0);
      }
    } catch { /* unreadable payload — the button still works manually */ }
  });

  html.querySelectorAll('.sr-dodge-roll-btn').forEach((btn, i) => {
    if (!_checkBtn(btn, mid, 'dodge', i)) return;
    try {
      if (!_isDecider(JSON.parse(btn.dataset.payload ?? '{}'))) {
        return _denyBtn(btn, 'Only the defender (or the GM) rolls this dodge.');
      }
    } catch { /* unreadable payload — leave the button alone */ }
    btn.addEventListener('click', async event => {
      event.preventDefault();
      event.stopPropagation();
      if (!_claimBtn(btn, mid, 'dodge', i)) return;
      const payload = btn.dataset.payload;
      if (!payload) return;
      btn.dataset.face = btn.innerHTML;
      btn.disabled    = true;
      btn.textContent = '\u23f3 Rolling\u2026';
      const p           = JSON.parse(payload);
      const targetActor = actorFrom(p.targetActorId);
      if (targetActor) await _runOrRevive(btn, mid, 'dodge', i, () => SR3EActor._rollDodge(targetActor, p.committedDodgeDice, p, event.shiftKey));
    });
  });

  // ── Two-corner cards (TODO 24) ─────────────────────────────────────────────────────
  //
  // ONE mechanism for all eight. Each side submits its OWN corner and the last submission
  // resolves, so the old race — whoever clicked the shared Roll! button first rolled BOTH
  // corners with their own client's values — is structurally impossible rather than gated.
  //
  // Nothing here knows field names. The cards name their inputs differently
  // (`sr-melee-atk-pool`, `sr-cc-atk-pool`, `sr-miji-int-dice`…), so a corner is marked up
  // with `data-corner-role` and `SR3EActor.readCornerEl` harvests whatever inputs it holds,
  // keyed by CSS class. That is what lets one block serve cards as unlike as melee and MIJI.
  //
  // ⚠ Resolvers are named, not passed: the markup carries `data-twocorner`, looked up here.
  // An unknown name is ignored rather than thrown, so a typo disables one card's resolution
  // instead of breaking every card in the chat log.
  const _RESOLVERS = {
    melee:       (btn, shift) => SR3EActor.handleMeleeRoll(btn, shift),
    astral:      (btn, shift) => SR3EActor.handleAstralRoll(btn, shift),
    contested:   (btn, shift) => SR3EActor.handleContestedRoll(btn, shift),
    cybercombat: (btn, shift) => SR3EActor.handleCybercombatRoll(btn, shift),
    miji:        (btn)        => game.sr3e.SR3EMIJI.handleMIJIRoll(btn),
    ost:         (btn)        => SR3EActor.handleOrthodoxSystemTestRoll(btn),
    occ:         (btn)        => SR3EActor.handleOrthodoxCybercombatRoll(btn),
    icia:        (btn)        => SR3EActor.handleOrthodoxICAttackRoll(btn),
  };

  html.querySelectorAll('[data-twocorner]').forEach(card => {
    const resolve = _RESOLVERS[card.dataset.twocorner];
    const acted   = _actedOn(message);
    const corners = [...card.querySelectorAll('[data-corner-role]')];
    if (!corners.length) return;

    const roles = corners.map(c => ({
      key:   c.dataset.cornerRole,
      label: c.dataset.cornerLabel || c.dataset.cornerRole,
    }));

    // Restore anything typed into MY corner but not yet submitted, then keep recording it.
    // Only my own corner: every other corner is locked below, so it has no edits of mine
    // to lose, and reapplying a draft there would overwrite what the card actually says.
    for (const c of corners) {
      const role = c.dataset.cornerRole;
      const key  = `${mid}|${role}`;
      if (acted[role]) { _cornerDrafts.delete(key); continue; }
      if (!_isDeciderId(c.dataset.cornerOwner)) continue;

      const fields = [...c.querySelectorAll('input, select, textarea')]
        .map(el => [el, [...el.classList].find(cl => cl.startsWith('sr-'))])
        .filter(([, cl]) => cl);

      const draft = _cornerDrafts.get(key);
      if (draft) for (const [el, cl] of fields) {
        if (!(cl in draft)) continue;
        if (el.type === 'checkbox') el.checked = draft[cl]; else el.value = draft[cl];
      }

      const save = () => _cornerDrafts.set(key, Object.fromEntries(
        fields.map(([el, cl]) => [cl, el.type === 'checkbox' ? el.checked : el.value])));
      for (const [el] of fields) {
        el.addEventListener('input',  save);
        el.addEventListener('change', save);
      }
    }

    // A corner's pool-source dropdown drives that corner's own dice field. After the draft
    // restore above, so a restored source does not clobber a hand-edited pool value.
    for (const c of corners) {
      const src  = c.querySelector('select[class*="-source"]');
      const pool = c.querySelector('input[class*="-pool"]');
      if (!src || !pool) continue;
      src.addEventListener('change', () => {
        pool.value = parseInt(src.value) || 1;
        pool.dispatchEvent(new Event('input', { bubbles: true }));   // record it as a draft
      });
    }

    // Lock every corner that is not yours — and your own once submitted. Read-only rather
    // than hidden: the shared view of the matchup is why these stayed single cards.
    for (const c of corners) {
      const mineHere = _isDeciderId(c.dataset.cornerOwner);
      if (mineHere && !acted[c.dataset.cornerRole]) continue;
      c.querySelectorAll('input, select, textarea').forEach(el => {
        // ⚠ THREE branches, not two. `readOnly` is ignored by <select> AND by checkboxes —
        // only `disabled` locks either. Adding a corner checkbox without this leaves it
        // editable by every spectator, and nothing on screen would say so. CLAUDE.md records
        // the select half of this trap; the checkbox half was found when Enhanced
        // Articulation's opt-in moved into the corner on 2026-08-21.
        if (el.tagName === 'SELECT' || el.type === 'checkbox') el.disabled = true;
        else el.readOnly = true;
        el.style.opacity = '0.55';
        el.title = mineHere ? 'Already submitted.' : 'Only this participant may edit their own corner.';
      });
    }

    card.querySelectorAll('.sr-corner-submit-btn').forEach((btn, i) => {
      const role    = btn.dataset.role;
      const ownerId = btn.dataset.owner;
      if (acted[role]) {
        btn.disabled    = true;
        btn.textContent = `✓ ${acted[role].label} submitted`;
        return;
      }
      if (!_isDeciderId(ownerId)) {
        return _denyBtn(btn, 'Only this participant (or the GM) submits their own corner.');
      }
      if (!_checkBtn(btn, mid, `csubmit-${role}`, i)) return;

      btn.addEventListener('click', async event => {
        event.preventDefault();
        event.stopPropagation();
        if (!_claimBtn(btn, mid, `csubmit-${role}`, i)) return;
        btn.disabled    = true;
        btn.textContent = '⏳ Submitting…';

        const data = SR3EActor.readCornerEl(card.querySelector(`[data-corner-role="${role}"]`));
        const name = actorFrom(ownerId)?.name ?? role;
        const res  = await _markActed(mid, role, name, data);

        // Resolve only if MY write completed the set. `card.mark` is append-only and
        // GM-serialised, so exactly one submission can observe the set becoming complete —
        // which is what stops two near-simultaneous clicks double-rolling.
        const led = res?.acted ?? {};
        if (res && !res.already && roles.every(r => led[r.key]) && resolve) {
          // Physical dice, cancelled: both corners stay in, so the GM's ⚔ Resolve now is what rolls it again.
          if (await resolve(btn, event.shiftKey) === false) ui.notifications.info('Not rolled, and no dice were spent. The GM can press ⚔ Resolve now to roll it.');
        }
      });
    });

    // GM override — an outstanding participant would otherwise stall the exchange for ever,
    // and unlike the dodge relay there is no blocking dialog here to time out. It submits
    // nothing: whoever has not answered falls through to the card's own defaults.
    card.querySelectorAll('.sr-corner-resolve-btn').forEach((btn, i) => {
      if (!game.user.isGM) return _denyBtn(btn, 'Only the GM can force a resolution.');
      if (!_checkBtn(btn, mid, 'cresolve', i)) return;
      btn.addEventListener('click', async event => {
        event.preventDefault();
        event.stopPropagation();
        if (!_claimBtn(btn, mid, 'cresolve', i)) return;
        btn.dataset.face = btn.innerHTML;
        btn.textContent  = '⏳ Resolving…';
        if (resolve) await _runOrRevive(btn, mid, 'cresolve', i, () => resolve(btn, event.shiftKey));
      });
    });

    _renderActedStrip(message, card, roles);
  });

  // F4 — an opposed roll waiting on explosions. GM-only: it settles with the dice as they stand,
  // the same AFK escape as ⚔ Resolve now on the two-corner cards.
  html.querySelectorAll('.sr-opposed-resolve-btn').forEach((btn, i) => {
    if (!game.user.isGM) return _denyBtn(btn, 'Only the GM can force a resolution.');
    if (!_checkBtn(btn, mid, 'oresolve', i)) return;
    btn.addEventListener('click', async event => {
      event.preventDefault();
      event.stopPropagation();
      if (!_claimBtn(btn, mid, 'oresolve', i)) return;
      btn.disabled    = true;
      btn.textContent = '⏳ Resolving…';
      await SR3EActor._settleOpposedSide({ messageId: mid, side: null }, null, { force: true });
    });
  });

  // MIJI test (electronic warfare) — roll both sides + apply degradation
  // (MIJI's roll button is gone - the two-corner block above handles it via
  //  data-twocorner="miji". TODO 24.)

  html.querySelectorAll('.sr-miji-degradation-btn').forEach((btn, i) => {
    if (!_checkBtn(btn, mid, 'mijideg', i)) return;
    const pl = _payload(btn);
    if (pl && !_mineId(pl.targetVehicleId)) return _denyBtn(btn, 'Only the target vehicle\'s owner (or the GM) can apply this degradation.');
    btn.addEventListener('click', async event => {
      event.preventDefault();
      event.stopPropagation();
      if (!_claimBtn(btn, mid, 'mijideg', i)) return;
      await game.sr3e.SR3EMIJI.applyDegradation(btn);
    });
  });

  // The Orthodox System Test / Cybercombat / IC Attack roll buttons are gone, along with
  // melee, astral, contested, Defragged cybercombat and MIJI. All eight two-corner cards
  // are now driven by the `[data-twocorner]` block above: each side submits its own corner
  // and the last submission resolves. (TODO 24.)

  html.querySelectorAll('.sr-icia-assign-btn').forEach((btn, i) => {
    if (!_checkBtn(btn, mid, 'iciaassign', i)) return;
    const pl = _payload(btn);
    if (pl && !_mineId(pl.deckerActorId)) return _denyBtn(btn, 'Only the decker\'s owner (or the GM) can assign this.');
    btn.addEventListener('click', async event => {
      event.preventDefault();
      event.stopPropagation();
      if (!_claimBtn(btn, mid, 'iciaassign', i)) return;
      await SR3EActor.handleOrthodoxICAssign(btn);
    });
  });

  // 🛡 Armor loses a point when damage gets through (SR3 p.222, TODO 388) — offered, never applied.
  html.querySelectorAll('.sr-armor-degrade-btn').forEach((btn, i) => {
    if (!_checkBtn(btn, mid, 'armordegrade', i)) return;
    const pl = _payload(btn);
    if (pl && !_mineId(pl.deckerActorId)) return _denyBtn(btn, 'Only the decker\'s owner (or the GM) can change their Armor utility.');
    btn.addEventListener('click', async event => {
      event.preventDefault();
      event.stopPropagation();
      if (!_claimBtn(btn, mid, 'armordegrade', i)) return;
      await SR3EActor.handleOrthodoxArmorDegrade(btn);
    });
  });

  // 🕸 Orthodox tar IC (TODO 372, SR3 p.228-230): the GM rolls the Tar Pit Test and undeploys the spent IC;
  // the decker (or GM) marks their program. All offered, none applied on its own.
  for (const [cls, gate, run] of [
    ['sr-tar-pit-btn',   () => game.user.isGM, btn => SR3ETarIC.rollPit(btn)],
    ['sr-tar-mark-btn',  pl => _mine(pl),      (_btn, pl) => SR3ETarIC.mark(pl)],
    ['sr-tar-spent-btn', () => game.user.isGM, (_btn, pl) => SR3ETarIC.undeploy(pl)],
    // 🎭 Orthodox maneuvers, simsense overload and the IC's monitor (TODO 403/405): recorded or rolled only on a click, by the
    // icon's owner (or the GM). A maneuver's bonus can be recorded by either icon's owner; the overload test is the decker's.
    ['sr-maneuver-btn',        pl => _mineAny(pl.holderActorId),        (_btn, pl) => SR3EOrthoCyber.record(pl)],
    ['sr-simsense-roll-btn',   pl => _isDeciderId(pl.deckerActorId),    (_btn, pl) => SR3EOrthoCyber.simsense(pl)],
    ['sr-simsense-btn',        pl => _mineId(pl.actorId),               (_btn, pl) => SR3EOrthoCyber.applyOverload(pl)],
    ['sr-icmonitor-btn',       pl => _mineId(pl.icActorId),             (_btn, pl) => SR3EOrthoCyber.assignICBoxes(pl)],
    // 🦠 Orthodox IC that is not killer IC (TODO 404): the IC's own tests are the GM's; what a result changes on a decker is that decker's
    // owner's (or the GM's) click.
    // TODO 441: the decker's own jack-out test under black IC (it rolls, so one user).
    ['sr-ortho-jackout-btn',   pl => _isDeciderId(pl.deckerActorId),    (_btn, pl) => SR3EOrthoAsist.jackOut(pl)],
    ['sr-orthoic-roll-btn',    () => game.user.isGM,                    (_btn, pl) => SR3EOrthoIC.rollShot(pl)],
    ['sr-orthoic-opt-btn',     () => game.user.isGM,                    (_btn, pl) => SR3EOrthoIC.rollShot(pl)],
    ['sr-orthoic-trap-btn',    () => game.user.isGM,                    (_btn, pl) => SR3EOrthoIC.springTrap(pl)],   // TODO 441 — Matrix pp.86-87
    ['sr-orthoic-cascade-btn', () => game.user.isGM,                    (_btn, pl) => SR3EOrthoIC.cascade(pl)],   // TODO 441 — Matrix p.85
    ['sr-orthoic-apply-btn',   pl => _mineId(pl.actorId),               (_btn, pl) => SR3EOrthoIC.apply(pl)],
    // 💣🧠 TODO 430: the decker resists a data bomb and takes the psychotropic Willpower Test (the decker's own roll); the cerebropathic shot and the
    // conditioning Edge/Flaw offer are the GM's. `deckerActorId` is passed explicitly: it is not one of `_payloadActorId`'s keys.
    ['sr-orthoic-cond-btn',    pl => (pl.test === 'bomb' || pl.test === 'will') ? _isDeciderId(pl.deckerActorId) : game.user.isGM, (_btn, pl) => SR3EOrthoIC.conditioning(pl)],
    // 🪱 TODO 441, worms (Matrix pp.92-94): the worm's own tests and what goes on a host are the GM's; a change to a decker is that
    // decker's owner's (or the GM's). `deckerActorId` is passed explicitly: it is not one of `_payloadActorId`'s keys.
    ['sr-worm-record-btn',       () => game.user.isGM,                  (_btn, pl) => SR3EOrthoWorms.record(pl)],
    ['sr-worm-infect-btn',       () => game.user.isGM,                  (_btn, pl) => SR3EOrthoWorms.tryDeck(pl)],
    ['sr-worm-host-btn',         () => game.user.isGM,                  (_btn, pl) => SR3EOrthoWorms.onHost(pl)],
    ['sr-worm-glitch-btn',       () => game.user.isGM,                  (_btn, pl) => SR3EOrthoWorms.glitch(pl)],
    ['sr-worm-drain-btn',        () => game.user.isGM,                  (_btn, pl) => SR3EOrthoWorms.drain(pl)],
    ['sr-worm-glitch-apply-btn', pl => _mineId(pl.deckerActorId),       (_btn, pl) => SR3EOrthoWorms.applyGlitch(pl)],
    ['sr-worm-clear-btn',        pl => _mineId(pl.deckerActorId),       (_btn, pl) => SR3EOrthoWorms.clear(pl)],
    // ⏻ TODO 441, host shutdown (Matrix p.112): the GM ends each Combat Turn, tells a decker who noticed, and dumps at the end.
    ['sr-shutdown-turn-btn',   () => game.user.isGM,                    (_btn, pl) => SR3EOrthoHost.advance(pl)],
    ['sr-shutdown-tell-btn',   () => game.user.isGM,                    (_btn, pl) => SR3EOrthoHost.tell(pl)],
    ['sr-shutdown-dump-btn',   () => game.user.isGM,                    (_btn, pl) => SR3EOrthoHost.dump(pl)],
    // ⚠ TODO 441: a security tally passed a trigger step — the GM's card offers the alert and the shutdown the step's text names.
    ['sr-sheaf-alert-btn',     () => game.user.isGM,                    (_btn, pl) => SR3EOrthoHost.setAlert(pl)],
    ['sr-sheaf-shutdown-btn',  () => game.user.isGM,                    (_btn, pl) => SR3EOrthoHost.startFromSheaf(pl)],
  ]) {
    html.querySelectorAll(`.${cls}`).forEach((btn, i) => {
      const pl = _payload(btn) ?? {};
      if (!gate(pl)) return _denyBtn(btn, 'Not yours to click.');
      if (!_checkBtn(btn, mid, cls, i)) return;
      btn.addEventListener('click', async event => {
        event.preventDefault();
        event.stopPropagation();
        if (!_claimBtn(btn, mid, cls, i)) return;
        await run(btn, pl);
      });
    });
  }

  // 🧱 A wall between a grenade and some targets fell (SR3 p.119, TODO 149). GM only: whether a map
  // wall falls is a judgement about a Barrier Rating the map does not carry. Cancelling hands it back.
  html.querySelectorAll('.sr-blast-wall-btn').forEach((btn, i) => {
    if (!game.user.isGM) return _denyBtn(btn, 'Only the GM decides whether the wall fell.');
    if (!_checkBtn(btn, mid, 'blastwall', i)) return;
    btn.addEventListener('click', async event => {
      event.preventDefault();
      event.stopPropagation();
      if (!_claimBtn(btn, mid, 'blastwall', i)) return;
      const done = await SR3EActor.handleBlastWallFell(_payload(btn) ?? {});
      if (done === false) {
        _usedButtons.delete(`${mid}|blastwall|${i}`);
        _reviveBtn(btn, mid);
      }
    });
  });

  // 🧱 Apply the Barrier Effect Table's answer to the map wall, or put a breached wall back (SR3 p.124, TODO 209).
  // GM only: offered by the card, written only when the GM clicks. A cancelled or refused write hands the button back.
  for (const [cls, key, run, why] of [
    ['.sr-wall-apply-btn',   'wallapply',   p => SR3EWallBarrier.apply(p),   'Only the GM changes a map wall.'],
    ['.sr-wall-restore-btn', 'wallrestore', p => SR3EWallBarrier.restore(p), 'Only the GM changes a map wall.'],
  ]) {
    html.querySelectorAll(cls).forEach((btn, i) => {
      if (!game.user.isGM) return _denyBtn(btn, why);
      if (!_checkBtn(btn, mid, key, i)) return;
      btn.addEventListener('click', async event => {
        event.preventDefault();
        event.stopPropagation();
        if (!_claimBtn(btn, mid, key, i)) return;
        if (await run(_payload(btn) ?? {}) === false) {
          _usedButtons.delete(`${mid}|${key}|${i}`);
          _reviveBtn(btn, mid);
        }
      });
    });
  }

  // 🔫 A weapon a called shot, a blast or a drop may have damaged (SR3 p.114, p.119, p.125; TODO 367). GM only —
  // the book has no rule for it; the dialog is the GM's to read and record. Cancelling hands the button back.
  html.querySelectorAll('.sr-weapon-damage-btn').forEach((btn, i) => {
    if (!game.user.isGM) return _denyBtn(btn, 'Only the GM rules on damage to a weapon.');
    if (!_checkBtn(btn, mid, 'weapondamage', i)) return;
    btn.addEventListener('click', async event => {
      event.preventDefault();
      event.stopPropagation();
      if (!_claimBtn(btn, mid, 'weapondamage', i)) return;
      if (await SR3EWeaponDamage.fromCard(btn) === false) {
        _usedButtons.delete(`${mid}|weapondamage|${i}`);
        _reviveBtn(btn, mid);
      }
    });
  });

  // 💣 A held grenade goes off (SR3 p.118, TODO 373): the GM's click, once. Who is caught is read now.
  html.querySelectorAll('.sr-detonate-btn').forEach((btn, i) => {
    if (!game.user.isGM) return _denyBtn(btn, 'Only the GM sets the grenade off.');
    if (!_checkBtn(btn, mid, 'detonate', i)) return;
    btn.addEventListener('click', async event => {
      event.preventDefault();
      event.stopPropagation();
      if (!_claimBtn(btn, mid, 'detonate', i)) return;
      btn.textContent = '⏳ Resolving…';
      await SR3EActor.detonateGrenade(_payload(btn) ?? {});
    });
  });

  // 💥 A grenade's NPCs resist in one go (TODO 249). GM only — the NPCs are the GM's — and once: the click is
  // claimed here, and the ⏳ step is recorded by the handler once the dialog is confirmed (cancel hands it back).
  html.querySelectorAll('.sr-blast-npc-btn').forEach((btn, i) => {
    if (!game.user.isGM) return _denyBtn(btn, 'Only the GM rolls the NPCs\' resistance.');
    if (_actedOn(message)[OpenSteps.key('sr-blast-npc-btn', i)]) { btn.disabled = true; return; }
    if (!_checkBtn(btn, mid, 'blastnpc', i)) return;
    btn.addEventListener('click', async event => {
      event.preventDefault();
      event.stopPropagation();
      if (!_claimBtn(btn, mid, 'blastnpc', i)) return;
      if (await SR3EActor.handleBlastBatch(mid, _payload(btn) ?? {}) === false) {
        _usedButtons.delete(`${mid}|blastnpc|${i}`);
        _reviveBtn(btn, mid);
      }
    });
  });

  // 💥 The NPC batch card's explosions — one click rolls the next wave for every NPC (TODO 249). GM only, and
  // each wave once, recorded on the message like any 💥 (`_claimExplosion`), so a reload cannot roll it twice.
  html.querySelectorAll('.sr-blast-batch-explode-btn').forEach(btn => {
    const wave = Number(btn.dataset.wave) || 0;
    if (!game.user.isGM) return _denyBtn(btn, 'Only the GM rolls the NPCs\' explosions.');
    if (!_checkBtn(btn, mid, 'blastbatchexplode', wave)) return;
    if (_explosionRolled(message, 'blastbatchexplode', wave)) return _spentExplodeBtn(btn);
    btn.addEventListener('click', async event => {
      event.preventDefault();
      event.stopPropagation();
      if (!_claimBtn(btn, mid, 'blastbatchexplode', wave)) return;
      btn.textContent = '⏳ Rolling…';
      if (!await _claimExplosion(mid, 'blastbatchexplode', wave)) return _spentExplodeBtn(btn);
      await SR3EActor.handleBlastBatchExplode(mid);
    });
  });

  // ☣ A gas cloud's resistance card (SR3 p.249-250, TODO 164): posts the toxin's soak card — Body, no armour.
  // Posts onward, so any owner of that character (or the GM): `_mineId`.
  html.querySelectorAll('.sr-gas-resist-btn').forEach((btn, i) => {
    if (!_checkBtn(btn, mid, 'gasresist', i)) return;
    const pl = _payload(btn);
    if (!pl) return;
    if (!_mineId(pl.actorId)) return _denyBtn(btn, 'Only this character\'s owner (or the GM) can resist for it.');
    btn.addEventListener('click', async event => {
      event.preventDefault();
      event.stopPropagation();
      if (!_claimBtn(btn, mid, 'gasresist', i)) return;
      if (await SR3EActor.handleGasResist(btn) === false) {
        _usedButtons.delete(`${mid}|gasresist|${i}`);
        _reviveBtn(btn, mid);
      }
    });
  });

  // ⚡ Flash-Pak: the GM ticks who was facing it (SR3 p.283, TODO 164). GM only — facing is a table fact.
  // Cancelling (or ticking no one) hands the button back.
  html.querySelectorAll('.sr-flash-btn').forEach((btn, i) => {
    if (!game.user.isGM) return _denyBtn(btn, 'Only the GM says who was facing the flash.');
    if (!_checkBtn(btn, mid, 'flashtick', i)) return;
    btn.addEventListener('click', async event => {
      event.preventDefault();
      event.stopPropagation();
      if (!_claimBtn(btn, mid, 'flashtick', i)) return;
      if (await SR3EActor.handleFlashTick(btn) === false) {
        _usedButtons.delete(`${mid}|flashtick|${i}`);
        _reviveBtn(btn, mid);
      } else await SR3EOpenSteps.mark(mid, OpenSteps.key('sr-flash-btn', i), 'Say who was facing the flash');
    });
  });

  // 🌬 Wind (SR3 p.283, TODO 164): the GM shortens or extends a cloud. Repeatable, so no one-shot guard;
  // the buttons are not shown to players at all.
  html.querySelectorAll('.sr-wind-row').forEach(row => { if (!game.user.isGM) row.remove(); });
  html.querySelectorAll('.sr-wind-btn').forEach(btn => {
    btn.addEventListener('click', async event => {
      event.preventDefault();
      event.stopPropagation();
      btn.disabled = true;
      try { await SR3EActor.shiftCloud(btn.dataset.regionId, btn.dataset.sceneId, Number(btn.dataset.delta)); }
      finally { btn.disabled = false; }
    });
  });

  // Armour type on the soak card: the other rating's TN goes in the box, which stays typed over by hand.
  html.querySelectorAll('.sr-soak-armor-type').forEach(sel => {
    sel.addEventListener('change', () => {
      const tn = sel.closest('.sr-soak-card')?.querySelector('.sr-soak-tn');
      if (tn && sel.selectedOptions[0]?.dataset.tn) tn.value = sel.selectedOptions[0].dataset.tn;
    });
  });

  // Roll Soak button on soak card (also handles spell-resist soak via same handler)
  html.querySelectorAll('.sr-soak-roll-btn').forEach((btn, i) => {
    if (!_checkBtn(btn, mid, 'soakroll', i)) return;
    try {
      if (!_isDecider(JSON.parse(btn.dataset.payload ?? '{}'))) {
        return _denyBtn(btn, 'Only the target (or the GM) rolls this soak.');
      }
    } catch { /* unreadable payload — leave the button alone */ }
    btn.addEventListener('click', async event => {
      event.preventDefault();
      event.stopPropagation();
      if (!_claimBtn(btn, mid, 'soakroll', i)) return;
      const _sp = _payload(btn);
      const acted = () => _markActed(mid, 'soaker',
        actorFrom(_payloadActorId(_sp ?? {}))?.name ?? 'Target');
      const physical = event.shiftKey;   // physical dice are asked for in a window that can be cancelled
      if (!physical) await acted();
      const rolled = await _runOrRevive(btn, mid, 'soakroll', i, () => SR3EActor.handleSoakRollClick(btn, physical), 'sr-soak-roll-btn');
      if (physical && rolled) await acted();
    });
  });

  // 📣 Reveal on the GM's secret detection card (p.182, TODO 230) — claimed only once something was posted.
  html.querySelectorAll('.sr-detect-reveal-btn').forEach((btn, i) => {
    if (!_checkBtn(btn, mid, 'detectreveal', i)) return;
    if (!game.user.isGM) return _denyBtn(btn, 'Only the GM reveals what a detection spell learns.');
    btn.addEventListener('click', async event => {
      event.preventDefault();
      event.stopPropagation();
      if (btn.disabled) return;
      btn.disabled = true;
      const { SR3EDetection } = await import('./SR3EDetection.js');
      if (await SR3EDetection.promptReveal(JSON.parse(btn.dataset.payload))) _claimBtn(btn, mid, 'detectreveal', i);
      else btn.disabled = false;
    });
  });

  // Spell resist button — posts the editable Resist-Spell card (Willpower/Body, TN = Force)
  html.querySelectorAll('.sr-spell-soak-btn').forEach((btn, i) => {
    if (!_checkBtn(btn, mid, 'spellsoak', i)) return;
    const pl = _payload(btn);
    if (pl && !_mine(pl)) return _denyBtn(btn, 'Only the target\'s owner (or the GM) can open this resistance card.');
    btn.addEventListener('click', async event => {
      event.preventDefault();
      event.stopPropagation();
      if (!_claimBtn(btn, mid, 'spellsoak', i)) return;
      const p = JSON.parse(btn.dataset.payload);
      btn.disabled    = true;
      btn.textContent = '⏳ Preparing…';
      await SR3EActor.postSpellSoakCard(p.targetActorId, p);
    });
  });

  // Roll-to-Resist on a spell-resist card — opposed roll (net vs caster stages damage, no soak)
  html.querySelectorAll('.sr-spell-resist-roll-btn').forEach((btn, i) => {
    if (!_checkBtn(btn, mid, 'spellresistroll', i)) return;
    const pl = _payload(btn);
    if (pl && !_isDecider(pl)) return _denyBtn(btn, 'Only the target (or the GM) rolls this resistance.');
    btn.addEventListener('click', async event => {
      event.preventDefault();
      event.stopPropagation();
      if (!_claimBtn(btn, mid, 'spellresistroll', i)) return;
      await SR3EActor.handleSpellResistRoll(btn, event.shiftKey);
    });
  });

  // Place Ward button — aims with the AoE cursor helper, creates the ward Actor + Token
  html.querySelectorAll('.sr3e-place-ward-btn').forEach((btn, i) => {
    if (!_checkBtn(btn, mid, 'placeward', i)) return;
    const pl = _payload(btn);
    if (pl && !_mineId(pl.casterActorId)) return _denyBtn(btn, 'Only the caster\'s owner (or the GM) can place this ward.');
    btn.addEventListener('click', async event => {
      event.preventDefault();
      event.stopPropagation();
      if (!_claimBtn(btn, mid, 'placeward', i)) return;
      const p = JSON.parse(btn.dataset.payload);
      btn.disabled    = true;
      btn.textContent = '⏳ Placing…';
      await SR3EWard.confirmPlaceWard(p);
    });
  });

  // Ward Resists button — rolls the ward's own Force-dice soak
  html.querySelectorAll('.sr3e-ward-resist-btn').forEach((btn, i) => {
    if (!_checkBtn(btn, mid, 'wardresist', i)) return;
    const pl = _payload(btn);
    if (pl && !_isDeciderId(pl.wardActorId)) return _denyBtn(btn, 'Only the ward\'s owner (or the GM) rolls its resistance.');
    btn.addEventListener('click', async event => {
      event.preventDefault();
      event.stopPropagation();
      if (!_claimBtn(btn, mid, 'wardresist', i)) return;
      await SR3EWard.handleWardResistClick(btn);
    });
  });

  // A spell cast at a bonded focus (SR3 p.176, TODO 423): the focus resists with its Force; the Force loss is applied by hand.
  html.querySelectorAll('.sr3e-focus-resist-btn').forEach((btn, i) => {
    if (!_checkBtn(btn, mid, 'focusresist', i)) return;
    const pl = _payload(btn);
    if (pl && !_isDeciderId(pl.focusOwnerRef)) return _denyBtn(btn, 'Only the focus\'s bonder (or the GM) rolls its resistance.');
    btn.addEventListener('click', async event => {
      event.preventDefault();
      event.stopPropagation();
      if (!_claimBtn(btn, mid, 'focusresist', i)) return;
      await SR3EFoci.handleResistClick(btn);
    });
  });
  html.querySelectorAll('.sr3e-focus-strike-btn').forEach((btn, i) => {
    if (!_checkBtn(btn, mid, 'focusstrike', i)) return;
    const pl = _payload(btn);
    if (pl && !_mineId(pl.ownerRef)) return _denyBtn(btn, 'Only the focus\'s bonder (or the GM) applies the Force loss.');
    btn.addEventListener('click', async event => {
      event.preventDefault();
      event.stopPropagation();
      if (!_claimBtn(btn, mid, 'focusstrike', i)) return;
      await SR3EFoci.handleStrikeClick(btn);
    });
  });

  // Confirm Summoning button — creates the spirit actor
  html.querySelectorAll('.sr-summon-confirm-btn').forEach((btn, i) => {
    if (!_checkBtn(btn, mid, 'summon', i)) return;
    const pl = _payload(btn);
    if (pl && !_mineId(pl.conjurerActorId)) return _denyBtn(btn, 'Only the conjurer\'s owner (or the GM) can confirm this summoning.');
    btn.addEventListener('click', async event => {
      event.preventDefault();
      event.stopPropagation();
      if (!_claimBtn(btn, mid, 'summon', i)) return;
      const p = JSON.parse(btn.dataset.payload);
      btn.disabled    = true;
      btn.textContent = '⏳ Summoning…';
      await SR3ESpiritSummoning.confirmSummoning(p);
    });
  });

  // Cancel the services of spirits left behind in another domain (SR3 p.184, TODO 371)
  html.querySelectorAll('.sr-domain-cancel-btn').forEach((btn, i) => {
    if (!_checkBtn(btn, mid, 'domaincancel', i)) return;
    const pl = _payload(btn);
    if (pl && !_mine(pl)) return _denyBtn(btn, 'Only the shaman\'s owner (or the GM) can cancel these services.');
    btn.addEventListener('click', async event => {
      event.preventDefault();
      event.stopPropagation();
      if (!_claimBtn(btn, mid, 'domaincancel', i)) return;
      await SR3EAstralDomains.cancelServices(JSON.parse(btn.dataset.payload));
    });
  });

  // ⚔ Astral combat against a ward or a focus (SR3 p.176, TODO 428): the destruction test is the attacker's own roll; the backlash is the attacker's (or the GM's) to take.
  [['sr-object-destroy-btn', 'objdestroy', p => _isDecider(p), 'Only the attacker\'s player (or the GM) rolls this.', p => SR3EWard.rollDestroy(p)],
    ['sr-object-backlash-btn', 'objbacklash', p => _mineId(p.attackerRef), 'Only the attacker\'s owner (or the GM) takes this.', p => SR3EWard.applyBacklash(p)]].forEach(([cls, key, ok, why, run]) => {
    html.querySelectorAll(`.${cls}`).forEach((btn, i) => {
      if (!_checkBtn(btn, mid, key, i)) return;
      const p = _payload(btn);
      if (!p || !ok(p)) return _denyBtn(btn, why);
      btn.addEventListener('click', async event => {
        event.preventDefault();
        event.stopPropagation();
        if (!_claimBtn(btn, mid, key, i)) return;
        await run(JSON.parse(btn.dataset.payload));
      });
    });
  });

  // 🍀 Re-roll an Open Test's lowest dice with Karma Pool (SR3 p.246, TODO 232) — only the roller's player (or the GM).
  html.querySelectorAll('.sr-opentest-reroll-btn').forEach((btn, i) => {
    if (!_checkBtn(btn, mid, 'otreroll', i)) return;
    const p = _payload(btn);
    if (!_isDecider(p)) return _denyBtn(btn, 'Only this character\'s player (or the GM) spends their Karma Pool.');
    btn.addEventListener('click', async event => {
      event.preventDefault();
      event.stopPropagation();
      if (!_claimBtn(btn, mid, 'otreroll', i)) return;
      await SR3EOpenTest.reroll(JSON.parse(btn.dataset.payload), btn.closest('.sr-roll-card')?.querySelector('.sr-ot-k')?.value);
    });
  });

  // 🔌 The Willpower (10) Test to project while jacked in (MitS p.31, TODO 426) — only the player rolls it.
  html.querySelectorAll('.sr-jacked-project-btn').forEach((btn, i) => {
    if (!_checkBtn(btn, mid, 'jackedproj', i)) return;
    const p = _payload(btn);
    if (!_isDecider(p)) return _denyBtn(btn, 'Only this character\'s player (or the GM) rolls the test.');
    btn.addEventListener('click', async event => {
      event.preventDefault();
      event.stopPropagation();
      if (!_claimBtn(btn, mid, 'jackedproj', i)) return;
      await SR3EAstralDomains.rollJackedProjection(JSON.parse(btn.dataset.payload));
    });
  });

  // 🌀 Control of a spirit changes hands (SR3 p.189, TODO 425) — the challenger's or the old master's owner, or the GM, clicks it.
  html.querySelectorAll('.sr-control-take-btn').forEach((btn, i) => {
    if (!_checkBtn(btn, mid, 'ctltake', i)) return;
    const pl = _payload(btn);
    if (pl && !_mineAny(pl.challengerRef, pl.controllerRef)) return _denyBtn(btn, 'Only the two magicians\' owners (or the GM) hand a spirit over.');
    btn.addEventListener('click', async event => {
      event.preventDefault();
      event.stopPropagation();
      if (!_claimBtn(btn, mid, 'ctltake', i)) return;
      await SR3EControl.takeControl(JSON.parse(btn.dataset.payload));
    });
  });

  // ✦ Quickening paid and ✦ Invoking (MitS pp.75-78, TODO 379) — the actor's own choice.
  [['sr-quicken-pay-btn', 'quickenpay', p => SR3EMetamagic.pay(p)], ['sr-invoke-btn', 'invoke', p => SR3EMetamagic.invoke(p)],
    ['sr-rebound-btn', 'rebound', p => SR3EMetamagic.rebound(p)],
    // 🫥 Possessing (MitS pp.76-77, TODO 393) — taking the body, leaving it, and the Stun held for the host.
    ['sr-possess-take-btn', 'possesstake', (p, b) => SR3EPossession.take(p, b)], ['sr-possess-end-btn', 'possessend', p => SR3EPossession.end(p)],
    ['sr-possess-stun-btn', 'possessstun', p => SR3EPossession.applyStun(p)],
    // 🩸 Sacrificing (MitS pp.133-134) and 🖋 tattoo quickening (p.78, TODO 394).
    ['sr-sacrifice-btn', 'sacrifice', p => SR3EMetamagic.sacrificeDrain(p)],
    ['sr-center-power-btn', 'centerpower', p => SR3EMetamagic.centerPowerDrain(p)], ['sr-power-drain-btn', 'powerdrain', p => SR3EMetamagic.powerDrainNow(p)],
    ['sr-pierce-btn', 'pierce', p => SR3EMetamagic.openPierce(actorFrom(p.actorId))]].forEach(([cls, key, run]) => {
    html.querySelectorAll(`.${cls}`).forEach((btn, i) => {
      if (!_checkBtn(btn, mid, key, i)) return;
      const pl = _payload(btn);
      // A rebound belongs to the reflector, who is not the payload's `actorId`.
      if (pl && !(pl.reflectorActorId ? _isDeciderId(pl.reflectorActorId) : _isDecider(pl))) return _denyBtn(btn, 'Only the caster (or the GM) can do this.');
      btn.addEventListener('click', async event => {
        event.preventDefault();
        event.stopPropagation();
        if (!_claimBtn(btn, mid, key, i)) return;
        await run(JSON.parse(btn.dataset.payload), btn);
      });
    });
  });

  // 🐛 Insect spirits (MitS pp.128-132, TODO 312): the host's death and a spirit going free are the GM's to click.
  html.querySelectorAll('.sr-insect-btn').forEach((btn, i) => {
    if (!_checkBtn(btn, mid, 'insectbtn', i)) return;
    if (!game.user.isGM) return _denyBtn(btn, 'The GM decides this.');
    btn.addEventListener('click', async event => {
      event.preventDefault();
      event.stopPropagation();
      if (!_claimBtn(btn, mid, 'insectbtn', i)) return;
      await SR3EInsectHive.press(JSON.parse(btn.dataset.payload));
    });
  });

  // 🌀 A free spirit spends the Good Karma it was given (MitS p.116, TODO 219): the GM's to click.
  html.querySelectorAll('.sr-spiritkarma-btn').forEach((btn, i) => {
    if (!_checkBtn(btn, mid, 'spiritkarma', i)) return;
    if (!game.user.isGM) return _denyBtn(btn, 'The GM spends a free spirit\'s Good Karma.');
    btn.addEventListener('click', async event => {
      event.preventDefault();
      event.stopPropagation();
      if (!_claimBtn(btn, mid, 'spiritkarma', i)) return;
      await SR3ESpiritKarma.press(JSON.parse(btn.dataset.payload));
    });
  });

  // 📖 Charge the Karma for a spell just studied (SR3 p.180, TODO 382) — the learner's choice.
  html.querySelectorAll('.sr-learnspell-btn').forEach((btn, i) => {
    if (!_checkBtn(btn, mid, 'learnspell', i)) return;
    const pl = _payload(btn);
    if (pl && !_mine(pl)) return _denyBtn(btn, 'Only the student\'s owner (or the GM) can learn this spell.');
    btn.addEventListener('click', async event => {
      event.preventDefault();
      event.stopPropagation();
      if (!_claimBtn(btn, mid, 'learnspell', i)) return;
      const p = JSON.parse(btn.dataset.payload);
      const actor = actorFrom(p.actorId);
      // Refused for Karma: give the button back, so it works once the Karma is there.
      if (!actor || !(await SR3ESpellLearning.apply(actor, p))) {
        _usedButtons.delete(`${mid}|learnspell|${i}`);
        _reviveBtn(btn, mid);
      }
    });
  });

  // ⏳ A Permanent spell's successes on time (SR3 p.178, TODO 382) — the caster's choice.
  html.querySelectorAll('.sr-setaside-btn').forEach((btn, i) => {
    if (!_checkBtn(btn, mid, 'setaside', i)) return;
    const pl = _payload(btn);
    if (pl && !_mine(pl)) return _denyBtn(btn, 'Only the caster\'s owner (or the GM) can split these successes.');
    btn.addEventListener('click', async event => {
      event.preventDefault();
      event.stopPropagation();
      if (!_claimBtn(btn, mid, 'setaside', i)) return;
      if (!(await SR3EActor.handleSetAside(JSON.parse(btn.dataset.payload)))) {
        _usedButtons.delete(`${mid}|setaside|${i}`);
        _reviveBtn(btn, mid);
      }
    });
  });

  // Drain button — posts drain resist card for the caster
  html.querySelectorAll('.sr-drain-btn').forEach((btn, i) => {
    if (!_checkBtn(btn, mid, 'drain', i)) return;
    const pl = _payload(btn);
    if (pl && !_mine(pl)) return _denyBtn(btn, 'Only the caster\'s owner (or the GM) can open this drain card.');
    btn.addEventListener('click', async event => {
      event.preventDefault();
      event.stopPropagation();
      if (!_claimBtn(btn, mid, 'drain', i)) return;
      const p = JSON.parse(btn.dataset.payload);
      btn.disabled    = true;
      btn.textContent = '⏳ Preparing…';
      await SR3EActor.postDrainCard(p.actorId, p);
    });
  });

  // 🔒 Sustain — start holding the spell just cast (SR3 p.178). The caster's choice, so theirs to click.
  html.querySelectorAll('.sr-sustain-btn').forEach((btn, i) => {
    if (!_checkBtn(btn, mid, 'sustain', i)) return;
    const pl = _payload(btn);
    if (pl && !_mine(pl)) return _denyBtn(btn, 'Only the caster\'s owner (or the GM) can sustain this spell.');
    btn.addEventListener('click', async event => {
      event.preventDefault();
      event.stopPropagation();
      if (!_claimBtn(btn, mid, 'sustain', i)) return;
      const actor = actorFrom(pl?.actorId);
      if (!actor) return;
      await actor.sustainSpell({ name: pl.name, force: pl.force, spellItemId: pl.spellItemId, target: pl.target, castCentering: pl.castCentering, focus: pl.focus });
      btn.textContent = `🔒 Sustaining ${pl.name}`;
    });
  });

  // 🎲 Keep — the Sorcery Test after taking damage while sustaining (SR3 p.178). It rolls.
  html.querySelectorAll('.sr-sustain-check-btn').forEach((btn, i) => {
    if (!_checkBtn(btn, mid, 'sustaincheck', i)) return;
    const pl = _payload(btn);
    if (pl && !_isDecider(pl)) return _denyBtn(btn, 'Only the caster (or the GM) rolls this test.');
    btn.addEventListener('click', async event => {
      event.preventDefault();
      event.stopPropagation();
      if (!_claimBtn(btn, mid, 'sustaincheck', i)) return;
      btn.textContent = '⏳ Rolling…';
      await SR3EActor.rollSustainCheck(pl);
    });
  });

  // Roll Drain button on drain card
  html.querySelectorAll('.sr-drain-roll-btn').forEach((btn, i) => {
    if (!_checkBtn(btn, mid, 'drainroll', i)) return;
    const pl = _payload(btn);
    if (pl && !_isDecider(pl)) return _denyBtn(btn, 'Only the caster (or the GM) rolls this drain.');
    btn.addEventListener('click', async event => {
      event.preventDefault();
      event.stopPropagation();
      if (!_claimBtn(btn, mid, 'drainroll', i)) return;
      await _runOrRevive(btn, mid, 'drainroll', i, () => SR3EActor.handleDrainRollClick(btn, event.shiftKey), 'sr-drain-roll-btn');
    });
  });

  // The Spell Defense DECLARATION card is gone — declaring is now a per-mage dialog on
  // that mage's own client (SR3EActor.promptSpellDefenseFor, via the
  // 'sr3e.spelldefense.declare' query), so there are no commit/skip buttons to wire and
  // no card for one player to answer on another's behalf. The phase card below, which
  // ROLLS an already-declared defense, is unaffected.

  // Spell Defense roll button — on the spell defense phase card
  html.querySelectorAll('.sr-spell-defense-btn').forEach((btn, i) => {
    if (!_checkBtn(btn, mid, 'spelldef', i)) return;
    const pl = _payload(btn);
    if (pl && !_isDeciderId(pl.defenderActorId)) return _denyBtn(btn, 'Only the defender (or the GM) rolls their Spell Defense.');
    btn.addEventListener('click', async event => {
      event.preventDefault();
      event.stopPropagation();
      if (!_claimBtn(btn, mid, 'spelldef', i)) return;
      await _runOrRevive(btn, mid, 'spelldef', i, () => SR3EActor.handleSpellDefenseRoll(btn, event.shiftKey));
    });
  });

  // Proceed to Resist Spell — skips remaining defense rolls
  html.querySelectorAll('.sr-spell-defense-proceed-btn').forEach((btn, i) => {
    if (!_checkBtn(btn, mid, 'spelldefproceed', i)) return;
    const pl = _payload(btn);
    if (pl && !_mineId(pl.sc?.attackerActorId)) return _denyBtn(btn, 'Only the caster (or the GM) can skip the remaining defenses.');
    btn.addEventListener('click', async event => {
      event.preventDefault();
      event.stopPropagation();
      if (!_claimBtn(btn, mid, 'spelldefproceed', i)) return;
      await SR3EActor.handleSpellDefenseProceed(btn);
    });
  });

  // (Astral's Roll! button is gone — the two-corner block above handles it via
  //  data-twocorner="astral". TODO 24.)

  // Astral soak button — posts astral resist card (INT dice, TN = winner's CHA)
  html.querySelectorAll('.sr-astral-soak-btn').forEach((btn, i) => {
    if (!_checkBtn(btn, mid, 'astralsoak', i)) return;
    const pl = _payload(btn);
    if (pl && !_mine(pl)) return _denyBtn(btn, 'Only the target\'s owner (or the GM) can open this astral resistance card.');
    btn.addEventListener('click', async event => {
      event.preventDefault();
      event.stopPropagation();
      if (!_claimBtn(btn, mid, 'astralsoak', i)) return;
      const p = JSON.parse(btn.dataset.payload);
      btn.disabled    = true;
      btn.textContent = '⏳ Preparing…';
      await SR3EActor.postAstralSoakCard(p.actorId, p);
    });
  });

  // Roll to Resist (Astral) button on astral soak card
  html.querySelectorAll('.sr-astral-soak-roll-btn').forEach((btn, i) => {
    if (!_checkBtn(btn, mid, 'astralsoakroll', i)) return;
    const pl = _payload(btn);
    if (pl && !_isDecider(pl)) return _denyBtn(btn, 'Only the target (or the GM) rolls this astral resistance.');
    btn.addEventListener('click', async event => {
      event.preventDefault();
      event.stopPropagation();
      if (!_claimBtn(btn, mid, 'astralsoakroll', i)) return;
      await _runOrRevive(btn, mid, 'astralsoakroll', i, () => SR3EActor.handleAstralSoakRoll(btn, event.shiftKey), 'sr-astral-soak-roll-btn');
    });
  });

  // Aura Reading complementary roll button on assensing result card
  html.querySelectorAll('.sr-aura-reading-btn').forEach((btn, i) => {
    if (!_checkBtn(btn, mid, 'aurareading', i)) return;
    const pl = _payload(btn);
    if (pl && !_isDecider(pl)) return _denyBtn(btn, 'Only this actor\'s owner (or the GM) rolls this aura reading.');
    btn.addEventListener('click', async event => {
      event.preventDefault();
      event.stopPropagation();
      if (!_claimBtn(btn, mid, 'aurareading', i)) return;
      btn.dataset.face = btn.innerHTML;
      btn.textContent  = '⏳ Rolling…';
      await _runOrRevive(btn, mid, 'aurareading', i, () => SR3EActor.handleAuraReadingClick(btn, event.shiftKey));
    });
  });

  // (Contested's roll button is gone — the two-corner block above handles it via
  //  data-twocorner="contested". TODO 24.)
  // Ramming — vehicle soak button (body + control pool vs TN power)
  html.querySelectorAll('.sr-ram-vehicle-soak-btn').forEach((btn, i) => {
    if (!_checkBtn(btn, mid, 'ramvehicle', i)) return;
    const pl = _payload(btn);
    if (pl && !_isDecider(pl)) return _denyBtn(btn, 'Only the vehicle\'s owner (or the GM) rolls this soak.');
    btn.addEventListener('click', async event => {
      event.preventDefault();
      event.stopPropagation();
      if (!_claimBtn(btn, mid, 'ramvehicle', i)) return;
      await SR3EActor.handleRamVehicleSoak(btn, event.shiftKey);
    });
  });

  /* Drug cards (TODO 124) — the healing cards' gates, for the same reasons: the 🎲 belongs to the
   * one user who makes that test (`_isDeciderId`); the consequence buttons change the character's
   * record, Body or wounds, so any owner of the character (or the GM) may press them (`_mineId`). */
  SR3EDrugs.wireCard(message, html);
  // Quick Draw cleared (TODO 47): 🎯 fires the drawn gun — a roll, so the one decider.
  html.querySelectorAll('.sr-quickdraw-fire-btn').forEach((btn, i) => {
    if (!_checkBtn(btn, mid, 'qdfire', i)) return;
    const pl = _payload(btn);
    if (!pl) return;
    if (!_isDeciderId(pl.actorId)) return _denyBtn(btn, 'Only the person who drew it (or the GM) fires it.');
    btn.addEventListener('click', async event => {
      event.preventDefault();
      event.stopPropagation();
      if (!_claimBtn(btn, mid, 'qdfire', i)) return;
      await actorFrom(pl.actorId)?.items.get(pl.itemId)?.rollWeapon({ quickDrawn: true });
    });
  });
  // ⚙ Stress Test (TODO 109) — an ordinary Success Test; the GM or the owner rolls it.
  html.querySelectorAll('.sr-stress-roll-btn').forEach((btn, i) => {
    if (!_checkBtn(btn, mid, 'stressroll', i)) return;
    const pl = _payload(btn);
    if (!pl) return;
    if (!_isDeciderId(pl.actorId)) return _denyBtn(btn, 'Only this character\'s player (or the GM) rolls it.');
    btn.addEventListener('click', async event => {
      event.preventDefault();
      event.stopPropagation();
      if (!_claimBtn(btn, mid, 'stressroll', i)) return;
      await SR3EStress.roll(pl);
    });
  });
  // ⚙ Apply Stress to the implant a wound effect named (TODO 129, M&M p.127).
  // ⚠ GM-only, like ⚙ Apply Stress itself — it opens the dialog with "what took it" filled in,
  //   and still rolls the 1D6 ÷ 2 and the Stress Test rather than applying anything.
  html.querySelectorAll('.sr-stress-apply-btn').forEach((btn, i) => {
    if (!_checkBtn(btn, mid, 'stressapply', i)) return;
    const pl = _payload(btn);
    if (!pl) return;
    if (!game.user.isGM) return _denyBtn(btn, 'Only the GM applies Stress.');
    btn.addEventListener('click', async event => {
      event.preventDefault();
      event.stopPropagation();
      if (!_claimBtn(btn, mid, 'stressapply', i)) return;
      const actor = actorFrom(pl.actorId);
      if (actor) await _runOrRevive(btn, mid, 'stressapply', i, () => SR3EStress.open(actor, { target: pl.target }));
    });
  });
  // 🛒 Buying gear · TODO 82 (SR3 pp.272-273). 🤝 and 💴 belong to the buyer (or the GM);
  // 💴 is the only one that writes anything, and it confirms first.
  // ⚠ Both clicks are recorded ON THE MESSAGE (`Purchasing.CARD_ROLES`): the in-memory guard is per browser, so
  //   the GM's tab showed a card live after the player had haggled or paid. A haggle retires the card's 💴.
  const buySpent = Purchasing.cardButtons(_actedOn(message));
  const spendBuyBtn = (btn, why) => { btn.disabled = true; btn.title = why; };
  const buyClaim = (role, label) => async () => !(await _markActed(mid, role, label))?.already;
  html.querySelectorAll('.sr-buy-negotiate-btn').forEach((btn, i) => {
    if (buySpent.negotiate) return spendBuyBtn(btn, buySpent.negotiate);
    if (!_checkBtn(btn, mid, 'buyneg', i)) return;
    const pl = _payload(btn);
    if (!pl) return;
    if (!_isDeciderId(pl.buyerId)) return _denyBtn(btn, 'Only the buyer (or the GM) haggles.');
    btn.addEventListener('click', async event => {
      event.preventDefault();
      event.stopPropagation();
      if (!_claimBtn(btn, mid, 'buyneg', i)) return;
      const done = await SR3EPurchase.negotiate(pl, { claim: buyClaim(Purchasing.CARD_ROLES.negotiate, 'haggled') });
      if (done === false && !Purchasing.cardButtons(_actedOn(game.messages.get(mid))).negotiate) {
        _usedButtons.delete(`${mid}|buyneg|${i}`);   // cancelled — the haggle is still there to be had
        _reviveBtn(btn, mid);
      }
    });
  });
  html.querySelectorAll('.sr-buy-pay-btn').forEach((btn, i) => {
    if (buySpent.pay) return spendBuyBtn(btn, buySpent.pay);
    if (!_checkBtn(btn, mid, 'buypay', i)) return;
    const pl = _payload(btn);
    if (!pl) return;
    if (!_mineId(pl.buyerId)) return _denyBtn(btn, 'Only the buyer (or the GM) pays.');
    btn.addEventListener('click', async event => {
      event.preventDefault();
      event.stopPropagation();
      if (!_claimBtn(btn, mid, 'buypay', i)) return;
      // Posted in session through a contact: 📝 Place order — nothing paid until the GM's 📦 Deliver (TODO 288).
      const done = pl.order
        ? await SR3EOrders.placeOrder(pl, { claim: buyClaim(Purchasing.CARD_ROLES.pay, 'ordered') })
        : await SR3EPurchase.pay(pl, { claim: buyClaim(Purchasing.CARD_ROLES.pay, 'paid') });
      if (done === false && !Purchasing.cardButtons(_actedOn(game.messages.get(mid))).pay) {
        _usedButtons.delete(`${mid}|buypay|${i}`);   // the confirm was cancelled — still payable
        _reviveBtn(btn, mid);
      }
    });
  });
  // ✦ Initiation test results · TODO 381. Recording and paying belong to the character; one claim each.
  [['sr-init-record-btn', 'initrecord', 'init:record', 'recorded', pl => SR3EInitiationTests.record(pl)],
   ['sr-init-pay-btn',    'initpay',    'init:pay',    'paid',     pl => SR3EInitiationTests.pay(pl)]].forEach(([cls, key, role, label, run]) => {
    html.querySelectorAll(`.${cls}`).forEach((btn, i) => {
      if (_actedOn(message)?.[role]) return spendBuyBtn(btn, `Already ${label}.`);
      if (!_checkBtn(btn, mid, key, i)) return;
      const pl = _payload(btn);
      if (!pl) return;
      if (!_mineId(pl.actorId)) return _denyBtn(btn, 'Only this character’s owner (or the GM) can do this.');
      btn.addEventListener('click', async event => {
        event.preventDefault();
        event.stopPropagation();
        if (!_claimBtn(btn, mid, key, i)) return;
        if ((await _markActed(mid, role, label))?.already) return;
        await run(pl);
      });
    });
  });

  // 🕯 Ritual sorcery · TODO 369 (MitS pp.36-38). The step, a leaver and each member's Drain belong to whoever the payload names.
  html.querySelectorAll('.sr-ritual-btn').forEach((btn, i) => {
    if (!_checkBtn(btn, mid, 'ritual', i)) return;
    const pl = _payload(btn);
    if (!pl) return;
    if (!_mineId(pl.who)) return _denyBtn(btn, 'Only this character’s owner (or the GM) can do this.');
    btn.addEventListener('click', async event => {
      event.preventDefault();
      event.stopPropagation();
      if (!_claimBtn(btn, mid, 'ritual', i)) return;
      await _runOrRevive(btn, mid, 'ritual', i, () => SR3ERitual[pl.action]?.(pl));   // a cancelled window did nothing: press it again
    });
  });

  // 🌀 Conjuring in time · TODO 421 (SR3 pp.186-187). A call's idle services, an uncontrolled elemental's test and its removal belong to the master.
  html.querySelectorAll('.sr-conj-btn').forEach((btn, i) => {
    if (!_checkBtn(btn, mid, 'conj', i)) return;
    const pl = _payload(btn);
    if (!pl) return;
    if (!_mineId(pl.who)) return _denyBtn(btn, 'Only the master’s owner (or the GM) can do this.');
    btn.addEventListener('click', async event => {
      event.preventDefault();
      event.stopPropagation();
      if (!_claimBtn(btn, mid, 'conj', i)) return;
      await SR3EConjuring[pl.action]?.(pl);
    });
  });

  // ⚖ The street · TODO 374. Paying a permit and selling loot belong to the character; so does meeting the fence.
  html.querySelectorAll('.sr-permit-pay-btn').forEach((btn, i) => {
    if (_actedOn(message)?.['street:permit']) return spendBuyBtn(btn, 'Already paid for.');
    if (!_checkBtn(btn, mid, 'permitpay', i)) return;
    const pl = _payload(btn);
    if (!pl) return;
    if (!_mineId(pl.buyerId)) return _denyBtn(btn, 'Only the applicant (or the GM) pays.');
    btn.addEventListener('click', async event => {
      event.preventDefault();
      event.stopPropagation();
      if (!_claimBtn(btn, mid, 'permitpay', i)) return;
      if (await SR3EStreet.payPermit(pl, { claim: buyClaim('street:permit', 'paid') }) === false && !_actedOn(game.messages.get(mid))?.['street:permit']) {
        _usedButtons.delete(`${mid}|permitpay|${i}`);
        _reviveBtn(btn, mid);
      }
    });
  });
  html.querySelectorAll('.sr-fence-meet-btn').forEach((btn, i) => {
    if (_actedOn(message)?.['street:meet']) return spendBuyBtn(btn, 'The meet has happened.');
    if (!_checkBtn(btn, mid, 'fencemeet', i)) return;
    const pl = _payload(btn);
    if (!pl) return;
    if (!_isDeciderId(pl.actorId)) return _denyBtn(btn, 'Only the seller (or the GM) meets the fence.');
    btn.addEventListener('click', async event => {
      event.preventDefault();
      event.stopPropagation();
      if (!_claimBtn(btn, mid, 'fencemeet', i)) return;
      if (await SR3EStreet.meet(pl, { claim: buyClaim('street:meet', 'met') }) === false && !_actedOn(game.messages.get(mid))?.['street:meet']) {
        _usedButtons.delete(`${mid}|fencemeet|${i}`);
        _reviveBtn(btn, mid);
      }
    });
  });
  html.querySelectorAll('.sr-fence-owners-btn').forEach((btn, i) => {
    if (!_checkBtn(btn, mid, 'fenceowners', i)) return;
    const pl = _payload(btn);
    if (!pl) return;
    if (!game.user.isGM) return _denyBtn(btn, 'The GM rolls the owners’ checks.');
    btn.addEventListener('click', async event => {
      event.preventDefault();
      event.stopPropagation();
      if (!_claimBtn(btn, mid, 'fenceowners', i)) return;
      await SR3EStreet.ownersCheck(pl);
    });
  });
  html.querySelectorAll('.sr-fence-sell-btn').forEach((btn, i) => {
    if (_actedOn(message)?.['street:sell']) return spendBuyBtn(btn, 'Sold.');
    if (!_checkBtn(btn, mid, 'fencesell', i)) return;
    const pl = _payload(btn);
    if (!pl) return;
    if (!_mineId(pl.actorId)) return _denyBtn(btn, 'Only the seller (or the GM) sells.');
    btn.addEventListener('click', async event => {
      event.preventDefault();
      event.stopPropagation();
      if (!_claimBtn(btn, mid, 'fencesell', i)) return;
      if (await SR3EStreet.sell(pl, { claim: buyClaim('street:sell', 'sold') }) === false && !_actedOn(game.messages.get(mid))?.['street:sell']) {
        _usedButtons.delete(`${mid}|fencesell|${i}`);
        _reviveBtn(btn, mid);
      }
    });
  });
  html.querySelectorAll('.sr-drug-roll-btn').forEach((btn, i) => {
    if (!_checkBtn(btn, mid, 'drugroll', i)) return;
    const pl = _payload(btn);
    if (!pl) return;
    if (!_isDeciderId(pl.rollerId)) return _denyBtn(btn, 'Only the person making this roll (or the GM) rolls it.');
    btn.addEventListener('click', async event => {
      event.preventDefault();
      event.stopPropagation();
      if (!_claimBtn(btn, mid, 'drugroll', i)) return;
      await SR3EDrugs.rollFromCard(btn, pl);
    });
  });
  html.querySelectorAll('.sr-drug-act-btn').forEach((btn, i) => {
    if (!_checkBtn(btn, mid, 'drugact', i)) return;
    const pl = _payload(btn);
    if (!pl) return;
    if (!_mineId(pl.ownerId)) return _denyBtn(btn, 'Only this character\'s owner (or the GM) can do this.');
    btn.addEventListener('click', async event => {
      event.preventDefault();
      event.stopPropagation();
      if (!_claimBtn(btn, mid, 'drugact', i)) return;
      if (await SR3EDrugs.act(btn, pl) === false) {
        _usedButtons.delete(`${mid}|drugact|${i}`);
        _reviveBtn(btn, mid);
      }
    });
  });

  /* Healing cards (TODO 115). The ROLL button belongs to exactly one user — whoever makes that
   * roll (medic, patient or caster), so `_isDeciderId`. The ACTION buttons change a track, the
   * record or nuyen, so any owner of that character (or the GM) may press them — `_mineId`.
   * Both one-shot, like every card button. */
  SR3EHealing.wireCard(message, html);   // Dice / TN: the GM's to change, read-only to players
  html.querySelectorAll('.sr-heal-roll-btn').forEach((btn, i) => {
    if (!_checkBtn(btn, mid, 'healroll', i)) return;
    const pl = _payload(btn);
    if (!pl) return;
    if (!_isDeciderId(pl.rollerId)) return _denyBtn(btn, 'Only the person making this roll (or the GM) rolls it.');
    btn.addEventListener('click', async event => {
      event.preventDefault();
      event.stopPropagation();
      if (!_claimBtn(btn, mid, 'healroll', i)) return;
      await _runOrRevive(btn, mid, 'healroll', i, () => SR3EHealing.rollFromCard(btn, pl));
    });
  });
  html.querySelectorAll('.sr-heal-act-btn').forEach((btn, i) => {
    if (!_checkBtn(btn, mid, 'healact', i)) return;
    const pl = _payload(btn);
    if (!pl) return;
    // The patient's owner, or whoever made the roll that produced this button (`byId` — the medic).
    if (!_mineAny(pl.ownerId, pl.byId)) return _denyBtn(btn, 'Only this character\'s owner, the medic who rolled it, or the GM can do this.');
    btn.addEventListener('click', async event => {
      event.preventDefault();
      event.stopPropagation();
      if (!_claimBtn(btn, mid, 'healact', i)) return;
      // A cancelled confirmation (Charge) or set-up dialog (Next) hands the button back.
      if (await SR3EHealing.act(btn, pl) === false) {
        _usedButtons.delete(`${mid}|healact|${i}`);
        _reviveBtn(btn, mid);
      }
    });
  });

  // A failed Driving Test's 💥 Crash button (TODO 74) — opens the crash dialog for that vehicle.
  // Posts a card onward rather than rolling, so any owner of the vehicle (or the GM) may use it.
  html.querySelectorAll('.sr-crash-open-btn').forEach((btn, i) => {
    if (!_checkBtn(btn, mid, 'crashopen', i)) return;
    const vid = btn.dataset.vehicleId;
    if (!_mineId(vid)) return _denyBtn(btn, 'Only the vehicle\'s owner (or the GM) resolves its crash.');
    btn.addEventListener('click', async event => {
      event.preventDefault();
      event.stopPropagation();
      const vehicle = actorFrom(vid);
      if (!vehicle) { ui.notifications.warn('That vehicle no longer exists.'); return; }
      if (!_claimBtn(btn, mid, 'crashopen', i)) return;
      await _runOrRevive(btn, mid, 'crashopen', i, () => SR3EVehicleSheet.runCrash(vehicle));
    });
  });

  /* 🚗 A side-firing fixed mount was fired (TODO 308, R3 p.136): the Driving Test at the raised Handling. It ROLLS, so exactly one
   * user decides (`_isDeciderId`, the driver's — the GM included). A failure offers the existing 💥 Crash Test; nothing here crashes. */
  html.querySelectorAll('.sr-side-drive-btn').forEach((btn, i) => {
    if (!_checkBtn(btn, mid, 'sidedrive', i)) return;
    if (!_isDeciderId(btn.dataset.deciderId)) return _denyBtn(btn, 'Only the driver (or the GM) makes this Driving Test.');
    btn.addEventListener('click', async event => {
      event.preventDefault();
      event.stopPropagation();
      const vehicle = actorFrom(btn.dataset.vehicleId);
      if (!vehicle) { ui.notifications.warn('That vehicle no longer exists.'); return; }
      if (!_claimBtn(btn, mid, 'sidedrive', i)) return;
      await _runOrRevive(btn, mid, 'sidedrive', i,
        () => SR3EVehicleSheet.runDrivingTest(vehicle, null, { sideFire: { added: Number(btn.dataset.added) || 0 } }));
    });
  });

  /* 💥 Collision (TODO 189). After an accident's Braking Test the GM confirms the speed the car reaches the
   * target at — a judgement (the book has no stopping-distance rule) — so the button is the GM's alone, and it
   * posts onward rather than rolling. It carries no `actorId` key, so ⏳ Waiting-on names the GM. */
  html.querySelectorAll('.sr-collision-resolve-btn').forEach((btn, i) => {
    if (!_checkBtn(btn, mid, 'collisionresolve', i)) return;
    if (!game.user.isGM) return _denyBtn(btn, 'Only the GM judges whether the car stopped in time and resolves the collision.');
    btn.addEventListener('click', async event => {
      event.preventDefault();
      event.stopPropagation();
      if (!_claimBtn(btn, mid, 'collisionresolve', i)) return;
      await SR3ECollision.resolveFromCard(btn);
    });
  });
  /* 👁 Concealment (TODO 195): the GM rolls the Perception Test the book gives against one listed item
   * (SR3 p.231, p.270). It ROLLS, but it is the GM's tool — the players only read the list. */
  html.querySelectorAll('.sr-conceal-test-btn').forEach((btn, i) => {
    if (!_checkBtn(btn, mid, 'concealtest', i)) return;
    if (!game.user.isGM) return _denyBtn(btn, 'Only the GM rolls the Perception Test.');
    btn.addEventListener('click', async event => {
      event.preventDefault();
      event.stopPropagation();
      // Not claimed: a GM may test the same item with different observers or readings. The dialog is the guard.
      const pl = _payload(btn);
      if (pl) await SR3EConcealment.testDialog(pl);
    });
  });
  // "…the targeted object also takes collision damage" (p.148) — opens the Barrier Damage tool; applies nothing.
  html.querySelectorAll('.sr-collision-barrier-btn').forEach((btn, i) => {
    if (!_checkBtn(btn, mid, 'collisionbarrier', i)) return;
    if (!game.user.isGM) return _denyBtn(btn, 'Only the GM damages a barrier.');
    btn.addEventListener('click', async event => {
      event.preventDefault();
      event.stopPropagation();
      if (!_claimBtn(btn, mid, 'collisionbarrier', i)) return;
      await _runOrRevive(btn, mid, 'collisionbarrier', i, async () => { await _openBarrierDamageCalculator(); return false; });   // a tool: open it again at will
    });
  });

  // Ramming — individual passenger resist button
  html.querySelectorAll('.sr-ram-passenger-resist-btn').forEach((btn, i) => {
    if (!_checkBtn(btn, mid, 'rampassenger', i)) return;
    const pl = _payload(btn);
    if (pl && !_isDeciderId(pl.passengerActorId)) return _denyBtn(btn, 'Only this passenger\'s owner (or the GM) rolls this resistance.');
    btn.addEventListener('click', async event => {
      event.preventDefault();
      event.stopPropagation();
      const shift = event.shiftKey;
      // Seat belt and impact armour are asked FIRST (SR3 p.147, TODO 74) and the button is
      // claimed only once they answer — so Cancel leaves it usable, and a double-click that
      // opens two dialogs still rolls once.
      const choice = await SR3EActor.promptCollisionResist(_payload(btn) ?? {});
      if (!choice) return;
      if (!_claimBtn(btn, mid, 'rampassenger', i)) return;
      const who = actorFrom((_payload(btn) ?? {}).passengerActorId)?.name;
      await SR3EOpenSteps.mark(mid, OpenSteps.key('sr-ram-passenger-resist-btn', i), who ? `Occupant resists the crash — ${who}` : 'Occupant resists the crash');
      await SR3EActor.handleRamPassengerResist(btn, shift, choice);
    });
  });

  // Assign damage button — applies final staged damage directly to actor wound track.
  // ⚠ ONCE per button, table-wide (TODO 137): the card renders in the chat pop-up, the chat log and
  // on every client, and `_usedButtons` knows only this browser. The GM checks, applies and records
  // the step on the MESSAGE in one queued write, and every copy reads that record back here.
  html.querySelectorAll('.sr-assign-damage-btn').forEach((btn, i) => {
    const role = OpenSteps.key('sr-assign-damage-btn', i);
    if (_actedOn(message)[role]) return SR3EActor.spendAssignButton(btn);
    if (!_checkBtn(btn, mid, 'assign', i)) return;
    // Writes to a wound track. Owner or GM only — an attacker must not be able to
    // apply damage to the actor they just shot.
    try {
      if (!_mine(JSON.parse(btn.dataset.payload ?? '{}'))) {
        return _denyBtn(btn, 'Only this actor\'s owner (or the GM) can apply this damage.');
      }
    } catch { /* unreadable payload — leave the button alone */ }
    btn.addEventListener('click', async event => {
      event.preventDefault();
      event.stopPropagation();
      if (!_claimBtn(btn, mid, 'assign', i)) return;
      const who = actorFrom(_payloadActorId(_payload(btn) ?? {}))?.name;
      const res = await SR3EActor.handleAssignDamage(btn,
        { messageId: mid, role, label: who ? `Assign the wound — ${who}` : 'Assign the wound' });
      // Nothing written: this client may try again.
      if (res === 'failed') _usedButtons.delete(`${mid}|assign|${i}`);
    });
  });

  // Matrix combat — IC resist matrix damage (opens IC resist card)
  html.querySelectorAll('.sr-matrix-ic-resist-btn').forEach((btn, i) => {
    if (!_checkBtn(btn, mid, 'maticresist', i)) return;
    const pl = _payload(btn);
    if (pl && !_mine(pl)) return _denyBtn(btn, 'Only the IC\'s owner (or the GM) can open this resistance card.');
    btn.addEventListener('click', async event => {
      event.preventDefault();
      event.stopPropagation();
      if (!_claimBtn(btn, mid, 'maticresist', i)) return;
      btn.disabled    = true;
      btn.textContent = '⏳ Preparing…';
      await SR3EActor.handleMatrixICResistClick(btn);
    });
  });

  // An IC's turn prompt → its own attack dialog, per ruleset (GM only; the card is whispered to the GM)
  html.querySelectorAll('.sr-ic-turn-btn').forEach((btn, i) => {
    if (!_checkBtn(btn, mid, 'icturn', i)) return;
    if (!game.user.isGM) return _denyBtn(btn, 'Only the GM acts for IC.');
    btn.addEventListener('click', async event => {
      event.preventDefault();
      event.stopPropagation();
      if (!_claimBtn(btn, mid, 'icturn', i)) return;
      const ic = actorFrom(JSON.parse(btn.dataset.payload).icActorId);
      if (!ic) return;
      const orthodox = game.settings.get('The2ndChumming3e', 'matrixRuleset') === 'orthodox';
      await _runOrRevive(btn, mid, 'icturn', i, () => (orthodox ? ic.rollOrthodoxICAttack() : ic.rollICAttack()));
    });
  });

  // 💻 The host run's cards (TODO 120). An icon's action ROLLS, so exactly one user: the decker's decider; IC → the GM.
  html.querySelectorAll('.sr-hostrun-btn').forEach((btn, i) => {
    if (!_checkBtn(btn, mid, 'hostrun', i)) return;
    const p = _payload(btn);
    const icon = actorFrom(p?.actorId);
    const isIC = icon?.type === 'ic' || icon?.type === 'agent';
    if (isIC ? !game.user.isGM : !_isDecider(p)) return _denyBtn(btn, isIC ? 'Only the GM acts for IC.' : 'Not your icon.');
    btn.addEventListener('click', async event => {
      event.preventDefault();
      event.stopPropagation();
      if (!_claimBtn(btn, mid, 'hostrun', i)) return;
      await _runOrRevive(btn, mid, 'hostrun', i, () => SR3EHostRun.act(btn));
    });
  });
  // 🗺 "Open the host map", posted by the GM to the table (TODO 307). Read-only, so anyone may open it, any number of times.
  html.querySelectorAll('.sr-hostmap-open-btn').forEach((btn, i) => {
    if (!_checkBtn(btn, mid, 'hostmapopen', i)) return;
    btn.addEventListener('click', event => {
      event.preventDefault();
      event.stopPropagation();
      SR3EHostMap.open(_payload(btn)?.hostId);
    });
  });
  // …and what a Logon / Terminate Session result offers: Enter, Leave, or the Dumpshock card.
  html.querySelectorAll('.sr-hostrun-after-btn').forEach((btn, i) => {
    if (!_checkBtn(btn, mid, 'hostrunafter', i)) return;
    if (!_mine(_payload(btn))) return _denyBtn(btn, 'Not your icon.');
    btn.addEventListener('click', async event => {
      event.preventDefault();
      event.stopPropagation();
      if (!_claimBtn(btn, mid, 'hostrunafter', i)) return;
      await SR3EHostRun.after(btn);
    });
  });

  // Matrix combat — the GM marks an icon crashed → Overwatch / Suppression (TODO 128)
  html.querySelectorAll('.sr-icon-crash-btn').forEach((btn, i) => {
    if (!_checkBtn(btn, mid, 'iconcrash', i)) return;
    if (!game.user.isGM) return _denyBtn(btn, 'Only the GM says an icon crashed.');
    btn.addEventListener('click', async event => {
      event.preventDefault();
      event.stopPropagation();
      if (!_claimBtn(btn, mid, 'iconcrash', i)) return;
      await _runOrRevive(btn, mid, 'iconcrash', i, () => SR3EActor.handleIconCrashClick(btn));
    });
  });

  // Matrix combat — IC rolls to resist (on IC resist card)
  html.querySelectorAll('.sr-matrix-ic-resist-roll-btn').forEach((btn, i) => {
    if (!_checkBtn(btn, mid, 'maticresistroll', i)) return;
    const pl = _payload(btn);
    if (pl && !_isDecider(pl)) return _denyBtn(btn, 'Only the IC\'s owner (or the GM) rolls this resistance.');
    btn.addEventListener('click', async event => {
      event.preventDefault();
      event.stopPropagation();
      if (!_claimBtn(btn, mid, 'maticresistroll', i)) return;
      await SR3EActor.handleMatrixICResistRollClick(btn);
    });
  });

  // Matrix combat — Cybercombat boxing card Roll button
  // (Cybercombat's roll button is gone — the two-corner block above handles it via
  //  data-twocorner="cybercombat". TODO 24.)

  // Matrix combat — Decker opens their MPCP soak card
  html.querySelectorAll('.sr-matrix-decker-resist-btn').forEach((btn, i) => {
    if (!_checkBtn(btn, mid, 'maticdeckerresist', i)) return;
    const pl = _payload(btn);
    if (pl && !_mineId(pl.deckerActorId)) return _denyBtn(btn, 'Only the decker\'s owner (or the GM) can open this resistance card.');
    btn.addEventListener('click', async event => {
      event.preventDefault();
      event.stopPropagation();
      if (!_claimBtn(btn, mid, 'maticdeckerresist', i)) return;
      btn.disabled    = true;
      btn.textContent = '⏳ Preparing…';
      await SR3EActor.handleDeckerMatrixResistClick(btn);
    });
  });

  // Matrix combat — Decker rolls to resist on MPCP soak card
  html.querySelectorAll('.sr-matrix-decker-resist-roll-btn').forEach((btn, i) => {
    if (!_checkBtn(btn, mid, 'maticdeckerresistroll', i)) return;
    const pl = _payload(btn);
    if (pl && !_isDeciderId(pl.deckerActorId)) return _denyBtn(btn, 'Only the decker (or the GM) rolls this resistance.');
    btn.addEventListener('click', async event => {
      event.preventDefault();
      event.stopPropagation();
      if (!_claimBtn(btn, mid, 'maticdeckerresistroll', i)) return;
      await SR3EActor.handleDeckerMatrixResistRollClick(btn);
    });
  });

  // Security sheaf activation — GM-whisper card after failed hack
  html.querySelectorAll('.sheaf-activate-btn').forEach((btn, i) => {
    if (!_checkBtn(btn, mid, 'sheafactivate', i)) return;
    btn.addEventListener('click', async event => {
      event.preventDefault();
      event.stopPropagation();
      if (!_claimBtn(btn, mid, 'sheafactivate', i)) return;

      const choice    = btn.dataset.choice;
      const hostId    = btn.dataset.hostId;
      const stepIndex = parseInt(btn.dataset.stepIndex);

      if (choice === 'no') return;

      const host = actorFrom(hostId);
      if (!host) return;

      const steps = foundry.utils.deepClone(host.system.triggerSteps ?? []);
      const step  = steps[stepIndex];
      if (!step) return;

      const icRefs   = step.ic ?? [];
      const toCreate = [];
      let   newAlert = null;

      for (const ref of icRefs) {
        if (!ref.actorId) continue;
        const icActor = actorFrom(ref.actorId);
        if (!icActor) continue;

        const icTypeLower = (icActor.system.icType ?? '').toLowerCase();
        if (icTypeLower.startsWith('alert')) {
          const level = icTypeLower.includes('active') ? 2 : 1;
          if (newAlert === null || level > newAlert) newAlert = level;
          await icActor.update({ 'system.deployed': true, 'system.activeHostId': hostId });
        } else {
          if (game.combat) {
            const alreadyIn = game.combat.combatants.contents.some(c => c.actor?.id === ref.actorId);
            if (!alreadyIn) {
              const tok = (canvas.tokens?.placeables ?? []).find(t => t.actor?.id === ref.actorId);
              toCreate.push(tok
                ? { tokenId: tok.id, actorId: ref.actorId, sceneId: canvas.scene?.id }
                : { actorId: ref.actorId }
              );
            }
          }
          const stockedEntry = (host.system.stockedIC ?? []).find(r => r.actorId === ref.actorId);
          const upd = { 'system.deployed': true, 'system.activeHostId': hostId };
          if (stockedEntry?.nodeId) upd['system.currentMatrixNode'] = stockedEntry.nodeId;
          await icActor.update(upd);
        }
      }

      if (toCreate.length && game.combat) {
        const created = await game.combat.createEmbeddedDocuments('Combatant', toCreate);
        // The card's offset field (TODO 128) — the GM may have edited it.
        const offsetInput = btn.closest('.sr-roll-card')?.querySelector('.sheaf-ic-offset');
        await SR3EActor.rollTriggeredICInitiative(game.combat, created, offsetInput ? offsetInput.value : null);
      }
      if (newAlert !== null) {
        await host.update({ 'system.alertCount': newAlert });
      }

      steps[stepIndex].triggered = true;
      await host.update({ 'system.triggerSteps': steps });

      const stepNum = step.step ?? (stepIndex + 1);
      const gmUsers = game.users.filter(u => u.isGM).map(u => u.id);

      if (choice === 'public') {
        const desc    = step.description
          ? `<div class="sr-roll-result" style="font-style:italic">${step.description}</div>`
          : '';
        const icNames = icRefs.map(r => r.name ?? 'IC').join(', ');
        await ChatMessage.create({
          content: `
            <div class="sr-roll-card">
              <div class="sr-roll-header" style="color:var(--sr-red)">🚨 Security Level ${stepNum} — ${host.name}</div>
              ${desc}
              ${icNames ? `<div class="sr-roll-result">Deploying: <strong>${icNames}</strong></div>` : ''}
            </div>`,
          style: CONST.CHAT_MESSAGE_STYLES.OTHER,
        });
      } else {
        await ChatMessage.create({
          content: `<div class="sr-roll-card"><div class="sr-roll-result">🔇 Sheaf level ${stepNum} activated silently.</div></div>`,
          style: CONST.CHAT_MESSAGE_STYLES.OTHER,
          whisper: gmUsers,
        });
      }
    });
  });
});
/* ── Open combat steps (TODO 147) ───────────────────────────────────────────────────────────
 *
 * Registered LAST, after every other renderChatMessageHTML hook, and the order is load-bearing:
 * `decorate` adds a click listener to each step button that records the step as done, and it must
 * run after the button's own handler has claimed it (`_claimBtn`). It also greys steps already done,
 * highlights a card waiting on this user and folds a finished one. See scripts/SR3EOpenSteps.js. */
Hooks.on('renderChatMessageHTML', (message, html) => SR3EOpenSteps.decorate(message, html));

/* ── A grenade's blast marker goes once everyone has resisted (TODO 250) ──────────────────────────
 *
 * Every client, whenever a blast's card is posted (a soak roll's FINAL wave, the NPC batch card) or a blast
 * card's acted-ledger or batch record changes (a ✕, a click, a batch 💥): if every target of that blast has
 * COMPLETELY resisted — every explosion rolled — the marker goes (the active GM deletes the Region; a client
 * holding the local PIXI fallback destroys its own). Read from the cards, not memory, so it holds across
 * reloads. 🧹 Clear stays the manual path. See SR3EActor.autoClearBlast and BlastBatch.resolved. */
const _blastCheck = message => {
  if (!message?.getFlag?.('The2ndChumming3e', 'blast')) return;
  SR3EActor.autoClearBlast(message).catch(err => console.warn('SR3E | blast marker auto-clear failed:', err));
};
Hooks.on('createChatMessage', message => _blastCheck(message));
Hooks.on('updateChatMessage', (message, changes) => {
  const c = changes ?? {};
  if (!foundry.utils.hasProperty(c, 'flags.The2ndChumming3e.acted')
      && !foundry.utils.hasProperty(c, 'flags.The2ndChumming3e.blastBatch')) return;
  _blastCheck(message);
});
