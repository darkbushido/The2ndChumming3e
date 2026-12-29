/**
 * Known-wrong implementations, used to prove the suites can actually FAIL.
 *
 * ── WHY THIS EXISTS ──────────────────────────────────────────────────────────────────
 *
 * A green suite proves nothing on its own. It proves something only if you know it would
 * have gone red had the rule been wrong — and twice in one session that turned out not to
 * hold here. The two ways a test quietly stops testing anything:
 *
 *   1. VACUOUS ARRANGEMENT — the setup neutered the assertion. A decker with no cyberdeck
 *      has a null Hacking Pool, `?? 0` makes every field 0, and every "charged correctly"
 *      assertion passes against zeros.
 *   2. NON-DISCRIMINATING FIXTURE — the old and new rules agree on the numbers chosen. Had
 *      the complementary-dice test used Flux 4 against skill 6, capped and uncapped both
 *      give 4 and the test says nothing about which rule is implemented.
 *
 * Every mutant below is a bug this project ACTUALLY SHIPPED. Reinstating each one must turn
 * its suite red. A mutant that SURVIVES is a precise statement: that rule is not covered,
 * whatever the green tick says.
 *
 * ⚠ Mutants are applied by reassigning a static on the class, which works because the
 * suites call through the class (`SR3EActor.essenceValue(…)`) rather than holding a
 * destructured reference. If a suite is ever rewritten to destructure the function, its
 * mutants will silently survive — which this harness will then report, correctly.
 */

const { STUB_FIXES: STUBS_FOR_MUTANT } = await import('../scripts/data/johnson-stubs.mjs');
const { LEGALITY: LEGALITY_TABLE } = await import('../scripts/data/legality-table.mjs');
const { SPELL_CORRECTIONS: SPELL_FIXES_FOR_MUTANT } = await import('../scripts/data/spell-book-fixes.mjs');
const GEAR_DESC_FOR_MUTANT = await import('../scripts/data/gear-descriptions.mjs');
const BOOKFIX_FOR_MUTANT = await import('../scripts/data/book-corrections-092.mjs');
const ICDAMAGE_BOOK = await import('../scripts/data/ic-damage.mjs');
const ICDAMAGE_KEY = t => ICDAMAGE_BOOK.IcDamage.keyOf(t);
const OWCRASH = { module: '../scripts/data/overwatch-crash.mjs', klass: 'OverwatchCrash' };
const ARCHFIX = { module: '../scripts/data/archetype-fixes.mjs', klass: 'ArchetypeFixes' };
const ICDAMAGE = { module: '../scripts/data/ic-damage.mjs', klass: 'IcDamage' };
const HOSTRUN = { module: '../scripts/data/host-run.mjs', klass: 'HostRun' };
const BLACKIC = { module: '../scripts/data/orthodox-black-ic.mjs', klass: 'OrthodoxBlackIC' };
const ORTHOCC = { module: '../scripts/data/orthodox-cybercombat.mjs', klass: 'OrthodoxCybercombat' };
const ORTHOIC = { module: '../scripts/data/orthodox-ic.mjs', klass: 'OrthodoxIC' };
const ORTHOMV = { module: '../scripts/data/orthodox-maneuvers.mjs', klass: 'OrthodoxManeuvers' };
const OPENSTEPS_M = { module: '../scripts/data/open-steps.mjs', klass: 'OpenSteps' };
const HOSTMAP = { module: '../scripts/data/host-map.mjs', klass: 'HostMap' };
const SHEAFRULES = { module: '../scripts/data/sheaf-rules.mjs', klass: 'SheafRules' };
const DUMPSHOCK = { module: '../scripts/data/dump-shock.mjs', klass: 'DumpShock' };
const SHEAFSTEPS = { module: '../scripts/data/sheaf-steps.mjs', klass: 'SheafSteps' };
const ORTHOSHEAF = { module: '../scripts/data/orthodox-sheaf.mjs', klass: 'OrthodoxSheaf' };
const PROJECTION = { module: '../scripts/data/astral-projection.mjs', klass: 'AstralProjection' };
const DOMAINS = { module: '../scripts/data/spirit-domains.mjs', klass: 'SpiritDomains' };
const NATURESPIRITS = { module: '../scripts/data/nature-spirits.mjs', klass: 'NatureSpirits' };
const INSECTSPIRITS = { module: '../scripts/data/insect-spirits.mjs', klass: 'InsectSpirits' };
const INSECTHIVE = { module: '../scripts/data/insect-hive.mjs', klass: 'InsectHive' };
const NSEXPORT = { module: '../scripts/data/nullsheen-export.mjs', klass: 'NullsheenExport' };
const NSMAGIC = { module: '../scripts/data/nullsheen-map.mjs', klass: 'NullsheenMagic' };
const WUFA = { module: '../scripts/data/wu-fa.mjs', klass: 'WuFa' };
const GREATFORM = { module: '../scripts/data/metamagic.mjs', klass: 'GreatForm' };
const ELEMSPIRITS = { module: '../scripts/data/element-spirits.mjs', klass: 'ElementSpirits' };
const MAGICFIX = { module: '../scripts/data/magic-type-fix.mjs', klass: 'MagicTypeFix' };
const EFLAWS = { module: '../scripts/data/edges-flaws.mjs', klass: 'EdgesFlaws' };
const NSVEH = { module: '../scripts/data/nullsheen-map.mjs', klass: 'NullsheenVehicles' };
const NSLOG = { module: '../scripts/data/nullsheen-map.mjs', klass: 'NullsheenLog' };
const RECSHEET = { module: '../scripts/data/record-sheet.mjs', klass: 'RecordSheet' };
const BLOODSPIRITS = { module: '../scripts/data/blood-spirits.mjs', klass: 'BloodSpirits' };
const ARMORART = { module: '../scripts/data/armor-art.mjs', klass: 'ArmorArt' };
const SPIRITART = { module: '../scripts/data/spirit-art.mjs', klass: 'SpiritArt' };
const TYPEDDICE = { suite: 'physical-dice', module: '../scripts/documents/SR3EActor.js', klass: 'SR3EActor' };
const ROLLCLICKS = { suite: 'physical-dice', module: '../scripts/data/roll-mode.mjs', klass: 'RollClicks' };
const ORTHOMODE = { module: '../scripts/data/orthodox-mode.mjs', klass: 'OrthodoxMode' };
const GYRO368 = { module: '../scripts/data/gyro.mjs', klass: 'Gyro' };
const SHOCKCH = { module: '../scripts/data/shock-charges.mjs', klass: 'ShockCharges' };
const SHOCKSTUN = { module: '../scripts/data/shock-stun.mjs', klass: 'ShockStun' };
const EXTRADMG = { module: '../scripts/data/extra-damage.mjs', klass: 'ExtraDamage' };
const INTEGRALRC = { module: '../scripts/data/integral-rc.mjs', klass: 'IntegralRC' };
const BARRIER = { module: '../scripts/data/barrier.mjs', klass: 'Barrier' };
const TOKENNUDGE = { module: '../scripts/data/token-nudge.mjs', klass: 'TokenNudge' };
const SHOTGUN = { module: '../scripts/data/shotgun.mjs', klass: 'Shotgun' };
const WDMG = { module: '../scripts/data/weapon-damage.mjs', klass: 'WeaponDamage' };
const SLING = { module: '../scripts/data/sling-launcher.mjs', klass: 'SlingLauncher' };
const WCATFIX = { module: '../scripts/data/weapon-category-fixes.mjs', klass: 'WeaponCategoryFixes' };
const MODFIX = { module: '../scripts/data/mod-book-fixes.mjs', klass: 'ModBookFixes' };
const FAMILIES = { module: '../scripts/data/rated-families.mjs', klass: 'RatedFamilies' };
const MODFOR = { module: '../scripts/data/mod-for.mjs', klass: 'ModFor' };
const MODRATE = { module: '../scripts/data/mod-ratings.mjs', klass: 'ModRatings' };
const PACKFIX = { module: '../scripts/data/pack-corrections-0-7-0.mjs', klass: 'PackFixes070' };
const ACTOR = { module: '../scripts/documents/SR3EActor.js', klass: 'SR3EActor' };
const ITEM  = { module: '../scripts/documents/SR3EItem.js',  klass: 'SR3EItem'  };
const VARM  = { module: '../scripts/data/vehicle-armor.mjs', klass: 'VehicleArmor' };
const VEHTYPES = { module: '../scripts/data/vehicle-types.mjs', klass: 'VehicleTypes' };
const CHASESTRIP = { module: '../scripts/data/chase-strip.mjs', klass: 'ChaseStrip' };
const STALL = { module: '../scripts/data/stall-speed.mjs', klass: 'StallSpeed' };
const MIJI  = { module: '../scripts/SR3EMIJI.js',            klass: 'SR3EMIJI'  };
const PORTRAITS = { module: '../scripts/data/portraits.mjs', klass: 'Portraits' };
const TOKENSIGHT = { module: '../scripts/data/token-sight.mjs', klass: 'TokenSight' };
const NPCAMMO = { module: '../scripts/data/npc-ammo.mjs', klass: 'NpcAmmo' };
const HEAL  = { module: '../scripts/SR3EHealing.js',         klass: 'SR3EHealing' };
const RATING = { module: '../scripts/data/item-rating.mjs',  klass: 'ItemRating' };
const AMMO   = { module: '../scripts/data/ammo-stock.mjs',   klass: 'AmmoStock' };
const BOOKPAGE = { module: '../scripts/data/book-page.mjs',  klass: 'BookPage' };
const BLASTBATCH = { module: '../scripts/data/blast-batch.mjs', klass: 'BlastBatch' };
const CYBERCAP = { module: '../scripts/data/cyber-capacity.mjs', klass: 'CyberCapacity' };
const ITEMMODS = { module: '../scripts/data/item-mods.mjs', klass: 'ItemMods' };
const INTEGRAL = { module: '../scripts/data/integral-mods.mjs', klass: 'IntegralMods' };
const VBUDGET = { module: '../scripts/data/vehicle-budget.mjs', klass: 'VehicleBudget' };
const PRC = { module: '../scripts/data/printed-rc.mjs', klass: 'PrintedRC' };
const VWRECOIL = { module: '../scripts/data/vehicle-weapon-recoil.mjs', klass: 'VehicleWeaponRecoil' };
const VMOUNT = { module: '../scripts/data/vehicle-mounts.mjs', klass: 'VehicleMounts' };
const VMODS = { module: '../scripts/data/vehicle-mods.mjs', klass: 'VehicleMods' };
const VDESIGN = { module: '../scripts/data/vehicle-design.mjs', klass: 'VehicleDesign' };
// An item with its integral flags taken off — what every reader saw before the ruling (TODO 276, step b).
const unIntegral = it => ({ ...it,
  flags: { ...(it?.flags ?? {}), The2ndChumming3e: { ...(it?.flags?.The2ndChumming3e ?? {}), integral: false } },
  system: { ...(it?.system ?? {}), installed: (it?.system?.installed ?? []).map(unIntegral) } });
const MAGNIFY = { module: '../scripts/data/magnification.mjs', klass: 'Magnification' };
const { MODIFICATIONS: MODIFICATIONS_FOR_MUTANT } = await import('../scripts/data/gunsmithing.mjs');
const GUNSMITHING = { module: '../scripts/data/gunsmithing.mjs', klass: 'Gunsmithing' };
const MODREMOVAL = { module: '../scripts/data/mod-removal.mjs', klass: 'ModRemoval' };
const ARMORMODS = { module: '../scripts/data/armor-mods.mjs', klass: 'ArmorMods' };
const ACCESSORIES = { module: '../scripts/data/weapon-accessories.mjs', klass: 'WeaponAccessories' };
const SLOTS  = { module: '../scripts/data/cyber-slots.mjs',  klass: 'CyberSlots' };
const LEDGER = { module: '../scripts/data/ledger.mjs',       klass: 'Ledger' };
const BUY    = { module: '../scripts/data/purchasing.mjs', klass: 'Purchasing' };
const CART   = { module: '../scripts/data/cart.mjs',       klass: 'Cart' };
const ORDERS = { module: '../scripts/data/orders.mjs',     klass: 'Orders' };
const CAL    = { module: '../scripts/data/calendar.mjs',   klass: 'Calendar' };
const UPKEEP = { module: '../scripts/data/upkeep.mjs',     klass: 'Upkeep' };
const RIG    = { module: '../scripts/data/rigging.mjs',    klass: 'Rigging' };
const DRONENET = { module: '../scripts/data/drone-network.mjs', klass: 'DroneNetwork' };
const PRIM   = { module: '../scripts/data/primary-drone.mjs', klass: 'PrimaryDrone' };
const PORDER = { module: '../scripts/data/patient-order.mjs', klass: 'PatientOrder' };
const MACROREF = { module: '../scripts/data/macro-refresh.mjs', klass: 'MacroRefresh' };
const PBADGE = { module: '../scripts/data/pool-badge.mjs', klass: 'PoolBadge' };
const GSEARCH = { module: '../scripts/data/gear-search.mjs', klass: 'GearSearch' };
const HANDSR = { module: '../scripts/data/hands.mjs', klass: 'Hands' };
const TWOW   = { module: '../scripts/data/two-weapon.mjs', klass: 'TwoWeapon' };
const Hands_isBlade = i => i?.type === 'melee' && String(i?.system?.category ?? '').toUpperCase() === 'CYB';
const READY  = { module: '../scripts/data/ready-weapon.mjs', klass: 'ReadyWeapon' };
const SKILLRULES = { module: '../scripts/data/skill-rules.mjs', klass: 'SkillRules' };
const KARMA  = { module: '../scripts/data/karma-uses.mjs', klass: 'KarmaPool' };
const KarmaAward_team = t => ['survival', 'success', 'danger'].reduce((a, k) => a + Math.max(0, Math.trunc(Number(t?.[k])) || 0), 0);
const KarmaAward_ind = (p, e) => ({ roleplaying: [1, 2], guts: [1, 2], smarts: [1], motivation: [1], place: [1], surprise: [1], humour: [1] }) && Object.entries(p ?? {}).reduce((a, [k, v]) => a + (v ? ({ roleplaying: [1, 2], guts: [1, 2] }[k]?.[v - 1] ?? 1) : 0), 0) + Math.max(0, Math.trunc(Number(e)) || 0);
const KARMAAWARD = { module: '../scripts/data/karma-award.mjs', klass: 'KarmaAward' };
const HEALTIME = { module: '../scripts/data/healing-time.mjs', klass: 'HealingTime' };
const OPENTEST = { module: '../scripts/data/open-test.mjs', klass: 'OpenTest' };
const GOODKARMA = { module: '../scripts/data/karma-uses.mjs', klass: 'GoodKarma' };
const CPOOL = { module: '../scripts/data/combat-pool.mjs', klass: 'CombatPool' };
const FUNDS = { module: '../scripts/data/funds.mjs', klass: 'Funds' };
const CONTACTS = { module: '../scripts/data/contacts.mjs', klass: 'ContactLevels' };
const CC_MOD = '../scripts/data/companion-contacts.mjs';
const CC_UPKEEP = { module: CC_MOD, klass: 'ContactUpkeep' };
const CC_RAISE  = { module: CC_MOD, klass: 'ContactRaise' };
const CC_FOF    = { module: CC_MOD, klass: 'FriendsOfAFriend' };
const CC_WP     = { module: CC_MOD, klass: 'WrongParty' };
const CC_KNOW   = { module: CC_MOD, klass: 'ContactKnowledge' };
const CC_CONTEST = { module: CC_MOD, klass: 'ContactContest' };
const CC_ENEMY  = { module: CC_MOD, klass: 'Enemies' };
const CC_INTL   = { module: CC_MOD, klass: 'InternationalContacts' };
const SALSA = { module: '../scripts/data/chunky-salsa.mjs', klass: 'ChunkySalsa' };
const WALLBARRIER = { module: '../scripts/data/wall-barrier.mjs', klass: 'WallBarrier' };
const LEGWORK = { module: '../scripts/data/legwork.mjs', klass: 'Legwork' };
const DATASEARCH = { module: '../scripts/data/data-search.mjs', klass: 'DataSearch' };
const GMONLY = { module: '../scripts/data/gm-only-fields.mjs', klass: 'GmOnlyFields' };
const SPELLLIMITS = { module: '../scripts/data/spell-limits.mjs', klass: 'SpellLimits' };
const AREAEFFECT = { module: '../scripts/data/area-effect.mjs', klass: 'AreaEffect' };
const AREASHAPE = { module: '../scripts/data/area-shape.mjs', klass: 'AreaShape' };
const SPELLTN = { module: '../scripts/data/spell-target.mjs', klass: 'SpellTarget' };
const DETECT = { module: '../scripts/data/detection-spells.mjs', klass: 'DetectionSpells' };
const SPELLRESULT = { module: '../scripts/data/spell-result.mjs', klass: 'SpellResult' };
const FLING = { module: '../scripts/data/fling.mjs', klass: 'Fling' };
const MPRONE = { module: '../scripts/data/melee-prone.mjs', klass: 'MeleeProne' };
const WILLING = { module: '../scripts/data/willing-target.mjs', klass: 'WillingTarget' };

const RANGEB = { module: '../scripts/data/range-bands.mjs', klass: 'RangeBands' };
const APDSM = { module: '../scripts/data/apds.mjs', klass: 'Apds' };
const MAGICLOSS = { module: '../scripts/data/magic-loss.mjs', klass: 'MagicLoss' };
const ADEPTLEVELS = { module: '../scripts/data/adept-levels.mjs', klass: 'AdeptLevels' };
const INITASTRAL = { module: '../scripts/data/initiate-astral.mjs', klass: 'InitiateAstral' };
const FOCI = { module: '../scripts/data/foci.mjs', klass: 'Foci' };
const FOCI_TESTS = { specific: ['sorcery', 'drain'], category: ['sorcery', 'drain', 'defense', 'dispel'], power: ['sorcery', 'conjuring', 'drain', 'defense'], spelldefense: ['defense'], shielding: ['shielding'], centering: ['centering'] };
const FSTACK = { module: '../scripts/data/foci-stack.mjs', klass: 'FociStack' };
const SCONTROL = { module: '../scripts/data/spirit-control.mjs', klass: 'SpiritControl' };
const ASTROBJ = { module: '../scripts/data/astral-object.mjs', klass: 'AstralObject' };
const RIGPROJ = { module: '../scripts/data/rigger-projection.mjs', klass: 'RiggerProjection' };
const RITUAL = { module: '../scripts/data/ritual-sorcery.mjs', klass: 'RitualSorcery' };
const DESIGN = { module: '../scripts/data/spell-design.mjs', klass: 'SpellDesign' };
const CONJCALL = { module: '../scripts/data/conjuring-calls.mjs', klass: 'ConjuringCalls' };
const SPIRITK = (klass) => ({ module: '../scripts/data/spirit-karma.mjs', klass });
const FIRSTBOND = { module: '../scripts/data/foci-stack.mjs', klass: 'FirstBonding' };
const CONJEX = { module: '../scripts/data/conjuring-extras.mjs', klass: 'Conjuring' };
const INITTESTS = { module: '../scripts/data/initiation-tests.mjs', klass: 'InitiationTests' };
const INITIATION = { module: '../scripts/data/initiation.mjs', klass: 'Initiation' };
const GEASA = { module: '../scripts/data/geasa.mjs', klass: 'Geasa' };
const CREDSTICK_M = { module: '../scripts/data/credsticks.mjs', klass: 'Credsticks' };
const MOVE_M = { module: '../scripts/data/movement.mjs', klass: 'Movement' };
const PERCEIVE_M = { module: '../scripts/data/astral-perception.mjs', klass: 'AstralPerception' };
const NADE_M = { module: '../scripts/data/grenade-timing.mjs', klass: 'GrenadeTiming' };
const LASER_M = { module: '../scripts/data/laser-sight.mjs', klass: 'LaserSight' };
const RIG_M = { module: '../scripts/data/rigging.mjs', klass: 'Rigging' };
const CENTERING = { module: '../scripts/data/metamagic.mjs', klass: 'Centering' };
const SHIELDING = { module: '../scripts/data/metamagic.mjs', klass: 'Shielding' };
const QUICKENING = { module: '../scripts/data/metamagic.mjs', klass: 'Quickening' };
const REFLECTING = { module: '../scripts/data/metamagic.mjs', klass: 'Reflecting' };
const DAYNIGHT = { module: '../scripts/data/day-night.mjs', klass: 'DayNight' };
const GRES_COST = key => ({ squatter: 100, low: 1000, middle: 5000, high: 10000, luxury: 100000 })[key] ?? 0;
const GFIND = { module: '../scripts/data/magic-group-resources.mjs', klass: 'GroupFinding' };
const GRES = { module: '../scripts/data/magic-group-resources.mjs', klass: 'GroupResources' };
const GDUES = { module: '../scripts/data/magic-group-resources.mjs', klass: 'GroupDues' };
const GGEN = { module: '../scripts/data/magic-group-resources.mjs', klass: 'GroupGenerator' };
const MGROUPS = { module: '../scripts/data/magic-group.mjs', klass: 'MagicGroups' };
const ADEPTGEASA = { module: '../scripts/data/adept-geasa.mjs', klass: 'AdeptGeasa' };
const MISFIRE = { module: '../scripts/data/misfire.mjs', klass: 'Misfire' };
const COLLISIONS = { module: '../scripts/data/collisions.mjs', klass: 'Collisions' };
const VTHREAT = { module: '../scripts/data/visible-threat.mjs', klass: 'VisibleThreat' };
const CONCEAL = { module: '../scripts/data/concealment.mjs', klass: 'Concealment' };

const EDGEFLAW = { module: '../scripts/data/edges-flaws.mjs', klass: 'EdgesFlaws' };
const ABARRIER = { module: '../scripts/data/astral-barrier.mjs', klass: 'AstralBarrier' };
const MPLACES = { module: '../scripts/data/magic-places.mjs', klass: 'MagicPlaces' };

export const MUTANTS = [
  {
    id: 'place-circle-under-its-rating', suite: 'magic-places', ...MPLACES, method: 'sizeMeters',
    was: 'a circle drawn narrower than its rating — the book makes it at least the rating in metres (SR3 p.167, TODO 311)',
    impl: ({ kind, size } = {}) => (kind === 'lodge' ? Math.max(3, Number(size) || 0) : Math.max(2, Number(size) || 0)),
  },
  {
    id: 'place-lodge-under-3m', suite: 'magic-places', ...MPLACES, method: 'sizeMeters',
    was: 'a lodge smaller than the book\'s 3 × 3 m (SR3 p.166, TODO 311)',
    impl: ({ kind, rating, size } = {}) => Math.max(kind === 'lodge' ? 2 : Math.max(2, Math.trunc(Number(rating) || 0)), Number(size) || 0),
  },
  {
    id: 'place-circle-is-a-square', suite: 'magic-places', ...MPLACES, method: 'inside',
    was: 'a circle holding everyone in its bounding square, corners included (TODO 311)',
    impl: (place, point) => !!place && !!point && Math.abs(point.x - (place.x + place.width / 2)) <= place.width / 2 && Math.abs(point.y - (place.y + place.height / 2)) <= place.height / 2,
  },
  {
    id: 'place-element-ignored', suite: 'magic-places', ...MPLACES, method: 'warnings',
    was: 'a fire circle used for a water summoning without a word (SR3 p.167, TODO 311)',
    impl(place, need = {}) { return this.__origWarn(place, { ...need, element: '' }); },
    needsOriginal: '__origWarn',
  },
  {
    id: 'place-lodge-totem-ignored', suite: 'magic-places', ...MPLACES, method: 'warnings',
    was: 'a shaman using another totem\'s lodge without a word (SR3 p.166, TODO 311)',
    impl(place, need = {}) { return this.__origWarn2(place, { ...need, totem: '' }); },
    needsOriginal: '__origWarn2',
  },
  {
    id: 'place-signature-fades', suite: 'magic-places', ...MPLACES, method: 'signature',
    was: 'a circle or lodge losing its owner\'s astral signature after Force hours; the book says it always keeps it (SR3 p.172, TODO 311)',
    impl: (kind, force = 0) => ({ retained: false, hours: Math.max(0, Math.trunc(Number(force) || 0)), text: '' }),
  },
  {
    id: 'place-lodge-takes-the-element-design', suite: 'magic-places', ...MPLACES, method: 'designFor',
    was: 'a lodge drawn as an elemental circle (TODO 311)',
    impl: ({ element } = {}) => (['fire', 'water', 'air', 'earth'].includes(String(element ?? '').toLowerCase()) ? String(element).toLowerCase() : 'meander'),
  },
  {
    id: 'place-two-planes-count-twice', suite: 'magic-places', ...MPLACES, method: 'standingIn',
    was: 'a place with a mundane and an astral tile listed twice (TODO 311)',
    impl: (places, point) => (places ?? []).filter(p => p && p.width > 0 && ((p.kind === 'lodge' ? Math.abs(point.x - (p.x + p.width / 2)) <= p.width / 2 && Math.abs(point.y - (p.y + p.height / 2)) <= p.height / 2 : (point.x - (p.x + p.width / 2)) ** 2 + (point.y - (p.y + p.height / 2)) ** 2 <= (p.width / 2) ** 2))),
  },
  {
    id: 'place-astral-tile-takes-the-material-tint', suite: 'magic-places', ...MPLACES, method: 'tileData',
    was: 'the astral glow tile tinted like the chalk or brass, so the violet glow is lost (TODO 311)',
    impl(place, plane, ctx) { const d = this.__origTile(place, plane, ctx); d.texture.tint = '#c8a040'; return d; },
    needsOriginal: '__origTile',
  },
  {
    id: 'place-broken-circle-silent', suite: 'magic-places', ...MPLACES, method: 'warnings',
    was: 'working in a circle whose pattern is broken without a word (SR3 p.167, TODO 311)',
    impl(place, need) { return this.__origWarn3(place ? { ...place, broken: false } : place, need); },
    needsOriginal: '__origWarn3',
  },
  {
    id: 'place-shaman-draws-a-circle', suite: 'magic-places', ...MPLACES, method: 'kindForTradition',
    was: 'a shaman offered a hermetic circle instead of a lodge (SR3 pp.166-167, TODO 311)',
    impl: () => 'circle',
  },
  {
    id:     'group-join-ignores-grade',
    suite:  'magic-group',
    ...MGROUPS, method: 'joinTN',
    was:    'the admission TN ignoring the applicant’s initiate grade (MitS p.65)',
    impl:   ({ size = 0, ungeased = 0, failures = 0 } = {}) => { let n = size + 2 * ungeased; if (failures >= 1) n = Math.ceil(n / 2); return Math.max(2, n); },
  },
  {
    id:     'group-link-strictures-raise-tn',
    suite:  'magic-group',
    ...MGROUPS, method: 'linkTN',
    was:    'strictures raising the link TN; MitS p.65: -1 each',
    impl:   ({ traditions = 1, strictures = 0, priorInitiate = false, dedicatedMonths = 0 } = {}) => Math.max(2, 12 + 2 * (traditions - 1) + strictures - (priorInitiate ? 2 : 0) - dedicatedMonths),
  },
  {
    id:     'group-breach-counts-strictures',
    suite:  'magic-group',
    ...MGROUPS, method: 'breachNeeded',
    was:    'counting distinct strictures, not violations (MitS p.62, Rikki needs 3)',
    impl:   (list, id) => new Set((list ?? []).filter(x => x.groupId === id).map(x => x.stricture)).size,
  },
  {
    id:     'group-breach-tn-is-grade',
    suite:  'magic-group',
    ...MGROUPS, method: 'breachTN',
    was:    'the stricture test against the grade itself; MitS p.62: twice the grade',
    impl:   g => Math.max(2, g),
  },
  {
    id:     'group-exclusive-ignores-target',
    suite:  'magic-group',
    ...MGROUPS, method: 'exclusiveBreaches',
    was:    'not flagging the joined exclusive group too (MitS p.63)',
    impl:   (mine, id) => (mine ?? []).filter(g => g.id !== id && g.strictures.includes('membership')).map(g => g.id),
  },
  {
    id:     'group-sacrifice-not-taken',
    suite:  'magic-group',
    ...MGROUPS, method: 'sacrificed',
    was:    'a Sacrifice member keeping the point (MitS p.63)',
    impl:   n => Math.max(0, Number(n) || 0),
  },
  {
    id:     'group-oath-due-forever',
    suite:  'magic-group',
    ...MGROUPS, method: 'oathDue',
    was:    'asking for the oath at every initiation; MitS p.63: the first with the group',
    impl:   group => !!group?.strictures?.includes('oath'),
  },
  {
    id:     'permanent-spell-reads-as-one-shot',
    suite:  'spell-duration',
    module: '../scripts/data/sustaining.mjs', klass: 'SpellDuration', method: 'durationExplain',
    was:    'played 2026-11-22: a Heal read as a one-shot, dropped early, healed nothing (SR3 p.178) — nothing told the player it had to be held',
    impl:   () => '',
  },
  {
    id:     'astral-sight-keeps-range-zero',
    suite:  'token-senses',
    module: '../scripts/data/token-senses.mjs', klass: 'TokenSenses', method: 'sightRangeUpdate',
    was:    'played 2026-11-22: dual-natured turned the map BLACK — astral sight switches lighting off and a new token sees 0 m, so nothing was visible',
    impl:   () => ({}),
  },
  {
    id:     'thermo-sight-keeps-range-zero',
    suite:  'token-senses',
    module: '../scripts/data/token-senses.mjs', klass: 'TokenSenses', method: 'sightRangeUpdate',
    was:    'played 2026-11-30 (TODO 325): thermographic showed a black map — lighting off and a new token sees 0 m',
    impl:   (mode, cur = {}, saved = null, r = 50) => {  // the pre-325 rule: only astral and sonar change the range
      const want = mode === 'sr3eAstral' ? null : mode === 'sr3eUltrasoundVision' ? r : undefined;
      if (want !== undefined) return { 'sight.range': want, 'sight.enabled': true };
      return saved ? { 'sight.range': saved.range ?? 0, 'sight.enabled': !!saved.enabled } : {};
    },
  },
  {
    id:     'ultrasound-field-range-ignored',
    suite:  'token-senses',
    module: '../scripts/data/token-senses.mjs', klass: 'TokenSenses', method: 'detectionUpdate',
    was:    "TODO 347 (2026-12-03, e2e): the HUD's ultrasound range field saved, but the token's prior range always won",
    impl:   function (existing = {}, ours = []) {
      const out = {};
      const want = new Map(ours.map(m => [m.id, m]));
      for (const id of Object.values(this.DETECTION)) {
        const prior = existing?.[id];
        if (want.has(id)) out[id] = { enabled: true, range: this.finiteRange(prior?.range ?? want.get(id).range) };
        else if (prior) out[id] = { enabled: false, range: this.finiteRange(prior.range) };
      }
      return out;
    },
  },
  {
    id:     'thermo-glow-on-machines',
    suite:  'token-senses',
    module: '../scripts/data/token-senses.mjs', klass: 'TokenSenses', method: 'senseGlow',
    was:    'TODO 325 (2026-12-01): a heat glow on everything — drones and cars read as warm bodies under thermographic sight',
    impl:   (mode, tg = {}) => (tg.isViewer ? null : mode === 'sr3eThermographic' ? 'heat' : null),
  },
  {
    id:     'map-mode-ignored-on-attack',
    suite:  'vision',
    module: '../scripts/SR3ECombatModifiers.js', klass: 'MapSight', method: 'modeVisionKey',
    was:    'TODO 325 (2026-12-01): the attack window read the best eyes the character HAS, not the mode the token is using on the map',
    impl:   () => null,
  },
  {
    id:     'smoke-always-beats-darkness',
    suite:  'vision',
    module: '../scripts/SR3ECombatModifiers.js', klass: 'MapSight', method: 'preCondition',
    was:    'TODO 325: smoke in a pitch-dark room offered the smoke row (+6) though darkness is worse (+8) for normal eyes',
    impl:   (l = '', s = '') => s || l,
  },
  {
    id:     'pushback-cancel-stays-disabled',
    suite:  'token-nudge',
    module: '../scripts/SR3ETokenNudge.js', klass: 'SR3ETokenNudge', method: 'settleButton',
    was:    'shipped 0.9.1 (TODO 313): cancelling the ↩ Move dialog released the one-shot claim but left the button disabled — found by tests/e2e/knockdown-pushback.spec.mjs, 2026-12-04',
    impl:   (btn, moved) => { btn.disabled = true; if (moved) btn.textContent = '↩ Moved'; return !moved; },
  },
  {
    id:     'disabled-book-still-offered',
    suite:  'source-books',
    module: '../scripts/SR3ESourceBooks.js', klass: 'SR3ESourceBooks', method: 'packAllowed',
    was:    'the Vehicle Designer offered VAUBAN mods from the France Sourcebook, a book switched off by default — a pack read that skipped the book filter (2026-11-09)',
    impl:   function (pack) { return this.rulesetAllows(pack); },
  },
  {
    id:     'vehicle-link-trusted',
    suite:  'designer',
    module: '../scripts/data/gear-design.mjs', klass: 'GearDesign', method: 'normaliseVehicle',
    was:    'not shipped — guards TODO 298: a vehicle design link is untrusted; its chassis, plant, improvements and hand-typed option figures must be cleaned, never taken as given',
    impl:   raw => ({ chassis: '', plant: '', improve: {}, freed: { cf: 0, load: 0 }, smartMaterials: false, options: [], markUpExtra: 0,
      vehicleClass: 'standard', streetIndexExtra: 0, extraNuyen: 0, ...(raw ?? {}) }),
  },
  {
    id:     'design-claims-trusted',
    suite:  'designer',
    module: '../scripts/data/gear-design.mjs', klass: 'GearDesign', method: 'mismatches',
    was:    'not shipped — guards TODO 298: an imported design whose link claims a lower price than the rules give must be warned, never taken on trust',
    impl:   () => [],
  },
  {
    id:     'book-vehicle-mod-unpriced',
    suite:  'designer',
    module: '../scripts/data/vehicle-mods.mjs', klass: 'VehicleMods', method: 'price',
    was:    'not shipped — guards TODO 298: a book vehicle’s mod printed with no price (Turbocharging, R3R p.126) is priced from that vehicle on the page, as on install — never 0¥',
    impl:   () => null,
  },
  {
    id:     'import-drops-spell-force',
    suite:  'importer',
    module: '../scripts/documents/SR3EActor.js', klass: 'SR3EActor', method: 'importedSpellForce',
    was:    'the character importer never set the Force of a spell — every imported spell had force null (Velvet, 2026-11)',
    impl:   () => null,
  },
  {
    id:     'wound-assigned-twice',
    suite:  'open-steps',
    module: '../scripts/data/open-steps.mjs', klass: 'OpenSteps', method: 'runOnce',
    was:    'the Assign-the-wound button applied its boxes on every click from any copy of the card — the chat pop-up, then the chat log, wounded the character twice (TODO 137)',
    impl:   async (acted, key, entry, act) => ({ ...(await act()), acted: { ...(acted ?? {}), [key]: entry } }),
  },
  {
    id:     'implant-is-no-weapon',
    suite:  'cyber-weapons',
    module: '../scripts/data/cyber-weapons.mjs', klass: 'CyberWeapons', method: 'weaponData',
    was:    'an implanted weapon (spur, hand razors, cybergun) gave Essence loss and nothing to attack with (TODO 151)',
    impl:   () => null,
  },
  {
    id:     'limb-weapon-is-no-weapon',
    suite:  'cyber-weapons',
    module: '../scripts/data/cyber-weapons.mjs', klass: 'CyberWeapons', method: 'isCyberweapon',
    was:    'a spur, blade or cybergun built into a cyberlimb (category Cyberlimb Mods) installed with no attack, because only the Cyberweapons category was read (TODO 255)',
    impl:   item => item?.type === 'cyberware' && item?.system?.cyberwareCategory === 'Cyberweapons',
  },
  {
    id:     'built-in-weapon-never-armed',
    suite:  'cyber-weapons',
    module: '../scripts/data/cyber-weapons.mjs', klass: 'CyberWeapons', method: 'implants',
    was:    'a spur built into a cyberarm (its system.installed) was never offered as a weapon — only the actor\'s own items were read (TODO 276)',
    impl:   (items = []) => [...items].filter(i => i?.type === 'cyberware' && !i?.flags?.The2ndChumming3e?.stored),
  },
  {
    id:     'built-in-vcr-never-found',
    suite:  'cyber-capacity',
    module: '../scripts/data/cyber-capacity.mjs', klass: 'CyberCapacity', method: 'findVcr',
    was:    'a VCR built into a cyberskull gave no Control Pool or Driving bonus — the finders read the actor\'s own items only (TODO 276)',
    impl:   (items = []) => [...items].find(i => i?.type === 'cyberware' && /vcr|vehicle\s*control\s*rig/i.test(String(i.name ?? ''))) ?? null,
  },
  {
    id:     'built-in-stress-overwrites-limb',
    suite:  'cyber-capacity',
    module: '../scripts/data/cyber-capacity.mjs', klass: 'CyberCapacity', method: 'patched',
    was:    'Stress on a built-in replaced the mod\'s whole system with the change, wiping its category and rating (TODO 276)',
    impl:   (top, path, changes) => (top?.system?.installed ?? []).map(m => (m?._id === path[0] ? { ...m, system: { installed: [{ ...m.system.installed[0], system: { stress: changes['system.stress'] } }] } } : m)),
  },
  {
    id:     'built-in-weapon-entry-never-orphaned',
    suite:  'cyber-weapons',
    module: '../scripts/data/cyber-weapons.mjs', klass: 'CyberWeapons', method: 'orphans',
    was:    'a spur taken out of a cyberarm (or the arm removed) kept its weapon entry, attacking with nothing behind it (TODO 276)',
    impl:   () => [],
  },
  {
    id:     'cybergun-as-melee',
    suite:  'cyber-weapons',
    module: '../scripts/data/cyber-weapons.mjs', klass: 'CyberWeapons', method: 'gunCode',
    was:    'a cybergun would be built as a melee weapon if its gun code were not read (TODO 151)',
    impl:   () => null,
  },
  {
    id:     'rigger-dumpshock-as-decker',
    suite:  'rigger-shock',
    module: '../scripts/data/rigger-shock.mjs', klass: 'RiggerShock', method: 'dumpShock',
    was:    'a rigger\'s dump shock was a decker\'s — a host\'s System Rating, Body to resist, the track by user mode — not (RC deck + 4)S or 5S Stun with Willpower (SR3 p.156, TODO 198)',
    impl:   () => ({ power: 6, level: 'S', isStun: true, resistAttr: 'body', page: 'SR3 p.156' }),
  },
  {
    id:     'rigger-disorient-no-round-up',
    suite:  'rigger-shock',
    module: '../scripts/data/rigger-shock.mjs', klass: 'RiggerShock', method: 'disorientation',
    was:    'disorientation rounded down — "Divide the number of successes into 30 (round up)" (SR3 p.156, TODO 198)',
    impl:   (s) => { const n = Math.max(1, s | 0); const seconds = Math.floor(30 / n); return { seconds, turns: Math.floor(seconds / 3) }; },
  },
  {
    id:     'rigger-feedback-never',
    suite:  'rigger-shock',
    module: '../scripts/data/rigger-shock.mjs', klass: 'RiggerShock', method: 'feedbackStage',
    was:    'no code path checked a VCR-rigged vehicle\'s damage against its rigger — no 6M/6S Willpower card at Serious or Destroyed (SR3 p.145, TODO 199)',
    impl:   () => null,
  },
  {
    id:     'open-steps-fold-on-finish',
    suite:  'open-steps',
    module: '../scripts/data/open-steps.mjs', klass: 'OpenSteps', method: 'shouldFold',
    was:    'a card folded the moment its last step was taken — a self-clicking dodge declaration folded the attack card before anyone read it (TODO 147, caught by e2e)',
    impl:   (steps = []) => steps.length > 0 && steps.every(s => s.done),
  },
  {
    id:     'fallen-wall-costs-nothing',
    suite:  'blast',
    module: '../scripts/data/blast.mjs', klass: 'Blast', method: 'pastBarrier',
    was:    'a blast through a fallen wall kept its full Power; SR3 p.119 takes the Barrier Rating off (TODO 149)',
    impl:   power => Math.max(0, Number(power) || 0),
  },
  {
    id:     'open-steps-fold-cards-with-no-steps',
    suite:  'open-steps',
    module: '../scripts/data/open-steps.mjs', klass: 'OpenSteps', method: 'finished',
    was:    'a card with no steps counted as finished, so every roll result would fold away unread (TODO 147)',
    impl:   (steps = []) => steps.every(s => s.done),
  },
  {
    id:     'open-steps-attacker-owes-the-defence',
    suite:  'open-steps',
    module: '../scripts/data/open-steps.mjs', klass: 'OpenSteps', method: 'ownerId',
    was:    'the attacker was read as owing the target\'s step, putting the defence on the wrong player (TODO 147)',
    impl:   p => (p?.attackerActorId ?? p?.actorId ?? p?.targetActorId ?? null),
  },
  {
    id:     'ammo-ignores-gun-class',
    suite:  'ammo-stock',
    ...AMMO, method: 'classFits',
    was:    'loose rounds fitted any firearm; SR3 p.279 shares ammunition only within a gun class (TODO 173)',
    impl:   () => true,
  },
  {
    id:     'belt-loads-at-quickness',
    suite:  'ammo-stock',
    ...AMMO, method: 'reloadActions', needsOriginal: '_reloadActionsOriginal',
    was:    'belt-fed loose rounds loaded at Quickness a Complex Action; SR3 p.280 gives Quickness × 2 (TODO 173)',
    impl:   function (sys, o = {}) {
      const mech = String(o.gunMech ?? sys?.loadMechanism ?? '').toLowerCase();
      return this._reloadActionsOriginal(mech === 'belt' ? { ...sys, loadMechanism: 'm' } : sys, { ...o, gunMech: mech === 'belt' ? 'm' : o.gunMech });
    },
  },
  {
    id:     'used-cyberware-stress-1d6-halved',
    suite:  'stress',
    module: '../scripts/data/stress.mjs', klass: 'Stress', method: 'usedStartingPoints',
    was:    'used cyberware started with 1D6 ÷ 2 rounded down (0 on a 1); the maintainer chose M&M p.45\'s 1D3 (TODO 174)',
    impl:   die => Math.floor(Math.max(0, Number(die) || 0) / 2),
  },
  {
    id:     'used-delta-reads-as-delta',
    suite:  'essence',
    ...ACTOR, method: 'gradedEssenceCost',
    was:    'Used Delta read as delta (×.5); M&M p.11 installs it as betaware (TODO 174)',
    impl:   (cost, grade) => {
      const b = parseFloat(cost ?? 0);
      if (!(b > 0)) return 0;
      const k = String(grade ?? '').toLowerCase().replace(/\bused\b/g, '').trim();
      const m = { alpha: 0.8, alphaware: 0.8, beta: 0.6, betaware: 0.6, delta: 0.5, deltaware: 0.5 }[k] ?? 1;
      if (m === 1) return parseFloat(b.toFixed(2));
      return Math.max(0.01, Math.ceil(Number((b * m * 100).toFixed(6))) / 100);
    },
  },
  {
    id:     'area-radius-narrow-per-die',
    suite:  'area-spells',
    ...ITEM, method: 'spellAreaRadius',
    was:    'narrowing an area spell cost 1 die per metre, like widening; SR3 p.181 charges 2 (TODO 171)',
    impl:   (m, w = 0, mode = 'widen') => Math.max(1, mode === 'narrow' ? (Number(m) || 0) - (Number(w) || 0) : (Number(m) || 0) + (Number(w) || 0)),
  },
  {
    id:     'staging-each-side-separately',
    suite:  'net-staging',
    ...ACTOR, method: 'netStagedDamage',
    was:    'the attacker staged up on raw successes and the soak staged down on its own — floor(A/2) − floor(D/2) '
          + 'instead of p.113\'s net comparison (TODO 165)',
    impl:   (base, a, d) => {
      const S = ['L', 'M', 'S', 'D'];
      const up = Math.min(3, S.indexOf(base.level) + Math.floor((Number(a) || 0) / 2));
      const idx = up - Math.floor((Number(d) || 0) / 2);
      return idx < 0 ? { power: base.power, level: null, soaked: true, net: 0 }
                     : { power: base.power, level: S[idx], soaked: false, net: 0 };
    },
  },
  {
    id:     'vehicle-power-rounds-up',
    suite:  'vehicle-targets',
    ...ITEM, method: 'vehicleTargetDamage',
    was:    'Power halved rounding UP and Light passed through at Light (SR3 p.149, TODO 168)',
    impl:   (d, { av = false } = {}) => av ? { damage: d, noEffect: false, note: '' }
      : { damage: { ...d, power: Math.ceil(d.power / 2), level: ({ D: 'S', S: 'M', M: 'L', L: 'L' })[d.level] }, noEffect: false, note: '' },
  },
  {
    id:     'subscriber-list-equals-deck-rating',
    suite:  'drone-network',
    ...DRONENET, method: 'subscriberCap',
    was:    'a subscriber list holding only the deck rating; SR3 p.156: twice the rating (TODO 231)',
    impl:   deck => Math.max(0, Math.floor(Number(deck) || 0)),
  },
  {
    id:     'flux-rounded-to-whole',
    suite:  'drone-network',
    ...DRONENET, method: 'effectiveFlux', needsOriginal: '_effectiveFluxOrig',
    was:    'modified Flux rounded to the nearest whole; SR3 p.137: down to the nearest half (TODO 231)',
    impl:   function (b, t, e) { return Math.round(this._effectiveFluxOrig(b, t, e) + (((Number(b) || 0) * 2) % 1)); },
  },
  {
    id:     'eccm-full-rating-off-flux',
    suite:  'drone-network',
    ...DRONENET, method: 'effectiveFlux', needsOriginal: '_effectiveFluxOrig2',
    was:    'ECCM took its whole rating off Flux; SR3 p.137: −(rating ÷ 2) (TODO 231)',
    impl:   function (b, t, e) { return Math.max(0, this._effectiveFluxOrig2(b, t, 0) - (Number(e) || 0)); },
  },
  {
    id:     'flux-ten-plus-off-the-table',
    suite:  'drone-network',
    ...DRONENET, method: 'rangeMeters',
    was:    'Flux 10+ capped at the 25 km row; SR3 p.137: (2 × Flux) + 10 km (TODO 231)',
    impl:   f => [250, 1000, 2000, 4000, 6000, 9000, 12000, 16000, 20000, 25000][Math.min(9, Math.floor(Number(f) || 0))],
  },
  {
    id:     'active-sensor-rolls-pilot',
    suite:  'drone-network',
    ...DRONENET, method: 'sensorDice',
    was:    'both sensor tests rolled Pilot; SR3 p.136: Active rolls the Sensor Rating (TODO 231)',
    impl:   (_k, { pilot = 0 } = {}) => pilot,
  },
  {
    id:     'affiliating-drone-acts-at-once',
    suite:  'drone-network',
    ...DRONENET, method: 'actWarning',
    was:    'a drone could act the turn it was affiliated; SR3 p.156 forbids it (TODO 231)',
    impl:   ({ fromDeck = false, affiliated = false } = {}) => fromDeck && !affiliated ? 'not affiliated' : '',
  },
  {
    id:     'vcr-plus-one-reaction',
    suite:  'rigging',
    ...RIG, method: 'vcrReaction',
    was:    'a VCR added +1 Reaction per level; SR3 p.301 gives +2 (TODO 167)',
    impl:   (base, vcr) => (Number(base) || 0) + (Number(vcr) || 0),
  },
  {
    id:     'control-pool-without-a-rig',
    suite:  'rigging',
    ...RIG, method: 'controlPool',
    was:    'an unrigged driver had a Control Pool; SR3 p.44: "Only characters with a Vehicle Control Rig" (TODO 167)',
    impl:   (base, vcr) => (Number(base) || 0) + 2 * (Number(vcr) || 0),
  },
  {
    id:     'rcd-drone-rolls-the-riggers-skill',
    suite:  'rigging',
    ...RIG, method: 'droneTestRoller',
    was:    "a drone in RCD rolled the rigger's Gunnery and Driving skills; SR3 p.154: secondary drones use their Pilot Ratings",
    impl:   (_mode, hasRigger) => hasRigger ? 'rigger' : 'pilot',
  },
  {
    id:     'secondary-drone-gets-combat-pool',
    suite:  'rigging',
    ...RIG, method: 'gunneryCombatPool',
    was:    'drone gunnery offered a Combat Pool to a secondary drone (or none to the jumped-in rigger); SR3 p.154/p.157 give it to the primary drone only (0.7.0)',
    impl:   (_roller, available) => Number(available) || 0,
  },
  {
    id:     'vcr-button-leaves-two-primaries',
    suite:  'primary-drone',
    ...PRIM, method: 'toDemote',
    was:    "the vehicle sheet's VCR button left the rigger's other VCR drone primary; SR3 p.154 allows one (TODO 237)",
    impl:   () => [],
  },
  {
    id:     'secondary-drone-fires-unflagged',
    suite:  'primary-drone',
    ...PRIM, method: 'fireWarning',
    was:    'a secondary drone fired while its rigger was jumped into another, unflagged; SR3 p.157 (TODO 237)',
    impl:   () => null,
  },
  {
    id:     'hardened-armour-counts-the-burst',
    suite:  'vehicle-armor',
    ...VARM, method: 'comparedPower',
    was:    'the soak card compared the staged Power, burst / full-auto bonus included, with the vehicle Armor; SR3 p.132 / p.149 leave it out (0.7.0)',
    impl:   (staged) => Number(staged) || 0,
  },
  {
    id:     'stall-speed-never-warns',
    suite:  'aircraft-stall',
    ...STALL, method: 'below',
    was:    'an aircraft below its stall speed raised no warning and no Crash Test offer; the model had no stall speed at all (SR3 p.132, 0.7.0)',
    impl:   () => false,
  },
  {
    id:     'stall-migration-keeps-the-low-speed-as-max',
    suite:  'aircraft-stall',
    ...PACKFIX, method: 'fixActor', needsOriginal: '_fixActorOriginal',
    was:    'owned aircraft kept the stall speed in Speed (the lower number of the 135/340 row) and got no stall speed (SR3 p.132, 0.7.0)',
    impl:   function (actor) {
      const d = this._fixActorOriginal(actor);
      if (!d) return d;
      delete d['system.attributes.speed.value'];
      delete d['system.attributes.speed.base'];
      return d;
    },
  },
  {
    id:     'captains-chair-loses-vcr-initiative',
    suite:  'rigging',
    ...RIG, method: 'usesVcrInitiative',
    was:    `a rigger in RCD rolled ordinary Initiative; SR3 p.154: in the captain's chair Rigger X "receives his usual Initiative bonus"`,
    impl:   mode => mode === 'vcr',
  },
  {
    id:     'mana-spells-deal-stun',
    suite:  'spell-damage',
    ...ITEM, method: 'spellDealsStun',
    was:    'the damage track followed Mana/Physical — Manabolt, Manaball and Death Touch dealt Stun (SR3 p.191, TODO 169)',
    impl:   spell => (spell?.system?.type ?? 'Mana') !== 'Physical',
  },
  {
    id:     'drain-clamps-at-deadly',
    suite:  'spell-damage',
    ...ITEM, method: 'parseDrainFormula', needsOriginal: '_parseDrainFormulaOriginal',
    was:    'Drain Level clamped at Deadly with no +2 Power per level past it (SR3 p.191, TODO 170)',
    impl:   function (code, force, level) {
      const r = this._parseDrainFormulaOriginal(code, force, level);
      if (!r || r.level !== 'D') return r;
      const noPast = this._parseDrainFormulaOriginal(code, force, 'M');
      return { tn: noPast.tn, level: 'D' };
    },
  },
  {
    id:     'overflow-death-at-body',
    suite:  'overflow-death',
    ...ACTOR, method: 'deadFromOverflow',
    was:    'dead at overflow >= Body; SR3 p.125 kills only "by more than the character’s Body Rating" (TODO 166)',
    impl:   (o, b) => (Number(b) || 0) > 0 && (Number(o) || 0) >= (Number(b) || 0),
  },
  {
    id:     'pain-resistance-tn-no-floor',
    suite:  'pain-resistance',
    module: '../scripts/data/pain-resistance.mjs', klass: 'PainResistance', method: 'reduce',
    was:    'the level subtracted with no floor — a TN could fall below 2 (SR3 p.170, TODO 226)',
    impl:   (tn, lvl) => { const t = Math.trunc(Number(tn) || 0), l = Math.max(0, Math.trunc(Number(lvl) || 0)); return { tn: t - l, delta: -l }; },
  },
  {
    id:     'pain-resistance-any-attribute',
    suite:  'pain-resistance',
    module: '../scripts/data/pain-resistance.mjs', klass: 'PainResistance', method: 'applies',
    was:    'offered on every attribute, though p.170 names only Body and Willpower Tests (TODO 226)',
    impl:   () => true,
  },
  {
    id:     'quick-strike-unwounded-boxes',
    suite:  'quick-strike',
    module: '../scripts/data/quick-strike.mjs', klass: 'QuickStrike', method: 'unwounded',
    was:    '"unwounded" read as no boxes on either track; the maintainer ruled it is no injury modifier (MITS p.151, 2026-09-15)',
    impl:   sys => !((sys?.wounds?.physical?.value ?? 0) > 0) && !((sys?.wounds?.stun?.value ?? 0) > 0),
  },
  {
    id:     'gyro-shared-allowance',
    suite:  'gyro',
    ...ACTOR, method: 'gyroOnRecoil',
    was:    'one gyro allowance shared by recoil and movement (p.113 "total") — recoil ate the movement offset; '
          + 'the maintainer ruled the full rating applies to each (2026-09-15, CC p.34)',
    impl:   (rating, recoil) => { const r = Math.max(0, Number(recoil) || 0), g = Math.max(0, Number(rating) || 0);
      const used = Math.min(g, r); return { recoil: r - used, used, left: g - used }; },
  },
  {
    id:     'smartgun-walking-waste',
    suite:  'fire-modes',
    ...ITEM, method: 'walkingWaste',
    was:    'every metre walked wasted a round, smartgun or not — the player had to know p.116 and leave it at 0 (TODO 56.1)',
    impl:   metres => Math.max(0, Math.trunc(Number(metres) || 0)),
  },
  {
    id:     'laser-read-over-whole-text',
    suite:  'gyro',
    ...ACCESSORIES, method: 'fromText',
    was:    '`/laser/` over the whole accessories text — the Ballista\'s Laser Designator and the Sonic Beam '
          + 'Rifle\'s "MP Laser III" battery note were guessed as laser sights (TODO 18)',
    impl:   text => ({ smartgun: /smart/i.test(String(text ?? '')), laserSight: /laser/i.test(String(text ?? '')) }),
  },
  {
    id:     'laser-with-smartlink-unwarned',
    suite:  'laser-smartlink',
    ...ACCESSORIES, method: 'installWarnings',
    was:    'a laser sight installed beside a smartgun said nothing — SR3 p.281 says they cannot be used together (the maintainer, 2026-11-07)',
    impl:   () => [],
  },
  {
    id:     'smart-rows-stack',
    suite:  'laser-smartlink',
    module: '../scripts/SR3ECombatModifiers.js', klass: 'GearRules', method: 'exclusiveGear',
    was:    'smartlink, smart goggles and the shotgun smartlink row could all be ticked and stacked to −4 (SR3 p.112/p.117)',
    impl:   key => (key === 'laserSight' ? ['smartlink', 'smartlinkShot', 'smartGoggles'] : ['smartlink', 'smartlinkShot', 'smartGoggles'].includes(key) ? ['laserSight'] : []),
  },
  {
    id:     'weapon-class-rules-unwarned',
    suite:  'weapon-class-mods',
    ...ACCESSORIES, method: 'classWarnings',
    was:    'a silencer on a revolver, SMG or shotgun, anything on a hold-out, an underbarrel item on a pistol and a fore grip on a rifle said nothing (SR3 pp.276-277, CC p.34; ruled 2026-11-07: warn)',
    impl:   () => [],
  },
  {
    id:     'launcher-on-smg-allowed',
    suite:  'weapon-class-mods',
    ...ACCESSORIES, method: 'tooSmallForLauncher',
    was:    'an underbarrel grenade launcher on an SMG said nothing — SR3 p.277 bars it; widened to everything below an assault rifle (house rule, 2026-11-19)',
    impl:   weapon => ['HOPist', 'LPist', 'MPist', 'HPist', 'VHP', 'GJPist', 'ShtG', 'SptR', 'Snip', 'Carb', 'LCarb'].includes(weapon?.system?.category ?? ''),
  },
  {
    id:     'shotgun-stock-allowed',
    suite:  'item-mods',
    ...ITEMMODS, method: 'blocked',
    was:    'a stock on a shotgun went on; CC p.83 says "Rifles and shotguns may not have this modification" (ruled 2026-11-07: refuse)',
    impl:   (host, mod) => (host?.type === 'firearm' && ['Carb', 'AsRf', 'SptR', 'Snip', 'LCarb'].includes(host?.system?.category)
      && /^stock\b/i.test(String(mod?.name ?? '')) ? 'a rifle has its own stock' : null),
  },
  {
    id:     'imaging-scope-under-barrel',
    suite:  'item-mods',
    ...ITEMMODS, method: 'mountsOf',
    was:    'an imaging scope went on top or under; SR3 p.280: "may only be top-mounted" (the maintainer, 2026-12-27)',
    impl:   mod => (/^(imaging scope|rangefinder)/i.test(mod?.name ?? '') ? ['Top', 'Under'] : String(mod?.system?.mount || /Mount:\s*(?:<\/strong>)?\s*([^<\n]+)/i.exec(String(mod?.system?.description ?? ''))?.[1] || '')
      .split('/').map(s => s.trim()).map(s => ['Top', 'Under', 'Barrel'].find(m => m.toLowerCase() === s.toLowerCase())).filter(Boolean)),
  },
  {
    id:     'rangefinder-under-barrel',
    suite:  'item-mods',
    ...ITEMMODS, method: 'mountsOf',
    was:    'a rangefinder went on top or under; CC p.33 prints Top (the maintainer, 2026-12-27)',
    impl:   mod => (/^rangefinder/i.test(mod?.name ?? '') ? ['Top', 'Under'] : /^imaging scope/i.test(mod?.name ?? '') ? ['Top'] : String(mod?.system?.mount || /Mount:\s*(?:<\/strong>)?\s*([^<\n]+)/i.exec(String(mod?.system?.description ?? ''))?.[1] || '')
      .split('/').map(s => s.trim()).map(s => ['Top', 'Under', 'Barrel'].find(m => m.toLowerCase() === s.toLowerCase())).filter(Boolean)),
  },
  {
    id:     'integral-rc-whole-bracket',
    suite:  'integral-rc',
    ...INTEGRALRC, method: 'extra',
    was:    'the GM window\'s integral row added the whole bracketed RC on top of the plain figure — "2(3)" gave 5, not 3 (SR3 p.276: the bracket is the total)',
    impl:   system => (Number.isFinite(Number(system?.recoilModIntegral)) && system?.recoilModIntegral !== null ? Number(system.recoilModIntegral) : 0),
  },
  {
    id:     'smartlink-2-internal-at-100',
    suite:  'weapon-class-mods',
    ...ACCESSORIES, method: 'internalSmartgunCost',
    was:    'an internal Smartlink-2 priced at 100% of the gun like a Smartlink-1; ruled 2026-11-07: 150% (M&M p.32)',
    impl:   (weapon, mod) => (/internal/i.test(String(mod?.name ?? '')) && /smart/i.test(String(mod?.name ?? '')) && mod?.flags?.The2ndChumming3e?.integral !== true
      ? Math.round(Number(weapon?.system?.cost) || 0) : null),
  },
  {
    id:     'cyberlimb-mod-unmarked',
    suite:  'mod-markings',
    module: '../scripts/data/mod-markings.mjs', klass: 'ModMarkings', method: 'isLimbMod',
    was:    'a cyberlimb mod looked like the ordinary implant of the same name (TODO 256); ruled 2026-11-07 (Q22): a 🦾 chip and a first line',
    impl:   () => false,
  },
  {
    id:     'remington-underbarrel-unwarned',
    suite:  'laser-smartlink',
    ...ACCESSORIES, method: 'noUnderbarrel',
    was:    'a bipod on a Remington 750 / 950 or a Defiance T-250 said nothing; SR3 pp.278-279 print no underbarrel mount (the maintainer, 2026-11-07: warn)',
    impl:   () => false,
  },
  {
    id:     'loose-rounds-shown-as-clips',
    suite:  'ammo-stock',
    ...AMMO, method: 'loadLabel',
    was:    'the sheet printed every stock\'s loadMechanism — loose rounds default to (c), so unloaded rounds and '
          + 'boxes of rounds read "Removable Clip" (TODO 133/142, reported in the trial session)',
    impl:   (sys, labels = {}) => { const m = String(sys?.loadMechanism ?? 'c'); return { code: m, title: labels[m] ?? m }; },
  },
  {
    id:     'clip-rounds-converted-unevenly',
    suite:  'ammo-stock',
    ...AMMO, method: 'reloadsFromRounds',
    was:    'converting a clip stored as rounds (TODO 143) must not round an uneven count into whole reloads — '
          + '35 rounds of a 10-round clip would become 3 clips and lose 5 rounds',
    impl:   (name, sys = {}) => { const m = /(\d+)\s*-?\s*(?:rnd|round)s?\b/i.exec(String(name ?? '')); const per = Number(m?.[1] ?? 0);
      const n = Math.floor(Number(sys?.rounds) || 0); return sys?.countedIn !== 'reloads' && per > 0 && n > 0 ? { reloads: Math.floor(n / per), roundsPerReload: per } : null; },
  },
  {
    id:     'ammo-fits-by-mechanism-only',
    suite:  'ammo-stock',
    ...AMMO, method: 'fits',
    was:    'stock matched the gun by loading mechanism alone — every shipped box of rounds says (c), so 74 '
          + 'revolvers, tube-fed shotguns and break actions had nothing to load (found checking TODO 23)',
    impl:   (sys, gunMech) => !gunMech || String(sys?.loadMechanism ?? 'c').toLowerCase() === String(gunMech).toLowerCase(),
  },
  {
    id:     'bookpage-sta2-not-aliased',
    suite:  'book-page',
    ...BOOKPAGE, method: 'codes',
    was:    'upstream\'s `sta2` read as its own book — all 63 SOTA 2064 documents reported as filed under the wrong one',
    impl:   bp => String(bp ?? '').split(',').map(s => /^([a-z0-9-]+)\./i.exec(s.trim())?.[1]?.toLowerCase()).filter(Boolean),
  },
  {
    id:     'bookpage-placeholder-counts',
    suite:  'book-page',
    ...BOOKPAGE, method: 'missing',
    was:    'only a blank page counted as missing — the SR2 import\'s 314 "sr2.???" looked sourced',
    impl:   bp => !String(bp ?? '').trim(),
  },
  {
    id:     'reload-docks-rounds-for-reloads',
    suite:  'ammo-stock',
    ...AMMO, method: 'reloadPlan',
    was:    'every stock counted in rounds — a "7-round cy reload ×6" wanted 42 rounds and docked 7 '
          + 'per reload (TODO 114, reported in play)',
    impl:   (sys, magSize) => { const have = Number(sys?.rounds) || 0; const loaded = Math.min(magSize, have);
      return { unit: 'rounds', field: 'rounds', loaded, remaining: have - loaded, short: loaded < magSize, mismatch: false }; },
  },
  {
    id:     'reload-keeps-partial-clip',
    suite:  'ammo-stock',
    ...AMMO, method: 'reloadPlan',
    needsOriginal: '_reloadPlan',
    was:    'a reload bigger than the magazine left the clip in stock, so an 8-round gun could draw '
          + 'from one 10-round clip for ever',
    impl:   function (sys, magSize, current, opts) { const p = this._reloadPlan(sys, magSize, current, opts);
      return p.mismatch && sys.roundsPerReload > magSize ? { ...p, remaining: p.remaining + 1 } : p; },
  },
  {
    id:     'swap-keeps-the-old-rounds',
    suite:  'ammo-stock',
    ...AMMO, method: 'reloadPlan',
    needsOriginal: '_reloadPlan',
    was:    'a clip swap that kept the old clip\'s rounds — the maintainer\'s rule is "if you swap mags you '
          + 'get the new amount and lose what was left in the old mag"',
    impl:   function (sys, magSize, current, opts) { const p = this._reloadPlan(sys, magSize, current, opts);
      return p.unit === 'reloads' ? { ...p, discarded: 0 } : p; },
  },
  {
    id:     'loose-rounds-swap-instead-of-topping-up',
    suite:  'ammo-stock',
    ...AMMO, method: 'reloadPlan',
    needsOriginal: '_reloadPlan',
    was:    'the first cut: loose rounds emptied the gun and refilled it, so a shotgun\'s unfired shells vanished',
    impl:   function (sys, magSize, current, opts) { return this._reloadPlan(sys, magSize, {}, opts); },
  },
  {
    id:     'loose-rounds-of-another-type-lost',
    suite:  'ammo-stock',
    ...AMMO, method: 'reloadPlan',
    needsOriginal: '_reloadPlan',
    was:    'loading a different type round by round threw the unfired rounds away — the maintainer: '
          + '"anything that\'s going round by round … shouldn\'t lose the unused rounds"',
    impl:   function (sys, magSize, current, opts) { const p = this._reloadPlan(sys, magSize, current, opts);
      return p.returned ? { ...p, discarded: p.returned, returned: 0 } : p; },
  },
  {
    id:     'b-read-as-belt',
    suite:  'ammo-stock',
    ...AMMO, method: 'kind',
    needsOriginal: '_kind',
    was:    'config.js labelled (b) "Belt"; SR3 p.280 makes it break action — 14 shipped guns, all break-action',
    impl:   function (mech) { return String(mech).toLowerCase() === 'b' ? 'either' : this._kind(mech); },
  },
  {
    id:     'loose-rounds-take-no-time',
    suite:  'ammo-stock',
    ...AMMO, method: 'reloadActions',
    was:    'no action cost shown — loose rounds loaded as fast as a clip (SR3 p.280: a Complex Action per Quickness rounds)',
    impl:   () => ({ complex: 0, simple: 0, text: '' }),
  },
  {
    id:     'ammo-name-no-type',
    suite:  'ammo-stock',
    ...AMMO, method: 'typeFromLabel',
    was:    'the importer\'s old behaviour — an Explosive clip arrived as Regular',
    impl:   () => null,
  },
  {
    id:     'complementary-capped',
    suite:  'ew-skill',
    ...MIJI, method: '_complementaryDice',
    was:    'min(Flux, skill) — a cap that appears in neither SR3 nor R3 (TODO 54.3)',
    // The old signature took two args; the mutant ignores the second the same way the
    // capped version effectively did when skill was the smaller number.
    impl:   (rating) => Math.max(0, Math.min(rating | 0, 6)),
  },
  {
    id:     'recoil-fa-ignores-own-rounds',
    suite:  'fire-modes',
    ...ITEM, method: 'recoilTN',
    was:    'full auto counting only rounds fired BEFORE the burst (R3/SR3 p.115)',
    impl:   ({ mode, roundsBefore = 0, totalComp = 0, isHeavy = false, isShotgun = false }) => {
      const mult = (isHeavy || (isShotgun && mode === 'BF')) ? 2 : 1;
      const own  = mode === 'BF' ? 3 : 0;          // FA wrongly contributes nothing
      return Math.max(0, (roundsBefore + own) - totalComp) * mult;
    },
  },
  {
    id:     'recoil-double-before-compensating',
    suite:  'fire-modes',
    ...ITEM, method: 'recoilTN',
    was:    'doubling heavy-weapon recoil BEFORE compensation ("2 x uncompensated", SR3 p.111)',
    impl:   ({ mode, roundsBefore = 0, roundsThisShot = 0, totalComp = 0,
               isHeavy = false, isShotgun = false }) => {
      const mult = (isHeavy || (isShotgun && mode === 'BF')) ? 2 : 1;
      const own  = mode === 'BF' ? 3 : mode === 'FA' ? Math.max(0, roundsThisShot | 0) : 0;
      return Math.max(0, ((roundsBefore + own) * mult) - totalComp);
    },
  },
  {
    id:     'essence-high-water-mark',
    suite:  'essence',
    ...ACTOR, method: 'essenceValue',
    was:    'max(lost, installed) — blocks a GM correction and grants a free Essence Slot',
    impl:   ({ base = 6, lost = null, installed = 0 } = {}) => {
      const b = Number.isFinite(Number(base)) ? Number(base) : 6;
      const e = Math.max(Number(lost) || 0, Number(installed) || 0);
      return Math.max(0, parseFloat((b - e).toFixed(2)));
    },
  },
  {
    id:     'heal-stage-drops-by-boxes',
    suite:  'healing',
    ...HEAL, method: 'oneLevelDown',
    was:    'healing a level by removing boxes instead of dropping to the next level\'s lowest box. '
          + 'p.127: a Serious wound healed to Moderate has "only three boxes of damage filled in"',
    impl:   boxes => Math.max(0, (Number(boxes) || 0) - 3),
  },
  {
    id:     'heal-stage-no-minimum',
    suite:  'healing',
    ...HEAL, method: 'stageHours',
    was:    'dropping the Healing Table minimum. p.127: "the actual time can never be lower than the minimum time"',
    impl:   ({ level, successes, baseMultiplier = 1, timeMultiplier = 1 } = {}) => {
      const row = { D: 720, S: 480, M: 240, L: 24 }[level]; const s = Number(successes) || 0;
      return !row || s <= 0 ? null : (row * baseMultiplier / s) * timeMultiplier;
    },
  },
  {
    id:     'magic-loss-deadly-untreated-once',
    suite:  'healing',
    ...HEAL, method: 'magicLossRolls',
    was:    'rolling once for a Deadly wound treated without the +2. p.129: "roll 2D6 twice for magic loss"',
    impl:   ({ awakened = false, deadly = false, treatedWithoutMod = false } = {}) => (awakened && (deadly || treatedWithoutMod) ? 1 : 0),
  },
  {
    id:     'medkit-no-complementary-dice',
    suite:  'healing',
    ...HEAL, method: 'firstAidDice',
    was:    'ignoring the medkit when the medic has Biotech. M&M p.138: it "provide[s] Complementary dice '
          + 'for Biotech Tests equal to their rating"',
    impl:   ({ biotech = 0, medkitRating = 0 } = {}) => biotech > 0 ? { dice: biotech, defaulting: false }
      : medkitRating > 0 ? { dice: medkitRating, defaulting: false } : { dice: 0, defaulting: true },
  },
  {
    id:     'stun-ignores-injury-modifiers',
    suite:  'healing',
    ...HEAL, method: 'stunRecovery',
    was:    'a flat TN 2 for Stun recovery. p.126: "This target number is modified by any appropriate '
          + 'Stun or Physical injury modifiers"',
    impl:   ({ body = 0, willpower = 0 } = {}) => ({ dice: Math.max(body, willpower), attribute: willpower > body ? 'Willpower' : 'Body', tn: 2 }),
  },
  {
    id:     'heal-card-player-edits-dice',
    suite:  'healing',
    ...HEAL, method: 'wireCard',
    was:    'the 0.5.1 card: Dice and TN editable by the player, and a GM edit never left the GM\'s '
          + 'own screen (reported in play)',
    impl:   () => {},
  },
  {
    id:     'damage-compensators-inert',
    suite:  'adept-powers',
    ...ACTOR, method: 'damageCompensatorLevel',
    was:    'Damage Compensators did nothing — no code read them (M&M p.71; reported in play)',
    impl:   () => 0,
  },
  {
    id:     'rating-stored-field-only',
    suite:  'item-rating',
    ...RATING, method: 'itemRating',
    was:    'reading system.rating alone — the shipped VCR [2] (rating 0) added nothing to a rigger, '
          + 'and a Medkit [6] read as no rating (reported in play)',
    impl:   item => Number(item?.system?.rating) || 0,
  },
  {
    id:     'rating-name-first',
    suite:  'item-rating',
    ...RATING, method: 'itemRating',
    was:    'the name read before the stored field (the old cyberware-dice order) — a GM\'s edit to '
          + 'the rating never counted',
    impl:   function (item) { return this.ratingFromName(item?.name) ?? (Number(item?.system?.rating) || 0); },
  },
  {
    id:     'rating-trailing-number',
    suite:  'item-rating',
    ...RATING, method: 'ratingFromName',
    was:    'healing\'s old fallback: any trailing number counted, so "Predator 2" was Rating 2',
    impl:   name => { const m = /\[(\d+)\]|\b(\d+)\s*$/.exec(String(name ?? '')); return m ? Number(m[1] ?? m[2]) : null; },
  },
  {
    id:     'rating-range-reads-low',
    suite:  'item-rating',
    ...RATING, method: 'ratingFromName',
    was:    'a range read as its low end — a contact\'s "Utilities at Rating 4-8" became Rating 4',
    impl:   name => { const s = String(name ?? ''); const m = /\[\s*(\d+)\s*\]/.exec(s) ?? /\brating\s*\[?\s*(\d+)/i.exec(s); return m ? Number(m[1]) : null; },
  },
  {
    id:     'gear-null-rating-reads-the-name',
    suite:  'item-rating',
    ...RATING, method: 'itemRating',
    was:    'null read as "look at the name" — the maintainer: "a column where nil means no rating"',
    impl:   function (item) { const s = Number(item?.system?.rating); return s > 0 ? s : (this.knownRating(item?.name) ?? 0); },
  },
  {
    id:     'gear-rating-column-ignored',
    suite:  'item-rating',
    ...RATING, method: 'knownRating',
    was:    'only the name was read, so a plain Medkit (SR3 p.304: rating 3) or a Basic Medkit read 0 '
          + '(reported 2026-09-14: "do we have reliable ratings for all gear? medkits for one")',
    impl:   function (name) { return this.ratingFromName(name); },
  },
  {
    id:     'healing-ignores-rapid-healing',
    suite:  'healing',
    ...HEAL, method: 'healingSituationDice',
    was:    'the healing flow ignored the `healing` situation, so Rapid Healing (SR3 p.170) added nothing',
    impl:   () => ({ dice: 0, labels: [] }),
  },
  {
    id:     'medkit-first-not-best',
    suite:  'healing',
    ...HEAL, method: 'findEquipment',
    was:    'the first matching item, not the best — a Medkit [3] before a Medkit [6] won',
    impl:   function (actors, kind) {
      const re = this.EQUIPMENT[kind];
      for (const a of actors.filter(Boolean)) for (const i of (a.items ?? [])) {
        if (!re.test(String(i.name ?? ''))) continue;
        if (kind === 'medkit' && i.flags?.The2ndChumming3e?.suppliesOut) continue;
        return { actorId: a.id, itemId: i.id, name: i.name, rating: Number(i.system?.rating) || 0 };
      }
      return null;
    },
  },
  {
    id:     'medkit-supplies-refill-any-kit',
    suite:  'healing',
    ...HEAL, method: 'emptyMedkits',
    was:    'TODO 139: restocking ignored whether the kit had run out, so a stocked kit could be "refilled"',
    impl:   function (items) { return [...(items ?? [])].filter(i => this.EQUIPMENT.medkit.test(String(i.name ?? ''))); },
  },
  {
    id:     'heal-own-patients-only',
    suite:  'healing',
    ...HEAL, method: 'patientsFor',
    was:    'the 0.5.1 patient list: only characters you own, so player A could not treat player B '
          + '(reported in play)',
    impl:   (user, actors) => actors.filter(a => (a.type === 'character' || a.type === 'npc') && (user.isGM || a.isOwner)),
  },
  {
    id:     'heal-medic-writes-locally',
    suite:  'healing',
    ...HEAL, method: 'applyToPatient',
    was:    'a medic writing another player\'s wounds from their own client, which has no permission to',
    impl:   async function (patient, op) { return this._applyOp(patient, op); },
  },
  {
    id:     'armor-second-layer-not-halved',
    suite:  'armor-layering',
    ...ACTOR, method: 'layeredArmor',
    was:    'adding the second layer in full. SR3 p.285: "one-half (round down) the rating of the '
          + 'next highest-rated piece" — Twitch is 7 ballistic, not 9',
    impl:   (pieces = [], q = null) => {
      const b = pieces.reduce((s, p) => s + (p.ballistic || 0), 0), i = pieces.reduce((s, p) => s + (p.impact || 0), 0);
      const over = q == null ? 0 : Math.max(0, Math.max(b, i) - q);
      return { ballistic: b, impact: i, sumBallistic: b, sumImpact: i, layered: pieces.filter(p => !p.accessory).length >= 2,
               combatPoolPenalty: Math.ceil(over / 2), quicknessTN: q == null ? 0 : Math.max(0, b - q), pieces: [] };
    },
  },
  {
    id:     'armor-helmet-layered',
    suite:  'armor-layering',
    ...ACTOR, method: 'isArmorAccessory',
    was:    'treating a helmet as a second layer (halved). p.285: its bonus "is added to other armor. '
          + 'This does not count as layering" — the coat-and-helmet case reported in play',
    impl:   () => false,
  },
  {
    id:     'armor-pool-rounds-down',
    suite:  'armor-layering',
    ...ACTOR, method: 'layeredArmor',
    was:    'rounding the Combat Pool loss DOWN. The text says "2 full points", but p.285\'s Twitch, '
          + '3 over, loses 2 dice — only rounding up gives that',
    impl:   (pieces = [], q = null) => {
      const body = pieces.filter(p => !p.accessory), acc = pieces.filter(p => p.accessory);
      const lay = k => { const r = body.map(p => p[k] || 0).sort((a, b) => b - a);
        return (r[0] ?? 0) + Math.floor((r[1] ?? 0) / 2) + acc.reduce((s, p) => s + (p[k] || 0), 0); };
      const b = pieces.reduce((s, p) => s + (p.ballistic || 0), 0), i = pieces.reduce((s, p) => s + (p.impact || 0), 0);
      const over = q == null ? 0 : Math.max(0, Math.max(b, i) - q);
      return { ballistic: lay('ballistic'), impact: lay('impact'), sumBallistic: b, sumImpact: i,
               layered: body.length >= 2, combatPoolPenalty: Math.floor(over / 2),
               quicknessTN: q == null || body.length < 2 ? 0 : Math.max(0, b - q), pieces: [] };
    },
  },
  {
    id:     'armor-one-slot-only',
    suite:  'armor-layering',
    ...ACTOR, method: 'wornArmorItems',
    was:    'the single equippedArmor slot — putting on a helmet took the coat off (TODO 112)',
    impl:   (actor) => [...(actor?.items ?? [])].filter(i => i?.type === 'armor' && i.id === actor?.system?.equippedArmor),
  },
  {
    id:     'stack-merge-duplicates',
    suite:  'armor-layering',
    ...ACTOR, method: 'planStackMove',
    was:    'ignoring an identical stack on the far side, so putting 10 stim patches back beside '
          + 'the stored 3 left two stacks of the same thing (TODO 113)',
    impl:   ({ have, moving } = {}) => {
      const h = Math.floor(Number(have) || 0), m = Math.min(h, Math.max(0, Math.floor(Number(moving) || 0)));
      if (m <= 0) return { moving: 0, sourceQty: h, flipSource: false, target: null, createQty: null };
      return m >= h ? { moving: m, sourceQty: h, flipSource: true, target: null, createQty: null }
                    : { moving: m, sourceQty: h - m, flipSource: false, target: null, createQty: m };
    },
  },
  {
    id:     'essence-zero-reads-as-low',
    suite:  'essence',
    ...ACTOR, method: 'essenceState',
    was:    'treating Essence 0 as merely LOW. SR3 p.55: "An Essence of 0 means you\'re dead" — '
          + 'the danger colour must start AT 0, not below it',
    impl:   v => { const n = Number(v); if (!Number.isFinite(n)) return 'ok';
                   return n < 0 ? 'dead' : n < 1 ? 'low' : 'ok'; },
  },
  {
    id:     'essence-one-reads-as-low',
    suite:  'essence',
    ...ACTOR, method: 'essenceState',
    was:    'warning at exactly 1. SR3 p.55 draws the line at "less than 1"',
    impl:   v => { const n = Number(v); if (!Number.isFinite(n)) return 'ok';
                   return n <= 0 ? 'dead' : n <= 1 ? 'low' : 'ok'; },
  },
  {
    id:     'grade-essence-rounds-down',
    suite:  'essence',
    ...ACTOR, method: 'gradedEssenceCost',
    was:    'rounding the graded Essence cost DOWN. M&M p.45: "Round all numbers up." '
          + 'Rounding down refunds Essence nobody paid for, and Essence is permanent',
    impl:   (cost, grade) => {
      const base = parseFloat(cost ?? 0);
      if (!Number.isFinite(base) || base <= 0) return 0;
      const t = { standard: 1, basic: 1, alpha: 0.8, alphaware: 0.8,
                  beta: 0.6, betaware: 0.6, delta: 0.5, deltaware: 0.5 };
      const m = t[String(grade ?? '').toLowerCase().replace(/\bused\b/g, '').trim()] ?? 1;
      return m === 1 ? parseFloat(base.toFixed(2)) : Math.max(0.01, Math.floor(base * m * 100) / 100);
    },
  },
  {
    id:     'grade-unknown-gets-a-discount',
    suite:  'essence',
    ...ACTOR, method: 'gradedEssenceCost',
    was:    "an unknown grade defaulting to alpha's 0.8 rather than full cost. Bioware's "
          + 'Cultured/Exotic and any GM typo land there, and Essence is PERMANENT, so an '
          + 'over-refund cannot be taken back',
    impl:   (cost, grade) => {
      const base = parseFloat(cost ?? 0);
      if (!Number.isFinite(base) || base <= 0) return 0;
      const t = { standard: 1, basic: 1, alpha: 0.8, alphaware: 0.8,
                  beta: 0.6, betaware: 0.6, delta: 0.5, deltaware: 0.5 };
      const m = t[String(grade ?? '').toLowerCase().replace(/\bused\b/g, '').trim()] ?? 0.8;
      return m === 1 ? parseFloat(base.toFixed(2)) : Math.max(0.01, Math.ceil(base * m * 100) / 100);
    },
  },
  {
    id:     'karma-skill-cost-rounds-up',
    suite:  'karma',
    ...ACTOR, method: 'karmaSkillCost',
    was:    'Math.ceil — the state the system shipped in. p.245 says "round fractions down", '
          + 'so every fractional cost was one karma too expensive; the book prints no '
          + 'fractional example, which is why it survived',
    impl:   (newRating, attrRating, isActive) => {
      const n = Number(newRating) || 0, a = Number(attrRating) || 0;
      const m = n <= a ? (isActive ? 1.5 : 1) : n <= 2 * a ? (isActive ? 2 : 1.5) : (isActive ? 2.5 : 2);
      return Math.ceil(n * m);
    },
  },
  {
    id:     'karma-spec-cost-rounds-up',
    suite:  'karma',
    ...ACTOR, method: 'karmaSpecCost',
    was:    'Math.ceil on specialisations — same p.245 clause, same shipped bug',
    impl:   (newRating, attrRating) => {
      const n = Number(newRating) || 0, a = Number(attrRating) || 0;
      return Math.ceil(n * (n <= a ? 0.5 : n <= 2 * a ? 1 : 1.5));
    },
  },
  {
    id:     'karma-attr-maximum-floors',
    suite:  'karma',
    ...ACTOR, method: 'karmaAttributeMaximum',
    was:    'Math.floor - p.245 prints the maximum rounded UP (7 -> 11, 9 -> 14, troll Body 11 (17)); '
          + 'flooring said "past max" a point early in Spend Karma',
    impl:   (racialLimit) => Math.floor((Number(racialLimit) || 0) * 1.5),
  },
  {
    id:     'spec-rises-with-the-base',
    suite:  'karma',
    ...SKILLRULES, method: 'specsAfterRatingChange',
    was:    'raising the base skill left every specialisation bonus alone, so the specialisation rose '
          + 'with it for free - p.245: Specializations do not automatically increase when the base skill increases',
    impl:   () => null,
  },
  {
    id:     'spec-bonus-goes-negative',
    suite:  'karma',
    ...SKILLRULES, method: 'specsAfterRatingChange',
    was:    'no floor: a base that catches up to the specialisation turned its bonus into a penalty',
    impl:   (specs, o, n) => (!specs?.length || !(o > 0) || !(n > 0) || o === n) ? null
      : specs.map(sp => ({ ...sp, level: (sp.level || 0) - (n - o) })),
  },
  {
    id:     'karma-attr-always-2x',
    suite:  'karma',
    ...ACTOR, method: 'karmaAttributeCost',
    was:    'always 2x the new rating — p.244 charges 3x above the Racial Modified Limit, '
          + 'so raising past the limit cost a third less than it should',
    impl:   (newRating) => (Number(newRating) || 0) * 2,
  },
  {
    id:     'karma-spec-cap-off-the-skill',
    suite:  'karma',
    ...ACTOR, method: 'karmaMaxSpecialisations',
    was:    'gated on the SKILL rating — p.245 caps specialisations at the LINKED ATTRIBUTE '
          + "rating. Brick's Stealth 5 / Quickness 6 is one apart, so the book's own example "
          + 'reads correctly under either rule',
    impl:   () => 5,
  },
  {
    id:     'karma-award-double-counts-the-twentieth',
    suite:  'karma',
    ...ACTOR, method: 'karmaAward',
    was:    'the full award going to Good Karma AND the pool points granted beside it — '
          + "p.244's Shetani has 62 total karma and 59 Good Karma, so the twentieth point "
          + 'goes to the Pool INSTEAD',
    impl:   (totalKarma, amount) => {
      const t = Math.max(0, Number(totalKarma) || 0), a = Math.max(0, Number(amount) || 0);
      const newTotal = t + a;
      return { newTotal, poolGained: Math.floor(newTotal / 20) - Math.floor(t / 20), goodKarma: a };
    },
  },
  {
    id:     'karma-pool-flat-twentieth-for-humans',
    suite:  'karma',
    ...ACTOR, method: 'karmaPoolDivisor',
    was:    'a flat 20 for every metatype — p.246 says "one-twentieth (one-tenth for humans)", '
          + "and the book's only worked example is an ELF, so nothing pinned to it can tell",
    impl:   () => 20,
  },
  {
    id:     'karma-pool-starts-at-zero',
    suite:  'karma',
    ...ACTOR, method: 'karmaPoolForTotal',
    was:    'floor(total / 20) with no starting point — p.244 says "each character starts '
          + 'with 1 Karma Pool", and the data model initialised to 0',
    impl:   (totalKarma) => Math.floor(Math.max(0, Number(totalKarma) || 0) / 20),
  },
  {
    id:     'karma-spec-capped-at-level-2',
    suite:  'karma',
    ...ACTOR, method: 'karmaSpecTargetRating',
    was:    'the sheet hard-capping a specialisation at level 2 — p.245 says "to improve the '
          + 'specialization beyond that, follow the rules above as normal"',
    impl:   (baseRating, currentLevel = 0) =>
      (Number(baseRating) || 0) + Math.min(1, Number(currentLevel) || 0) + 1,
  },
  {
    id:     'missile-parry-tie-catches',
    suite:  'adept-powers',
    ...ACTOR, method: 'missileParryOutcome',
    was:    '>= instead of > — SR3 p.170 says outright "Ties go to the attacker"',
    impl:   (parryHits, attackHits) => ({ caught: (parryHits ?? 0) >= (attackHits ?? 0) }),
  },
  {
    id:     'missile-parry-tn-from-the-erratum',
    suite:  'adept-powers',
    ...ACTOR, method: 'missileParryTN',
    was:    "the book's worked example, whose long-range base of 8 is the GRENADE table's "
          + 'column (p.119) and contradicts the Weapon Range Table (p.111) the rule cites',
    impl:   () => 2,
  },
  {
    id:     'missile-parry-carries-like-a-dodge',
    suite:  'adept-powers',
    ...ACTOR, method: 'missileParryOutcome',
    was:    "p.113's carry rule applied to a Reaction Test — that rule is specific to the "
          + 'DODGE Test, and Missile Parry (p.170) grants no partial credit',
    impl:   (parryHits, attackHits) => ({
      caught:  (parryHits ?? 0) > (attackHits ?? 0),
      carried: (parryHits ?? 0) > (attackHits ?? 0) ? 0 : (parryHits ?? 0),
    }),
  },
  {
    id:     'dodge-tie-goes-to-defender',
    suite:  'dodge-resolution',
    ...ACTOR, method: 'dodgeOutcome',
    was:    '>= instead of > — a tie wrongly counted as a clean miss (SR3 p.113)',
    impl:   (dodgeHits, attackHits) => ({
      cleanMiss: dodgeHits >= attackHits,
      carried:   dodgeHits >= attackHits ? 0 : dodgeHits,
    }),
  },
  {
    id:     'glitch-sr4-threshold',
    suite:  'rule-of-one',
    ...ACTOR, method: 'isRuleOfOne',
    was:    'ones > pool/2 — SR4\u2019s glitch rule, not SR3\u2019s all-ones Rule of One',
    impl:   (ones, pool) => ones > Math.floor(pool / 2),
  },
  {
    id:     'stage-power-past-deadly',
    suite:  'damage-codes',
    ...ITEM, method: 'stageDamage',
    was:    'staging Power past Deadly outside melee (SR3 p.113 discards the surplus)',
    // Melee rules applied unconditionally — the exact shape of the original bug.
    impl:   function (base, net, opts = {}) {
      return this.__origStageDamage(base, net, { ...opts, meleeRules: true });
    },
    needsOriginal: '__origStageDamage',
  },
  {
    id:     'flechette-flag-voids-damage-code',
    suite:  'damage-codes',
    ...ITEM, method: 'parseDamageCode',
    was:    'a trailing (f) flechette flag made the whole code unparseable, so `10S(f)` grenades did no damage (TODO 146)',
    // The parser as it was: only a plain code or a STR expression reads; `(f)` matches neither.
    impl:   function (code) {
      if (!code) return null;
      const isStun = /stun/i.test(code);
      const m = code.trim().replace(/\s*(stun)?\s*$/i, '').trim().match(/^(\d+)\s*([LMSD])$/i);
      return m ? { power: parseInt(m[1]), level: m[2].toUpperCase(), isStun } : null;
    },
  },
  {
    id:     'thrown-grenade-rolls-firearms',
    suite:  'grenade-skill',
    ...ITEM, method: 'weaponSkillFor',
    was:    'no category entry for GR, so a thrown grenade fell through to the Firearms skill (SR3 p.86, TODO 148)',
    impl:   function (code, type) {
      if (code === 'GrLn') return 'Launch Weapons';
      if (code === 'HPist') return 'Pistols';
      return type === 'melee' ? 'Armed Combat' : 'Firearms';
    },
  },
  {
    id:     'defensive-grenade-falls-off-like-offensive',
    suite:  'blast',
    module: '../scripts/data/blast.mjs', klass: 'Blast', method: 'perMetre',
    was:    'every grenade lost 1 Power per metre; a defensive grenade loses 1 per HALF metre (SR3 p.119, TODO 150)',
    impl:   text => (/^\s*[-−–]?\s*\d/.test(String(text ?? '')) ? 1 : null),
  },
  {
    id:     'core-grenades-defensive-loses-one-per-metre',
    suite:  'core-grenades',
    module: '../tools/build-core-grenades.mjs', klass: 'CoreGrenades', method: 'buildDoc',
    was:    'the shipped Defensive grenades carried the Offensive falloff (-1/m) instead of the printed -1/.5m (SR3 p.283, TODO 144)',
    impl:   function (row) {
      const d = this.__origBuild(row);
      d.doc.system.blast = '-1/m';
      return d;
    },
    needsOriginal: '__origBuild',
  },
  {
    id:     'launcher-reads-its-own-blast',
    suite:  'mini-grenade',
    module: '../scripts/data/mini-grenade.mjs', klass: 'MiniGrenade', method: 'round',
    was:    'a launched grenade read the launcher, which has no blast, so a Defensive mini-grenade fell off at -1/m (SR3 p.283, TODO 163)',
    impl:   weaponSystem => weaponSystem,
  },
  {
    id:     'launcher-mixes-grenades',
    suite:  'mini-grenade',
    ...AMMO, method: 'reloadPlan', needsOriginal: '_reloadPlanMini',
    was:    'every mini-grenade is `regular`, so a launcher topped up offensive rounds with defensive ones and fired them all as one grenade (TODO 163)',
    impl:   function (sys, magSize, current = {}, opts = {}) { return this._reloadPlanMini(sys, magSize, { ...current, ammoId: '' }, opts); },
  },
  {
    id:     'mini-grenade-cost-not-doubled',
    suite:  'mini-grenade',
    module: '../scripts/data/mini-grenade.mjs', klass: 'MiniGrenade', method: 'fromGrenade', needsOriginal: '_fromGrenade',
    was:    'the p.283 Mini-grenade row doubles the cost (x2) and adds 2 to Availability; a copy of the grenade row would ship otherwise (TODO 163)',
    impl:   function (g) { return { ...this._fromGrenade(g), cost: g.cost, avail: g.avail }; },
  },
  {
    id:     'coded-flechette-raises-level-twice',
    suite:  'flechette-weapons',
    ...ITEM, method: 'flechetteAmmo',
    was:    'an (f) Damage Code got the full flechette rules, raising its level AGAIN — the code already has the increase (SR3 p.116)',
    impl:   function (system, loaded = 'regular') {
      if (loaded && loaded !== 'regular') return loaded;
      return (system?.flechette === true || /\(f\)/i.test(system?.damage ?? '')) ? 'flechette' : loaded;
    },
  },
  {
    id:     'picker-lists-the-id-less-copy',
    suite:  'pack-repair',
    module: '../scripts/data/pack-repair.mjs', klass: 'PackRepair', method: 'usable',
    was:    'an item opened from a compendium was listed twice in the shop and the pickers, and the copy led nowhere (2026-12-29)',
    impl:   index => [...index ?? []],
  },
  {
    id:     'pack-repair-removes-without-a-twin',
    suite:  'pack-repair',
    module: '../scripts/data/pack-repair.mjs', klass: 'PackRepair', method: 'plan',
    was:    'a broken entry was removable even with no identical twin — deleting the only copy of a document (TODO 145)',
    impl:   entries => {
      const all = [...entries ?? []];
      const broken = all.filter(e => e?._id == null || e._id === '');
      return { broken, removable: broken, kept: [] };
    },
  },
  {
    id:     'damaging-grenade-becomes-an-effect',
    suite:  'area-effect',
    module: '../scripts/data/area-effect.mjs', klass: 'AreaEffect', method: 'of',
    was:    'a grenade WITH a Damage Code was treated as an area-effect grenade, so it skipped its damage and soak (TODO 155)',
    impl:   system => {
      const text = String(system?.areaEffect ?? '').trim();
      const radius = Number(system?.areaRadius);
      if (!text && !(radius > 0)) return null;
      return { text, radius: radius > 0 ? radius : null, turns: null };
    },
  },
  {
    id:     'short-burst-raises-level',
    suite:  'fire-modes',
    ...ITEM, method: 'fireModeDamage',
    was:    'a short burst treated as a weaker burst — +2 Power AND +1 level (SR3 p.115 says the level does NOT rise)',
    impl:   ({ power, level = 'M', mode, rounds = 0, isTracer = false, shortBurst = false }) => {
      const STAGES = ['L', 'M', 'S', 'D'];
      let lvlIdx = STAGES.indexOf(level); if (lvlIdx < 0) lvlIdx = 1;
      let pwr = Number(power) || 0;
      if (mode === 'BF') { pwr += shortBurst ? 2 : 3; lvlIdx = Math.min(3, lvlIdx + 1); }
      else if (mode === 'FA') {
        const rds = Math.max(0, Number(rounds) || 0);
        pwr += isTracer ? (rds - Math.floor(rds / 3)) : rds;
        lvlIdx = Math.min(3, lvlIdx + Math.floor(rds / 3));
      }
      return { power: pwr, level: STAGES[lvlIdx] };
    },
  },
  {
    id:     'one-round-burst-stays-a-burst',
    suite:  'fire-modes',
    ...ITEM, method: 'resolveBurst',
    was:    'a single remaining round resolved as a feeble BURST rather than a single shot (SR3 p.115)',
    impl:   (available) => {
      if (available === null || available === undefined) return { mode: 'BF', rounds: 3, shortBurst: false };
      const have = Math.max(0, Math.trunc(Number(available) || 0));
      if (have >= 3) return { mode: 'BF', rounds: 3, shortBurst: false };
      return { mode: 'BF', rounds: have, shortBurst: true };
    },
  },
  {
    id:     'phase-caps-never-warn',
    suite:  'fire-modes',
    ...ITEM, method: 'phaseFireWarning',
    was:    'no per-phase firing allowance at all — the state before TODO 51',
    impl:   () => null,
  },

  {
    id:     'multi-target-is-full-auto-only',
    suite:  'fire-modes',
    module: '../scripts/documents/SR3EItem.js',
    klass:  'SR3EItem',
    method: 'multiTargetTN',
    was:    "the +2 per additional target reached only full auto, because the dialog kept the "
          + "target ordinal inside its FA-only section — so SA's second shot and BF's second "
          + "burst were both free, and the GM window could not supply the row either",
    impl:   () => 0,
  },

  {
    id:     'walking-fire-waste-is-free',
    suite:  'fire-modes',
    module: '../scripts/documents/SR3EItem.js',
    klass:  'SR3EItem',
    method: 'roundsExpended',
    was:    'the phase cap and recoil were passed the burst size alone while the magazine was '
          + 'decremented by rounds+waste, so a walked round was invisible to the leg that '
          + 'spent it — three targets a metre apart fired 11 rounds against a cap of 10 '
          + 'with no warning',
    impl:   ({ rounds = 0 } = {}) => Math.max(0, Math.trunc(Number(rounds) || 0)),
  },

  {
    id:     'dodge-tn-is-always-four',
    suite:  'dodge-resolution',
    module: '../scripts/documents/SR3EActor.js',
    klass:  'SR3EActor',
    method: 'dodgeTN',
    was:    'the dodge TN was hardcoded 4 with no modifiers at all, so dodging a ten-round '
          + 'burst was exactly as easy as dodging one pistol shot and a Serious-wounded '
          + 'defender dodged as though unhurt',
    impl:   () => 4,
  },
  {
    id:     'dodge-wound-modifier-sign-flipped',
    suite:  'dodge-resolution',
    module: '../scripts/documents/SR3EActor.js',
    klass:  'SR3EActor',
    method: 'dodgeTN',
    was:    'system.woundMod is carried as a NEGATIVE penalty, so it must be subtracted; '
          + 'adding it instead makes wounded defenders HARDER to hit, which reads as '
          + 'perfectly reasonable code',
    impl:   ({ burstRounds = 0, shotgunSpread = 0, woundMod = 0 } = {}) => {
      const n = v => Math.max(0, Math.trunc(Number(v) || 0));
      return 4 + Math.floor(n(burstRounds) / 3) + n(shotgunSpread) + Math.min(0, Math.trunc(Number(woundMod) || 0));
    },
  },

  {
    id:     'melee-tie-deals-no-damage',
    suite:  'full-defense',
    module: '../scripts/documents/SR3EActor.js',
    klass:  'SR3EActor',
    method: 'meleeOutcome',
    was:    'a melee tie was announced as "no damage dealt", where p.122 step 3 says "a tie '
          + 'goes in favor of the attacker" - the attacker hits for base damage and the '
          + 'defender still resists',
    impl:   (a, d) => {
      const x = Math.max(0, Math.trunc(Number(a) || 0));
      const y = Math.max(0, Math.trunc(Number(d) || 0));
      return { winnerIsAtk: x > y, net: Math.abs(x - y), tie: x === y };
    },
  },
  {
    id:     'full-defense-dodge-adds-instead-of-subtracting',
    suite:  'full-defense',
    module: '../scripts/documents/SR3EActor.js',
    klass:  'SR3EActor',
    method: 'fullDefenseOutcome',
    was:    "Full Defense's second-stage dodge SUBTRACTS from the attacker's net before "
          + 'staging (p.124), unlike the ordinary Dodge Test whose successes are added to the '
          + 'Damage Resistance Test and never reduce staging (p.113) - reusing the ordinary '
          + 'rule here silently makes the posture worse than not adopting it',
    impl:   ({ attackHits = 0, skillHits = 0, dodgeHits = 0 } = {}) => {
      const n = v => Math.max(0, Math.trunc(Number(v) || 0));
      const a = n(attackHits), d = n(skillHits), g = n(dodgeHits);
      const blocked = d > a;
      const net = blocked ? 0 : a - d;
      return { blocked, net, cleanMiss: !blocked && g > net, remaining: blocked ? 0 : net,
               dealsDamage: false };
    },
  },
  {
    id:     'full-defense-block-on-a-tie',
    suite:  'full-defense',
    module: '../scripts/documents/SR3EActor.js',
    klass:  'SR3EActor',
    method: 'fullDefenseOutcome',
    was:    'the block test is strict - "if the defender has achieved MORE successes" - so a '
          + 'tie is not a block; relaxing it to >= hands the defender a free block on every '
          + 'level exchange',
    impl:   ({ attackHits = 0, skillHits = 0, dodgeHits = 0 } = {}) => {
      const n = v => Math.max(0, Math.trunc(Number(v) || 0));
      const a = n(attackHits), d = n(skillHits), g = n(dodgeHits);
      const blocked = d >= a;
      const net = blocked ? 0 : a - d;
      const cleanMiss = !blocked && g > net;
      return { blocked, net, cleanMiss,
               remaining: blocked || cleanMiss ? 0 : Math.max(0, net - g), dealsDamage: false };
    },
  },

  // NOTE: there is deliberately NO mutant for `sumMeleeModifiers`'s situational side.
  // This harness patches a STATIC ON A CLASS (`target[m.method] = m.impl`), and
  // `sumMeleeModifiers` is a plain module export — ESM bindings are read-only, so it cannot
  // be swapped from outside. The rule is instead pinned by ten assertions in
  // `melee-modifiers.test.mjs`, including the unknown-side fallback.
  //
  // Writing it anyway is what exposed a hole in the harness on 2026-08-20: `run.mjs`'s parent
  // collapsed the child's exit 2 into 1, so `mutate.mjs` never saw a harness error and
  // reported a mutant that had NEVER RUN as killed, with "0 assertions caught it" as the only
  // clue. Both ends are now guarded — see the comments in those two files.

  {
    id:     'deadly-knockdown-is-just-a-hard-test',
    suite:  'knockdown',
    module: '../scripts/documents/SR3EActor.js',
    klass:  'SR3EActor',
    method: 'knockdownOutcome',
    was:    'p.124 prints NA for Deadly, not 5 - "characters who take a Deadly wound are '
          + 'always knocked down". Treating it as a very hard threshold gives the same answer '
          + 'today and stops doing so the moment anything grants a bonus to the Body Test',
    impl:   ({ level, successes = 0, tested = true } = {}) => {
      const NEEDED = { L: 2, M: 3, S: 4, D: 5 };
      const lvl = String(level ?? '').toUpperCase();
      const needed = NEEDED[lvl] ?? null;
      if (needed === null || !tested) {
        return { needed, automatic: false, knockedDown: false, staggered: false, standing: true };
      }
      const hits = Math.max(0, Math.trunc(Number(successes) || 0));
      if (hits === 0)    return { needed, automatic: false, knockedDown: true,  staggered: false, standing: false };
      if (hits < needed) return { needed, automatic: false, knockedDown: false, staggered: true,  standing: true };
      return { needed, automatic: false, knockedDown: false, staggered: false, standing: true };
    },
  },
  {
    id:     'knockdown-zero-successes-only-staggers',
    suite:  'knockdown',
    module: '../scripts/documents/SR3EActor.js',
    klass:  'SR3EActor',
    method: 'knockdownOutcome',
    was:    'p.124 makes ZERO successes specifically the prone case - "if the character rolls '
          + 'no successes, he falls down" - so staggering needs successes > 0, not merely '
          + 'fewer than needed; folding them together means nobody ever hits the floor',
    impl:   ({ level, successes = 0, tested = true } = {}) => {
      const NEEDED = { L: 2, M: 3, S: 4 };
      const lvl = String(level ?? '').toUpperCase();
      if (lvl === 'D') {
        return { needed: null, automatic: true, knockedDown: true, staggered: false, standing: false };
      }
      const needed = NEEDED[lvl] ?? null;
      if (needed === null || !tested) {
        return { needed, automatic: false, knockedDown: false, staggered: false, standing: true };
      }
      const hits = Math.max(0, Math.trunc(Number(successes) || 0));
      if (hits < needed) return { needed, automatic: false, knockedDown: false, staggered: true, standing: true };
      return { needed, automatic: false, knockedDown: false, staggered: false, standing: true };
    },
  },
  {
    id:     'knockdown-gel-rounds-halve-like-everything-else',
    suite:  'knockdown',
    module: '../scripts/documents/SR3EActor.js',
    klass:  'SR3EActor',
    method: 'knockdownTN',
    was:    'gel rounds resist knockdown against the FULL Power, not half (p.116) - the round '
          + 'is easy to soak and hard to stay upright against, which is the whole point of it',
    impl:   ({ power = 0, strength = 0, isMelee = false } = {}) => {
      if (isMelee) return Math.max(2, Math.trunc(Number(strength) || 0));
      return Math.max(2, Math.floor(Math.max(0, Math.trunc(Number(power) || 0)) / 2));
    },
  },

  {
    id:     'category-bonus-splits-on-slash-too',
    suite:  'skill-category-bonus',
    module: '../scripts/documents/SR3EActor.js',
    klass:  'SR3EActor',
    method: 'parseSkillCategories',
    was:    'the field is split on COMMAS ONLY - "Build/Repair skills" contains a slash, so '
          + 'splitting on it as well tears that category in half and it silently matches '
          + 'nothing, with no error anywhere',
    impl:   raw => String(raw ?? '').split(/[,/]/).map(c => c.trim()).filter(Boolean),
  },
  {
    id:     'category-bonus-excludes-vehicle-skills',
    suite:  'skill-category-bonus',
    module: '../scripts/documents/SR3EActor.js',
    klass:  'SR3EActor',
    method: 'skillCategoryBonus',
    was:    'M&M p.66 covers FIVE categories - the Vehicle sentence is easy to miss, and TODO '
          + '10 did miss it. The bonus is OFFERED for Vehicle skills and the player judges '
          + 'whether the use was physical; dropping the category removes the choice entirely',
    impl:   (bonuses, category) => {
      const want = String(category ?? '').trim().toLowerCase();
      if (!want || want === 'vehicle skills') return { dice: 0, labels: [] };
      let dice = 0;
      const labels = [];
      for (const b of (Array.isArray(bonuses) ? bonuses : [])) {
        const n = Math.trunc(Number(b?.dice) || 0);
        if (n <= 0) continue;
        const cats = (Array.isArray(b?.categories) ? b.categories : [])
          .map(c => String(c ?? '').trim().toLowerCase());
        if (!cats.includes(want)) continue;
        dice += n;
        if (b.label) labels.push(b.label);
      }
      return { dice, labels };
    },
  },

  {
    id:     'martial-arts-are-knowledge-skills',
    suite:  'martial-arts',
    module: '../scripts/config.js',
    klass:  'SR3E',
    method: 'skillTypeForCategory',
    was:    'CC p.87: "Each of these new martial arts skills is considered a Combat skill and '
          + 'uses the standard rules for Active skills... including the use of Combat Pool." '
          + 'Filed as knowledge, Aikido shows in the wrong sheet section and is excluded from '
          + 'every category bonus keyed on Combat skills',
    impl:   category => {
      if (category === 'Language') return 'language';
      if (category === 'Martial Arts') return 'knowledge';
      const active = new Set(['Combat skills', 'Build/Repair skills', 'Magical skills',
        'Physical skills', 'Social skills', 'Technical skills', 'Vehicle skills', 'Martial Arts']);
      return active.has(category) ? 'active' : 'knowledge';
    },
  },
  {
    id:     'martial-arts-aliases-are-separate-skills',
    suite:  'martial-arts',
    module: '../scripts/config.js',
    klass:  'SR3E',
    method: 'resolveMartialArt',
    was:    'the parenthesised names in CC p.87 are the SAME skill under another name - Aikido '
          + '(Jujitsu, Sambo). Treating them as distinct lets a character take all three at '
          + 'full rating, which is three skills where the book has one',
    impl:   () => null,
  },

  {
    id: 'named-design-loses-its-picture', suite: 'weapon-designer-shop',
    was: 'a weapon design with a name of its own imported with the plain pack icon (found 2026-12-28)',
    source: { file: 'scripts/data/gear-design.mjs', to: 'if (weapon && pic) weapon.img = pic;\n    if (weapon && design.name) weapon.name = design.name;', from: 'if (weapon && design.name) weapon.name = design.name;\n    if (weapon && pic) weapon.img = pic;' },
  },
  {
    id: 'tinted-senses-see-a-black-map', suite: 'token-senses',
    was: 'thermographic, ultrasound and astral tokens saw a black map: zeroing colorEffect zeroed the tint sharing its array (found live 2026-12-28)',
    source: { file: 'scripts/SR3ESenses.js', to: 'coloration: { shader: NoAddedColour }', from: 'coloration: { uniforms: { colorEffect: [0, 0, 0] } }' },
  },
  {
    id: 'mundane-aura-under-cores-gold-ring', suite: 'token-senses',
    was: "a mundane aura wore Foundry's gold detection ring and read as Awakened (found live 2026-12-28)",
    source: { file: 'scripts/SR3ESenses.js', to: 'token.detectionFilter = SR3ESenses._glows[kind] ??=', from: 'token.mesh.filters = [SR3ESenses._glows[kind]]; SR3ESenses._glows[kind] ??=' },
  },
  {
    id: 'dim-lamp-bright-at-its-centre', suite: 'token-senses',
    module: '../scripts/data/token-senses.mjs', klass: 'TokenSenses', method: 'lightBand',
    was: 'a target carrying a dim-only light, or standing on one, read as brightly lit, so no Partial Light was offered (found live 2026-12-28)',
    impl: (d, { bright = 0, dim = 0 } = {}) => (d <= bright ? 2 : d <= dim ? 1 : 0),
  },
  {
    id: 'ruler-setting-throws', suite: 'move-budget',
    source: { file: 'scripts/SR3EMoveRuler.js', to: 't.renderFlags.set({ refreshRuler: true })', from: 't.ruler?.refresh?.()' },
    was: 'switching the movement ruler setting raised an error on every client with a token on screen',
  },
  {
    id: 'charge-into-full-defense-costs-nothing', suite: 'charging',
    source: { file: 'scripts/documents/SR3EActor.js', to: "${ctx.charging ? SR3EActor._chargeFailedHtml(atk, ctx.attackerActorId, false) : ''}", from: "${''}" },
    was: 'a charge blocked by Full Defense never cost the charger the Quickness (5) Test (CC p.86)',
  },
  {
    id:     'charging-failure-does-both-tests',
    suite:  'charging',
    module: '../scripts/documents/SR3EActor.js',
    klass:  'SR3EActor',
    method: 'chargingFailure',
    was:    'CC p.86 says the +2 to the Knockdown Test applies INSTEAD of the Quickness test. '
          + 'Returning both punishes one failure twice, and reads as the obvious "apply all '
          + 'consequences" implementation',
    impl:   ({ attackFailed = false, knockdownRequired = false } = {}) => {
      if (!attackFailed) return { quicknessTN: null, knockdownTNMod: 0 };
      return { quicknessTN: 5, knockdownTNMod: knockdownRequired ? 2 : 0 };
    },
  },
  {
    id:     'charging-bonus-is-a-target-number',
    suite:  'charging',
    module: '../scripts/documents/SR3EActor.js',
    klass:  'SR3EActor',
    method: 'chargingPowerBonus',
    was:    'the charge bonus is +1 POWER, not a TN change - nearly every other melee option '
          + 'moves a target number, and Power doubles as the Damage Resistance TN, so dropping '
          + 'it makes the charge do nothing at all',
    impl:   () => 0,
  },

  {
    id:     'martial-arts-not-a-combat-category',
    suite:  'skill-category-bonus',
    module: '../scripts/documents/SR3EActor.js',
    klass:  'SR3EActor',
    method: 'skillCategoryBonus',
    was:    'CC p.87 makes martial arts "considered a Combat skill", so a category bonus '
          + 'covering Combat skills must reach MA:Aikido. Matching the category string alone '
          + 'gave a martial artist Enhanced Articulation on Unarmed Combat and Edged Weapons '
          + 'but not on the skill they actually roll - reported from play',
    impl:   (bonuses, category) => {
      const want = String(category ?? '').trim().toLowerCase();
      if (!want) return { dice: 0, labels: [] };
      let dice = 0;
      const labels = [];
      for (const b of (Array.isArray(bonuses) ? bonuses : [])) {
        const n = Math.trunc(Number(b?.dice) || 0);
        if (n <= 0) continue;
        const cats = (Array.isArray(b?.categories) ? b.categories : [])
          .map(c => String(c ?? '').trim().toLowerCase());
        if (!cats.includes(want)) continue;
        dice += n;
        if (b.label) labels.push(b.label);
      }
      return { dice, labels };
    },
  },

  /* ══════════════════════════════════════════════════════════════════════════════
   *  The lookup tables
   * ══════════════════════════════════════════════════════════════════════════════ */

  {
    id:     'wound-modifier-thresholds-shifted',
    suite:  'tables',
    module: '../scripts/documents/SR3EActor.js',
    klass:  'SR3EActor',
    method: '_trackMod',
    was:    'the Condition Monitor puts Moderate at 3 boxes and Serious at 6 - the book states '
          + 'both in worked prose ("should have only three boxes of damage filled in", and '
          + 'Cybersushi filling 6 boxes for a Serious wound). Shifting either boundary by one '
          + 'changes the target number of EVERY roll a wounded character makes',
    impl:   (boxes) => (boxes >= 7 ? 3 : boxes >= 4 ? 2 : boxes >= 1 ? 1 : 0),
  },

  {
    id:     'crash-power-rounds-down',
    suite:  'tables',
    module: '../scripts/documents/SR3EActor.js',
    klass:  'SR3EActor',
    method: 'crashDamage',
    was:    'p.145 - "The Power of a crash is equal to the vehicle\'s speed divided by 10 and '
          + 'ROUNDED UP". Rounding down understates nine speeds in ten, and at low speed it '
          + 'drops the Power to 0, which would make the Damage Resistance Test automatic',
    impl:   (speed) => {
      const s = Math.max(0, Number(speed) || 0);
      return { power: Math.floor(s / 10),
               level: s >= 201 ? 'D' : s >= 61 ? 'S' : s >= 21 ? 'M' : 'L' };
    },
  },

  {
    id:     'crash-damage-levels-off-by-one',
    suite:  'tables',
    module: '../scripts/documents/SR3EActor.js',
    klass:  'SR3EActor',
    method: 'crashDamage',
    was:    'the IMPACT DAMAGE LEVELS TABLE (p.147) breaks at 21, 61 and 201 metres per turn. '
          + 'Reading the bands as 20/60/200 puts every boundary speed one level too low, and '
          + 'boundary speeds are exactly where a GM types a round number',
    impl:   (speed) => {
      const s = Math.max(0, Number(speed) || 0);
      return { power: Math.max(1, Math.ceil(s / 10)),
               level: s > 201 ? 'D' : s > 61 ? 'S' : s > 21 ? 'M' : 'L' };
    },
  },

  {
    id:     'flechette-doubles-the-higher-armour',
    suite:  'tables',
    module: '../scripts/documents/SR3EActor.js',
    klass:  'SR3EActor',
    method: 'flechetteArmor',
    was:    'p.116 - "use either DOUBLE ITS IMPACT ARMOR RATING or its NORMAL BALLISTIC ARMOR '
          + 'RATING, whichever is higher", i.e. max(impact*2, ballistic). This is the state '
          + 'the system actually shipped in: it doubled the HIGHER of the two, which against '
          + 'ballistic 8 / impact 2 gives 16 where the book gives 8 - exactly twice the '
          + 'armour, making flechette useless against precisely the armour it is meant to be '
          + 'merely poor against. The two readings agree whenever Impact is the higher, which '
          + 'is the common case for light armour and is why it survived',
    impl:   ({ ballistic = 0, impact = 0 } = {}) => Math.max(0, Math.max(ballistic, impact)) * 2,
  },

  {
    id:     'vehicle-damage-initiative-not-mirrored',
    suite:  'tables',
    module: '../scripts/documents/SR3EActor.js',
    klass:  'SR3EActor',
    method: 'vehicleDamageModifiers',
    was:    'the VEHICLE DAMAGE MODIFIERS TABLE (p.145) reads +1/-1, +2/-2, +3/-3 - the '
          + 'Initiative penalty mirrors the target-number modifier exactly, as it does for '
          + 'characters. The -layout PDF dump interleaves the two columns so the penalties '
          + 'appear one row low, which reads as Light having no Initiative penalty at all and '
          + 'a dangling -3 belonging to no row; that misreading is what this pins',
    impl:   (level) => {
      const L = String(level ?? '').trim().toUpperCase();
      switch (L) {
        case 'L': return { tn: 1, initiative:  0, speedReduction: 0    };
        case 'M': return { tn: 2, initiative: -1, speedReduction: 0.25 };
        case 'S': return { tn: 3, initiative: -2, speedReduction: 0.5  };
        default:  return { tn: 0, initiative:  0, speedReduction: 0    };
      }
    },
  },

  {
    id: 'vehicle-damage-by-body', suite: 'tables', module: '../scripts/data/vehicle-damage.mjs', klass: 'VehicleDamage', method: 'level',
    was: 'a vehicle had Body x 2 boxes behind a sheet that drew ten: a Body 3 car could never be destroyed (SR3 p.145; found live 2026-12-25)',
    impl: (boxes, max = 8) => { const f = (Number(boxes) || 0) / max; return f <= 0 ? null : f >= 1 ? 'D' : f >= 0.75 ? 'S' : f >= 0.5 ? 'M' : 'L'; },
  },
  {
    id: 'vehicle-rounds-fired-undeclared', suite: 'vehicle-weapon-recoil',
    was: 'the rounds a vehicle fired were written to a field its model did not declare, so a second burst carried no recoil (found live 2026-12-25)',
    source: { file: 'scripts/data/ActorDataModels.js', to: '      roundsFiredThisPhase: new NumberField({ integer: true, initial: 0, min: 0 }),\n      targetsThisPhase:     new ObjectField(),\n      attributes', from: '      attributes' },
  },

  /* ══════════════════════════════════════════════════════════════════════════════
   *  Adept powers — TODO 60, 63, 64
   * ══════════════════════════════════════════════════════════════════════════════ */

  {
    id:     'improved-ability-uncapped',
    suite:  'adept-powers',
    module: '../scripts/documents/SR3EActor.js',
    klass:  'SR3EActor',
    method: 'improvedAbilityDice',
    was:    'p.169 caps the dice at the LOWER of the base skill rating and Magic - "an adept '
          + 'with Pistols 4 and Magic 5 cannot have more than 4 Improved Ability (Pistols) '
          + 'dice". This is the state the system actually shipped in: the power level was '
          + 'applied with no clamp at all, so a level above the skill rating rolled dice the '
          + 'rules forbid, and it was the ONE adept defect already reaching the table',
    impl:   ({ level = 0 } = {}) => Math.max(0, level),
  },

  {
    id:     'improved-ability-caps-on-the-larger',
    suite:  'adept-powers',
    module: '../scripts/documents/SR3EActor.js',
    klass:  'SR3EActor',
    method: 'improvedAbilityDice',
    was:    'the cap is "whichever is LESS" of skill rating and Magic. Taking the larger of '
          + 'the two passes the book\'s own Pistols 4 / Magic 5 example by accident whenever '
          + 'the level is small, and only diverges once a character invests',
    impl:   ({ level = 0, skillRating = 0, magic = 0 } = {}) =>
      Math.max(0, Math.min(level, Math.max(skillRating, magic))),
  },

  {
    id:     'improved-reflexes-stacks-with-cyber',
    suite:  'adept-powers',
    module: '../scripts/documents/SR3EActor.js',
    klass:  'SR3EActor',
    method: 'reflexBonus',
    was:    'p.169 - "the increase cannot be combined with technological or other magical '
          + 'increases to Reaction or Initiative". Summing is what the system did before '
          + 'TODO 64, and it was invisible only because no adept power carried any data yet; '
          + 'filling the packs would have made it live on the next world load',
    impl:   ({ adeptRea = 0, adeptInit = 0, cyberRea = 0, cyberInit = 0 } = {}) => ({
      rea: adeptRea + cyberRea, initDice: adeptInit + cyberInit,
      conflict: false, source: 'both', dropped: null,
    }),
  },

  {
    id:     'reflex-conflict-resolved-on-reaction-first',
    suite:  'adept-powers',
    module: '../scripts/documents/SR3EActor.js',
    klass:  'SR3EActor',
    method: 'reflexBonus',
    was:    'an Initiative die is worth far more than a point of Reaction across a Combat '
          + 'Turn, so the better package is chosen on DICE first. Comparing Reaction first '
          + 'picks wrong exactly when the two packages are close - +6/+1 wired would beat '
          + 'Improved Reflexes +2/+3',
    impl:   ({ adeptRea = 0, adeptInit = 0, cyberRea = 0, cyberInit = 0 } = {}) => {
      const adept = { rea: adeptRea, initDice: adeptInit };
      const cyber = { rea: cyberRea, initDice: cyberInit };
      const adeptHas = adept.rea !== 0 || adept.initDice !== 0;
      const cyberHas = cyber.rea !== 0 || cyber.initDice !== 0;
      if (!adeptHas) return { ...cyber, conflict: false, source: cyberHas ? 'cyber' : 'none', dropped: null };
      if (!cyberHas) return { ...adept, conflict: false, source: 'adept', dropped: null };
      const adeptWins = adept.rea > cyber.rea
        || (adept.rea === cyber.rea && adept.initDice >= cyber.initDice);
      return adeptWins
        ? { ...adept, conflict: true, source: 'adept', dropped: cyber }
        : { ...cyber, conflict: true, source: 'cyber', dropped: adept };
    },
  },

  {
    id:     'attribute-boost-tn-rounds-down',
    suite:  'adept-powers',
    module: '../scripts/documents/SR3EActor.js',
    klass:  'SR3EActor',
    method: 'attributeBoostTN',
    was:    'p.168 - "a target number equal to one half the base (unaugmented) rating of the '
          + 'Attribute being boosted (ROUND UP)". Rounding down makes every odd-rated '
          + 'attribute a full point easier to boost, and odd ratings are the common case',
    impl:   (baseRating) => Math.max(2, Math.floor((baseRating ?? 0) / 2)),
  },

  {
    id:     'attribute-boost-drain-band-is-exclusive',
    suite:  'adept-powers',
    module: '../scripts/documents/SR3EActor.js',
    klass:  'SR3EActor',
    method: 'attributeBoostDrainLevel',
    was:    'the Attribute Boost Drain Table reads "LESS THAN OR EQUAL TO Racial Modified '
          + 'Limit" and "UP TO Racial Attribute Maximum" - both bands include their boundary. '
          + 'Making them exclusive pushes a boost that lands exactly on the limit up a whole '
          + 'Drain Level, and landing on the limit is the ordinary case',
    impl:   ({ boosted = 0, limit = 6 } = {}) => {
      if (boosted < limit) return 'L';
      if (boosted < Math.round(limit * 1.5)) return 'M';
      return 'S';
    },
  },

  {
    id:     'racial-max-rounds-down',
    suite:  'adept-powers',
    module: '../scripts/documents/SR3EActor.js',
    klass:  'SR3EActor',
    method: 'racialMax',
    was:    'p.244 - the Attribute Maximum is the Racial Modified Limit times 1.5, and the '
          + 'printed table shows 7 -> 11, 9 -> 14, 11 -> 17, 5 -> 8. Flooring gives '
          + '10/13/16/7 and is wrong for four of the twenty non-human cells, always in the '
          + 'direction that makes Drain harsher',
    impl:   (limit) => Math.floor((limit ?? 6) * 1.5),
  },

  {
    id:     'pain-resistance-reduces-the-track',
    suite:  'adept-powers',
    module: '../scripts/documents/SR3EActor.js',
    klass:  'SR3EActor',
    method: 'painAdjustedBoxes',
    was:    'p.170 - "It does not reduce actual damage, only its effect on you". The level '
          + 'comes off the damage used for the injury-modifier LOOKUP, and clamps at zero. '
          + 'Letting it go negative would start crediting an undamaged adept with negative '
          + 'boxes, which reads as a bonus everywhere the number is summed',
    impl:   (boxes, painResistance = 0) =>
      (Math.trunc(Number(boxes) || 0)) - Math.max(0, Math.trunc(Number(painResistance) || 0)),
  },

  {
    id:     'killing-hands-stages-instead-of-replacing',
    suite:  'adept-powers',
    module: '../scripts/documents/SR3EItem.js',
    klass:  'SR3EItem',
    method: 'killingHandsDamage',
    was:    'p.170 - the purchased level REPLACES the base, it does not stage it. Killing '
          + 'Hands (Light) on a (STR)M punch is (STR)L: worse in level, better in kind. '
          + 'Staging would make the cheapest .5-point tier a straight upgrade over a normal '
          + 'punch instead of a trade',
    impl:   (baseCode, level) => {
      const STAGES = ['L', 'M', 'S', 'D'];
      const lvl = String(level ?? '').toUpperCase();
      if (!'LMSD'.includes(lvl) || !lvl) return baseCode;
      const parsed = /^\s*([^\s]+?)([LMSD])\b/.exec(String(baseCode ?? ''));
      if (!parsed) return baseCode;
      const i = STAGES.indexOf(parsed[2]);
      return `${parsed[1]}${STAGES[Math.min(3, i + 1)]}`;
    },
  },

  {
    id:     'situational-bonuses-ignore-their-situation',
    suite:  'adept-powers',
    module: '../scripts/documents/SR3EActor.js',
    klass:  'SR3EActor',
    method: 'situationalBonus',
    was:    'the entire point of the third channel is that a bonus is SCOPED - Counterstrike '
          + 'is "counterattacks only" (MITS p.149) and Sixth Sense "does not apply to any '
          + 'other type of Reaction Test" (p.151). Summing every bonus regardless of '
          + 'situation is what skillBonusDice already does, and is why it could not carry '
          + 'these powers',
    impl:   (bonuses, _situation) => {
      const out = { dice: 0, tn: 0, pool: 0, labels: [] };
      for (const b of (Array.isArray(bonuses) ? bonuses : [])) {
        out.dice += Math.trunc(Number(b?.dice) || 0);
        out.tn   += Math.trunc(Number(b?.tn)   || 0);
        out.pool += Math.trunc(Number(b?.pool) || 0);
        if (b?.label) out.labels.push(b.label);
      }
      return out;
    },
  },

  {
    id:     'enhanced-articulation-reaches-rigging',
    suite:  'adept-powers',
    module: '../scripts/documents/SR3EActor.js',
    klass:  'SR3EActor',
    method: 'reflexBonus',
    was:    'M&M p.66 excludes Enhanced Articulation\'s +1 Reaction from rigging and decking, '
          + 'and derived.reactionNoRigDeck subtracts it ONLY when the cyber package actually '
          + 'landed. reflexBonus (p.169) picks one package or the other, so reporting the '
          + 'adept win as a cyber one makes the subtraction fire against a bonus nobody '
          + 'received - the character loses a point of Reaction they were never given',
    impl:   ({ adeptRea = 0, adeptInit = 0, cyberRea = 0, cyberInit = 0 } = {}) => {
      const adept = { rea: adeptRea, initDice: adeptInit };
      const cyber = { rea: cyberRea, initDice: cyberInit };
      const adeptHas = adept.rea !== 0 || adept.initDice !== 0;
      const cyberHas = cyber.rea !== 0 || cyber.initDice !== 0;
      if (!adeptHas) return { ...cyber, conflict: false, source: cyberHas ? 'cyber' : 'none', dropped: null };
      if (!cyberHas) return { ...adept, conflict: false, source: 'cyber', dropped: null };
      const adeptWins = adept.initDice > cyber.initDice
        || (adept.initDice === cyber.initDice && adept.rea >= cyber.rea);
      return adeptWins
        ? { ...adept, conflict: true, source: 'cyber', dropped: cyber }
        : { ...cyber, conflict: true, source: 'cyber', dropped: adept };
    },
  },

  {
    id:     'pain-editor-zeroes-all-wound-modifiers',
    suite:  'adept-powers',
    module: '../scripts/documents/SR3EActor.js',
    klass:  'SR3EActor',
    method: 'painAdjustedBoxes',
    was:    'M&M p.71 - the Pain Editor ignores penalties from STUN damage only; "Penalties '
          + 'from Physical damage are applied, but without the player\'s knowledge". The '
          + 'derivation recomputes the modifier from the PHYSICAL track rather than zeroing '
          + 'it, and painAdjustedBoxes is what that recomputation runs through. Making it '
          + 'return 0 for everything turns the editor into total immunity, and does the same '
          + 'to Pain Resistance',
    impl:   () => 0,
  },

  {
    id:     'melee-reach-ignores-troll',
    suite:  'racial',
    ...ACTOR, method: 'meleeReach',
    was:    'SR3 p.121 - "Trolls have a natural Reach of 1 that is cumulative with weapon Reach". '
          + 'Melee read weapon Reach alone until 2026-09-12, so a troll with a club fought at 1',
    impl:   (weapon) => {
      const w = Math.trunc(Number(weapon?.system?.reach) || 0);
      return { total: w, weapon: w, natural: 0 };
    },
  },

  {
    id:     'flechette-ignores-dermal-armor',
    suite:  'racial',
    ...ACTOR, method: 'flechetteRaisesLevel',
    was:    'SR3 p.116 - "Dermal armor negates the Damage Level increase of flechette '
          + 'ammunition". Every unarmoured target took the increase until 2026-09-12',
    impl:   ({ ballistic = 0, impact = 0 } = {}) => Math.max(ballistic, impact) <= 0,
  },

  {
    id:     'flechette-dermal-troll-only',
    suite:  'racial',
    ...ACTOR, method: 'dermalArmorSources',
    was:    'SR3 p.116 / M&M p.133 - dermal armor is "plating or sheath", not only a troll\'s '
          + 'hide. Dermal Plating and Dermal Sheath were not recognised until 2026-09-12 (TODO 75)',
    impl:   (actor) => (String(actor?.system?.metatype ?? '').trim().toLowerCase() === 'troll'
      ? ['troll dermal armor'] : []),
  },

  {
    id:     'implant-armor-ignored',
    suite:  'implant-armor',
    ...ACTOR, method: 'implantArmor',
    was:    'SR3 p.300 / M&M p.27-28, p.68 - implant armour is "cumulative with worn armor". '
          + 'The IMP/BAL codes had no field and the soak card read worn armour alone until '
          + '2026-09-12 (TODO 75)',
    impl:   () => ({ impact: 0, ballistic: 0, sources: [] }),
  },

  {
    id:     'implant-armor-zero-means-unset',
    suite:  'implant-armor',
    ...ACTOR, method: 'implantArmor',
    was:    'treating a GM override of 0 as "unset" - the fill-blanks trap the nullable field '
          + 'exists to avoid (the essence.lost pattern)',
    impl:   (items) => {
      const out = { impact: 0, ballistic: 0, sources: [] };
      for (const i of (items ?? [])) {
        if (i?.type !== 'cyberware' && i?.type !== 'bioware') continue;
        const m = String(i.system?.mods ?? '');
        const imp = i.system?.bonusImpact || Number(/([+-]?\d+)IMP/.exec(m)?.[1] ?? 0);
        const bal = i.system?.bonusBallistic || Number(/([+-]?\d+)BAL/.exec(m)?.[1] ?? 0);
        if (!imp && !bal) continue;
        out.impact += imp; out.ballistic += bal;
        out.sources.push({ name: i.name, impact: imp, ballistic: bal });
      }
      return out;
    },
  },

  {
    id:     'collision-ignores-belt-and-armour',
    suite:  'gm-tools',
    ...ACTOR, method: 'collisionPassengerDamage',
    was:    'SR3 p.147 - a seat belt stages collision damage down a level and "only impact '
          + 'armor protects against crash damage". Occupants rolled Body against the full Power '
          + 'at the vehicle\'s level with neither, until 2026-09-13 (TODO 74)',
    impl:   ({ power = 0, level = 'L' } = {}) => ({ power, level, tn: Math.max(2, power) }),
  },

  /* ── Vehicle collisions · TODO 189 (SR3 p.142, p.143, p.147, p.148) ───────────────────────────── */
  {
    id:     'pedestrian-collision-has-no-knockdown',
    suite:  'collisions',
    ...COLLISIONS, method: 'pedestrianSoakFlags',
    was:    'the pedestrian struck by a vehicle gets no Knockdown Test (the original build suppressed it as "the book gives none for '
          + 'a collision"). The maintainer ruled 2026-10-17 that the core Knockdown rule (p.124) applies: being hit by a car is going to suck',
    impl:   () => ({ useImpact: true, noKnockdown: true }),
  },
  {
    id:     'pedestrian-level-not-raised',
    suite:  'collisions',
    ...COLLISIONS, method: 'pedestrian',
    was:    'p.148 - the pedestrian suffers the level ONE STAGE HIGHER than the Impact Damage Levels Table. '
          + 'Reading the table straight undersells every car-on-person collision (Rex Karz\'s 60 m/turn is 6S, not 6M)',
    impl:   ({ speed = 0, table } = {}) => {
      const b = table(Math.max(0, Number(speed) || 0));
      return { speed, pedestrian: { power: b.power, level: b.level, pastDeadly: false }, vehicle: { power: b.power, level: null } };
    },
  },
  {
    id:     'pedestrian-vehicle-level-not-lowered',
    suite:  'collisions',
    ...COLLISIONS, method: 'pedestrian',
    was:    'p.148 - the VEHICLE resists the level one stage LOWER than the table ("a vehicle moving between 1 and 20 '
          + 'meters per turn would take no damage"). Giving it the table\'s level makes every low-speed bump hurt the car',
    impl:   ({ speed = 0, table } = {}) => {
      const b = table(Math.max(0, Number(speed) || 0));
      const up = { L: 'M', M: 'S', S: 'D', D: 'D' }[b.level];
      return { speed, pedestrian: { power: b.power, level: up, pastDeadly: b.level === 'D' }, vehicle: { power: b.power, level: b.level } };
    },
  },
  {
    id:     'pedestrian-past-deadly-capped',
    suite:  'collisions',
    ...COLLISIONS, method: 'pedestrian',
    was:    'p.148 - "If the corresponding Damage Level … is Destroyed, the Power of the collision increases by half '
          + 'of its original value, rounded down". Capping the level and dropping the extra Power makes a 250 m/turn '
          + 'impact no worse than a 70 m/turn one',
    impl:   ({ speed = 0, table } = {}) => {
      const b = table(Math.max(0, Number(speed) || 0));
      const up = { L: 'M', M: 'S', S: 'D', D: 'D' }[b.level];
      const down = { L: null, M: 'L', S: 'M', D: 'S' }[b.level];
      return { speed, pedestrian: { power: b.power, level: up, pastDeadly: b.level === 'D' }, vehicle: { power: b.power, level: down } };
    },
  },
  {
    id:     'collision-target-power-reduced',
    suite:  'collisions',
    ...COLLISIONS, method: 'vehicle',
    was:    'p.143 / p.147 - only the RAMMER reduces the Power it faces by Body x successes; "the Damage Code of 15S '
          + 'is not reduced" for the target. Applying it to both halves the damage every rammed vehicle takes',
    impl:   ({ speedA = 0, speedB = 0, speedDiff = null, ram = null, table } = {}) => {
      const diff = speedDiff == null ? Math.abs(speedA - speedB) : speedDiff;
      const t = table(diff);
      const cut = ram ? (ram.body | 0) * (ram.successes | 0) : 0;
      const p = Math.min(t.power, Math.max(2, t.power - cut));
      return { diff, power: t.power, level: t.level, first: { power: p }, other: { power: p } };
    },
  },
  {
    id:     'collision-accident-reduces-rammer',
    suite:  'collisions',
    ...COLLISIONS, method: 'vehicle',
    was:    'the maintainer\'s ruling (2026-10-17): an ACCIDENTAL collision uses the ram formula WITHOUT the rammer\'s Body x '
          + 'successes reduction. Treating every collision as a ram halves what the car in an accident takes',
    impl:   ({ speedA = 0, speedB = 0, speedDiff = null, ram = null, table } = {}) => {
      const diff = speedDiff == null ? Math.abs(speedA - speedB) : speedDiff;
      const t = table(diff);
      const cut = (ram?.body ?? 3) * (ram?.successes ?? 3);
      return { diff, power: t.power, level: t.level, first: { power: Math.min(t.power, Math.max(2, t.power - cut)) }, other: { power: t.power } };
    },
  },
  {
    id:     'collision-power-floor-dropped',
    suite:  'collisions',
    ...COLLISIONS, method: 'vehicle',
    was:    'p.147 - "Target numbers cannot be reduced below 2": the book\'s Mach 6 faces 2S, not 0S',
    impl:   ({ speedA = 0, speedB = 0, speedDiff = null, ram = null, table } = {}) => {
      const diff = speedDiff == null ? Math.abs(speedA - speedB) : speedDiff;
      const t = table(diff);
      const cut = ram ? (ram.body | 0) * (ram.successes | 0) : 0;
      return { diff, power: t.power, level: t.level, first: { power: Math.max(0, t.power - cut) }, other: { power: t.power } };
    },
  },
  {
    id:     'barrier-stops-only-below',
    suite:  'collisions',
    ...COLLISIONS, method: 'barrier',
    was:    'p.148 - "less than OR EQUAL to the Barrier Rating multiplied by 20, the vehicle comes to a halt". '
          + 'Strict "<" lets a car at exactly BR x 20 smash through',
    impl:   ({ speed = 0, rating = 0, table } = {}) => {
      const th = rating * 20;
      if (speed < th) return { rating, threshold: th, breaksThrough: false, speedAfter: 0, lost: speed, power: null, level: null };
      return { rating, threshold: th, breaksThrough: true, speedAfter: speed - th, lost: th, power: rating, level: table(th).level };
    },
  },
  {
    id:     'barrier-level-from-impact-speed',
    suite:  'collisions',
    ...COLLISIONS, method: 'barrier',
    was:    'p.148 - "Use the LOSS IN SPEED on the Impact Damage Levels Table to determine the Damage Level". '
          + 'Reading the speed the car hit at turns a glass pane into a Deadly collision',
    impl:   ({ speed = 0, rating = 0, table } = {}) => {
      const th = rating * 20;
      if (speed <= th) return { rating, threshold: th, breaksThrough: false, speedAfter: 0, lost: speed, power: null, level: null };
      return { rating, threshold: th, breaksThrough: true, speedAfter: speed - th, lost: th, power: rating, level: table(speed).level };
    },
  },
  {
    id:     'barrier-power-from-speed',
    suite:  'collisions',
    ...COLLISIONS, method: 'barrier',
    was:    'p.148 - "The Power of the collision damage equals the Barrier Rating of the wall". Using speed / 10 (the '
          + 'crash rule) ignores what the car went through',
    impl:   ({ speed = 0, rating = 0, table } = {}) => {
      const th = rating * 20;
      if (speed <= th) return { rating, threshold: th, breaksThrough: false, speedAfter: 0, lost: speed, power: null, level: null };
      return { rating, threshold: th, breaksThrough: true, speedAfter: speed - th, lost: th, power: Math.ceil(speed / 10), level: table(th).level };
    },
  },
  {
    id:     'barrier-keeps-its-speed',
    suite:  'collisions',
    ...COLLISIONS, method: 'barrier',
    was:    'p.148 - the vehicle "loses speed after such a collision, however, equal to the Barrier Rating multiplied by 20"',
    impl:   ({ speed = 0, rating = 0, table } = {}) => {
      const th = rating * 20;
      if (speed <= th) return { rating, threshold: th, breaksThrough: false, speedAfter: 0, lost: speed, power: null, level: null };
      return { rating, threshold: th, breaksThrough: true, speedAfter: speed, lost: th, power: rating, level: table(th).level };
    },
  },
  {
    id:     'braking-crash-at-the-limit',
    suite:  'collisions',
    ...COLLISIONS, method: 'braking',
    was:    'p.142 - "If a vehicle decelerates MORE THAN its Acceleration Rating x 4, it must make a Crash Test". '
          + 'Exactly x 4 is not more than',
    impl:   ({ speed = 0, acceleration = 0, successes = 0 } = {}) => {
      const reduction = Math.min(speed, acceleration * successes);
      return { speedAfter: speed - reduction, reduction, crashTest: reduction >= acceleration * 4 };
    },
  },
  {
    id:     'braking-below-standstill',
    suite:  'collisions',
    ...COLLISIONS, method: 'braking',
    was:    'p.142 - speed changes by Acceleration x successes, but a car cannot go below a standstill (negative speed '
          + 'would read as a collision at a made-up speed)',
    impl:   ({ speed = 0, acceleration = 0, successes = 0 } = {}) => {
      const reduction = acceleration * successes;
      return { speedAfter: speed - reduction, reduction, crashTest: reduction > acceleration * 4 };
    },
  },
  {
    id:     'accident-dodge-needs-zero',
    suite:  'collisions',
    ...COLLISIONS, method: 'dodgeToBeat',
    was:    'the pedestrian\'s optional dodge (a house rule): an accident has no successes, so the weakest hit (1) is '
          + 'assumed - 0 would let a single lucky die dodge a speeding car, and a tie must still go to the vehicle (p.113)',
    impl:   ({ how = 'accident', ramSuccesses = 0, override = null } = {}) => {
      const typed = override === '' || override == null ? null : Number(override);
      if (typed != null && Number.isFinite(typed)) return Math.max(0, Math.trunc(typed));
      return how === 'ram' ? Math.max(1, ramSuccesses | 0) : 0;
    },
  },
  {
    id:     'breakthrough-belt-stages-one',
    suite:  'collisions',
    ...ACTOR, method: 'collisionPassengerDamage',
    was:    'p.148 - through a barrier a restrained passenger takes NO damage and the UNRESTRAINED stage down one; the '
          + 'ordinary crash rule (p.147: a belt stages one level) must not be applied there',
    impl:   ({ power = 0, level = 'L', impact = 0, belted = false } = {}) => {
      const S = ['L', 'M', 'S', 'D'];
      const p = Math.max(0, power - impact);
      const idx = S.indexOf(level) - (belted ? 1 : 0);
      return { power: p, level: idx >= 0 ? S[idx] : null, tn: Math.max(2, p) };
    },
  },

  /* ── Visible threat scan · TODO 321 (SR3 p.45, p.231-232, p.112) ─────────── */
  {
    id:     'threat-successes-below-tn',
    suite:  'visible-threat',
    ...VTHREAT, method: 'successes',
    was:    'p.231 - a die succeeds when its total MEETS the target number; counting dice strictly above it misses the exact hit',
    impl:   (totals = [], tn) => totals.filter(x => Number(x) > Math.max(2, Math.trunc(Number(tn)) || 2)).length,
  },
  {
    id:     'threat-drawn-needs-test',
    suite:  'visible-threat',
    ...VTHREAT, method: 'scan',
    was:    'a weapon in hand is plain sight (no test); requiring a success for it hides the most obvious threat on a bad roll',
    impl:   (targets = [], totals = []) => targets.map(({ id, top }) => ({ id, noticed: !!top && totals.length > 0, successes: 0, tn: null, name: null })),
  },
  {
    id:     'threat-highest-conceal-wins',
    suite:  'visible-threat',
    ...VTHREAT, method: 'mostVisible',
    was:    'the LOWEST Concealability is the most visible (it is the target number to notice); picking the highest shows the best-hidden weapon',
    impl:   (rows = []) => { const w = rows.filter(r => r.kind === 'weapon' && Number.isFinite(r.conceal)).sort((a, b) => b.conceal - a.conceal)[0]; return w ? { id: w.id, name: w.name, state: w.state, conceal: w.conceal, auto: false, rated: true } : null; },
  },
  /* ── The Concealment view · TODO 195 (SR3 p.45, p.231, p.236, p.237, p.270, p.301-303) ─────────── */
  {
    id:     'conceal-search-halved',
    suite:  'concealment',
    ...CONCEAL, method: 'targetNumber',
    was:    'the p.270 half-rating reading of a search, ruled OUT by the maintainer (2026-10-17): p.237 searches against the whole '
          + 'Concealability, plus the Physical Search Modifiers Table. Halving it makes every pat-down twice as easy to win',
    impl:   (c, mode, mod = 0) => Math.max(2, (mode === 'search-full' ? Math.floor(c / 2) : Math.trunc(c)) + Math.trunc(mod)),
  },
  {
    id:     'conceal-search-drops-table-modifier',
    suite:  'concealment',
    ...CONCEAL, method: 'targetNumber',
    was:    'p.237 - a manual search applies the Physical Search Modifiers Table (p.236) on top of the Concealability; '
          + 'a search that ignores the modifier total is the same number whether it takes a second or ten minutes',
    impl:   (c, mode, mod = 0) => Math.max(2, Math.trunc(c) + (mode === 'search-full' ? 0 : Math.trunc(mod))),
  },
  {
    id:     'conceal-no-floor-of-two',
    suite:  'concealment',
    ...CONCEAL, method: 'targetNumber',
    was:    'p.112 - "no target number can ever be less than 2": Concealability 1 must read as 2',
    impl:   (c, _mode, mod = 0) => Math.trunc(c) + Math.trunc(mod),
  },
  {
    id:     'conceal-sorted-most-concealed-first',
    suite:  'concealment',
    ...CONCEAL, method: 'sort', needsOriginal: '_sortOriginal',
    was:    'Concealability is the Perception Test\'s target number, so the LOWEST is the easiest to spot: the list reads '
          + 'least concealed first. Sorting the other way shows the table the best-hidden gear at the top',
    impl:   function (rows) { return this._sortOriginal(rows).reverse(); },
  },
  {
    id:     'conceal-search-table-signs-flipped',
    suite:  'concealment',
    ...CONCEAL, method: 'searchModifier', needsOriginal: '_searchOriginal',
    was:    'p.236 - a LONGER, more professional search is a lower target number (Detailed -1, Deliberate -2); a cursory '
          + 'one by an amateur is higher. Flipping the signs makes careful searches easier to beat',
    impl:   function (o) { const r = this._searchOriginal(o); return { ...r, mod: -r.mod }; },
  },
  {
    id:     'conceal-strip-search-needs-a-roll',
    suite:  'concealment',
    ...CONCEAL, method: 'searchModifier', needsOriginal: '_searchOriginal2',
    was:    'p.236 - a 6-10 minute strip search: "Weapon found" - no test is rolled at all',
    impl:   function (o) { return { ...this._searchOriginal2(o), found: false }; },
  },
  {
    id:     'conceal-synthetic-limb-obvious',
    suite:  'concealment',
    ...CONCEAL, method: 'classifyImplant', needsOriginal: '_classifyOriginal',
    was:    'p.301/p.303 - a SYNTHETIC cyberlimb is disguised, with Concealability 8; only an obvious one is plain sight. '
          + 'Treating both alike hides the one the table can roll against',
    impl:   function (item) {
      const k = this._classifyOriginal(item);
      return k && k.state === 'disguised' && k.conceal === 8 ? { ...k, state: 'obvious', conceal: null } : k;
    },
  },
  {
    id:     'conceal-limb-enhancement-shown',
    suite:  'concealment',
    ...CONCEAL, method: 'classifyImplant', needsOriginal: '_classifyOriginal2',
    was:    'the Cyberlimbs category also holds the enhancements and accessories ("Quickness [5] w/Torso", "Induction Pad"); '
          + 'listing them as limbs would show the table chrome the character does not wear on the outside',
    impl:   function (item) {
      const k = this._classifyOriginal2(item);
      return k ?? (item?.system?.cyberwareCategory === 'Cyberlimbs' ? { state: 'obvious', conceal: null, note: '' } : null);
    },
  },
  {
    id:     'conceal-stored-implant-shown',
    suite:  'concealment',
    ...CONCEAL, method: 'classifyImplant', needsOriginal: '_classifyOriginal3',
    was:    'an implant in the stash is carried, not fitted - it is not on the character\'s body for anyone to see',
    impl:   function (item) {
      return this._classifyOriginal3({ ...item, flags: undefined });
    },
  },
  {
    id:     'conceal-unworn-armour-shown',
    suite:  'concealment',
    ...CONCEAL, method: 'rows', needsOriginal: '_rowsOriginal',
    was:    'only armour actually WORN can be seen: a spare jacket in the kit bag is not on anybody',
    impl:   function (items, o = {}) {
      return this._rowsOriginal(items, { ...o, wornIds: items.filter(i => i.type === 'armor').map(i => i.id) });
    },
  },

  {
    id:     'gm-window-skips-gm-attacking-pc',
    suite:  'attack-negotiate',
    module: '../scripts/SR3EQuery.js', klass: 'SR3EQuery', method: 'gmWindowOpens',
    was:    '"player" mode skipped the GM\'s TN window whenever a GM asked, so the GM attacking '
          + 'a player got no breakdown of the difficulty - reported in play (TODO 94)',
    impl:   (mode, { requesterIsGM = false } = {}) =>
      mode === 'always' || (mode === 'player' && !requesterIsGM),
  },

  {
    id:     'essence-grades-the-graded-cost',
    suite:  'essence',
    ...ACTOR, method: 'baseEssenceCost',
    was:    'M&M p.45 grades the BASE Essence cost once. The total graded whatever sat in '
          + 'essenceCost, which the item sheet and the importer fill with the already-graded '
          + 'figure, so alphaware was discounted twice (TODO 101, found in play)',
    impl:   (item) => item?.system?.essenceCost ?? 0,
  },

  {
    id:     'drain-reads-base-magic',
    suite:  'magic-attribute',
    ...ACTOR, method: 'magicAttribute',
    was:    'SR3 p.183 — Physical Drain when Force exceeds the caster\'s Magic ATTRIBUTE, which '
          + 'Essence loss lowers. Dispelling, banishing and conjuring read magic.base, so one caster '
          + 'at one Force took Physical Drain in one flow and Stun in another (F5)',
    impl:   (attr) => attr?.magic?.base ?? 0,
  },
  {
    id:     'spell-pool-recount-reads-base',
    suite:  'magic-attribute',
    ...ACTOR, method: 'spellPoolFor',
    was:    'spendSpellPool and rollDispel recounted Spell Pool from base INT/WIL/Magic, so a caster '
          + 'whose Magic had dropped could spend dice the sheet did not show (F5)',
    impl:   (attr) => (attr?.magic?.base ?? 0) > 0
      ? Math.floor(((attr.intelligence?.base ?? 0) + (attr.willpower?.base ?? 0) + attr.magic.base) / 3) : null,
  },

  {
    id:     'astral-casting-drain-stays-stun',
    suite:  'magic-attribute',
    ...ACTOR, method: 'drainIsPhysical',
    was:    'SR3 p.183 — "All spells cast while astrally projecting cause physical damage, regardless '
          + 'of Force." Casting only compared Force with Magic, so an astral mage took Stun Drain',
    impl:   (force, attr) => (Number(force) || 0) > (attr?.magic?.value ?? attr?.magic?.base ?? 0),
  },
  {
    id:     'drain-resisted-with-base-willpower',
    suite:  'magic-attribute',
    ...ACTOR, method: 'drainResistRating',
    was:    'the Drain card read base Willpower first, so a Pain Editor\'s or Adrenal Pump\'s +1 '
          + 'Willpower never reached the Drain Resistance Test (SR3 p.183)',
    impl:   (attr, key = 'willpower') => attr?.[key]?.base ?? attr?.[key]?.value ?? 1,
  },
  {
    id:     'sustaining-charges-focus-held-spells',
    suite:  'sustained-spells',
    ...ACTOR, method: 'sustainingTN',
    was:    'SR3 p.178 — the +2 is for spells the character concentrates on; one held by a sustaining '
          + 'focus costs nothing. Counting every entry charges a mage for their focus',
    impl:   actor => 2 * (actor?.system?.sustainedSpells ?? []).length,
  },
  {
    id:     'dodge-ignores-sustained-spells',
    suite:  'sustained-spells',
    ...ACTOR, method: 'dodgeTN',
    was:    'SR3 p.178 — "+2 target modifier per sustained spell applied to all tests"; the Dodge Test '
          + 'rolls through _rollWave, which never adds it, so the dodge prompt must',
    impl:   ({ burstRounds = 0, shotgunSpread = 0, woundMod = 0 } = {}) => {
      const n = v => Math.max(0, Math.trunc(Number(v) || 0));
      return 4 + Math.floor(n(burstRounds) / 3) + n(shotgunSpread) - Math.min(0, Math.trunc(Number(woundMod) || 0));
    },
  },
  {
    id:     'cybercombat-attack-ignores-wounds',
    suite:  'wound-modifiers',
    ...ACTOR, method: '_buildCCParticipant', needsOriginal: '_buildCCParticipantReal',
    was:    'SR3 p.125 — the Injury Modifier applies to nearly all tests except resisting or avoiding '
          + 'damage. The cybercombat card rolls through _rollWave and never added it to the attack',
    impl:   async function (actor) { return this._buildCCParticipantReal(actor, { attacking: false }); },
  },
  {
    id:     'grenade-throw-ignores-wounds',
    suite:  'aoe-throw-tn',
    ...ITEM, method: 'throwPreTN',
    was:    'SR3 p.126 — wound modifiers apply to every test. The grenade dialog built its TN from 4 + '
          + 'range while the throw skipped rollPool\'s wound modifier, so wounds never reached a throw',
    impl:   ({ armorQTN = 0 } = {}) => ({ mod: Math.max(0, Number(armorQTN) || 0), parts: [] }),
  },
  {
    id:     'next-step-before-the-explosions',
    suite:  'interactive-explosions',
    ...ACTOR, method: 'rollThen',
    was:    'SR3 p.38 — above TN 6 a 6 is rolled again. MIJI, banishing and the rest rolled those waves '
          + 'in a silent loop and went straight on to the next dialog (2026-09-14)',
    impl:   async function (actor, pool, tn, { followUp }) {
      let dice = actor._rollWave(pool, tn, true);
      for (let g = 0; g < 50; g++) {
        const idx = dice.flatMap((d, i) => d.needsExplosion ? [i] : []);
        if (!idx.length) break;
        dice = actor._rollWave(pool, tn, false, dice, idx) ?? dice.map(d => ({ ...d, needsExplosion: false }));
      }
      return this.runFollowUp(followUp, dice);
    },
  },
  {
    id:     'opposed-resolves-before-both-explode',
    suite:  'opposed-explosions',
    ...ACTOR, method: 'settleOpposed',
    was:    'SR3 p.38 — above TN 6 a 6 is rolled again. The opposed result was posted off the first '
          + 'wave, so the winner was decided before anyone rolled their explosions (F4)',
    impl:   (record, side, dice) => {
      const r = JSON.parse(JSON.stringify(record));
      if (r.resolved) return { record: r, complete: false, changed: false };
      if (side) r[side] = { dice, done: true };
      r.resolved = true;
      return { record: r, complete: true, changed: true };
    },
  },
  {
    id:     'melee-ignores-wounds',
    suite:  'melee-wounds',
    ...ACTOR, method: 'woundTN',
    was:    'SR3 p.123 — "Character is wounded" is a Melee Modifiers Table row. Both boxing cards '
          + 'roll through _rollWave, which never adds woundMod, so a Serious wound swung at TN 4 (F3)',
    impl:   () => 0,
  },

  {
    id:     'dwarf-toxin-resistance-missing',
    suite:  'racial',
    ...ACTOR, method: 'racialSituational',
    was:    'SR3 p.56 - a dwarf\'s "Resistance (+2 Body) to any disease or toxin". Not '
          + 'modelled at all until 2026-09-12 (TODO 98)',
    impl:   () => [],
  },
  {
    id:     'half-slot-is-a-certain-hit',
    suite:  'cyber-slots',
    ...SLOTS, method: 'systemHit',
    was:    'M&M p.128 - a partly filled Essence slot is a CHANCE, not a hit: "If Leggy had rolled '
          + 'a 6, he might not have taken any damage at all because that slot is only half full … '
          + 'a 50-50 chance between the smartlink getting hit and no damage being done." Reading '
          + 'the slot as occupied-therefore-hit doubles how often a lone cheap implant breaks, and '
          + 'no fill-rule test would notice',
    impl:   (assignment, d6) => {
      const slots = assignment?.slots ?? assignment ?? [];
      const slot  = slots.find(s => s.index === Math.trunc(Number(d6) || 0)) ?? null;
      if (!slot || !slot.entries.length) {
        return { slot: d6, empty: true, partial: false, hitChance: 0, candidates: [], note: 'empty' };
      }
      const candidates = slot.entries.map(e => ({ ...e, share: e.amount / slot.filled }));
      return { slot: d6, empty: false, partial: false, hitChance: 1, candidates, note: 'hit' };
    },
  },
  {
    id:     'wound-effects-count-successes',
    suite:  'cyber-slots',
    ...SLOTS, method: 'woundEffects',
    was:    'M&M p.127 counts the MARGIN OF FAILURE - "the difference between the highest roll and '
          + 'the number of damage boxes suffered" - not successes. a roll of 1,1,2,2,3 against 6 '
          + 'boxes is 3 wound effects; counting successes gives 0 and the whole rule never fires',
    impl:   (dice, boxes) => {
      const rolled = (Array.isArray(dice) ? dice : [dice]).map(Number);
      const b = Math.max(0, Math.trunc(Number(boxes) || 0));
      return rolled.filter(d => d >= b).length;
    },
  },
  {
    id:     'ledger-rewrite-checks-length-only',
    suite:  'ledger',
    ...LEDGER, method: 'reconcile',
    was:    'an append-only check that compares LENGTHS rather than content (TODO 79). A player '
          + 'editing the reason on a past entry, or swapping one entry for another, keeps the array '
          + 'the same length and sails straight through - which is exactly the rewrite the guard '
          + 'exists to stop, and the one a player would actually attempt',
    impl:   (current, next, { isGM = false } = {}) => {
      if (isGM) return { ok: true, why: '' };
      const cur = Array.isArray(current) ? current : [];
      const nxt = Array.isArray(next) ? next : [];
      return nxt.length < cur.length
        ? { ok: false, why: 'the ledger is append-only' }
        : { ok: true, why: '' };
    },
  },
  {
    id:     'ledger-delete-ignores-a-stale-row',
    suite:  'ledger',
    ...LEDGER, method: 'without',
    was:    'a GM delete that trusts the row index alone (TODO 153). The sheet is drawn, a player '
          + 'spends karma, the entries move, and the GM click removes a different line from the '
          + 'one they read',
    impl:   (entries, idx) => (Array.isArray(entries) && idx >= 0 && idx < entries.length
      ? entries.filter((_e, i) => i !== idx) : null),
  },
  {
    id:     'migration-restores-a-burned-pool',
    suite:  'migrations',
    ...LEDGER, method: 'touched',
    was:    'migrations 0.4.5.7 and 0.4.5.11 recognised a Karma Pool by its old default (Karma audit, '
          + '2026-10-25). Burning, added later, lowers the size for ever (SR3 p.246) and can land on that '
          + 'default, so force() gave a burned point back - a human at 34 career karma burning 4 -> 1 got 2',
    impl:   () => false,
  },
  {
    id:     'ledger-duplicate-inherits-history',
    suite:  'ledger',
    ...LEDGER, method: 'inherited',
    was:    'a duplicated character kept its source\'s whole ledger (TODO 193) - Foundry\'s Duplicate '
          + 'copies system.ledger with everything else, so the copy showed the other character\'s '
          + 'awards and purchases as its own: "the ledger is adding things to the wrong characters"',
    impl:   () => false,
  },
  {
    id:     'availability-reduction-shortens-the-wait',
    suite:  'purchasing',
    ...BUY, method: 'reduceAvailability',
    was:    'SR3 p.272 - buying the Availability target number down ADDS to the base time that the '
          + "successes then divide: Cheshire's TN 24 to 12 costs \"24 extra days (2 x 12 = 24)\" and "
          + 'makes the base 14 + 24 = 38, so 2 successes deliver in 19 days. Reading the wait as a '
          + 'reduction of the time instead is the intuitive-but-backwards version, and it still '
          + 'produces a plausible number for every case the book does not work',
    impl:   (avail, streetIndex, reduceBy = 0) => {
      const by = Math.max(0, Math.floor(Number(reduceBy) || 0));
      const capped = Math.min(by, Math.max(0, Number(avail?.tn) || 0));
      return {
        tn: (Number(avail?.tn) || 0) - capped,
        reducedBy: capped,
        extraDays: capped * 2,
        streetIndex: Math.round(((Number(streetIndex) || 0) + capped * 0.1) * 10) / 10,
        baseTime: Math.max(0, (Number(avail?.time) || 0) - capped * 2),
      };
    },
  },
  {
    id:     'credstick-advance-ignored',
    suite:  'purchasing',
    ...BUY, method: 'advanceDue',
    was:    'SR3 p.239 — half the cost of a forged credstick is paid to the fixer in advance; the source-found card never said so (played 2026-11-22)',
    impl:   () => ({ due: 0, items: [] }),
  },
  {
    id:     'haggle-reads-successes-off-the-dice',
    suite:  'purchasing',
    ...BUY, method: 'hits',
    was:    'onNegotiated read `atk.successes` / `def.successes`, but postOpposedResult hands it each side\'s dice '
          + 'ARRAY, so every haggle came out "0 vs 0 — no movement" whatever was rolled (TODO 82; found live 2026-10-26)',
    impl:   side => Math.max(0, Math.floor(Number(side?.successes) || 0)),
  },
  {
    id:     'negotiation-loss-is-merely-no-discount',
    suite:  'purchasing',
    ...BUY, method: 'negotiate',
    was:    'SR3 p.273 - the haggle is a Success Contest and losing it COSTS: "If the player loses, '
          + 'the gamemaster can either raise the price or demand the extra percentage up front." '
          + 'Clamping the adjustment at zero turns every bad roll into a free retry, which nobody '
          + 'at the table would ever notice as wrong',
    impl:   (price, buyerHits, sourceHits) => {
      const net = Math.max(0, Math.floor(Number(buyerHits) || 0) - Math.floor(Number(sourceHits) || 0));
      const adjustment = Math.round(-net * 0.05 * (Number(price) || 0));
      return { net, toBuyer: net > 0, percent: net * 0.05, adjustment,
        price: Math.max(0, Math.round((Number(price) || 0) + adjustment)) };
    },
  },
  {
    id:     'store-price-uses-street-index',
    suite:  'legality',
    ...BUY, method: 'storePrice',
    was:    'SR3 p.273 — "The price listed for all items in SR3 are the legal retail prices … you can get items for the price '
          + 'listed": the Street Index is the shadow market\'s multiplier. Charging it at the store makes the legal path cost '
          + 'what a fixer asks, which is the very thing reported 2026-10-25',
    impl:   (cost, { metatype = '' } = {}) => ({ base: Number(cost) * 3, surcharge: 0, total: Number(cost) * 3, surchargeRate: 0, metatype }),
  },
  {
    id:     'legality-store-default-for-anything',
    suite:  'legality',
    module: '../scripts/data/legality.mjs', klass: 'Legality', method: 'storeByDefault',
    was:    'SR3 p.273 — only a LEGAL item is a Stuffer Shack purchase; "For restricted items — gear with a Legality Code — a '
          + 'permit is necessary". Opening every item on the store would quietly make restricted gear look legal',
    impl:   () => true,
  },
  {
    id:     'legality-route-unknown-to-store',
    suite:  'legality',
    module: '../scripts/data/legality.mjs', klass: 'Legality', method: 'route',
    was:    'TODO 317 (ruled 2026-12-04) — an item with no code or "As Weapon" goes through a contact; sending everything '
          + 'that is not restricted to the store would sell unrecorded and ammunition over the counter (SR3 p.273)',
    impl:   (lines = [], override = '') => {
      const all = [...lines];
      if (override === 'store') return { store: all, contact: [] };
      if (override === 'contact') return { store: [], contact: all };
      const store = [], contact = [];
      for (const l of all) (/^\d/.test(String(l?.legality ?? '')) ? contact : store).push(l);
      return { store, contact };
    },
  },
  {
    id:     'legality-route-gm-override-ignored',
    suite:  'legality',
    module: '../scripts/data/legality.mjs', klass: 'Legality', method: 'route',
    was:    'TODO 317 — the GM keeps an override (warn, never refuse); routing by code alone would take it away',
    impl:   (lines = []) => {
      const store = [], contact = [];
      for (const l of lines) (l?.always || String(l?.legality).trim() === 'Legal' ? store : contact).push(l);
      return { store, contact };
    },
  },
  {
    id:     'legality-permit-misread',
    suite:  'legality',
    module: '../scripts/data/legality.mjs', klass: 'Legality', method: 'classify',
    was:    'SR3 p.273 — "If the restriction level is followed by a "P," then characters may be able to get permits": a '
          + 'restriction-level pattern that swallowed the P read every code as having no permit (caught while building this)',
    impl:   (code) => {
      const c = String(code ?? '').trim().replace(/[–—]/g, '-');
      if (/^legal$/i.test(c)) return { status: 'legal', code: 'Legal', permit: false, defersTo: '' };
      const as = /^as\s+(.+)$/i.exec(c);
      if (as) return { status: 'deferred', code: c, permit: false, defersTo: as[1] };
      const m = /^(\(?[^)]*\)?|\d+)\s*(P?)\s*-\s*([A-Z]{1,3})/i.exec(c);
      return m && c ? { status: 'restricted', code: c, permit: m[2].toUpperCase() === 'P', defersTo: '' } : { status: 'unknown', code: c, permit: false, defersTo: '' };
    },
  },
  {
    id:     'legality-fill-source-only',
    suite:  'legality',
    module: '../scripts/data/legality.mjs', klass: 'Legality', method: 'fillDelta',
    was:    'the 0.9.0 Legality fill read the code only through _stats.compendiumSource — but the hand-kept packs\' ids '
          + '("sr3e-firearm-0072") are not valid document ids, so a dropped gun carries a null source and 35 of 35 world items '
          + 'stayed blank (live check, 2026-10-26). The fill must fall back to type + exact name',
    impl:   (item, table = LEGALITY_TABLE) => {
      if (!['gear', 'firearm', 'melee', 'projectile', 'thrown', 'ammunition', 'armor', 'bioware', 'vehiclemod', 'medical', 'drug'].includes(item?.type)
        || String(item.system?.legality ?? '').trim()) return null;
      const m = /^Compendium\.The2ndChumming3e\.([^.]+)\.Item\.([A-Za-z0-9_-]+)$/.exec(String(item?._stats?.compendiumSource ?? ''));
      const code = m && table?.[m[1]]?.[m[2]]?.[0];
      return code ? { 'system.legality': code } : null;
    },
  },
  {
    id:     'ammo-shop-any-clip-size',
    suite:  'ammo-shop',
    module: '../scripts/data/ammo-shop.mjs', klass: 'AmmoShop', method: 'fits',
    was:    'buying for a gun without the magazine-size match: every N-Rnd Clip of the mechanism is offered, so the SR3 pack\'s '
          + '197 clip documents swamp a 15(c) pistol — the very difficulty reported 2026-10-25',
    impl:   (sys = {}, crit) => {
      if (!crit) return true;
      const mech = String(sys.loadMechanism ?? 'c').toLowerCase();
      return (!crit.mech || mech === crit.mech) && crit.accepts(sys.ammoType || 'regular') && (!crit.launcher || sys.gunClass === 'GrLn');
    },
  },
  {
    id:     'ammo-shop-offers-other-weapons-rounds',
    suite:  'ammo-shop',
    module: '../scripts/data/ammo-shop.mjs', klass: 'AmmoShop', method: 'fits',
    was:    'the reload rule alone: a box with no class fits any gun, so Assault Cannon shells, darts and mortar rounds (filed as '
          + 'ordinary loose rounds) were offered to an Ares Predator',
    impl:   (sys = {}, crit) => {
      if (!crit) return true;
      const reloads = ['c', 'm', 'b', 'cy', 'belt', 'drum'].includes(String(sys.loadMechanism ?? 'c').toLowerCase()) && sys.countedIn === 'reloads';
      if (reloads && crit.magSize > 0 && Number(sys.roundsPerReload) !== crit.magSize) return false;
      const mech = String(sys.loadMechanism ?? 'c').toLowerCase();
      if (crit.launcher) return sys.gunClass === 'GrLn';
      if (sys.gunClass && crit.classes && !crit.classes.includes(sys.gunClass)) return false;
      return (!crit.mech || mech === crit.mech || !reloads) && crit.accepts(sys.ammoType || 'regular');
    },
  },
  {
    id:     'ammo-shop-stamp-overwrites',
    suite:  'ammo-shop',
    module: '../scripts/data/ammo-shop.mjs', klass: 'AmmoShop', method: 'stamp',
    was:    'fill blanks, never overwrite: a box that already states its class (a launcher\'s GrLn mini-grenade) would be '
          + 're-stamped with the buying gun\'s class',
    impl:   (_box, crit) => crit?.gunClass || null,
  },
  {
    id:     'shotgun-ammo-needs-the-checkbox',
    suite:  'roomsweeper',
    ...ITEM, method: 'weaponAcceptsAmmoType',
    was:    'shipped in 0.8.0 (reported 2026-10-28): only the Shotgun rules box was read, so a category-ShtG Ares Thunderer '
          + 'with it unticked was offered, sold and loaded Explosive clips (shotgun rules take normal or shot, SR3 p.277)',
    impl:   (system, ammoType = 'regular') => (system?.shotgunRules === true ? ['regular', 'shot'].includes(ammoType || 'regular') : true),
  },
  {
    id:     'spare-clip-fits-any-gun',
    suite:  'spare-clips',
    module: '../scripts/data/ammo-stock.mjs', klass: 'AmmoStock', method: 'weaponFits',
    was:    'shipped to 0.9.1 (TODO 203): a spare clip went into any gun of its mechanism, though SR3 p.281 says clips are not '
          + 'interchangeable from weapon to weapon even within the same class',
    impl:   () => true,
  },
  {
    id:     'sling-thrown-away',
    suite:  'thrown-weapons',
    module: '../scripts/data/thrown-weapons.mjs', klass: 'ThrownWeapons', method: 'isConsumed',
    was:    'shipped to 0.9.1 (TODO 363): the Sling Shot shares the shuriken category, so firing it used up the sling',
    impl:   (item, cats = []) => item?.type === 'thrown' || (item?.type === 'projectile' && cats.includes(item.system?.category ?? '')),
  },
  {
    id:     'sling-rolls-throwing',
    suite:  'thrown-weapons',
    module: '../scripts/data/thrown-weapons.mjs', klass: 'ThrownWeapons', method: 'skillCode',
    was:    'shipped to 0.9.1 (TODO 411): the Sling Shot\'s shuriken range code made it roll Throwing Weapons (CC p.13)',
    impl:   () => null,
  },
  {
    id:     'sling-str-min-on-the-wrong-sling',
    suite:  'thrown-weapons',
    module: '../scripts/data/thrown-weapons.mjs', klass: 'ThrownWeapons', method: 'fixStrMin',
    was:    'guards TODO 414: matching on the Strength Minimum alone would rewrite the real Strength 2 sling (4L, 10¥)',
    impl:   item => (Number(item?.system?.strMin) === 2 ? { 'system.strMin': 1 } : null),
  },
  {
    id:     'wall-after-the-vehicle-halves',
    suite:  'rocket',
    module: '../scripts/data/rocket.mjs', klass: 'Rocket', method: 'behindWall',
    was:    'shipped to 0.9.1 (TODO 412): a vehicle behind a fallen wall took Power / 2 - rating; the maintainer: the wall first',
    impl:   function ({ power, level }, rating, target, toVehicle) {
      const met = this.barrierRating(rating, target.warhead);
      const v = this.targetCode({ power, level }, target, toVehicle);
      return { met, ...v, power: Math.max(0, v.power - met) };
    },
  },
  {
    id:     'grenade-vehicle-not-reduced',
    suite:  'rocket',
    module: '../scripts/data/rocket.mjs', klass: 'Rocket', method: 'targetCode',
    was:    'shipped to 0.9.1 (TODO 364): only a rocket warhead was reduced against a vehicle; a grenade hit it with its full code (SR3 p.149)',
    impl:   ({ power, level }, { isVehicle, warhead, ammoType = null }, toVehicle) => {
      if (!isVehicle || !warhead) return { power, level, ammoType };
      if (warhead === 'av') return { power, level, ammoType: 'antiVehicle' };
      const vd = toVehicle({ power, level }, { av: false });
      return { power: vd.damage.power, level: vd.damage.level, ammoType, noEffect: vd.noEffect };
    },
  },
  {
    id:     'rocket-intelligence-keeps-the-scatter',
    suite:  'rocket',
    module: '../scripts/data/rocket.mjs', klass: 'Rocket', method: 'scatterReduction',
    was:    'resolving a missile like a rocket: its Intelligence never came off the scatter (SR3 p.120)',
    impl:   (successes, perSuccess) => successes * perSuccess,
  },
  {
    id:     'rocket-av-pierces-people',
    suite:  'rocket',
    module: '../scripts/data/rocket.mjs', klass: 'Rocket', method: 'targetCode',
    was:    'handing the anti-vehicle type to everyone in the blast, so a person\'s hardened armour counted at half',
    impl:   ({ power, level }) => ({ power, level, ammoType: 'antiVehicle' }),
  },
  {
    id:     'ammo-shop-drop-misfit-silent',
    suite:  'ammo-shop',
    module: '../scripts/data/ammo-shop.mjs', klass: 'AmmoShop', method: 'dropWarning',
    was:    'shipped in 0.8.0 (reported 2026-10-28): an Explosive clip dropped on an Ares Thunderer’s 🛒 Buy ammo was '
          + 'bought and stamped Shotgun with no word, and the gun’s reload then refused it (shotgun rules, SR3 p.277)',
    impl:   () => null,
  },
  {
    id:     'buy-haggle-leaves-pay-live',
    suite:  'purchasing',
    ...BUY, method: 'cardButtons',
    was:    'shipped in 0.8.0 (reported 2026-10-25): the Source found card kept its 💴 Pay live after a 🤝 haggle, '
          + 'at the asking price the haggle had replaced, and only the clicking browser knew the button was used — '
          + 'the GM saw the card as untouched and could pay it a second time',
    impl:   (acted = {}) => (acted?.['buy:pay'] ? { negotiate: 'Already paid for.', pay: 'Paid.' }
      : acted?.['buy:negotiate'] ? { negotiate: 'Already haggled.', pay: null } : { negotiate: null, pay: null }),
  },
  {
    id:     'boat-design-had-an-off-road-handling',
    suite:  'vehicle-design',
    module: '../scripts/data/vehicle-design.mjs', klass: 'VehicleDesign', method: 'handling',
    was:    'found by the designer sweep 2026-12-28: a chassis with one Handling figure (a boat) showed "NaN" for off-road Handling in the '
          + 'tuning table, and the designer sold an improvement to it that nothing uses',
    impl:   text => { const m = /^(\d+)\s*\/\s*(\d+)$/.exec(String(text)); const n = Number(text); return m ? { on: +m[1], off: +m[2] } : text != null && Number.isFinite(n) ? { on: n, off: n } : null; },
  },
  {
    id:     'modded-buy-no-level-for-host-priced-mods',
    suite:  'modded-buy',
    module: '../scripts/data/mod-catalog.mjs', klass: 'ModCatalog', method: 'levelRange',
    was:    'reported by a live check 2026-12-28: Buy modded offered a level only for mods with a printed price list, so drive-by-wire, '
          + 'turbocharging and the suspensions (priced from the vehicle, R3R pp.126-135) could only be bought at level 1',
    impl:   () => null,
  },
  {
    id:     'modded-buy-mods-priced-only-as-printed',
    suite:  'modded-buy',
    module: '../scripts/data/modded-buy.mjs', klass: 'ModdedBuy', method: 'quote',
    was:    'TODO 283 - a quote that summed printed prices only: the internal smartgun (priced from the gun, SR3 p.281), '
          + 'drive-by-wire (from the vehicle, R3R p.129) and gel packs (the armour x5, CC p.53) all came out wrong',
    impl:   (host, mods = []) => {
      const lines = [{ name: host?.name, cost: Number(host?.system?.cost) || 0, basis: 'fixed', availability: '', part: 'host' },
        ...mods.map(m => ({ name: m.data.name, cost: Number(m.data.system?.cost) || 0, basis: 'fixed', availability: '', part: 'mod' }))];
      return { kind: 'weapon', lines, total: lines.reduce((s, l) => s + l.cost, 0), slowest: { tn: 0, time: 0, unit: 'day', code: '', name: '' },
        warnings: [], built: { ...host, system: { ...host?.system, installed: mods.map(m => m.data) } }, mods: mods.map(m => m.data), refs: mods.map(m => ({ itemUuid: m.ref ?? '', level: null, cost: Number(m.data.system?.cost) || 0 })) };
    },
  },
  {
    id:     'modded-buy-search-offers-any-mod',
    suite:  'modded-buy',
    module: '../scripts/data/modded-buy.mjs', klass: 'ModdedBuy', method: 'listed',
    was:    'found live 2026-12-28 - the search entry never carried what a mod is for, so a gun was offered armour mods and plain gear',
    impl:   (kind, entry) => kind === 'vehicle' ? entry?.type === 'vehiclemod' : entry?.type !== 'vehiclemod',
  },
  {
    id:     'modded-buy-first-part-sets-availability',
    suite:  'modded-buy',
    module: '../scripts/data/cart.mjs', klass: 'Cart', method: 'slowest',
    was:    'TODO 283 - the lot sourced against the host only (the first part), so a restricted mod rode in at the gun TN (SR3 p.272)',
    impl:   (lines = []) => ({ tn: Number(lines[0]?.tn) || 0, time: Number(lines[0]?.time) || 0, unit: lines[0]?.unit || 'day' }),
  },
  {
    id:     'cart-surcharge-rounded-per-unit',
    suite:  'cart',
    ...CART, method: 'storePrice',
    was:    'TODO 284 - the troll surcharge (SR3 p.272, +25%) rounded on each unit and multiplied: four ¥31 clips '
          + 'came to 4 × ¥39 = ¥156 instead of ¥155 on the total',
    impl:   (lines = [], { metatype = '' } = {}) => {
      const sur = { dwarf: 0.10, troll: 0.25 }[String(metatype).toLowerCase()] ?? 0;
      const total = lines.reduce((s, l) => s + Math.round(Number(l.cost) * (1 + sur)) * Math.max(1, Math.floor(Number(l.quantity) || 1)), 0);
      return { base: total, surcharge: 0, total, surchargeRate: sur };
    },
  },
  {
    id:     'cart-quantity-ignored-in-price',
    suite:  'cart',
    ...CART, method: 'listCost',
    was:    'TODO 284 - a Quantity that delivered N but charged for one (the card priced the unit)',
    impl:   (lines = []) => lines.reduce((s, l) => s + (Number(l.cost) || 0), 0),
  },
  {
    id:     'cart-tests-the-first-line',
    suite:  'cart',
    ...CART, method: 'slowest',
    was:    'TODO 285 (ruled 2026-11-07) - one Etiquette Test against the SLOWEST line; testing the first line '
          + 'lets a cheap clip carry restricted armour through at TN 2',
    impl:   (lines = []) => ({ tn: Number(lines[0]?.tn) || 0, time: Number(lines[0]?.time) || 0, unit: lines[0]?.unit || 'day' }),
  },
  {
    id:     'cart-delivers-clips-as-copies',
    suite:  'cart',
    ...CART, method: 'deliver',
    was:    'TODO 284 - four clips landed as four items of one reload each, not one box of 4 reloads (system.reloads)',
    impl:   (data, quantity) => Array.from({ length: Math.max(1, Math.floor(Number(quantity) || 1)) }, () => data),
  },
  {
    id:     'orders-store-purchases-wait',
    suite:  'orders',
    ...ORDERS, method: 'payMode',
    was:    'TODO 288 - in session a store purchase was ordered too; p.272 times only the contact route (ruled Q2)',
    impl:   (mode) => mode === 'session' ? 'order' : 'pay',
  },
  {
    id:     'orders-short-buyer-goes-negative',
    suite:  'orders',
    ...ORDERS, method: 'settle',
    was:    'TODO 288 - a buyer short of cash at delivery was charged into the negative instead of stopping at 0',
    impl:   (price, have) => ({ price: Number(price) || 0, short: price > have, after: (Number(have) || 0) - (Number(price) || 0) }),
  },
  {
    id:     'orders-stun-warns-a-physical-recovery',
    suite:  'orders',
    ...ORDERS, method: 'changed',
    was:    'TODO 288 - any wound change (even Stun) flagged a Physical recovery as changed',
    impl:   (rec, now) => ['physical', 'overflow', 'stun'].some(k => (Number(rec?.from?.[k]) || 0) !== (Number(now?.[k]) || 0)),
  },
  {
    id:     'calendar-range-short-end',
    suite:  'calendar',
    ...CAL, method: 'parseDuration',
    was:    'TODO 318 - a healing range stamped its SHORT end; the maintainer ruled the long end (2026-12-04)',
    impl:   (text) => { const m = String(text ?? '').match(/(\d+(?:\.\d+)?)\s*(?:[–—-]|days?)/); return m ? Number(m[1]) * 86400 : null; },
  },
  {
    id:     'calendar-days-left-rounds-down',
    suite:  'calendar',
    ...CAL, method: 'daysLeft',
    was:    'TODO 318 - a wait due in 3 hours said 0 days left (rounded down)',
    impl:   (dueAt, now) => dueAt === null || dueAt === undefined ? null : Math.max(0, Math.floor((dueAt - now) / 86400)),
  },
  {
    id:     'calendar-month-is-30-days',
    suite:  'calendar',
    ...CAL, method: 'add',
    was:    'TODO 318 - +1 month added 30 days instead of a calendar month',
    impl:   (t, unit, n = 1) => t + n * ({ hour: 3600, day: 86400, week: 604800, month: 2592000, year: 31536000 }[unit] ?? 0),
  },
  {
    id:     'upkeep-miss-ge-not-gt',
    suite:  'calendar',
    ...UPKEEP, method: 'miss',
    was:    'TODO 190 - SR3 p.240 needs the die GREATER than the months missed; equal was absorbed',
    impl:   (row, die) => { const months = (Number(row?.missed) || 0) + 1; const absorbed = die >= months;
      return { row: { ...row, missed: months }, months, absorbed, downgrade: absorbed ? null : { level: 'Low' }, owes: absorbed ? 0 : row.cost }; },
  },
  {
    id:     'upkeep-pay-from-today',
    suite:  'calendar',
    ...UPKEEP, method: 'pay',
    was:    'TODO 190 - a payment kept the missed-month count',
    impl:   (row) => ({ ...row, paidUntil: row.paidUntil + 31 * 86400 }),
  },
  {
    id:     'upkeep-charge-goes-negative',
    suite:  'calendar',
    ...UPKEEP, method: 'charge',
    was:    'TODO 190 - a character short of cash was charged into the negative instead of stopping at 0',
    impl:   (row, nuyen) => ({ price: row.cost, short: row.cost > nuyen, after: nuyen - row.cost }),
  },
  {
    id:     'upkeep-platinum-before-super',
    suite:  'calendar',
    ...UPKEEP, method: 'fromName',
    was:    'TODO 190 - DocWagon Super-Platinum gear was read as Platinum',
    impl:   (n) => /platinum/i.test(n) ? { kind: 'docwagon', level: 'Platinum' } : /gold/i.test(n) ? { kind: 'docwagon', level: 'Gold' } : /middle/i.test(n) ? { kind: 'lifestyle', level: 'Middle' } : /lifestyle/i.test(n) ? { kind: 'lifestyle', level: 'Low' } : null,
  },
  {
    id:     'orders-placed-twice',
    suite:  'orders',
    ...ORDERS, method: 'place',
    was:    'TODO 288 - a re-delivered query stored the same order twice (not idempotent by id)',
    impl:   (state, order) => ({ orders: [...(state?.orders ?? []), order], recoveries: state?.recoveries ?? [] }),
  },
  {
    id:     'attribute-hover-says-nothing',
    suite:  'attribute-sources',
    ...ACTOR, method: 'attributeBreakdown',
    was:    'the generic tooltips the sheet had — "Cyber/bio augmentation" with no item named (TODO 100, reported in play)',
    impl:   ({ label = '', total = null } = {}) => `${label}${total !== null ? ` ${total}` : ''}`,
  },
  {
    id:     'elemental-spells-resisted-like-combat-spells',
    suite:  'elemental-spells',
    ...ITEM, method: 'isElementalSpell',
    was:    'SR3 p.183 - "These spells can be dodged" and "the Resistance Test is actually a Damage '
          + 'Resistance Test". Every elemental spell went down the combat-spell path until 0.6: no '
          + 'dodge, a Willpower-only resist, no armour (rules-check 0.6.0, Finding 4)',
    impl:   () => false,
  },
  {
    id:     'elemental-cast-at-flat-4',
    suite:  'elemental-spells',
    ...ITEM, method: 'spellTakesGMWindow',
    was:    'SR3 p.183 - "Cover, visibility, injury and sustaining modifiers apply". The cast never '
          + 'opened the GM\'s TN window, so a Flamethrower through Thermal Smoke was cast at a flat 4 (TODO 131)',
    impl:   () => false,
  },
  {
    id:     'elemental-touch-takes-cover',
    suite:  'elemental-spells',
    ...ITEM, method: 'spellTakesGMWindow',
    was:    'SR3 p.182 - "Spells with a range of touch are not subject to cover or visibility modifiers" '
          + '(the easy way to get TODO 131 wrong)',
    impl:   () => true,
  },
  {
    id:     'personal-spell-takes-cover',
    suite:  'elemental-spells',
    ...ITEM, method: 'spellTakesGMWindow',
    was:    'SR3 p.182 - cover and visibility are about seeing the target; a personal spell\'s target is '
          + 'the caster. Touch was excluded and personal forgotten',
    impl:   range => !/^\s*T/i.test(String(range ?? '')),
  },
  {
    id:     'elemental-level-fixed-at-moderate',
    suite:  'elemental-spells',
    ...ITEM, method: 'spellChoosesDamageLevel',
    was:    'SR3 p.196 - "The caster chooses the spell\'s Base Damage Level when it is cast". The dialog '
          + 'offered it to Combat spells only, so every Fireball was cast, and drained, at Moderate',
    impl:   category => /^\s*combat\s*$/i.test(String(category ?? '')),
  },
  {
    id:     'elemental-full-impact',
    suite:  'elemental-spells',
    ...ACTOR, method: 'elementalImpact',
    was:    'SR3 p.196 - Impact armour protects "at only half its normal rating (round down)"',
    impl:   ({ impact = 0 } = {}) => Math.max(0, Number(impact) || 0),
  },
  {
    id:     'elemental-halves-ballistic',
    suite:  'elemental-spells',
    ...ACTOR, method: 'elementalImpact',
    was:    'SR3 p.196 - IMPACT armour at half. The ranged soak card defaults to Ballistic, and elemental '
          + 'spells now reach it through the ranged flow, so this is the easy way to get it wrong',
    impl:   ({ ballistic = 0 } = {}) => Math.floor(Math.max(0, Number(ballistic) || 0) / 2),
  },
  {
    id:     'mystic-armor-left-out-of-astral',
    suite:  'astral-soak',
    ...ACTOR, method: 'astralSoakTN',
    was:    'SR3 p.170 - "Mystic Armor also protects against damage done in astral combat". The astral '
          + 'soak card built its TN from the Power alone until 0.6 (rules-check 0.6.0, Finding 5)',
    impl:   ({ power = 0 } = {}) => Math.max(2, Number(power) || 0),
  },
  {
    id:     'hacking-pool-orthodox-uncapped',
    suite:  'hacking-pool',
    module: '../scripts/data/hacking-pool.mjs', klass: 'HackingPool', method: 'cap',
    was:    'Orthodox tests took the whole Hacking Pool; SR3 p.44 allows no more than the base dice of the test (TODO 372)',
    impl:   available => Math.max(0, Number(available) || 0),
  },
  {
    id:     'hacking-pool-orthodox-cold-keeps-it',
    suite:  'hacking-pool',
    module: '../scripts/data/hacking-pool.mjs', klass: 'HackingPool', method: 'blockedBy',
    was:    'an Orthodox decker on cold ASIST or AR keeps a Hacking Pool that only hot ASIST gives (Matrix p.26)',
    impl(ruleset, userMode) { return ruleset === 'orthodox' && /^(trm|tortoise)/i.test(String(userMode ?? '')) ? 'Tortoise SR3 p.44' : ''; },
  },
  {
    id:     'hacking-pool-orthodox-tortoise-keeps-it',
    suite:  'hacking-pool',
    module: '../scripts/data/hacking-pool.mjs', klass: 'HackingPool', method: 'blockedBy',
    was:    'an Orthodox tortoise user kept a Hacking Pool; only a cyberdeck user has one (SR3 p.44, TODO 372)',
    impl:   () => '',
  },
  {
    id:     'tar-ic-wins-ties',
    suite:  'orthodox-tar-ic',
    module: '../scripts/data/orthodox-tar-ic.mjs', klass: 'OrthodoxTarIC', method: 'icWins',
    was:    'the plausible wrong reading: a tied Opposed Test crashed the utility (SR3 p.228 needs the IC to win, TODO 372)',
    impl:   (a, b) => a >= b,
  },
  {
    id:     'tar-ic-rolls-own-tn',
    suite:  'orthodox-tar-ic',
    module: '../scripts/data/orthodox-tar-ic.mjs', klass: 'OrthodoxTarIC', method: 'opposed',
    was:    'the plausible wrong reading: each side rolled against its own rating instead of the other\'s (SR3 p.228, TODO 372)',
    impl:   (ic, u) => ({ icDice: ic, icTN: Math.max(2, ic), utilDice: u, utilTN: Math.max(2, u) }),
  },
  {
    id:     'tar-pit-ignores-hardening',
    suite:  'orthodox-tar-ic',
    module: '../scripts/data/orthodox-tar-ic.mjs', klass: 'OrthodoxTarIC', method: 'pitTest',
    was:    'the plausible wrong reading: Hardening did not raise the Tar Pit Test TN (SR3 p.229-230, TODO 372)',
    impl:   (ic, mpcp) => ({ dice: ic, tn: mpcp }),
  },
  {
    id:     'hacking-pool-core-uses-mdf-formula',
    suite:  'hacking-pool',
    module: '../scripts/data/hacking-pool.mjs', klass: 'HackingPool', method: 'core',
    was:    'SR3 p.207: floor((INT + MPCP) / 3); the Orthodox pool was given the Defragged INT + floor(MPCP / 3) (TODO 275)',
    impl:   (i, m) => (Number(i) || 0) + Math.floor((Number(m) || 0) / 3),
  },
  {
    id:     'hacking-pool-ignores-ruleset',
    suite:  'hacking-pool',
    module: '../scripts/data/hacking-pool.mjs', klass: 'HackingPool', method: 'forRuleset',
    was:    'the derived Hacking Pool always used the Defragged formula whatever the world ruleset (the 2026-10-26 Combat Decker finding, TODO 275)',
    impl:   (_r, i, m) => (Number(i) || 0) + Math.floor((Number(m) || 0) / 3),
  },
  {
    id:     'hacking-pool-orthodox-ignores-actor-deck',
    suite:  'hacking-pool',
    module: '../scripts/data/hacking-pool.mjs', klass: 'HackingPool', method: 'mpcpFor',
    was:    'an Orthodox decker with deck stats on the actor and no deck item got no Hacking Pool (TODO 275)',
    impl:   (_r, deck) => deck ?? null,
  },
  {
    id:     'mdf-hacking-pool-core-formula',
    suite:  'rules-check-063',
    module: '../scripts/data/mdf-rules.mjs', klass: 'MdfRules', method: 'hackingPool',
    was:    'the Defragged Hacking Pool used SR3 core\'s floor((INT + MPCP) / 3); MDF p.11 is INT + floor(MPCP / 3) (0.6.3 rules check)',
    impl:   (i, m) => Math.floor(((Number(i) || 0) + (Number(m) || 0)) / 3),
  },
  {
    id:     'mdf-matrix-cm-3-6-8',
    suite:  'rules-check-063',
    module: '../scripts/data/mdf-rules.mjs', klass: 'MdfRules', method: 'matrixCMPenalty',
    was:    'the Matrix Condition Monitor penalised from box 3 (+1/+2/+3 at 3/6/8); MDF p.12 is +1 at 1, +2 at 3, +3 at 6, +4 at 10 (0.6.3 rules check)',
    impl:   (b) => (b >= 8 ? 3 : b >= 6 ? 2 : b >= 3 ? 1 : 0),
  },
  {
    id:     'rammer-power-unreduced',
    suite:  'rules-check-063',
    ...ACTOR, method: 'ramCollision',
    was:    'a rammer\'s own damage kept the full Power (the level was staged down instead); SR3 p.143 takes Body x successes off the Power, floor 2 (0.6.3 rules check)',
    impl:   ({ speedDiff = 0 } = {}) => {
      const d = Math.abs(Number(speedDiff) || 0), power = Math.max(1, Math.ceil(d / 10));
      return { power, level: d >= 201 ? 'D' : d >= 61 ? 'S' : d >= 21 ? 'M' : 'L', rammerPower: power };
    },
  },
  {
    id:     'ortho-alert-passive-only',
    suite:  'rules-check-063',
    ...ACTOR, method: 'orthoAlertSubsystemMod',
    was:    'the passive alert\'s +2 to subsystems fell away at active alert; SR3 p.211 never removes it (0.6.3 rules check)',
    impl:   (a) => (a === 'passive' ? 2 : 0),
  },
  {
    id:     'flechette-coded-ignores-dermal',
    suite:  'flechette-weapons',
    ...ACTOR, method: 'flechetteCodedDrop',
    was:    'an (f) Damage Code kept its built-in level increase against dermal armour, which "negates the Damage Level '
          + 'increase of flechette ammunition" (SR3 p.116) - the card left it to the GM (TODO 161)',
    impl:   () => 0,
  },
  {
    id:     'orthodox-dumpshock-uses-ic-table',
    suite:  'tables',
    ...ACTOR, method: 'orthoDumpShock',
    was:    'the Orthodox deck crash posted a flat Serious on a track by user mode (MDF\'s rule); SR3 p.226-227 is Stun, '
          + 'Blue L / Green M / Orange S / Red D — and the IC table beside it (Blue M, Red S) is the easy one to misread (TODO 202)',
    impl:   (code, value) => ({ power: Math.max(1, Number(value) || 0),
      level: ({ Blue: 'M', Green: 'M', Orange: 'S', Red: 'S' })[code] ?? 'S', isStun: true, onTable: true }),
  },
  {
    id:     'natural-armor-left-out-of-astral',
    suite:  'astral-soak',
    ...ACTOR, method: 'astralSoakTN',
    was:    'SR3 p.175 - "the Power of the attack is reduced by the target\'s natural armor". Only Mystic '
          + 'Armor was deducted; a critter\'s natural armour had no field, and the GM lowered the TN by hand (TODO 177)',
    impl:   ({ power = 0, mysticArmor = 0 } = {}) => Math.max(2, (Number(power) || 0) - Math.max(0, Number(mysticArmor) || 0)),
  },
  {
    id:     'every-fighter-adds-the-astral-combat-pool',
    suite:  'astral-soak',
    ...ACTOR, method: 'astralAttackPool',
    was:    'SR3 p.174 - a perceiving / dual being uses its Combat Pool in astral combat; only a projector has the '
          + 'Astral Combat Pool. Both corners were offered the Astral Combat Pool whatever the astral mode (0.8.0 rules check)',
    impl:   ({ derived = {} } = {}) => ({ kind: 'astral', label: 'Astral Combat Pool',
      available: Math.max(0, derived?.availableAstralPool ?? 0) }),
  },
  {
    id:     'every-astral-fighter-deals-charisma-damage',
    suite:  'astral-soak',
    ...ACTOR, method: 'astralDamageCode',
    was:    'SR3 p.176 Astral Damage Codes - a dual being deals (Strength)M (or its weapon), a spirit (Force)M; only an '
          + 'astral being uses Charisma. Every fighter dealt (Charisma)M until the 0.8.0 rules check',
    impl:   ({ attributes = {}, weaponFocus = null } = {}) => {
      const cha = Math.max(1, attributes?.charisma?.base ?? 1);
      return { code: weaponFocus ? `${cha + weaponFocus.power}${weaponFocus.level}` : `${cha}M`, basis: 'charisma', label: '' };
    },
  },
  {
    id:     'dual-beings-resist-astral-with-willpower',
    suite:  'astral-soak',
    ...ACTOR, method: 'astralResistPool',
    was:    'SR3 p.175 - "Willpower or Force for astral beings, or Body for dual beings". The astral '
          + 'soak card offered Willpower to everyone until 0.6.2 (TODO 132)',
    impl:   ({ attributes = {} } = {}) => ({ key: 'willpower', label: 'Willpower',
      value: Math.max(attributes?.willpower?.value ?? 0, attributes?.willpower?.base ?? 0, 1), combatPool: false }),
  },
  {
    id:     'new-weapons-arrive-in-hand',
    suite:  'ready-weapon',
    ...READY, method: 'putAwayOnCreate',
    was:    'every weapon created on a character read as ready (the field\'s initial true), so new characters '
          + 'started with their whole kit, grenades included, in hand (TODO 135/136)',
    impl:   () => false,
  },
  {
    id:     'healing-ignores-scene-tokens',
    suite:  'healing',
    ...HEAL, method: 'patientsFor',
    was:    'the healing picker listed world actors only, so a downed NPC — an unlinked token whose base actor '
          + 'is a compendium template — could not be picked at all (TODO 207)',
    impl:   (user, actors) => actors.filter(a => (a.type === 'character' || a.type === 'npc') && game.sr3e.isLiveActor(a)
      && (user.isGM || a.isOwner || game.sr3e.SR3EQuery.isPlayerCharacter(a) || a.testUserPermission?.(user, 1))),
  },
  {
    id:     'phase-key-ignores-the-pass',
    suite:  'action-economy',
    module: '../scripts/data/action-economy.mjs', klass: 'ActionEconomy', method: 'phaseKey',
    was:    'the phase key was round|turn only, and a second Initiative Pass is the same combatant in the same '
          + 'round, so it showed the first pass\'s two Simple Actions as already taken (TODO 206)',
    impl:   (round, turn) => `${Number(round) || 0}|${Number(turn) || 0}`,
  },
  {
    id:     'thrown-only-by-listed-code',
    suite:  'grenade-skill',
    ...ITEM, method: 'weaponSkillFor',
    was:    'a projectile reached Throwing Weapons only through a listed thrown code, so a grenade with a blank '
          + 'category or an "(AP)" in its name asked for a firearm skill — SR3 p.86: Throwing Weapons governs '
          + '"any item thrown by the user" (TODO 210)',
    impl:   function (code, type) {   // a function, not an arrow: called through the class, `this` is SR3EItem
      const m = this.WEAPON_SKILL_MAP[code];
      if (code && m) return m.skill;
      if (type === 'thrown' || (type === 'projectile' && ['TK', 'SH', 'Imp', 'Ctrp', 'GR', 'BOL', 'THR', 'other'].includes(code ?? ''))) return 'Throwing Weapons';
      if (type === 'firearm') return 'Firearms';
      return 'Firearms';
    },
  },
  /* ── The Karma Pool and Good Karma · SR3 p.168, p.180, p.190, p.246-248 (the audit of 2026-10-11) ── */
  {
    id:     'karma-spend-lowers-the-pool',
    suite:  'karma-uses',
    ...KARMA, method: 'spend',
    was:    'a Karma Pool spend lowered `karmaPool` itself (the only re-roll code did `karmaPool - amount`), so a '
          + 'spent point never came back — SR3 p.246: spent pools refresh; only BURNED points are gone for ever',
    impl:   (sys, n) => ({ update: { karmaPool: Math.max(0, (sys?.karmaPool ?? 0) - n) }, over: false }),
  },
  {
    id:     'karma-reroll-flat-price',
    suite:  'karma-uses',
    ...KARMA, method: 'rerollCost',
    was:    'the old re-roll charged a flat point (per die) — SR3 p.246: "1 Karma Pool die to re-roll failures '
          + 'once, 2 Karma Pool dice (for a total of 3) to re-roll failures again"',
    impl:   () => 1,
  },
  {
    id:     'karma-reroll-an-oops-roll',
    suite:  'karma-uses',
    ...KARMA, method: 'options',
    was:    'a plausible misreading: re-rolling a Rule of One — SR3 p.246: "A player may not spend additional '
          + 'Karma to re-roll failed dice on an \'oops\' roll"',
    impl:   ({ successes, failures, glitch }) => ({ reroll: failures > 0, avoidDisaster: !!glitch, buySuccesses: successes > 0 }),
  },
  {
    id:     'karma-extra-dice-flat-price',
    suite:  'karma-uses',
    ...KARMA, method: 'extraDiceCost',
    was:    'a plausible misreading: a point a die — SR3 p.246 prices them incrementally ("2 more Karma Pool for '
          + 'a second die, 3 more Karma Pool for a third")',
    impl:   (n) => Math.max(0, n | 0),
  },
  {
    id:     'hooper-nelson-no-floor',
    suite:  'karma-uses',
    ...KARMA, method: 'hooperNelson',
    was:    'a plausible misreading: no floor — SR3 p.248: "The lowest a target number can be reduced to using '
          + 'this option is 8"',
    impl:   (tn, burn) => ({ tn: tn - burn, burned: burn, recommended: tn >= 12 }),
  },
  {
    id:     'weapon-focus-ignores-reach',
    suite:  'karma-uses',
    ...GOODKARMA, method: 'bondingCost',
    was:    'a plausible misreading: a weapon focus at 3 × Force — the Focus Bonding Table (SR3 p.190) says '
          + '"(3 + Weapon Reach) x Force"',
    impl:   (key, force) => {
      const per = { specific: 1, category: 3, spirit: 2, power: 5, sustaining: 1, expendable: 0, weapon: 3 }[key];
      return per === undefined || !(force > 0) ? null : per * force;
    },
  },
  {
    id:     'spec-ceiling-without-the-exception',
    suite:  'karma-uses',
    ...GOODKARMA, method: 'specCeiling',
    was:    'a plausible misreading: twice the base, always — SR3 p.84 excepts "a Rating 1 base skill with a '
          + 'Rating 3 specialization"',
    impl:   (b) => 2 * Math.max(0, b | 0),
  },
  {
    id:     'limited-spell-drains-at-full-force',
    suite:  'spell-limits',
    ...SPELLLIMITS, method: 'drainForce',
    was:    'the shipped behaviour (TODO 223): a limit could only be taken off the learning cost, so a Force 8 Fireball '
          + 'with the exclusive limit still drained as Force 8 and was Physical at Magic 6 — SR3 p.180: the limit may '
          + '"reduce the Force of a spell for purposes of Drain"',
    impl:   (force) => Math.max(0, Math.floor(Number(force) || 0)),
  },
  {
    id:     'limit-off-the-cost-also-cuts-drain',
    suite:  'spell-limits',
    ...SPELLLIMITS, method: 'drainForce',
    was:    'a plausible misreading: a limit lowers BOTH Drain and the learning cost — p.180: it is "either … or", '
          + '"the player chooses which when the spell is learned"',
    impl:   (force, spell) => Math.max(0, Math.floor(Number(force) || 0)
      - (spell?.system?.limitFetish ? 1 : 0) - (spell?.system?.limitExclusive ? 2 : 0)),
  },
  {
    id:     'patients-hostile-above-players',
    suite:  'patient-order',
    ...PORDER, method: 'tier',
    was:    'a hostile token outranked the party: a player character on a hostile-disposition token sank to the bottom '
          + '(TODO 208 asks for players first, hostile NPCs last)',
    impl:   ({ isPlayer = false, hostile = false } = {}) => (hostile ? 2 : isPlayer ? 0 : 1),
  },
  {
    id:     'patients-hostile-not-last',
    suite:  'patient-order',
    ...PORDER, method: 'tier',
    was:    'hostile NPCs sorted with the other NPCs instead of at the bottom (TODO 208)',
    impl:   ({ isPlayer = false } = {}) => (isPlayer ? 0 : 1),
  },
  {
    id:     'patients-hostile-dropped',
    suite:  'patient-order',
    ...PORDER, method: 'order',
    was:    'hostile NPCs were filtered out of the list instead of listed last — "every actor stays in the list" (TODO 208)',
    impl:   function (entries) { return [...entries].filter(e => !e.hostile).sort((a, b) => this.tier(a) - this.tier(b)); },
  },
  {
    id:     'pool-badge-plain-text',
    suite:  'pool-badge',
    ...PBADGE, method: 'html',
    was:    'the Combat Pool left was small muted text, easy to miss in play (reported 2026-11-24)',
    impl:   (n) => `${Math.max(0, Math.floor(Number(n) || 0))} available`,
  },
  {
    id:     'gm-window-tn-leaves-out-range',
    suite:  'range-bands',
    ...RANGEB, method: 'gmWindowBase',
    was:    'the GM TN window opened without the range band, so the GM saw TN 10 and the player rolled 11 (Ares Thunderer, 14 m, 2026-11-24)',
    impl:   (extraTNMod) => ({ baseTN: 4 + (Number(extraTNMod) || 0), rangeMod: 0, note: null }),
  },
  {
    id:     'buy-row-opens-at-base-price',
    suite:  'gear-search',
    ...GSEARCH, method: 'openingFields',
    was:    'Buy from a Forged Credstick [4] row opened on Level 4 at the base row price, ¥1,000 (TODO 319, game session 2026-11-23)',
    impl:   (item) => ({ avail: { tn: 4, time: 1, unit: 'day' }, index: Number(item?.system?.streetIndex) || 1, cost: Number(item?.system?.cost) || 0 }),
  },
  {
    id:     'gear-search-any-word',
    suite:  'gear-search',
    ...GSEARCH, method: 'matches',
    was:    'a search matched on ANY word, so "ares viper" listed every Ares item (TODO 154 wants a narrowing search)',
    impl:   function (entry, query) {
      const words = this.tokens(query);
      const name = String(entry?.name ?? '').toLowerCase();
      return words.some(w => name.includes(w));
    },
  },
  {
    id:     'gear-drop-from-switched-off-book-is-silent',
    suite:  'gear-search',
    ...GSEARCH, method: 'dropWarnings',
    was:    'a drop from a switched-off book fills the form with no word said (2026-10-17 ruling: warn, but fill anyway)',
    impl:   function ({ name = 'That item', type = '' } = {}, buyable) {
      return this.isBuyable(type, buyable) ? [] : [`${name} is a ${type}, which is not normally bought here — filled in anyway.`];
    },
  },
  {
    id:     'gear-drop-of-unbuyable-type-is-silent',
    suite:  'gear-search',
    ...GSEARCH, method: 'dropWarnings',
    was:    'a drop of a spell or skill fills the form with no word said (2026-10-17 ruling: warn naming why, but fill anyway)',
    impl:   ({ name = 'That item', packAllowed = true } = {}) =>
      packAllowed ? [] : [`${name} is from a book that is switched off (Configure Source Books) — filled in anyway.`],
  },
  {
    id:     'gear-search-blank-lists-everything',
    suite:  'gear-search',
    ...GSEARCH, method: 'matches',
    was:    'a blank query matched every item, drawing thousands of rows the moment the dialog opened',
    impl:   function (entry, query) {
      const name = String(entry?.name ?? '').toLowerCase();
      return this.tokens(query).every(w => name.includes(w));
    },
  },
  {
    id:     'gear-search-ignores-the-type-filter',
    suite:  'gear-search',
    ...GSEARCH, method: 'search',
    was:    'the search listed spells, skills and contacts from a mixed pack — things the dialog cannot buy',
    impl:   function (entries, query, { limit = this.MAX_HITS } = {}) {
      return (entries ?? []).filter(e => this.matches(e, query)).slice(0, limit);
    },
  },
  {
    id:     'gear-search-unranked',
    suite:  'gear-search',
    ...GSEARCH, method: 'rank',
    was:    'every hit ranked alike, so typing "jacket" listed "Trench Jacket Liner" above "Jacket"',
    impl:   () => 0,
  },
  {
    id:     'karma-lock-strips-flat-keys-only',
    suite:  'gm-only-fields',
    ...GMONLY, method: 'strip',
    was:    'a plausible slip (TODO 218): the submit strip deleted `data["system.karma"]` but Foundry hands '
          + '_prepareSubmitData the EXPANDED form (`{ system: { karma } }`), so a player sheet submit still wrote Karma Pool',
    impl:   (data, isGM) => {
      if (isGM || !data) return data;
      const out = JSON.parse(JSON.stringify(data));
      for (const k of ['system.karma', 'system.totalKarma', 'system.karmaPool', 'system.karmaPoolSpent']) delete out[k];
      return out;
    },
  },
  {
    id:     'willing-damaging-spell-skips-resistance',
    suite:  'willing-target',
    ...WILLING, method: 'canBeWilling',
    was:    'a plausible misreading (TODO 191): any spell may be cast on a willing subject, so a ticked Manabolt on a '
          + 'friend deals its damage with no Resistance Test — p.183 waives the test for "the spell\'s description" '
          + 'effect, and a Combat spell is meant to hurt; an Elemental one is a Damage Resistance Test',
    impl:   () => true,
  },
  {
    id:     'willing-target-still-offered-a-resist-button',
    suite:  'willing-target',
    ...WILLING, method: 'resolvesUnresisted',
    was:    'the shipped behaviour before TODO 191: every cast on a willing ally ran the attack flow and offered a '
          + 'Resist Spell — SR3 p.183: "unless the target of the spell is willing"',
    impl:   () => false,
  },
  {
    id:     'willing-elemental-skips-damage-resistance',
    suite:  'willing-target',
    ...WILLING, method: 'resolvesUnresisted',
    was:    'a willing tick honoured on an elemental cast (p.183: its Resistance Test is a Damage Resistance Test)',
    impl:   (sc, id) => Array.isArray(sc?.willingTargetIds) && sc.willingTargetIds.includes(id),
  },
  {
    id:     'willing-everyone-defaults-ticked',
    suite:  'willing-target',
    ...WILLING, method: 'defaultWilling',
    was:    'a default that ticks every target: a hostile NPC would be pre-marked willing and skip its resistance',
    impl:   () => true,
  },
  {
    id:     'willing-carries-unknown-ids',
    suite:  'willing-target',
    ...WILLING, method: 'carriedIds',
    was:    'carrying whatever the dialog sent, including ids that are not targets of the cast, and on damaging spells',
    impl:   (_c, _ids, ticked) => [...(ticked ?? [])],
  },
  {
    id:     'cloud-ignores-walls',
    suite:  'area-cloud',
    ...AREASHAPE, method: 'clipCircle',
    was:    'the shipped behaviour (TODO 155): a smoke or gas marker is always the full circle, through every wall — '
          + 'the cloud of SR3 p.283 does not pass a wall (TODO 164)',
    impl:   () => null,
  },
  {
    id:     'cloud-clip-is-the-full-ring-as-a-polygon',
    suite:  'area-cloud',
    ...AREASHAPE, method: 'clipCircle',
    was:    'a clip that returns the unclipped ring as a polygon: it looks clipped (a polygon Region) but still crosses walls',
    impl:   (center, radius) => {
      const out = [];
      for (let i = 0; i < 48; i++) { const a = (2 * Math.PI * i) / 48; out.push(center.x + Math.cos(a) * radius, center.y + Math.sin(a) * radius); }
      return out;
    },
  },
  {
    id:     'karma-lock-only-karma-pool',
    suite:  'gm-only-fields',
    ...GMONLY, method: 'canEdit',
    was:    'locking the Karma Pool but leaving Good Karma and Total Karma typeable — the maintainer decided all three (TODO 218)',
    impl:   (path, isGM) => !!isGM || !['system.karmaPool', 'system.karmaPoolSpent'].includes(String(path)),
  },
  {
    id:     'combat-pool-gyro-rounds-up',
    suite:  'combat-pool',
    ...CPOOL, method: 'figure',
    was:    'a plausible slip (TODO 213): halving the pool with Math.ceil — the book (SR3 p.282) says "half", this system rounds '
          + 'down, and the reported 5-dice pool is 2, not 3',
    impl:   ({ base = 0, mod = 0, sense = 0, armour = 0, gyro = false } = {}) => {
      const full = Math.max(0, base + mod + sense - armour);
      return { full, total: gyro ? Math.ceil(full / 2) : full };
    },
  },
  {
    id:     'combat-pool-gyro-halves-the-base-only',
    suite:  'combat-pool',
    ...CPOOL, method: 'figure',
    was:    'halving only the (Q+I+W)/2 base and then adding Combat Sense, the modifier and armour — the gyro halves the whole pool '
          + '"after everything else" (SR3 p.282, TODO 18)',
    impl:   ({ base = 0, mod = 0, sense = 0, armour = 0, gyro = false } = {}) => {
      const full = Math.max(0, base + mod + sense - armour);
      return { full, total: Math.max(0, (gyro ? Math.floor(base / 2) : base) + mod + sense - armour) };
    },
  },
  {
    id:     'combat-pool-modfortotal-ignores-gyro',
    suite:  'combat-pool',
    ...CPOOL, method: 'modForTotal',
    was:    'TODO 225: typing a total under a worn gyro stored total − rest, as if the pool were not halved — base 5, typed 4 '
          + 'stored +2 and the pool read 3 (SR3 p.282)',
    impl:   ({ rest = 0, total = 0 } = {}) => {
      const want = Math.max(0, Math.round(Number(total) || 0));
      return { mod: want - rest, total: want, exact: true };
    },
  },
  {
    id:     'combat-pool-breakdown-omits-armour',
    suite:  'combat-pool',
    ...CPOOL, method: 'breakdown', needsOriginal: '_breakdownOriginal',
    was:    'the sheet showed the gyro but the armour penalty (SR3 p.285) stayed as invisible as before (TODO 213)',
    impl:   function (p = {}) {
      return this._breakdownOriginal({ ...p, armour: 0 });
    },
  },
  {
    id:     'funds-gift-creates-nuyen',
    suite:  'funds',
    ...FUNDS, method: 'give',
    was:    'a plausible slip (TODO 192): crediting the recipient the amount ASKED when the payer was short, so a gift of '
          + '¥500 from a payer holding ¥300 made ¥200 out of nothing — what arrives must be what left (and since the '
          + '2026-10-17 ruling a gift over the balance is blocked outright)',
    impl:   (payerHave, recipientHave, amount) => {
      const have = Math.max(0, Math.floor(payerHave)), n = Math.max(0, Math.floor(amount)), moved = Math.min(have, n);
      return { ok: true, reason: '', amount: n, moved, payerFrom: have, payerTo: have - moved,
        recipientFrom: recipientHave, recipientTo: recipientHave + n };
    },
  },
  {
    id:     'funds-gift-pays-what-you-have',
    suite:  'funds',
    ...FUNDS, method: 'give',
    was:    'the OLD shortfall behaviour for gifts (TODO 192, replaced 2026-10-17): a gift larger than the balance goes through '
          + 'trimmed to what the payer has. The maintainer ruled it is BLOCKED: you cannot give more than you have',
    impl:   (payerHave, recipientHave, amount) => {
      const have = Math.max(0, Math.floor(payerHave)), n = Math.max(0, Math.floor(Number(amount) || 0)), moved = Math.min(have, n);
      return { ok: moved > 0, reason: '', amount: moved, moved, payerFrom: have, payerTo: have - moved,
        recipientFrom: recipientHave, recipientTo: recipientHave + moved };
    },
  },
  {
    id:     'funds-gift-negative-allowed',
    suite:  'funds',
    ...FUNDS, method: 'validateGift',
    was:    'a negative gift accepted (2026-10-17 ruling): "giving" -¥50 takes nuyen from the recipient',
    impl:   (raw, payerHave) => {
      const n = Math.trunc(Number(String(raw).replace(/[¥,\s]/g, '')));
      return Number.isFinite(n) && n <= Math.max(0, payerHave) ? { ok: true, amount: n, reason: '' } : { ok: false, amount: 0, reason: 'no' };
    },
  },
  {
    id:     'funds-gift-fraction-floored',
    suite:  'funds',
    ...FUNDS, method: 'validateGift',
    was:    'a fractional gift quietly floored (2026-10-17 ruling: non-integer amounts are blocked, not rounded)',
    impl:   (raw, payerHave) => {
      const n = Math.floor(Number(String(raw).replace(/[¥,\s]/g, '')));
      return n > 0 && n <= Math.max(0, payerHave) ? { ok: true, amount: n, reason: '' } : { ok: false, amount: 0, reason: 'no' };
    },
  },
  {
    id:     'funds-gift-to-non-player',
    suite:  'funds',
    ...FUNDS, method: 'giftParties',
    was:    'a gift to (or from) a non-player character allowed (2026-10-17 ruling: gifts are between player characters only)',
    impl:   (payer, recipient) => ({ ok: !!payer && !!recipient && payer.id !== recipient.id, reason: '' }),
  },
  {
    id:     'funds-recipients-include-non-players',
    suite:  'funds',
    ...FUNDS, method: 'recipients',
    was:    'the Give list showing every live character instead of only player characters (2026-10-17 ruling)',
    impl:   (actors, payerId, isLive = () => true) => [...(actors ?? [])]
      .filter(a => a && a.id !== payerId && a.type === 'character' && isLive(a))
      .map(a => ({ id: a.id, name: String(a.name ?? '') })).sort((a, b) => a.name.localeCompare(b.name)),
  },
  {
    id:     'funds-subtract-goes-negative',
    suite:  'funds',
    ...FUNDS, method: 'change',
    was:    'taking away more than the balance went below zero — `system.nuyen` has a floor of 0, so the write is rejected '
          + 'rather than warned about (TODO 192)',
    impl:   (have, amount, mode) => {
      const from = Number(have) || 0, n = Number(amount) || 0;
      return mode === 'add' ? { from, to: from + n, delta: n, short: false, shortBy: 0 }
        : { from, to: from - n, delta: -n, short: n > from, shortBy: Math.max(0, n - from) };
    },
  },
  {
    id:     'funds-short-is-silent',
    suite:  'funds',
    ...FUNDS, method: 'change', needsOriginal: '_changeOriginal',
    was:    'a shortfall clamped to 0 without saying so — the rule is warn, never refuse, and a silent clamp is neither (TODO 192)',
    impl:   function (have, amount, mode) { return { ...this._changeOriginal(have, amount, mode), short: false, shortBy: 0 }; },
  },
  {
    id:     'cloud-hole-counts-as-inside',
    suite:  'area-cloud',
    ...AREASHAPE, method: 'contains',
    was:    'membership that ignores holes: a token in a hole of the cloud is still offered the smoke modifier',
    impl:   function (shapes, pt) { return (shapes ?? []).some(s => !s?.hole && this.inShape(s, pt)); },
  },
  {
    id:     'infra-red-smoke-is-plain-smoke',
    suite:  'area-cloud',
    ...AREAEFFECT, method: 'kind',
    was:    'infra-red smoke treated as ordinary smoke: same look, and thermographic vision is never blinded '
          + '(SR3 p.283: "Infra-red smoke contains hot particles that obscure thermographic vision")',
    impl:   (name) => {
      const n = String(name ?? '');
      if (/smoke/i.test(n)) return 'smoke';
      if (/gas|neuro|nerve/i.test(n)) return 'gas';
      return /flash/i.test(n) ? 'flash' : '';
    },
  },
  {
    id:     'ir-smoke-offers-heavy-smoke-row',
    suite:  'area-cloud',
    ...AREAEFFECT, method: 'visibilityCondition',
    was:    'infra-red smoke offered the ordinary Heavy Smoke row, so a thermographic viewer sees almost nothing wrong '
          + '(+1/0) — the p.112 table has a Thermal Smoke row (+8/+6) for exactly this',
    impl:   (kind) => (kind === 'smoke' || kind === 'irsmoke' ? 'Heavy Smoke/Fog/Rain' : null),
  },
  {
    id:     'smoke-offers-the-lowest-row',
    suite:  'area-cloud',
    ...AREAEFFECT, method: 'pickCondition',
    was:    'of several clouds, the row with the LOWEST modifier is offered instead of the worst for the viewer',
    impl:   (kinds, modOf) => {
      let best = null, m = Infinity;
      for (const k of kinds ?? []) {
        const c = ({ smoke: 'Heavy Smoke/Fog/Rain', irsmoke: 'Thermal Smoke' })[k];
        if (c && (Number(modOf?.(c)) || 0) < m) { best = c; m = Number(modOf?.(c)) || 0; }
      }
      return best;
    },
  },
  {
    id:     'wind-cannot-shorten',
    suite:  'area-cloud',
    ...AREAEFFECT, method: 'shiftExpiry',
    was:    'the shipped behaviour (TODO 155): a fixed two Combat Turns the GM cannot change — p.283 "less in windy areas, '
          + 'at the gamemaster\'s discretion"',
    impl:   (expires, _d, round) => ({ expires, remaining: Number.isFinite(expires) ? Math.max(0, expires - round) : null, ended: false }),
  },
  {
    id:     'wind-leaves-a-cloud-with-no-turns-left',
    suite:  'area-cloud',
    ...AREAEFFECT, method: 'shiftExpiry',
    was:    'a shortened cloud that reaches 0 Combat Turns is not marked ended and lingers',
    impl:   (expires, delta, round) => {
      const next = (Number.isFinite(expires) ? expires : round) + Math.trunc(delta);
      return { expires: next, remaining: Math.max(0, next - round), ended: false };
    },
  },
  {
    id:     'gas-card-silent-on-the-vii-viii-split',
    suite:  'area-cloud',
    ...AREAEFFECT, method: 'gasToxin',
    was:    'the card quietly uses VIII for an older copy still named VII (the p.283 table row prints VII; p.250/p.283 text say VIII) '
          + 'and the discrepancy should be NOTED on that card, not picked silently',
    impl:   () => ({ name: 'Neuro-Stun VIII', damage: '6S Stun', speed: 'the end of the following Combat Turn', disorientation: 2, labelled: '', discrepancy: '' }),
  },
  {
    id:     'gas-forgets-the-disorientation',
    suite:  'area-cloud',
    ...AREAEFFECT, method: 'gasToxin',
    was:    'the toxin card omits the +2 disorientation that follows even a resisted dose (SR3 p.250)',
    impl:   () => ({ name: 'Neuro-Stun VIII', damage: '6S Stun', speed: 'the end of the following Combat Turn', disorientation: 0, labelled: 'VII', discrepancy: 'p.250 VIII' }),
  },
  {
    id:     'flare-compensation-changes-nothing',
    suite:  'area-cloud',
    ...AREAEFFECT, method: 'flashMods',
    was:    'a Flash-Pak that hits flare-compensated eyes for the full +4 (SR3 p.283: "+2 if the target has flare compensation")',
    impl:   (flare) => ({ facing: 4, strobe: 2, total: 6, flare: !!flare }),
  },
  {
    id:     'flash-forgets-the-strobe',
    suite:  'area-cloud',
    ...AREAEFFECT, method: 'flashMods',
    was:    'the card states only the +4 / +2 and drops the pak\'s own +2 for the strobing flashes (SR3 p.283)',
    impl:   (flare) => { const facing = flare ? 2 : 4; return { facing, strobe: 0, total: facing, flare: !!flare }; },
  },
  {
    id:     'pack-fix-overwrites-a-gm-edit',
    suite:  'pack-corrections-070',
    ...PACKFIX, method: 'fixItem', needsOriginal: '_fixItemOriginal',
    was:    'the 0.7.0 data migration set the Sap to (STR+2)M Stun whatever it held, overwriting a GM edit of the damage code '
          + 'instead of correcting only the old shipped value (SR3 p.275)',
    impl:   function (item) {
      if (item?.type === 'melee' && item?.name === 'Sap') return { 'system.damage': '(STR+2)M Stun' };
      return this._fixItemOriginal(item);
    },
  },
  {
    id:     'pack-fix-hits-every-4m-bow',
    suite:  'pack-corrections-070',
    ...PACKFIX, method: 'fixItem', needsOriginal: '_fixItemOriginal',
    was:    'the bow migration matched on the shared name "Standard Bow" and damage 4M alone, so the Str Min 2 bow '
          + '(4M by the formula) became 5M too (SR3 p.276: damage is (Str Min + 2)M)',
    impl:   function (item) {
      if (item?.name === 'Standard Bow' && item?.system?.damage === '4M') return { 'system.damage': '5M' };
      return this._fixItemOriginal(item);
    },
  },
  {
    id:     'pack-fix-gives-every-core-medkit-rating-5',
    suite:  'pack-corrections-070',
    ...PACKFIX, method: 'fixItem', needsOriginal: '_fixItemOriginal',
    was:    'the DocWagon medkit migration matched any Rating 3 core Medkit, upgrading every runner medkit '
          + 'to Rating 5 (MJLBB p.65 gives the DocWagon Paramedic alone "medkit 5")',
    impl:   function (item) {
      if (item?.type === 'medical' && item?.name === 'Medkit' && String(item.system?.rating) === '3') {
        return { name: 'Medkit [Rating 5]', 'system.rating': '5', 'system.weight': '5', 'system.cost': 280,
          'system.availability': '4/24hrs', 'system.bookPage': 'mm.138' };
      }
      return this._fixItemOriginal(item);
    },
  },
  {
    id:     'pack-fix-leaves-the-dalmation-misspelt',
    suite:  'pack-corrections-070',
    ...PACKFIX, method: 'fixActor', needsOriginal: '_fixActorOriginal',
    was:    'a world copy of the misspelt "Cyberspace Designs Dalmation" kept its name and its 15,800¥ / Speed 108 numbers '
          + 'after the duplicate left the pack (SR3 p.312 prints one Dalmatian: 16,000¥, Speed 105)',
    impl:   function (actor) {
      if (actor?.name === 'Cyberspace Designs Dalmation') return null;
      return this._fixActorOriginal(actor);
    },
  },
  {
    id:     'pack-fix-overwrites-a-gm-set-recoil-comp',
    suite:  'pack-corrections-070',
    ...PACKFIX, method: 'fixItem', needsOriginal: '_fixItemOriginal',
    was:    'the Recoil Compensation migration set the weapon\x27s RC whatever it held, wiping a GM\x27s own recoilMod, and matched a '
          + 'same-named non-core item (SR3 pp.278-279 give the core HK227 RC 2(3))',
    impl:   function (item) {
      if (item?.type === 'firearm' && item?.name === 'Heckler & Koch HK227') return { 'system.recoilMod': 2 };
      return this._fixItemOriginal(item);
    },
  },
  {
    id:     'willing-combat-spell-never-offered',
    suite:  'willing-target',
    ...WILLING, method: 'canBeWilling',
    was:    'the pre-ruling behaviour: a Combat spell could never be cast on a willing subject, so a Manabolt on a consenting target still had to be resisted (SR3 p.183: "unless the target of the spell is willing"; the maintainer ruled Combat allowed, Elemental not)',
    impl:   c => !/^\s*(combat|elemental)\s*$/i.test(String(c ?? '')),
  },
  {
    id:     'willing-combat-defaults-ticked',
    suite:  'willing-target',
    ...WILLING, method: 'defaultsToUnwilling',
    was:    'a Combat spell pre-ticks the caster and allies as willing: a Manabolt at a party member would skip its Resistance Test unless someone unticked it',
    impl:   () => false,
  },
  {
    id:     'willing-vehicle-resists-a-spell',
    suite:  'willing-target',
    ...WILLING, method: 'isNonLiving',
    was:    'a vehicle was handed a Resist Spell button (SR3 p.183: only "living targets" make a Spell Resistance Test)',
    impl:   () => false,
  },
  {
    id:     'spell-heal-tn-ignores-essence',
    suite:  'spell-target',
    ...SPELLTN, method: 'essenceTN',
    was:    'Heal, Treat and Decrease Attribute (Target "10-E") fell to the Mana fallback and were cast at the target Willpower instead of 10 - Essence (SR3 p.193)',
    impl:   () => 4,
  },
  {
    id:     'detection-range-is-force-only',
    suite:  'detection-spells',
    ...DETECT, method: 'range',
    was:    'a detection sense had no range; it is Force x Magic metres (SR3 p.191), not the Force',
    impl:   (force) => force,
  },
  {
    id:     'detection-one-success-reads-as-full',
    suite:  'detection-spells',
    ...DETECT, method: 'resultText',
    was:    'the Detection Spell Results table was not modelled: any success was not graded (SR3 p.192)',
    impl:   () => 'Accurate and detailed information.',
  },
  {
    id:     'detection-glitch-reveals-the-truth',
    suite:  'detection-spells',
    ...DETECT, method: 'revealText',
    was:    'on all ones the GM lies (SR3 p.182) — the Reveal box must not start with the table row',
    impl:   function ({ successes }) { return this.resultText(successes); },
  },
  {
    id:     'detection-extended-sense-not-extended',
    suite:  'detection-spells',
    ...DETECT, method: 'range',
    was:    'Extended Sense was not modelled: the range stayed Force x Magic, not x 10 (MitS p.140, TODO 383)',
    impl:   (force, magic) => force * magic,
  },
  {
    id:     'detection-drain-level-not-raised',
    suite:  'detection-spells',
    ...DETECT, method: 'drain',
    was:    'Extended Sense and the line-of-sight version add +1 Drain Level each (MitS p.140, TODO 383)',
    impl:   (code) => code,
  },
  {
    id:     'spell-result-control-offers-damage',
    suite:  'spell-result',
    ...SPELLRESULT, method: 'isDamaging',
    was:    'every resisted spell that was not Elemental staged damage, so a Control spell ended in a wound button (TODO 384)',
    impl:   () => true,
  },
  {
    id:     'spell-result-threshold-ignored',
    suite:  'spell-result',
    ...SPELLRESULT, method: 'threshold',
    was:    'a manipulation fails below its Threshold (SR3 p.196, p.198; MitS p.142)',
    impl:   () => ({ value: 0, label: 'none', plus: '' }),
  },
  {
    id:     'spell-detect-ignores-the-table',
    suite:  'spell-target',
    ...SPELLTN, method: 'detectionTN',
    was:    'Detection spells (Target "DT") were cast at the target Willpower instead of the Detection Spell Target Number table (SR3 p.192)',
    impl:   () => 4,
  },
  {
    id:     'spell-detect-barrier-adds-nothing',
    suite:  'spell-target',
    ...SPELLTN, method: 'detectionTN', needsOriginal: '_detectionTNOriginal',
    was:    'a target behind an astral barrier cost no extra (the table says "+ Force", SR3 p.192)',
    impl:   function (row, force) { return this._detectionTNOriginal(row, force, false); },
  },
  {
    id:     'spell-object-resistance-flat',
    suite:  'spell-target',
    ...SPELLTN, method: 'objectTN',
    was:    'Analyze Device (Target "OR") was one flat number whatever the material, not the Object Resistance Table 3/5/8/10 (SR3 p.182)',
    impl:   () => 5,
  },
  {
    id:     'spell-stabilize-ignores-minutes',
    suite:  'spell-target',
    ...SPELLTN, method: 'stabilizeTN',
    was:    'Stabilize was cast at a flat 4: the minutes since the Deadly damage add to the TN (SR3 p.194)',
    impl:   () => 4,
  },
  {
    id:     'spell-fling-flat-short-range',
    suite:  'spell-target',
    ...SPELLTN, method: 'flingTN',
    was:    'Fling ignored the range band: "Treat the Sorcery Test as a normal Ranged Combat Test" (SR3 p.197) is 4/5/6/9 by range',
    impl:   () => 4,
  },
  {
    id:     'fling-damage-ignores-the-thrown-weapon',
    suite:  'fling',
    ...FLING, method: 'damage',
    was:    'a flung throwing weapon did Force + a level instead of its own Damage Code at Strength = Force (SR3 p.117, p.197)',
    impl:   ({ force = 1 } = {}) => ({ base: { power: force, level: 'M', isStun: false }, raw: force + 'M', source: '', gmCall: false }),
  },
  {
    id:     'fling-range-ignores-force',
    suite:  'fling',
    ...FLING, method: 'bands',
    was:    'a flung throwing weapon used its range at Strength 1, not the spell effective Strength = Force (SR3 p.197)',
    impl:   (mults) => (Array.isArray(mults) && mults.length >= 4 ? mults.slice(0, 4) : null),
  },
  {
    id:     'spell-increase-attribute-reads-willpower',
    suite:  'spell-target',
    ...SPELLTN, method: 'attributeOf',
    was:    'Increase Attribute (Target "Att") was cast at Willpower, not "the Attribute to be increased" (SR3 p.194)',
    impl:   () => ['willpower', 'Willpower'],
  },
  {
    id:     'spell-unknown-token-says-nothing',
    suite:  'spell-target',
    ...SPELLTN, method: 'resolve', needsOriginal: '_resolveOriginal',
    was:    'a Target code the system cannot read fell back to Willpower silently, with no note on the card that the GM should check the TN',
    impl:   function (a) { return { ...this._resolveOriginal(a), check: false, source: 'target Willpower' }; },
  },
  {
    id:     'spell-toxin-token-unread',
    suite:  'spell-target',
    ...SPELLTN, method: 'kind', needsOriginal: '_kindOriginal',
    was:    'Antidote and Detox (Target "TOX") were not recognised, so the toxin Strength was never asked for (SR3 p.193)',
    impl:   function (tok, name) { return /^TOX/i.test(String(tok)) ? 'unknown' : this._kindOriginal(tok, name); },
  },
  {
    id:     'bow-range-from-archer-strength',
    suite:  'range-bands',
    ...RANGEB, method: 'rangeStrength',
    was:    "a bow's and crossbow's range multiplied the ARCHER's Strength; SR3 p.110/p.118 use the weapon's Strength Minimum",
    impl:   (_cat, _min, str) => Math.max(1, Number(str) || 1),
  },
  {
    id:     'assault-cannon-not-heavy',
    suite:  'range-bands',
    ...RANGEB, method: 'isHeavyWeapon',
    was:    'the Assault Cannon did not double uncompensated recoil; SR3 p.111 names "all Assault Cannons" as Heavy Weapons',
    impl:   c => ['LMG', 'MMG', 'HMG', 'MinG'].includes(c ?? ''),
  },
  {
    id:     'minimum-range-never-warns',
    suite:  'range-bands',
    ...RANGEB, method: 'minimumRangeWarning',
    was:    "nothing read the Weapon Range Table's minimum-range asterisk (grenade launcher 5 m, missile launcher 20 m, SR3 p.111)",
    impl:   () => '',
  },
  {
    id:     'apds-halves-vehicle-armor',
    suite:  'apds',
    ...APDSM, method: 'resolve',
    was:    "APDS halved a vehicle's or drone's Armor; SR3 p.116 treats it as normal ammunition against vehicles and drones",
    impl:   b => { const h = Math.floor((Number(b) || 0) / 2); return { ballistic: h, halved: true, note: 'APDS' }; },
  },
  {
    id:     'explosive-never-misfires',
    suite:  'misfire',
    ...MISFIRE, method: 'applies',
    was:    "an explosive round never misfired when every attack die came up 1 (SR3 p.116)",
    impl:   () => false,
  },
  {
    id:     'misfire-resisted-with-pool',
    suite:  'misfire',
    ...MISFIRE, method: 'payload', needsOriginal: '_payloadOriginal',
    was:    "the misfire would be resisted with Combat Pool; SR3 p.116 says without",
    impl:   function (o) { const p = this._payloadOriginal(o); return p && { ...p, noPools: false }; },
  },
  {
    id:     'magic-loss-two-not-automatic',
    suite:  'magic-loss',
    ...MAGICLOSS, method: 'lost',
    was:    'a Magic Loss check that was only "2D6 at or below Magic"; SR3 p.160: "A roll of 2 always indicates the loss of a Magic point"',
    impl:   (roll, magic) => (Number(roll) || 0) <= (Number(magic) || 0),
  },
  {
    id:     'adept-level-ignores-fixed-level-names',
    suite:  'adept-levels',
    ...ADEPTLEVELS, method: 'levelOf',
    was:    'the Magic cap read the level of a power only from system.level (hasLevels), so Imp. Reflexes Level 3 / Combat Sense +3 were never checked against Magic (SR3 p.168)',
    impl:   (_name, system = {}) => (system?.hasLevels ? Math.max(1, Math.trunc(Number(system.level) || 1)) : 1),
  },
  {
    id:     'collapsed-adept-power-is-level-one',
    suite:  'adept-levels',
    ...ADEPTLEVELS, method: 'levelOf',
    was:    'the name-only reading before 2026-10-25: a collapsed fixed-level power ("Imp. Reflexes [3]", level 3 in system.level) '
          + 'has no trailing number, so it fell to 1 and an Improved Reflexes 3 on a Magic 2 adept went unwarned (SR3 p.168)',
    impl:   (name, system = {}) => {
      if (system?.hasLevels) return Math.max(1, Math.trunc(Number(system.level) || 1));
      const m = /(?:\s|\+)(\d+)\s*$/.exec(String(name ?? ''));
      return m ? Math.max(1, Number(m[1])) : 1;
    },
  },
  {
    id:     'mp-memory-is-not-a-level',
    suite:  'mod-ratings',
    ...MODRATE, method: 'splitName',
    was:    'shipped through 0.8.0 (reported 2026-10-25): only "[N]" / "Rating N" was a level, so "Pocket Computer (250Mp)" and '
          + 'the rest of the memory, ECCM, Jukebox and adept-power families stayed one document per level',
    impl:   (name) => {
      const m = /^(.*?)\s*(?:\b(?:Rating|Lvl|Lv)\s*)?\[(\d+)\](?:\s+\d+)?\s*$/.exec(String(name ?? '')) ?? /^(.*?)\s+(?:Rating|Lvl|Lv)\s+(\d+)\s*$/.exec(String(name ?? ''));
      return m && m[1].trim() ? { stem: m[1].replace(/\s+/g, ' ').trim(), rating: Number(m[2]) } : null;
    },
  },
  {
    id:     'astral-initiative-ignores-initiate-grade',
    suite:  'initiate-astral',
    ...INITASTRAL, method: 'initiativeBase',
    was:    'the astral Initiative of Intelligence + 20 with no grade term; MitS p.58: a bonus to Astral Reaction equal to the grade',
    impl:   (intelligence, _grade) => (Number(intelligence) || 0) + 20,
  },
  {
    id:     'initiate-pool-allowed-on-magical-skills',
    suite:  'initiate-astral',
    ...INITASTRAL, method: 'allowedOnSkill',
    was:    'letting Initiate Astral Pool dice onto a Magical Skill Test; MitS p.58 excludes them',
    impl:   () => true,
  },
  {
    id:     'initiate-pool-for-everyone',
    suite:  'initiate-astral',
    ...INITASTRAL, method: 'pool',
    was:    'giving every Awakened character an Initiate Astral Pool (0 dice) instead of none; only initiates have one (MitS p.58)',
    impl:   (grade, mod = 0) => Math.max(0, (Number(grade) || 0) + (Number(mod) || 0)),
  },
  {
    id:     'shock-stun-soak-ignores-the-stun',
    suite:  'shock-stun',
    ...SHOCKSTUN, method: 'soakTN',
    was:    'a character already stunned soaked at Power − armour, without the +2; SR3 p.124: "+2 target modifier to all tests" (maintainer 2026-10-18)',
    impl:   (power, armor) => Math.max(2, (Number(power) || 0) - (Number(armor) || 0)),
  },
  {
    id:     'shock-stun-rounds-half-impact-up',
    suite:  'shock-stun',
    ...SHOCKSTUN, method: 'halfImpact',
    was:    'Impact armour against a shock weapon was halved and rounded UP; SR3 p.124-125: "minus one-half (round down) any impact armor worn"',
    impl:   impact => Math.ceil(Math.max(0, Number(impact) || 0) / 2),
  },
  {
    id:     'shock-stun-ignores-the-resist-successes',
    suite:  'shock-stun',
    ...SHOCKSTUN, method: 'duration',
    was:    'the stun lasted Power minus half Impact whatever the Body/Willpower Test rolled; SR3 p.124-125: "and also minus the successes generated"',
    impl:   ({ power, impact = 0 } = {}) => Math.max(0, Math.trunc(Number(power) || 0) - Math.floor((Number(impact) || 0) / 2)),
  },
  {
    id:     'shock-stun-full-impact',
    suite:  'shock-stun',
    ...SHOCKSTUN, method: 'duration',
    was:    'the stun took the full Impact rating off, not half; SR3 p.124-125: "minus one-half (round down) any impact armor worn"',
    impl:   ({ power, impact = 0, successes = 0 } = {}) => Math.max(0, Math.trunc(Number(power) || 0) - (Number(impact) || 0) - Math.trunc(Number(successes) || 0)),
  },
  {
    id:     'shock-stun-can-go-negative',
    suite:  'shock-stun',
    ...SHOCKSTUN, method: 'duration',
    was:    'enough successes made the stun a negative number of Combat Turns instead of none',
    impl:   ({ power, impact = 0, successes = 0 } = {}) => Math.trunc(Number(power) || 0) - Math.floor((Number(impact) || 0) / 2) - Math.trunc(Number(successes) || 0),
  },
  {
    id:     'shock-stun-resists-with-the-lower-of-body-willpower',
    suite:  'shock-stun',
    ...SHOCKSTUN, method: 'resistDice',
    was:    'the stun Test used the lesser of Body and Willpower; SR3 p.124-125: "a Body or Willpower Test (whichever is greater)"',
    impl:   (body, willpower) => {
      const b = Math.max(0, Math.trunc(Number(body) || 0)), w = Math.max(0, Math.trunc(Number(willpower) || 0));
      return w < b ? { dice: w, attr: 'willpower' } : { dice: b, attr: 'body' };
    },
  },
  {
    id:     'shock-stun-body-only',
    suite:  'shock-stun',
    ...SHOCKSTUN, method: 'resistDice',
    was:    'the stun Test was always Body, ignoring a higher Willpower',
    impl:   (body) => ({ dice: Math.max(0, Math.trunc(Number(body) || 0)), attr: 'body' }),
  },
  {
    id:     'shock-stun-plus-one-not-two',
    suite:  'shock-stun',
    ...SHOCKSTUN, method: 'tnMod',
    was:    'the stunned target\x27s modifier was +1 to all tests; SR3 p.125: "an additional +2 target modifier to all tests"',
    impl:   stunned => (stunned ? 1 : 0),
  },
  {
    id:     'shock-stun-counts-down-by-two',
    suite:  'shock-stun',
    ...SHOCKSTUN, method: 'countDown',
    was:    'the stun lost two Combat Turns per Combat Turn',
    impl:   turns => Math.max(0, Math.trunc(Number(turns) || 0) - 2),
  },
  {
    id:     'shock-stun-the-glove-fist-stuns',
    suite:  'shock-stun',
    ...SHOCKSTUN, method: 'mainCode',
    was:    'the Shock Glove\x27s fist code was read as the shock (Power (STR-1)); its shock is the extra 7S Stun (SR3 p.275-276, p.124)',
    impl:   (weaponOrSystem, rawDamage) => {
      const s = weaponOrSystem?.system ?? weaponOrSystem;
      return (s?.shock === true || s?.category === 'Tasr') ? String(rawDamage || s?.damage || '').trim() : '';
    },
  },
  {
    id:     'shock-stun-taser-needs-the-tick',
    suite:  'shock-stun',
    ...SHOCKSTUN, method: 'isShock',
    was:    'a taser (category Tasr) was a shock weapon only with the tick, so a cyber taser or a hand-made taser never stunned (SR3 p.124-125)',
    impl:   w => (w?.system ?? w)?.shock === true,
  },
  {
    id:     'shock-stun-printed-power-not-read',
    suite:  'shock-stun',
    ...SHOCKSTUN, method: 'printedPower',
    was:    'the Power of a "+7S Stun" code was not read through the table\x27s plus sign',
    impl:   code => { const m = String(code ?? '').match(/^\s*(\d+)/); return m ? parseInt(m[1], 10) : null; },
  },
  {
    id:     'shock-stun-not-in-standing-tn',
    suite:  'shock-stun',
    ...ACTOR, method: 'standingTN',
    was:    'the shock-weapon stun was left out of the standing TN, so a stunned target\x27s tests kept their ordinary Target Numbers; SR3 p.125: "+2 target modifier to all tests"',
    impl:   function (actor) { return this.sustainingTN(actor) + this.drugTN(actor); },
  },
  {
    id:     'shock-stun-not-in-the-dodge-tn',
    suite:  'shock-stun',
    ...ACTOR, method: 'dodgeTN',
    was:    'the Dodge Test took drugs and spells but not the stun as its own term, so a stunned target dodged at the plain TN (SR3 p.125, "all tests")',
    impl:   ({ burstRounds = 0, shotgunSpread = 0, woundMod = 0, sustain = 0, drugs = 0 } = {}) => {
      const n = v => Math.max(0, Math.trunc(Number(v) || 0));
      return 4 + Math.floor(n(burstRounds) / 3) + n(shotgunSpread) - Math.min(0, Math.trunc(Number(woundMod) || 0)) + n(sustain) + n(drugs);
    },
  },
  {
    id:     'pushback-away-points-at-the-attacker',
    suite:  'token-nudge',
    ...TOKENNUDGE, method: 'awayVector',
    was:    'the "directly away from the attacker" vector ran target → attacker, so a driven-back target was pulled INTO the attacker (the natural slip: subtracting the points the wrong way round)',
    impl:   (attacker, target) => {
      if (!attacker || !target) return null;
      const dx = attacker.x - target.x, dy = attacker.y - target.y, len = Math.hypot(dx, dy);
      return len > 0 ? { dx: dx / len, dy: dy / len } : null;
    },
  },
  {
    id:     'cyberlimb-fill-never-over',
    suite:  'cyber-capacity',
    ...CYBERCAP, method: 'fill',
    was:    'the actor sheet\x27s limb row never flagged a limb over its ECU (TODO 256: warn when the capacity is exceeded)',
    impl:   function (host) {
      const ecu = host?.system?.cyberwareCategory === 'Cyberlimbs';
      if (!ecu) return null;
      const cap = Number(host.system.capacity) || 2;
      const used = (host.system.installed ?? []).reduce((a, m) => a + (Number(m?.system?.ecu) || 0), 0);
      return { used, cap, unit: 'ECU', over: false, text: `${used} / ${cap} ECU` };
    },
  },
  {
    id:     'cornered-flag-never-ends', suite: 'token-nudge', ...TOKENNUDGE, method: 'movesAway',
    was:    'a target who stepped away from the wall kept the +2 TN, can\'t step back (SR3 p.124: it lasts until he can move)',
    impl:   () => false,
  },
  {
    id:     'cornered-gives-nothing', suite: 'token-nudge', ...TOKENNUDGE, method: 'corneredMod',
    was:    'the cornered flag added no +2 to the target\'s target numbers (SR3 p.124)',
    impl:   () => 0,
  },
  {
    id:     'cornered-click-ungated', suite: 'token-nudge',
    source: { file: 'scripts/sr3e.js', to: "if (!_mine(JSON.parse(btn.dataset.payload ?? '{}'))) return _denyBtn(btn, 'Only the target’s owner (or the GM) can say so.');", from: "" },
    was:    'anyone could press +2 TN, can\'t step back on someone else\'s target',
  },
  {
    id:     'pushback-ignores-walls',
    suite:  'token-nudge',
    ...TOKENNUDGE, method: 'wallHit',
    was:    'the driven-back push never looked at walls, so a knocked-down target was shoved through a wall (TODO 313: it stops at a wall and warns)',
    impl:   () => null,
  },
  {
    id:     'pushback-wall-hit-from-behind',
    suite:  'token-nudge',
    ...TOKENNUDGE, method: 'wallHit',
    was:    'the wall test accepted a crossing at a negative fraction (a wall BEHIND the token), so a token against a wall it was pushed away from was held in place',
    impl:   (from, to, walls = []) => {
      const rx = to.x - from.x, ry = to.y - from.y; let best = null;
      for (const w of walls) {
        const c = w.c, sx = c[2] - c[0], sy = c[3] - c[1], den = rx * sy - ry * sx;
        if (den === 0) continue;
        const qx = c[0] - from.x, qy = c[1] - from.y;
        const tt = (qx * sy - qy * sx) / den, u = (qx * ry - qy * rx) / den;
        if (Math.abs(tt) <= 1 && u >= 0 && u <= 1 && (best === null || tt < best)) best = tt;
      }
      return best;
    },
  },
  {
    id:     'roomsweeper-ignores-shotgun-rules-flag',
    suite:  'roomsweeper',
    ...SHOTGUN, method: 'usesRules',
    was:    'only category ShtG followed the shotgun rules, so the Remington Roomsweeper (heavy-pistol ranges, "but shotgun rules", SR3 p.277) got no choke, spread or BF recoil doubling',
    impl:   w => (w?.system ?? w)?.category === 'ShtG',
  },
  {
    id:     'roomsweeper-skill-follows-range-category',
    suite:  'roomsweeper',
    ...SHOTGUN, method: 'skillCode',
    was:    'the Roomsweeper rolled the Pistols skill because its HPist category (for heavy-pistol ranges) also picked the skill; it is a shotgun for skill (maintainer ruling, SR3 p.277)',
    impl:   system => system?.category || null,
  },
  {
    id:     'roomsweeper-normal-rounds-still-9s-f',
    suite:  'roomsweeper',
    ...SHOTGUN, method: 'damageCode',
    was:    'the Roomsweeper kept its shot code 9S(f) with normal rounds loaded; SR3 p.277: "loaded with normal rounds … the weapon does 9M damage"',
    impl:   system => String(system?.damage ?? ''),
  },
  {
    id:     'shock-extra-resisted-with-full-impact',
    suite:  'shock-glove',
    ...EXTRADMG, method: 'shockImpact',
    was:    'the glove\x27s extra 7S Stun was resisted with the target\x27s full Impact armour; SR3 p.124: "Impact armor protects against shock weapons, but its rating is halved (rounding down)"',
    impl:   impact => Math.max(0, Number(impact) || 0),
  },
  {
    id:     'shock-extra-rounds-impact-up',
    suite:  'shock-glove',
    ...EXTRADMG, method: 'shockImpact',
    was:    'Impact armour halved against a shock weapon but rounded up (Impact 3 → 2) instead of down (p.124: "rounding down")',
    impl:   impact => Math.ceil(Math.max(0, Number(impact) || 0) / 2),
  },
  {
    id:     'shock-extra-always-the-attackers',
    suite:  'shock-glove',
    ...EXTRADMG, method: 'winnerExtra',
    was:    'the extra damage always came from the attacker\x27s glove, so a defender who won with one dealt none, and a glove-less winner dealt the loser\x27s extra',
    impl:   function (ctx) { return this.normalise(ctx?.atkExtraDamage); },
  },
  {
    id:     'shock-extra-keeps-the-plus-sign',
    suite:  'shock-glove',
    ...EXTRADMG, method: 'normalise',
    was:    'the table\x27s "+7S Stun" was handed to the code parser with its plus sign, which reads no damage at all (one code only, SR3EItem.parseDamageCode)',
    impl:   code => String(code ?? '').trim(),
  },
  {
    id:     'integral-rc-adds-to-the-plain-figure',
    suite:  'integral-rc',
    ...INTEGRALRC, method: 'weaponComp',
    was:    'the bracketed RC was added to the plain one, so an HK227 2(3) with its stock out compensated 5 (SR3 p.276: the parentheses are the FULL recoil compensation; the stock\x27s 1 point makes 3)',
    impl:   (system, inUse = false) => (Number(system?.recoilMod) || 0) + (inUse && system?.recoilModIntegral != null ? Number(system.recoilModIntegral) : 0),
  },
  {
    id:     'integral-rc-ignores-the-tick',
    suite:  'integral-rc',
    ...INTEGRALRC, method: 'weaponComp',
    was:    'the fire dialog\x27s integral-accessories tick changed nothing: the bracketed RC was never used, so a tripod-mounted Ultimax kept 0 compensation (SR3 p.276, p.279 prints (6))',
    impl:   system => Math.max(0, Math.trunc(Number(system?.recoilMod) || 0)),
  },
  {
    id:     'integral-rc-blank-counts-as-zero',
    suite:  'integral-rc',
    ...INTEGRALRC, method: 'has',
    was:    'a weapon with no bracketed RC (null) read as having one worth 0, so ticking the box on an Ares Predator dropped its compensation',
    impl:   system => system?.recoilModIntegral !== undefined,
  },
  {
    id:     'actor-ref-bare-id',
    suite:  'actor-ref',
    module: '../scripts/data/actor-ref.mjs', klass: 'ActorRef', method: 'of',
    was:    'cards named an unlinked token\'s actor by its id, which it shares with its sidebar actor — a wound or Mark prone on one goon landed on every goon of that NPC (TODO 260, seen in play 2026-10-24)',
    impl:   actor => actor?.id ?? null,
  },
  {
    id:     'actor-ref-rollweapon-bare-target',
    suite:  'actor-ref',
    source: { file: 'scripts/documents/SR3EItem.js',
              to:   'options.targetActorId      = actorRef(targetActor);',
              from: 'options.targetActorId      = targetActor.id;' },
    was:    'rollWeapon carried its target as a bare id, so a shot at one unlinked goon wounded the sidebar NPC and every copy of it (TODO 260 — found live by tests/e2e/unlinked-goons.spec.mjs, 2026-12-03)',
  },
  {
    id:     'ledger-only-viewed-combat',
    suite:  'action-economy',
    module: '../scripts/SR3EActionLedger.js', klass: 'SR3EActionLedger', method: 'activeFor',
    was:    'charges looked only at game.combat, the combat the rolling client happened to view — with two encounters in the world every action of a player went uncharged (TODO 350, found by tests/e2e/action-ledger.spec.mjs, 2026-12-04)',
    impl:   (actor, combat = globalThis.game.combat) => {
      if (!actor || !combat?.started) return null;
      const cur = combat.combatant;
      if (!cur) return null;
      if (actor.isToken) return cur.tokenId === actor.token?.id ? cur : null;
      return cur.actorId === actor.id ? cur : null;
    },
  },
  {
    id:     'reload-untracked-charges-nothing',
    suite:  'action-economy',
    source: { file: 'scripts/documents/SR3EItem.js',
              to:   'SR3EItem._chargeReload(actor, this, ammo.system, Math.max(0, magSize - (current.rounds || 0)), gunMech);',
              from: '' },
    was:    'with ammunition tracking off (the default world setting) a reload charged no action at all (TODO 340 — found live by tests/e2e/action-ledger.spec.mjs, 2026-12-03)',
  },
  {
    id:     'actor-ref-token-same-as-sidebar',
    suite:  'actor-ref',
    module: '../scripts/data/actor-ref.mjs', klass: 'ActorRef', method: 'same',
    was:    'comparing by id made a goon "the same" as its sidebar NPC and as every other copy (TODO 260)',
    impl:   (a, b) => !!a && !!b && (a.id ?? a) === (b.id ?? b),
  },
  {
    id:     'old-sheet-grenades-stay-in-hand',
    suite:  'ready-weapon',
    module: '../scripts/data/ready-weapon.mjs', klass: 'ReadyWeapon', method: 'putAwayCarriedGrenade',
    was:    'grenades on a pre-0.6 sheet kept ready: true, so every carried grenade counted as in hand (TODO 254, seen in play 2026-10-23)',
    impl:   () => null,
  },
  {
    id:     'melee-each-opponent-a-new-action',
    suite:  'phase-targets',
    module: '../scripts/data/phase-targets.mjs', klass: 'PhaseTargets', method: 'sameMeleeAction',
    was:    'every melee opponent in a phase was charged its own Complex Action; SR3 p.122 makes several opponents one Complex Action (TODO 244)',
    impl:   () => false,
  },
  {
    id:     'ritual-team-written-directly', suite: 'gm-writes',
    was:    'a player leading a ritual wrote their teammates\' state themselves: refused for anyone else\'s character, and the button died half-way',
    source: { file: 'scripts/SR3ERitual.js', to: 'await game.sr3e.SR3EQuery.setActor(a, {', from: 'await a.update({' },
  },
  {
    id:     'melee-reach-wiped-by-any-edit', suite: 'melee-reach',
    module: '../scripts/data/melee-reach.mjs', klass: 'MeleeReach', method: 'clean',
    was:    'a change without a Reach was read as Reach 0, so drawing, putting away or dropping a weapon on a character wiped it (to 0.9.1)',
    impl:   source => { if (source.reach == null || typeof source.reach !== 'number') source.reach = parseInt(source.reach) || 0; return source; },
  },
  {
    id:     'spell-defense-never-reduced', suite: 'explosion-carry',
    source: { file: 'scripts/documents/SR3EActor.js', to: 'isSpellDefenseRoll: options.isSpellDefenseRoll ?? false,', from: '' },
    was:    'rollPool left isSpellDefenseRoll out of the state it starts a roll from: the dice were spent and the spell never reduced (to 0.9.1)',
  },
  {
    id:     'banished-insect-spirit-grows',
    suite:  'insect-spirits',
    module: '../scripts/data/insect-spirits.mjs', klass: 'InsectSpirits', method: 'banished',
    was:    'the doubled banishing Force was saved as the spirit\'s Force: a Force 6 insect spirit that lost by 2 stood at 10 (MitS p.128)',
    impl:   (fought, net) => ({ left: Math.max(0, fought - net), force: Math.max(0, fought - net) }),
  },
  {
    id:     'summoned-spirit-belongs-to-the-gm',
    suite:  'gm-writes',
    module: '../scripts/data/granted-ownership.mjs', klass: 'GrantedOwnership', method: 'of',
    was:    'a spirit made on the GM\'s client without ownership: it appears and the conjurer\'s player cannot use it',
    impl:   () => ({ default: 0 }),
  },
  {
    id:     'interceptor-pays-for-the-dark',
    suite:  'melee-modifiers',
    module: '../scripts/data/movement.mjs', klass: 'Movement', method: 'interceptorDelta',
    was:    'an Interception took the whole melee window (darkness, friends, position) instead of movement alone (SR3 p.108, found 2026-12-23)',
    impl:   ({ situational = 0 } = {}) => 8 + (Number(situational) || 0),
  },
  {
    id:     'move-offer-one-move-late',
    suite:  'move-budget',
    module: '../scripts/data/move-budget.mjs', klass: 'MoveBudget', method: 'roundDistance',
    was:    'core\'s movement history stops before the move just made, so a 10 m dash while walking offered nothing (found 2026-12-23)',
    impl:   m => Number(m?.history?.distance) || 0,
  },
  {
    id:     'pod-saves-the-other-guns-recoil',
    suite:  'integral-rc',
    module: '../scripts/documents/SR3EItem.js', klass: 'SR3EItem', method: 'podSaving',
    was:    'of two guns, a pod on one took the other gun\'s recoil off too (SR3 p.112; found 2026-12-23)',
    impl:   function (recoil, extraRC) {
      const rc = Math.max(0, Number(extraRC) || 0);
      if (!recoil || !rc) return 0;
      return Math.max(0, (Number(recoil.tn) || 0) - this.recoilTN({ ...recoil, totalComp: (Number(recoil.totalComp) || 0) + rc }));
    },
  },
  {
    id:     'combatant-flag-moves-the-turn',
    suite:  'combatant-order',
    module: '../scripts/data/combatant-order.mjs', klass: 'CombatantOrder', method: 'dropsStamp',
    was:    'a flag saved on a combatant as the turn moved on put the tracker back on the wrong fighter (simulated play, 2026-12-23)',
    impl:   () => false,
  },
  {
    id:     'combatant-resort-loses-the-turn',
    suite:  'combatant-order',
    module: '../scripts/data/combatant-order.mjs', klass: 'CombatantOrder', method: 'changes',
    was:    'a re-sort without core\'s stamp would leave the turn on the row number, not on the fighter',
    impl:   () => false,
  },
  {
    id:     'round-queue-holds-a-row-number',
    suite:  'round-queue',
    module: '../scripts/data/round-queue.mjs', klass: 'RoundQueue', method: 'hold',
    was:    'an initiative raised mid-round slid the rows under a held index: a fighter who had acted went again and the raised one lost their turn',
    impl:   (queue, index, fresh) => ({ queue: fresh, index: Math.min(index, fresh.length) }),
  },
  {
    id:     'round-queue-keeps-removed',
    suite:  'round-queue',
    module: '../scripts/data/round-queue.mjs', klass: 'RoundQueue', method: 'prune',
    was:    'a combatant removed mid-round left its slots in the queue: the next combatant acted twice and a leftover slot gave the top tracker row an extra turn (TODO 251, seen in play 2026-10-23)',
    impl:   (queue, index) => ({ queue: queue ?? [], index: Number(index) || 0, changed: false, actingRemoved: false, removedSlot: null }),
  },
  {
    id:     'round-queue-skips-next-survivor',
    suite:  'round-queue',
    module: '../scripts/data/round-queue.mjs', klass: 'RoundQueue', method: 'prune',
    was:    'pruning the acting combatant without saying so — End Turn then advanced past the survivor the tracker already showed, so they lost their action (TODO 251)',
    impl:   (queue, index, liveIds) => {
      const live = new Set(liveIds); const q = queue ?? [];
      const kept = q.filter(s => live.has(s.id));
      return { queue: kept, index: q.slice(0, index).filter(s => live.has(s.id)).length, changed: kept.length !== q.length, actingRemoved: false, removedSlot: null };
    },
  },
  {
    id:     'melee-prone-ignores-the-token',
    suite:  'melee-prone',
    ...MPRONE, method: 'isProne',
    was:    'a plausible miss (TODO 245): reading only the world actor, so an unlinked goon knocked prone from its '
          + 'token HUD stood in the melee window — its prone lives on the token\x27s own synthetic actor (SR3 p.123)',
    impl:   actor => actor?.statuses?.has?.('prone') === true,
  },
  {
    id:     'melee-prone-both-down-drops-one',
    suite:  'melee-prone',
    ...MPRONE, method: 'side',
    was:    'the single "who is DOWN" select could only name one fighter, so two fighters on the floor gave only the '
          + 'defender -2; each has a prone opponent (SR3 p.123 "Opponent prone -2")',
    impl:   (atkProne, defProne) => (atkProne ? 'attacker' : defProne ? 'defender' : null),
  },
  {
    id:     'melee-prone-bonus-to-the-one-down',
    suite:  'melee-prone',
    ...MPRONE, method: 'deltas',
    was:    'the easy inversion of p.123 "Opponent prone -2": the bonus given to the fighter lying down instead of the '
          + 'one still standing',
    impl:   who => ({ atk: (who === 'attacker' || who === 'both') ? -2 : 0, def: (who === 'defender' || who === 'both') ? -2 : 0 }),
  },
  /* ── TODO 249 / 250: a grenade's NPC batch and its marker. Regressions the rules must not take back. ── */
  {
    id:     'blast-batch-takes-player-characters',
    suite:  'blast-batch',
    ...BLASTBATCH, method: 'split',
    was:    'every caught person went into the GM\x27s NPC batch, so a player\x27s character was rolled for them (TODO 249: "for NPCs only")',
    impl:   (targets = []) => ({
      individual: targets.filter(t => !['character', 'npc'].includes(t?.actor?.type)),
      batch:      targets.filter(t => ['character', 'npc'].includes(t?.actor?.type)),
    }),
  },
  {
    id:     'blast-batch-takes-player-rigged-drones',
    suite:  'blast-batch',
    ...BLASTBATCH, method: 'split',
    was:    'a drone joined the GM\x27s batch whoever rigged it, so a player\x27s drone was rolled for them (the maintainer, 2026-10-24: only drones with no player controller)',
    impl:   (targets = [], isPC = () => true) => {
      const individual = [], batch = [];
      for (const t of targets) {
        const a = t?.actor;
        const gm = (a?.type === 'character' || a?.type === 'npc') ? !isPC(a)
          : (a?.type === 'vehicle' && a?.system?.vehicleType === 'drone' && !isPC(a));
        (gm ? batch : individual).push(t);
      }
      return { individual, batch };
    },
  },
  {
    id:     'blast-batch-clears-while-explosions-pending',
    suite:  'blast-batch',
    ...BLASTBATCH, method: 'resolved',
    was:    'the blast counted a target as resisted once its roll was clicked, with 💥 explosions still owed, so the marker vanished early (the maintainer, 2026-10-24: "no early clear")',
    impl:   ({ individualIds = [], batchIds = [], acted = {}, soakCards = [], soakResults = [] } = {}) => {
      const a = acted ?? {};
      const done = (id, i) => !!a[`step:sr-soak-btn:${i}`] || soakResults.includes(id) || soakCards.some(c => c?.actorId === id);
      return individualIds.every(done) && (!batchIds.length || !!a['step:sr-blast-npc-btn:0']);
    },
  },
  {
    id:     'blast-batch-forgets-separate-npcs',
    suite:  'blast-batch',
    ...BLASTBATCH, method: 'resolved',
    was:    'an NPC the GM sent to a soak card of its own was forgotten once the batch rolled, so the marker went before it resisted (TODO 250)',
    needsOriginal: '_resolvedReal',
    impl:   function (p = {}) {
      const acted = p.acted ?? {};
      const entry = acted['step:sr-blast-npc-btn:0'];
      const stripped = entry ? { ...acted, 'step:sr-blast-npc-btn:0': { ...entry, data: { ...(entry.data ?? {}), separate: [] } } } : acted;
      return this._resolvedReal({ ...p, acted: stripped });
    },
  },
  {
    id:     'blast-batch-dismissal-ignored',
    suite:  'blast-batch',
    ...BLASTBATCH, method: 'resolved',
    was:    'a step the GM ✕\x27d in the ⏳ panel ("nobody will take it") still held the blast open, so the marker never cleared',
    needsOriginal: '_resolvedReal',
    impl:   function (p = {}) {
      const acted = Object.fromEntries(Object.entries(p.acted ?? {}).filter(([, v]) => v?.label !== 'dismissed by the GM'));
      const soakCards = (p.soakCards ?? []).map(c => ({ ...c, dismissed: false }));
      return this._resolvedReal({ ...p, acted, soakCards });
    },
  },
  {
    id:     'street-sweeper-filed-as-taser',
    suite:  'weapon-category-fixes',
    ...WCATFIX, method: 'fixItem',
    was:    'the Street Sweeper shipped as a taser (Tasr: Pistols, a shock weapon) though CC p.23 makes it a jury-rigged black-powder shotgun (TODO 301)',
    impl:   function (item) {
      if (item?.type !== 'firearm' || item.name === 'Street Sweeper ShtG') return item?.name === 'Ballista Mis. Launcher' && item.system?.category === 'BlsTa'
        ? { 'system.category': 'MisLn', 'system.skill': 'Launch Weapons', 'system.attribute': 'intelligence' } : null;
      return null;
    },
  },
  {
    id:     'ballista-filed-as-blowgun',
    suite:  'weapon-category-fixes',
    ...WCATFIX, method: 'fixItem',
    was:    'the Ballista shipped as BlsTa (a dart/blowgun code, rolled on Gunnery) though CC p.28 makes it a backpack missile launcher (TODO 301)',
    impl:   function (item) {
      if (item?.name === 'Ballista Mis. Launcher') return null;
      const d = {};
      for (const f of this.FIXES) if (f.name === item?.name && item?.type === 'firearm' && String(item.system?.[f.field] ?? '') === String(f.from)) d['system.' + f.field] = f.to;
      if (item?.type === 'firearm' && item.name === 'Street Sweeper ShtG' && /firearm-taser.svg$/.test(item.img ?? '')) d.img = item.img.replace(/firearm-taser.svg$/, 'firearm-shotgun.svg');
      return Object.keys(d).length ? d : null;
    },
  },
  {
    id:     'mod-fix-overwrites-a-houserule',
    suite:  'mod-book-fixes',
    ...MODFIX, method: 'fixItem', needsOriginal: '_fixItemOriginal',
    was:    'the 0.8.0 mod-value migration set the corrected value whatever the field held, overwriting a GM\'s edited cost, CF or legality '
          + 'instead of correcting only the value we shipped (TODO 261)',
    impl:   function (item) {
      const delta = {};
      for (const f of this.matching(item)) delta[`system.${f.field}`] = f.to;
      return Object.keys(delta).length ? delta : null;
    },
  },
  {
    id:     'mod-fix-hits-every-level',
    suite:  'mod-book-fixes',
    ...MODFIX, method: 'matching',
    was:    'the mod-value fixes matched on the mod name alone, so Concealed Armor 8 (CF 24) was corrected as if it were level 9 (R3 p.132)',
    impl:   function (item) {
      const kind = item?.type === 'vehiclemod' ? 'vehicle' : 'cyberlimb';
      const name = String(item?.name ?? '').replace(/s*[d+]s*$/, '');
      return this.FIXES.filter(f => f.kind === kind && f.name === name);
    },
  },
  {
    id:     'family-keeps-the-highest-level',
    suite:  'mod-ratings',
    ...FAMILIES, method: 'plan',
    was:    'collapsing a rated family kept the HIGHEST level\'s document, so the kept id (and its owned copies\' compendium link) belonged to the wrong level '
          + 'and the lowest level lost its fields (TODO 261: keep the lowest, its id unchanged)',
    impl:   function (members) {
      if (!this.collapses(members)) return null;
      const { levels, unplaced, duplicates, placed } = this.levels(members);
      const keep = [...placed.values()].at(-1);
      return { keep, levels, unplaced, duplicates, folded: [], deleted: members.filter(m => m !== keep).map(m => m.key), count: members.length };
    },
  },
  {
    id:     'family-collapses-a-lone-item',
    suite:  'mod-ratings',
    ...FAMILIES, method: 'collapses',
    was:    'a lone rated document counted as a family, so it was renamed and recorded in the level table with a one-row "dropdown" (TODO 261: only two or more rated documents collapse)',
    impl:   members => members.filter(m => m.level > 0).length >= 1,
  },
  {
    id:     'family-ignores-a-duplicate-level',
    suite:  'mod-ratings',
    ...FAMILIES, method: 'levels',
    was:    'a level printed twice with different numbers silently kept the first and dropped the second — nothing marked it for the maintainer to check against the book (TODO 261: unplaced)',
    impl:   function (members) {
      const placed = new Map();
      for (const m of [...members].filter(x => x.level > 0).sort((a, b) => a.level - b.level)) if (!placed.has(m.level)) placed.set(m.level, m);
      const levels = {};
      for (const [lvl, m] of placed) levels[lvl] = { cost: m.doc.system.cost };
      return { levels, unplaced: [], duplicates: [], placed };
    },
  },
  {
    id:     'migration-repoint-overwrites-a-live-link',
    suite:  'mod-ratings',
    ...MODRATE, method: 'repointSource',
    was:    'the 0.8.0 migration repointed any compendium link to the first pack\'s kept document, even one whose source is not a deleted level (TODO 261: only a DEAD link)',
    impl:   function (item) {
      const m = /^Compendium\.The2ndChumming3e\.([^.]+)\.Item\.(.+)$/.exec(String(item?._stats?.compendiumSource ?? ''));
      return m ? `Compendium.The2ndChumming3e.${m[1]}.Item.kept` : null;
    },
  },
  {
    id:     'repoint-ignores-the-other-pack',
    suite:  'name-fixes',
    ...MODRATE, method: 'repointSource', needsOriginal: '_repointOriginal',
    was:    'a link to a document removed for one in ANOTHER pack ("pack/id", TODO 266: the SR3 Transceiver for the Cannon Companion one) was pointed back into the old pack, so the owned copy kept a dead link',
    impl:   function (item, table) {
      const to = this._repointOriginal(item, table);
      const from = /^Compendium\.The2ndChumming3e\.([^.]+)\./.exec(String(item?._stats?.compendiumSource ?? ''));
      return to && from ? to.replace(/^Compendium\.The2ndChumming3e\.[^.]+\./, `Compendium.The2ndChumming3e.${from[1]}.`) : to;
    },
  },
  {
    id:     'rename-takes-a-houserule-name',
    suite:  'name-fixes',
    module: '../scripts/data/name-fixes.mjs', klass: 'NameFixes', method: 'fixedName',
    was:    'the armour Transceiver rename matched any armour name that merely CONTAINS "Transceiver", so a GM own "Transceiver Mk II (Armor)" was renamed (TODO 266: only the exact old pack names)',
    impl:   function (item) {
      return item?.type === 'armor' && /Transceiver/.test(String(item.name)) && !/^Helmet\/Wrist/.test(String(item.name)) ? 'Helmet/Wrist Transceiver (Armor)' : null;
    },
  },
  {
    id:     'syncname-does-not-swap-the-old-level',
    suite:  'mod-ratings',
    ...MODRATE, method: 'syncName',
    was:    'the name sync appended the new level without taking the old one off — "Medkit [3]" went to "Medkit [3] [5]" (TODO 261, name follows level)',
    impl:   function (name, rating) {
      const n = Number(rating);
      return n > 0 ? `${String(name ?? '').trim()} [${n}]` : String(name ?? '');
    },
  },
  {
    id:     'syncname-eats-any-bracket',
    suite:  'mod-ratings',
    ...MODRATE, method: 'syncName',
    was:    'the name sync stripped ANY trailing bracket or parenthesis, so "Gyro Mount (Deluxe)" lost its text (TODO 261: only a level is swapped)',
    impl:   function (name, rating) {
      const n = Number(rating);
      const base = String(name ?? '').replace(/\s*[[(][^\])]*[\])]\s*$/, '').trim();
      return n > 0 ? `${base} [${n}]` : base;
    },
  },
  {
    id:     'syncname-writes-into-the-compendium',
    suite:  'mod-ratings',
    ...MODRATE, method: 'inPack',
    was:    'the name hooks treated a compendium document like a world item, so a pack would have been renamed "Medkit [1]" (TODO 261: the packs stay plain)',
    impl:   function () { return false; },
  },
  {
    id:     'basename-keeps-the-tag',
    suite:  'mod-for',
    ...MODRATE, method: 'baseName',
    was:    'baseName took the level off but left the mod tag, so "Chemical Seal (Armor) [4]" no longer found "Chemical Seal"\'s level table row (TODO 266: every name-keyed lookup goes through the untagged base name)',
    impl:   function (name) {
      const t = String(name ?? '').replace(/\s+/g, ' ').trim().replace(/^\+\s*/, '');
      return this.splitName(t)?.stem ?? t;
    },
  },
  {
    id:     'basename-keeps-the-plus',
    suite:  'mod-for',
    ...MODRATE, method: 'baseName',
    was:    'baseName kept the old armour options\' leading "+", so a 0.7.0 "+Signal Locator 7" missed the "Signal Locator" row (TODO 266)',
    impl:   function (name) {
      const t = String(name ?? '').replace(/\s+/g, ' ').trim();
      const s = this.splitName(t)?.stem ?? t;
      return s.replace(/\s*\((Armor|Weapon|Cyberlimb|Vehicle)\)\s*$/, '');
    },
  },
  {
    id:     'tagged-doubles-the-tag',
    suite:  'mod-for',
    ...MODRATE, method: 'tagged',
    was:    'tagging appended the tag without checking for one, so a second migration run (or a drop of an already tagged mod) made "Chemical Seal (Armor) (Armor)" (TODO 266: never doubled)',
    impl:   function (name, modFor) {
      const tag = { armor: 'Armor', weapon: 'Weapon', cyberlimb: 'Cyberlimb', vehicle: 'Vehicle' }[modFor];
      const text = String(name ?? '').trim();
      if (!tag) return text;
      const split = this.splitName(text);
      return `${split ? split.stem : text} (${tag})${split ? ` [${split.rating}]` : ''}`;
    },
  },
  {
    id:     'bare-number-is-any-level',
    suite:  'mod-for',
    ...MODRATE, method: 'splitName',
    was:    'any bare trailing number counted as a level, so "Optical Vis. Mag 3" (MAGNIFICATION 3, SR3 p.284) and "Ares Predator 2" were collapsed into families (TODO 266: only the named families are levelled)',
    impl:   function (name) {
      const m = /^(.*?)\s*(?:\b(?:Rating|Lvl|Lv)\s*)?(?:\[(\d+)\]|(\d+))\s*$/.exec(String(name ?? ''));
      const n = m && (m[2] ?? m[3]);
      return m && m[1].trim() && n ? { stem: m[1].replace(/\s+/g, ' ').trim().replace(/^\+\s*/, ''), rating: Number(n) } : null;
    },
  },
  {
    id:     'modfor-ignores-the-category',
    suite:  'mod-for',
    ...MODFOR, method: 'of',
    was:    'a Firearms Accessory was not recognised as a weapon mod, so the weapon accessories shipped and migrated untagged (TODO 266)',
    impl:   function (item) {
      const s = item?.system ?? {};
      if (s.modFor) return s.modFor;
      switch (item?.type) {
        case 'vehiclemod': return 'vehicle';
        case 'cyberware': return s.cyberwareCategory === 'Cyberlimb Mods' ? 'cyberlimb' : '';
        case 'armor': return /^\s*\+/.test(String(item.name ?? '')) ? 'armor' : '';
        default: return '';
      }
    },
  },
  {
    id:     'modfor-overwrites-the-set-value',
    suite:  'mod-for',
    ...MODFOR, method: 'of',
    was:    'the derived value beat a modFor someone had set, so the migration and the pack tool overwrote a GM\'s choice (TODO 266: only blanks are filled)',
    impl:   function (item) {
      const s = item?.system ?? {};
      if (item?.type === 'vehiclemod') return 'vehicle';
      return s.modFor && !(s.category === 'Firearms Accessories') ? s.modFor : (s.category === 'Firearms Accessories' ? 'weapon' : '');
    },
  },
  {
    id:     'gear-level-change-forgets-street-index',
    suite:  'gear-search',
    ...GSEARCH, method: 'fields',
    was:    'fields() read only `streetIndex`, so the Buy dialog level picker (which holds a fields() result, with `index`) reset the Street Index to 1 on every level change (TODO 261, STS (Beacon))',
    impl:   function (entry) {
      return {
        name: entry?.name ?? '', type: entry?.type ?? 'gear', tn: entry?.tn || 4, time: entry?.time || 1, unit: entry?.unit || 'day',
        cost: Number(entry?.cost ?? entry?.system?.cost) || 0,
        index: Number(entry?.streetIndex ?? entry?.system?.streetIndex) || 1,
        uuid: entry?.uuid ?? '', levels: entry?.levels ?? null, rating: entry?.rating ?? null,
        always: !!entry?.always, unknown: !!entry?.unknown,
      };
    },
  },
  {
    id:     'macro-never-refreshed',
    suite:  'macro-refresh',
    ...MACROREF, method: 'decide',
    was:    'an existing world macro was left alone, so a fixed scripts/macros body never reached an older world (TODO 261, Chrome Threat Generator)',
    impl:   (_def, existing) => (existing ? 'skip' : 'create'),
  },
  {
    id:     'macro-refresh-takes-any-name-match',
    suite:  'macro-refresh',
    ...MACROREF, method: 'find',
    was:    'the refresh adopted a macro by name whatever its type or flag, overwriting a chat macro or another managed macro (TODO 261)',
    impl:   (def, macros) => [...(macros ?? [])].find(m => m?.name === def.name) ?? null,
  },
  {
    id:     'macro-refresh-touches-gm-macros',
    suite:  'macro-refresh',
    ...MACROREF, method: 'find',
    was:    'the refresh took any script macro, so a GM-authored macro with another name was overwritten (TODO 261)',
    impl:   (_def, macros) => [...(macros ?? [])].find(m => m?.type === 'script') ?? null,
  },
  {
    id:     'portraits-job-tier-crosses-metatype',
    suite:  'portraits',
    ...PORTRAITS, method: 'candidates', needsOriginal: '_candidatesOriginal',
    was:    "Meet the contact's face grid had a 'job' tier (same job, ANY metatype), so a thin grid filled with other "
          + 'races and the metatype dropdown seemed not to filter (TODO 262, 2026-10-25)',
    impl:   function (index, want) {
      const out = this._candidatesOriginal(index, want);
      if (!want?.job) return out;
      const seen = new Set(out.map(e => e.src));
      const job = (index?.entries ?? []).filter(e => e.job === want.job && !seen.has(e.src)
        && (!want.gender || e.gender === want.gender) && !!want.minor === e.minor).map(e => ({ ...e, match: 'job' }));
      const at = out.findIndex(e => e.match !== 'exact' && e.match !== 'base');
      out.splice(at < 0 ? out.length : at, 0, ...job);
      return out;
    },
  },
  {
    id:     'token-sight-migration-hits-placed-tokens',
    suite:  'contact-tokens',
    ...TOKENSIGHT, method: 'fixActor',
    was:    'a vision migration that ignored isToken would re-sight every unlinked token on every scene, undoing a GM who '
          + 'blinded one on purpose (the maintainer, 2026-10-25: prototype tokens only)',
    impl:   (actor) => (actor && ['character', 'npc'].includes(actor.type) && actor.prototypeToken?.sight?.enabled !== true
      ? { 'prototypeToken.sight.enabled': true } : null),
  },
  {
    id:     'barrier-doubles-only-blast',
    suite:  'barrier',
    ...BARRIER, method: 'multiplier',
    was:    'the Barrier Damage tool doubled the rating for a blast only, so firearms, melee and combat spells met the normal rating; SR3 p.125 doubles it for each',
    impl:   attack => (attack === 'blast' ? 2 : 1),
  },
  {
    id:     'barrier-breach-short-of-an-increment',
    suite:  'barrier',
    ...BARRIER, method: 'effect',
    was:    'Power over the adjusted rating but short of one half-rating increment posted a breach of 0 holes and BR −0; p.124 still takes 1 off',
    impl:   (power, currentBR, attack = 'blast') => {
      const effectiveBR = currentBR * (attack === 'blast' || attack === 'ranged' ? 2 : 1);
      if (power < effectiveBR / 2) return { result: 'no_effect', effectiveBR, brReduction: 0, holes: 0, remainingPower: null };
      if (power <= effectiveBR)    return { result: 'damage', effectiveBR, brReduction: 1, holes: 0, remainingPower: null };
      const n = Math.floor((power - effectiveBR) / (currentBR / 2));
      return { result: 'breach', effectiveBR, brReduction: n, holes: n * 0.5, remainingPower: attack === 'blast' ? power - currentBR : null };
    },
  },
  {
    id:     'legwork-tiers-not-cumulative',
    suite:  'legwork',
    ...LEGWORK, method: 'revealed',
    was:    'only the success tier the roll hit was shown; SR3 p.253 gives every tier up to it ("all the information available to all previous levels of success")',
    impl:   (results, successes) => {
      const s = Math.max(0, Math.trunc(Number(successes) || 0));
      const rows = [...(results ?? [])].map(r => ({ low: r.range?.[0] ?? r.low ?? 0, high: r.range?.[1] ?? r.high ?? r.low ?? 0, text: r.description ?? r.text ?? '' }));
      return rows.filter(r => r.low <= s && s <= r.high);
    },
  },
  {
    id:     'legwork-fee-times-successes',
    suite:  'legwork',
    ...LEGWORK, method: 'fee',
    was:    'the fee multiplied by the successes instead of dividing (SR3 p.254: "Divide that result by the number of successes")',
    impl:   (cha, int, successes) => {
      const base = (Number(cha) || 0) * (Number(int) || 0) * 50, s = Math.max(0, Math.trunc(Number(successes) || 0));
      return { base, successes: s, fee: s > 0 ? base * s : null };
    },
  },
  {
    id:     'contact-level-dice-off-by-one',
    suite:  'contacts',
    ...CONTACTS, method: 'extraDice',
    was:    'Level 2 gave 2 dice and Level 3 gave 3 (the level number); SR3 p.256 gives +1 and +2',
    impl:   level => Math.min(3, Math.max(1, Math.trunc(Number(level)) || 1)) - 1 + (Number(level) >= 2 ? 1 : 0),
  },
  {
    id:     'contact-opposed-test-same-for-all',
    suite:  'contacts',
    ...CONTACTS, method: 'opposedTest',
    was:    'every level rolled Willpower (5); SR3 p.255-256: Level 1 Intelligence (6) to recall, Level 3 Willpower (6)',
    impl:   () => ({ attribute: 'Willpower', tn: 5, purpose: 'refuse to answer about the runner' }),
  },
  {
    id:     'contact-level-not-clamped',
    suite:  'contacts',
    ...CONTACTS, method: 'clamp',
    was:    'an old Loyalty of 5 or 6 stayed a Level 5 or 6 contact; SR3 has only Levels 1-3',
    impl:   level => Math.max(1, Math.trunc(Number(level)) || 1),
  },
  {
    id:     'contact-migration-keeps-loyalty-fields',
    suite:  'contacts',
    ...CONTACTS, method: 'migrationDelta',
    was:    'the migration set the Level but left Loyalty and Connection non-zero, so it re-ran on every load',
    impl:   item => {
      if (item?.type !== 'contact') return null;
      const l = Math.trunc(Number(item.system?.loyalty)) || 0;
      return l > 0 ? { 'system.level': Math.min(3, l) } : null;
    },
  },
  {
    id:     'wall-apds-rounds-up',
    suite:  'wall-barrier',
    ...WALLBARRIER, method: 'ammo',
    was:    'APDS halved the Barrier Rating rounding UP (7 → 4); SR3 p.116 says round down (7 → 3)',
    impl:   (ammoType, br) => {
      const b = Math.max(0, Math.trunc(Number(br) || 0)), a = String(ammoType ?? '').toLowerCase();
      if (a === 'apds') { const h = Math.ceil(b / 2); return { adjusted: h, damageAs: h, tnRating: null, note: 'x' }; }
      if (a === 'flechette' || a === 'shot') return { adjusted: b * 2, damageAs: b * 2, tnRating: null, note: 'x' };
      if (a === 'explosive' || a === 'exexplosive') return { adjusted: b, damageAs: Math.floor(b / 2), tnRating: b * 2, note: 'x' };
      return { adjusted: b, damageAs: b, tnRating: null, note: '' };
    },
  },
  {
    id:     'wall-explosive-full-rating',
    suite:  'wall-barrier',
    ...WALLBARRIER, method: 'ammo',
    was:    'explosive rounds took the barrier damage at its full rating; SR3 p.116 reads it at half, and makes the attack TN twice the rating',
    impl:   (ammoType, br) => {
      const b = Math.max(0, Math.trunc(Number(br) || 0)), a = String(ammoType ?? '').toLowerCase();
      if (a === 'apds') { const h = Math.floor(b / 2); return { adjusted: h, damageAs: h, tnRating: null, note: 'x' }; }
      if (a === 'flechette' || a === 'shot') return { adjusted: b * 2, damageAs: b * 2, tnRating: null, note: 'x' };
      if (a === 'explosive' || a === 'exexplosive') return { adjusted: b, damageAs: b, tnRating: b * 2, note: 'x' };
      return { adjusted: b, damageAs: b, tnRating: null, note: '' };
    },
  },
  {
    id:     'wall-blindfire-through-glass',
    suite:  'wall-barrier',
    ...WALLBARRIER, method: 'firingThrough',
    was:    'the +8 Blind Fire modifier was applied through a transparent barrier; SR3 p.124 exempts it',
    impl:   ({ power, armor = 0, br, ammoType = '' } = {}) => {
      const ammo = { adjusted: Math.max(0, Math.trunc(Number(br) || 0)), tnRating: null };
      return { ammo, blindFire: 8, stopped: ammo.adjusted > Math.trunc(Number(power) || 0), powerThrough: Math.max(0, (Math.trunc(Number(power) || 0)) - Math.max(0, Math.trunc(Number(armor) || 0)) - ammo.adjusted), tn: ammo.tnRating };
    },
  },
  {
    id:     'wall-hole-not-clamped',
    suite:  'wall-barrier',
    ...WALLBARRIER, method: 'split',
    was:    'a hole near a wall end ran past it (a piece with a negative length) instead of being clamped to the end',
    impl:   (c, impact, widthPx) => {
      const [x0, y0, x1, y1] = c; const dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy);
      const along = ((impact.x - x0) * dx + (impact.y - y0) * dy) / L;
      const g0 = along - widthPx / 2, g1 = along + widthPx / 2;
      const at = d => [x0 + dx * (d / L), y0 + dy * (d / L)];
      const pieces = [];
      if (g0 > 1e-6) pieces.push([x0, y0, ...at(g0)]);
      if (L - g1 > 1e-6) pieces.push([...at(g1), x1, y1]);
      return { kind: pieces.length === 2 ? 'split' : 'trimmed', pieces, gap: [g0, g1], length: L };
    },
  },
  {
    id:     'wall-hole-deletes-whole-wall',
    suite:  'wall-barrier',
    ...WALLBARRIER, method: 'split',
    was:    'a hole removed the whole wall segment instead of splitting it around the impact point (TODO 209: "Don\'t delete or disable the whole wall")',
    impl:   (c) => ({ kind: 'whole', pieces: [], gap: [0, 0], length: Math.hypot(c[2] - c[0], c[3] - c[1]) }),
  },
  {
    id:     'wall-restore-keeps-latest-original',
    suite:  'wall-barrier',
    ...WALLBARRIER, method: 'pieceFlags',
    was:    'a second blast overwrote the recorded original with the already-damaged wall, so Restore could not bring back the first',
    impl:   (flags, newRating, original, group) => ({ ...(flags ?? {}), barrierRating: Math.max(0, Math.trunc(Number(newRating) || 0)), barrierOriginal: original, holeGroup: group }),
  },
  {
    id:     'legwork-level-dice-everywhere',
    suite:  'legwork',
    ...LEGWORK, method: 'levelDice',
    was:    "a contact's level dice added to the contact's own ear-to-the-ground test and to Matrix searches; SR3 p.256 gives them to the runner's information test only",
    impl:   level => (Number(level) >= 3 ? 2 : Number(level) === 2 ? 1 : 0),
  },
  {
    id:     'legwork-matrix-searches-round-down',
    suite:  'legwork',
    ...LEGWORK, method: 'maxSearches',
    was:    'half Intelligence rounded down; SR3 p.254 says "rounded up"',
    impl:   int => Math.floor((Number(int) || 0) / 2),
  },
  {
    id:     'npc-guns-start-empty',
    suite:  'npc-ammo',
    ...NPCAMMO, method: 'plan',
    was:    "with trackAmmo on, Mr. Johnson's Little Black Book NPCs came out with empty guns and no ammunition (TODO 270, 2026-10-25)",
    impl:   () => ({ guns: [], ammo: [] }),
  },
  {
    id:     'npc-ammo-overrides-carried-stock',
    suite:  'npc-ammo',
    ...NPCAMMO, method: 'plan', needsOriginal: '_planOriginal',
    was:    'an NPC that already carries ammunition would be given more and have its guns reloaded over what its sheet says (TODO 270)',
    impl:   function (items, opts) { return this._planOriginal([...(items ?? [])].filter(i => i?.type !== 'ammunition'), opts); },
  },
  {
    id:     'npc-reloads-off-by-one',
    suite:  'npc-ammo',
    ...NPCAMMO, method: 'rollReloads',
    was:    'reloads rolled 3-5 instead of 3-6 (TODO 270)',
    impl:   (rng = Math.random) => 3 + Math.floor(rng() * 3),
  },
  {
    id:     'gel-packs-add-five-times',
    suite:  'armor-mods',
    ...ARMORMODS, method: 'cost', needsOriginal: '_costOriginal',
    was:    'gel packs read as an ADDITION of ×5 (900 + 4,500) — the maintainer ruled ×5 in all, 900 → 4,500 (CC p.53, TODO 276)',
    impl:   function (item) { const base = Number(item?.system?.cost) || 0; return this._costOriginal(item) + (this.gelPacked(item) ? base : 0); },
  },
  {
    id:     'rated-mod-availability-per-point',
    suite:  'armor-mods',
    ...ARMORMODS, method: 'availability', needsOriginal: '_availOriginal',
    was:    'a rated armour mod\'s +1/+12hrs applied per rating point — the maintainer ruled once per mod (CC p.53, TODO 276)',
    impl:   function (item) {
      const scaled = { ...item, system: { ...item.system, installed: (item.system?.installed ?? []).flatMap(m => Array(Math.max(1, Number(m?.system?.rating) || 1)).fill(m)) } };
      return this._availOriginal(scaled);
    },
  },
  {
    id:     'gel-packs-count-toward-caps',
    suite:  'armor-mods',
    ...ARMORMODS, method: 'points', needsOriginal: '_pointsOriginal',
    was:    'gel packs counted as mod points against the CC p.52 caps — the maintainer ruled they do not (TODO 276)',
    impl:   function (item) {
      const r = this._pointsOriginal(item);
      const gels = (item?.system?.installed ?? []).filter(m => this.isGelPack(m)).map(m => ({ name: m.name, points: 1 }));
      return { perMod: [...r.perMod, ...gels], total: r.total + gels.length };
    },
  },
  {
    id:     'hardened-ignores-armor-piercing',
    suite:  'armor-mods',
    ...ARMORMODS, method: 'hardenedRating', needsOriginal: '_hardOriginal',
    was:    'hardened armour kept its full rating against APDS / anti-vehicle rounds — CC p.51 halves it (TODO 276)',
    impl:   function (worn, opts = {}) { return this._hardOriginal(worn, { ...opts, armorPiercing: false }); },
  },
  {
    id:     'gas-vent-removal-needs-two-successes',
    suite:  'mod-removal',
    ...MODREMOVAL, method: 'outcome', needsOriginal: '_outcomeOriginal',
    was:    'one success read as a failure — the maintainer ruled the vent comes off on a successful test (TODO 277)',
    impl:   function (s, base) { return this._outcomeOriginal((Number(s) || 0) - 1, base); },
  },
  {
    id:     'gas-vent-removal-time-not-divided',
    suite:  'mod-removal',
    ...MODREMOVAL, method: 'hours',
    was:    'the base time stood whatever the successes — CC p.79 divides it by them (TODO 277)',
    impl:   base => Number(base) || 0,
  },
  {
    id:     'gas-vent-survives-a-failed-removal',
    suite:  'mod-removal',
    ...MODREMOVAL, method: 'outcome', needsOriginal: '_outcomeOriginal2',
    was:    'a failed removal left the vent on the gun — the maintainer ruled it is destroyed with the barrel (TODO 277)',
    impl:   function (s, base) { const o = this._outcomeOriginal2(s, base); return { ...o, removed: !o.barrelDestroyed }; },
  },
  {
    id:     'barrel-repair-full-price',
    suite:  'mod-removal',
    ...MODREMOVAL, method: 'repairCost',
    was:    'a destroyed barrel cost the whole gun to repair — the maintainer ruled 50% for now (TODO 278/279)',
    impl:   gun => Math.round(Number(gun?.system?.cost) || 0),
  },
  {
    id:     'mount-fill-overwrites-typed',
    suite:  'mod-markings',
    module: '../scripts/data/item-mods.mjs', klass: 'ItemMods', method: 'mountFill',
    was:    "filling the book's Mount column over a GM's typed mount — TODO 259",
    impl:   mod => (mod?.type === 'gear' ? /Mount:\s*(?:<\/strong>)?\s*([^<\n]+)/i.exec(String(mod?.system?.description ?? ''))?.[1]?.trim() || null : null),
  },
  {
    id:     'barrel-reference-at-design-markup',
    suite:  'mod-removal',
    ...MODREMOVAL, method: 'repairReference',
    was:    "the barrel extension's reference priced at the design mark-up (×5) instead of customisation's ×8 (CC p.80) — TODO 278",
    impl:   part => (part === 'barrel' ? { name: 'Barrel Extension', dp: 15, yen: 75, page: 'CC p.74, p.80' } : null),
  },
  {
    id:     'magnification-stacks',
    suite:  'magnification',
    ...MAGNIFY, method: 'best', needsOriginal: '_bestOriginal',
    was:    'every magnification device in use added up — the maintainer ruled the highest one counts (TODO 235)',
    impl:   function (weapon, items) {
      const one = this._bestOriginal(weapon, []).rating;
      const rest = (items ?? []).reduce((s, i) => s + this._bestOriginal({}, [i]).rating, 0);
      return { rating: one + rest, source: 'stacked' };
    },
  },
  {
    id:     'magnification-past-short',
    suite:  'magnification',
    ...MAGNIFY, method: 'shift',
    was:    'the band could shift past Short — SR3 p.110 never goes below Short range',
    impl:   (i, r) => Number(i) - (Number(r) || 0),
  },
  {
    id:     'bipod-counts-without-the-gm',
    suite:  'item-mods',
    ...ITEMMODS, method: 'effective', needsOriginal: '_effectiveOriginal',
    was:    'a bipod or tripod gave its RC whether set up or not — the maintainer: the GM decides per shot whether the shooter is stationary (TODO 276)',
    impl:   function (item) {
      const strip = it => ({ ...it, system: { ...(it?.system ?? {}),
        modifiers: (it?.system?.modifiers ?? []).map(m => ({ ...m, whenDeployed: false })),
        installed: (it?.system?.installed ?? []).map(strip) } });
      return this._effectiveOriginal(strip(item));
    },
  },
  {
    id:     'worn-armour-read-from-system',
    suite:  'item-mods',
    ...ITEMMODS, method: 'passesToActor',
    was:    'armour passed its mods up only for a system.worn nothing writes — a worn helmet\'s magnification and vision never reached the actor (seen live 2026-10-27, TODO 276)',
    impl:   function (item) {
      if (item?.flags?.The2ndChumming3e?.stored === true) return false;
      if (item?.type === 'armor') return item?.system?.worn === true;
      return ['cyberware', 'bioware', 'gear'].includes(item?.type);
    },
  },
  {
    id:     'eye-mods-never-free',
    suite:  'cyber-capacity',
    ...CYBERCAP, method: 'nestedEssence', needsOriginal: '_nestedOriginal',
    was:    'an eye replacement\'s mods cost their full Essence — SR3 p.299: it holds .5 of them free (TODO 276)',
    impl:   function (host, graded) { return this._nestedOriginal({ ...host, system: { ...(host?.system ?? {}), capacity: 0, cyberwareCategory: 'Cyberlimbs' } }, graded); },
  },
  {
    id:     'cyber-capacity-ignores-grade',
    suite:  'cyber-capacity',
    ...CYBERCAP, method: 'gradeMult',
    was:    'a graded eye kept a standard eye\'s .5 free — reduced by the grade\'s Essence factor (TODO 276)',
    impl:   () => 1,
  },
  {
    id:     'limb-capacity-by-essence-factor',
    suite:  'cyber-capacity',
    ...CYBERCAP, method: 'capacity',
    was:    'a graded limb\'s room cut by the grade\'s Essence factor (delta ×.5); M&M p.36 cuts it 10 / 20 / 25% (mods ruling Q15, 2026-11-07)',
    impl:   item => {
      const G = { alpha: 0.8, beta: 0.6, delta: 0.5 };
      const k = String(item?.system?.grade ?? '').toLowerCase().replace(/ware$/, '');
      const base = Number(item?.system?.capacity) > 0 ? Number(item.system.capacity) : 10;
      return Math.round(base * (G[k] ?? 1) * 4) / 4;
    },
  },
  {
    id:     'dni-does-not-stack',
    suite:  'cyber-capacity',
    ...CYBERCAP, method: 'builtInCost',
    was:    'a direct neural interface\'s +50% replaced the built-in ×4 — the maintainer: it stacks (SR3 p.303, TODO 276)',
    impl:   (c, { mmOn = false, dni = false } = {}) => Math.round(Math.max(0, Number(c) || 0) * (dni ? 1.5 : (mmOn ? 1 : 4))),
  },
  {
    id:     'integral-accessory-counted-twice',
    suite:  'integral-mods',
    ...ITEMMODS, method: 'effective', needsOriginal: '_effectiveOriginal',
    was:    'a gun\'s printed gas vent, as an installed mod, added its RC on top of the printed RC that already includes it — the maintainer: shown, never counted (TODO 276)',
    impl:   function (item) { return this._effectiveOriginal(unIntegral(item)); },
  },
  {
    id:     'integral-tripod-offered-as-pod',
    suite:  'integral-mods',
    ...ITEMMODS, method: 'pods', needsOriginal: '_podsOriginal',
    was:    'the RPK\'s printed fold-out tripod was offered in the GM\'s window too — its RC is already the printed bracketed RC (TODO 276)',
    impl:   function (weapon) { return this._podsOriginal(unIntegral(weapon)); },
  },
  {
    id:     'integral-mount-clash-warned',
    suite:  'integral-mods',
    ...ITEMMODS, method: 'assignMounts', needsOriginal: '_assignOriginal',
    was:    'a gun printed with a gas vent and a silencer showed "⚠ Barrel" on its own printed accessories (TODO 276)',
    impl:   function (installed) { return this._assignOriginal((installed ?? []).map(unIntegral)); },
  },
  {
    id:     'integral-filled-twice',
    suite:  'integral-mods',
    ...INTEGRAL, method: 'fillDelta',
    was:    'the migration added a gun\'s printed accessories again on every run, and back after the GM took them out — it must fill blanks only (TODO 276)',
    impl:   function (item) {
      if (item?.type !== 'firearm') return null;
      const found = this.parse(item?.system?.accessories);
      if (!found.length) return null;
      return { 'system.installed': [...(item.system.installed ?? []), ...found.map((f, i) => this.entryFor(f, i + 1))], 'flags.The2ndChumming3e.integralDone': true };
    },
  },
  {
    id:     'integral-greedy-match',
    suite:  'integral-mods',
    ...INTEGRAL, method: 'match', needsOriginal: '_matchOriginal',
    was:    'a token was read as an accessory wherever one was named in it — "Either: Folding Bipod(2RC) or Shoulder Strap" became a bipod; the ruling: clear matches only (TODO 276)',
    impl:   function (token) {
      const words = String(token ?? '').split(/[:\[\]]|\s+(?:or|and)\s+/i).map(s => s.trim()).filter(Boolean);
      for (const w of words) { const m = this._matchOriginal(w); if (m) return m; }
      return null;
    },
  },
  {
    id:     'vehicle-armor-load-once',
    suite:  'vehicle-budget',
    ...VBUDGET, method: 'of', needsOriginal: '_ofOriginal',
    was:    'Vehicle Armor 3 weighed one point\'s Body² × 5 kg — R3R p.131 prints it per Armor point (TODO 265)',
    impl:   function (mod, vehicle) { return this._ofOriginal({ ...mod, system: { ...(mod?.system ?? {}), rating: 1 } }, vehicle); },
  },
  {
    id:     'vehicle-unread-as-zero',
    suite:  'vehicle-budget',
    ...VBUDGET, method: 'load', needsOriginal: '_loadOriginal',
    was:    '"weight of the missiles" counted as 0 kg, so a missile mount never showed the GM a figure to supply (TODO 265)',
    impl:   function (text, ctx) { return this._loadOriginal(text, ctx) ?? 0; },
  },
  {
    id:     'vehicle-seats-include-driver',
    suite:  'vehicle-budget',
    ...VBUDGET, method: 'passengerSeats',
    was:    'the driver\'s seat was scraped for cargo too — R3R p.124 gives 1.5 CF per PASSENGER seat (TODO 265)',
    impl:   seating => Math.max(0, Math.trunc(Number(seating) || 0)),
  },
  {
    id:     'printed-rc-overwrites-typed',
    suite:  'printed-rc',
    ...PRC, method: 'fillDelta',
    was:    'the migration wrote the book’s RC over a figure the GM had typed — it must fill blanks only (TODO 280)',
    impl:   function (item) {
      const row = this.rowFor(item);
      if (!row) return null;
      const [, , rc, bracketed] = row;
      const delta = {};
      if (rc > 0) delta['system.recoilMod'] = rc;
      if (bracketed != null) delta['system.recoilModIntegral'] = bracketed;
      return Object.keys(delta).length ? delta : null;
    },
  },
  {
    id:     'printed-rc-panther-drops-gm-mods',
    suite:  'printed-rc',
    ...PRC, method: 'oldPanther',
    was:    'renaming an old Panther to its bipod version threw away every installed mod, the GM’s too — only the integral ones are replaced (TODO 280)',
    impl:   function (item) {
      if (item?.type !== 'firearm' || item.name !== 'Panther Assault Cannon' || item.system?.bookPage !== 'cc.26') return null;
      return { name: 'Panther Assault Cannon [Bipod]', 'system.recoilModIntegral': 2, 'system.accessories': 'Folding Bipod(2RC)',
        'system.installed': [], 'flags.The2ndChumming3e.integralDone': true };
    },
  },
  {
    id:     'mount-icon-reads-kind-only',
    suite:  'item-icons',
    ...VMOUNT, method: 'kindOf',
    was:    'a weapon on a pintle, ring or turret still showed its plain kind icon — the mount was not read (TODO 332)',
    impl:   () => null,
  },
  {
    id:     'mount-halve-keeps-heavy-double',
    suite:  'vehicle-mounts',
    ...ITEM, method: 'recoilTN',
    was:    'a fixed mount or turret halved the recoil but the heavy weapon still doubled it — the mount cancels the double (R3R p.136, TODO 234)',
    impl:   ({ mode, roundsBefore = 0, roundsThisShot = 0, totalComp = 0, isHeavy = false, isShotgun = false, shortBurst = false, halve = false }) => {
      const mult = (isHeavy || (isShotgun && mode === 'BF')) ? 2 : 1;
      const own  = mode === 'BF' ? (shortBurst ? 2 : 3) : mode === 'FA' ? Math.max(0, Number(roundsThisShot) || 0) : 0;
      const raw  = roundsBefore + own;
      return Math.max(0, (halve ? Math.floor(raw / 2) : raw) - totalComp) * mult;
    },
  },
  {
    id:     'mount-halve-rounds-up',
    suite:  'vehicle-mounts',
    ...ITEM, method: 'recoilTN',
    was:    'a mount’s halved recoil rounded up — the maintainer ruled down (2026-10-27, TODO 234)',
    impl:   ({ mode, roundsBefore = 0, roundsThisShot = 0, totalComp = 0, isHeavy = false, isShotgun = false, shortBurst = false, halve = false }) => {
      const mult = ((isHeavy && !halve) || (isShotgun && mode === 'BF')) ? 2 : 1;
      const own  = mode === 'BF' ? (shortBurst ? 2 : 3) : mode === 'FA' ? Math.max(0, Number(roundsThisShot) || 0) : 0;
      const raw  = roundsBefore + own;
      return Math.max(0, (halve ? Math.ceil(raw / 2) : raw) - totalComp) * mult;
    },
  },
  {
    id:     'vehicle-mount-signature-shown-only',
    suite:  'vehicle-mods',
    ...VMODS, method: 'mountSignature',
    was:    'the mounts’ Signature was shown, never applied — the maintainer reversed it: "External fixed mounts reduce the vehicle’s Signature by 1 (SR3 p.307)" (TODO 265)',
    impl:   () => 0,
  },
  {
    id:     'vehicle-dbw-split-rounds-down',
    suite:  'vehicle-mods',
    ...VMODS, method: 'splitGain',
    was:    'drive-by-wire’s split rounded down — the maintainer ruled the nearest, .5 up (2026-10-27, TODO 265)',
    impl:   (value, pct) => Math.floor(Number(value) * Number(pct) / 100),
  },
  {
    id:     'vehicle-rated-mod-adds',
    suite:  'vehicle-mods',
    ...VMODS, method: 'rated',
    was:    'a rated system added to the vehicle’s own rating — the maintainer ruled the higher of the two (2026-10-27, TODO 265)',
    impl:   (own, mod) => own + mod,
  },
  {
    id:     'vehicle-ablative-past-body',
    suite:  'vehicle-mods',
    ...VMODS, method: 'ablativeGain',
    was:    'ablative armour raised the Armor past Body — R3R p.131: "to a maximum equal to the vehicle’s Body" (TODO 265)',
    impl:   want => want,
  },
  {
    id:     'vehicle-armor-handling-rounds-up',
    suite:  'vehicle-mods',
    ...VMODS, method: 'handlingFor',
    was:    'any armour added raised Handling — R3R p.131: +1 for every 6 points (TODO 265)',
    impl:   added => Math.ceil(Math.max(0, added) / 6),
  },
  {
    id:     'vehicle-stat-reads-stale-value',
    suite:  'vehicle-mods',
    ...VMODS, method: 'stat',
    was:    'a vehicle stat read its stored `value`, which no input updates — the GM’s typed base is the figure (TODO 265)',
    impl:   (vehicle, stat) => { const a = vehicle?.system?.attributes?.[stat]; return Number(a?.value ?? a?.base ?? vehicle?.system?.derived?.ew?.[stat] ?? vehicle?.system?.ew?.[stat] ?? 0) || 0; },
  },
  {
    id:     'mount-vehicle-weapon-on-firmpoint',
    suite:  'vehicle-mounts',
    ...VMOUNT, method: 'needsHardpoint',
    was:    'only heavy firearms were held to hardpoints — vehicle weapons must go on hardpoints too (R3R p.135, TODO 234)',
    impl:   weapon => ['MMG', 'HMG', 'MinG', 'ACan'].includes(String(weapon?.system?.category ?? '')),
  },
  {
    id:     'printed-rc-any-page',
    suite:  'printed-rc',
    ...PRC, method: 'rowFor',
    was:    'a row matched any gun of that name — a hand-made "Ares Crusader" got the Cannon Companion’s RC; a row is pinned to its book page (TODO 280)',
    impl:   function (item) {
      if (item?.type !== 'firearm') return null;
      return this.PRINTED_RC.find(([name]) => name === item.name) ?? null;
    },
  },
  {
    id:     'design-range-fuel-only',
    suite:  'vehicle-design',
    ...VDESIGN, method: 'range',
    was:    'range ignored Economy — the Trailblazer’s 750 l at 3 km/l is 2,250 km, not 750 (R3R p.169, TODO 297)',
    impl:   fuel => (fuel == null ? null : Number(fuel)),
  },
  {
    id:     'design-handling-floor-rounds-down',
    suite:  'vehicle-design',
    ...VDESIGN, method: 'handlingFloor',
    was:    'Handling improved to half the chassis figure rounded DOWN — R3R p.115 rounds up (TODO 287)',
    impl:   figure => Math.floor(Number(figure) / 2),
  },
  {
    id:     'design-cost-per-level-ignored',
    suite:  'design-costs',
    module: '../scripts/data/design-costs.mjs', klass: 'DesignCosts', method: 'points', needsOriginal: '_pointsOriginal',
    was:    'a "per level" design cost was charged once — Nitrous Oxide 6 is 330 points, not 55 (R3R p.126, p.113, TODO 287)',
    impl:   function (text, ctx = {}) { return this._pointsOriginal(text, { ...ctx, level: 1 }); },
  },
  {
    id:     'design-availability-rounds-down',
    suite:  'vehicle-design',
    ...VDESIGN, method: 'availability', needsOriginal: '_availabilityOriginal',
    was:    'Availability rounded cost ÷ 20,000 down — R3R p.113: "round up result" (TODO 287)',
    impl:   function (cost, vehicleClass) { return this._availabilityOriginal(Math.floor(Number(cost) / 20000) * 20000, vehicleClass); },
  },
  {
    id:     'design-smart-max-truncates',
    suite:  'vehicle-design',
    ...VDESIGN, method: 'smartMax',
    was:    'smart materials truncated the raised maximum — the book’s 270 → 311 rounds to the nearest (R3R p.111, p.118, TODO 287)',
    impl:   max => (max == null ? null : Math.floor(Number(max) * 1.15)),
  },
  {
    id:     'design-cell-strips-formula-bracket',
    suite:  'vehicle-design',
    ...VDESIGN, method: 'cell', needsOriginal: '_cellOriginal',
    was:    'reading a ship’s "25 (15)" also cut the bracket off "5+(20xB)", pricing a crawler’s engine at 0 (TODO 287)',
    impl:   function (text, body, opts) { return this._cellOriginal(typeof text === 'string' ? text.replace(/\s*\(.*\)\s*$/, '') || null : text, body, opts); },
  },
  {
    id:     'design-load-ignores-body0',
    suite:  'vehicle-design',
    ...VDESIGN, method: 'loadCost',
    was:    'a Body 0 vehicle bought Load at 1 point per 10 kg — R3R p.116: 1 point per kg (TODO 287)',
    impl:   kg => (Number(kg) > 0 ? Math.ceil(Number(kg) / 10) : 0),
  },
  {
    id:     'design-option-override-ignored',
    suite:  'design-options',
    module: '../scripts/data/design-options.mjs', klass: 'DesignOptions', method: 'price', needsOriginal: '_priceOriginal',
    was:    'a figure the GM typed on a catalogue row was overwritten by the computed one — "compute, GM edits" (TODO 287)',
    impl:   function (row, ctx) { return this._priceOriginal({ ...row, dp: '', cf: '', load: '' }, ctx); },
  },
  {
    id:     'design-hull-factor-is-hull',
    suite:  'design-options',
    module: '../scripts/data/design-options.mjs', klass: 'DesignOptions', method: 'price', needsOriginal: '_priceOriginal',
    was:    'Hull Factor priced as the Hull rating — R3R p.114: 100 × Hull² (the maintainer, 2026-11-08; TODO 287)',
    impl:   function (row, ctx) { return this._priceOriginal(row, { ...ctx, hullFactor: ctx.hull }); },
  },
  {
    id:     'design-fin-rounds-down',
    suite:  'design-options',
    ...VDESIGN, method: 'finScale',
    was:    'Fin Drive +25% rounded down — the maintainer ruled nearest (R3R p.117, TODO 287)',
    impl:   v => Math.floor(v * 1.25),
  },
  {
    id:     'design-option-effects-dropped',
    suite:  'design-options',
    ...VDESIGN, method: 'priceOptions', needsOriginal: '_priceOptionsOriginal',
    was:    'Hybrid Engine, Fin Drive and Removed Manual Controls charged their points but changed no stat — the maintainer ruled the permanent effects apply (R3R pp.117-118, TODO 287)',
    impl:   function (...a) { return this._priceOptionsOriginal(...a).map(o => ({ ...o, effect: null })); },
  },
  {
    id:     'design-mods-item-counted-twice',
    suite:  'vehicle-design-actor',
    module: '../scripts/data/vehicle-design-actor.mjs', klass: 'VehicleDesignActor', method: 'missingMods',
    was:    'one carried Ring Mount counted under its source AND its name, covering both design copies — a re-save never offered the deleted one (§82 live check, TODO 287)',
    impl:   function (designMods = [], items = []) {
      const have = new Map();
      for (const i of items) {
        if (i?.type !== 'vehiclemod') continue;
        const key = i.flags?.The2ndChumming3e?.designSource || i._stats?.compendiumSource || `name:${i.name}`;
        have.set(key, (have.get(key) ?? 0) + 1);
        if (key !== `name:${i.name}`) have.set(`name:${i.name}`, (have.get(`name:${i.name}`) ?? 0) + 1);
      }
      return designMods.filter(m => {
        if (!m?.uuid) return false;
        const key = have.get(m.uuid) ? m.uuid : `name:${m.name}`;
        if (have.get(key)) { have.set(key, have.get(key) - 1); return false; }
        return true;
      });
    },
  },
  {
    id:     'designer-option-misfit-ignored',
    suite:  'vehicle-designer-shop',
    module: '../scripts/data/design-options.mjs', klass: 'DesignOptions', method: 'misfit',
    was:    'the options step offered a flight deck on a motorcycle — the maintainer, 2026-11-08 (TODO 297)',
    impl:   () => null,
  },
  {
    id:     'designer-setup-body-limit',
    suite:  'vehicle-designer-shop',
    module: '../scripts/data/design-options.mjs', klass: 'DesignOptions', method: 'misfit', needsOriginal: '_misfitOriginal',
    was:    'Setup/Breakdown Time was offered on a 55\' trailer — R3R p.118 limits it to drones of Body 3, others Body 2 (TODO 297)',
    impl:   function (id, c) { return id === 'setup' ? null : this._misfitOriginal(id, c); },
  },
  {
    id:     'designer-towed-load-ignored',
    suite:  'vehicle-design',
    module: '../scripts/data/vehicle-design.mjs', klass: 'VehicleDesign', method: 'towedLoad',
    was:    'a trailer had no Load to raise — the tuning read it from a power plant a trailer does not take (R3R pp.109, 204; TODO 297)',
    impl:   () => null,
  },
  {
    id:     'designer-pull-counts-unhitched',
    suite:  'vehicle-design-actor',
    module: '../scripts/data/vehicle-design-actor.mjs', klass: 'VehicleDesignActor', method: 'pull', needsOriginal: '_pullOriginal',
    was:    'a tractor was warned for trailers left behind — only the hitched ones are pulled (TODO 297)',
    impl:   function (load, trailers = []) { return this._pullOriginal(load, trailers.map(x => ({ ...x, hitched: true }))); },
  },
  {
    id:     'designer-trailer-cap-ignored',
    suite:  'vehicle-design-actor',
    module: '../scripts/data/vehicle-design-actor.mjs', klass: 'VehicleDesignActor', method: 'towLink', needsOriginal: '_towLinkOriginal',
    was:    'a tractor took a sixth trailer — the Bergen pulls up to five (R3R p.193; TODO 297)',
    impl:   function (scope, trailer, tow) { return this._towLinkOriginal(scope, trailer, tow, null); },
  },
  {
    id:     'designer-anything-tows',
    suite:  'vehicle-designer-shop',
    module: '../scripts/data/chassis-catalog.mjs', klass: 'ChassisCatalog', method: 'canTow',
    was:    'a jet fighter offered to add a trailer — only ground vehicles and boats tow (the maintainer, 2026-11-09; TODO 297)',
    impl:   () => true,
  },
  {
    id:     'designer-variants-same-mod',
    suite:  'vehicle-designer-shop',
    module: '../scripts/data/mod-catalog.mjs', klass: 'ModCatalog', method: 'sameMod',
    was:    'adding a Mini-Turret(Pop-Up) marked the other mini-turrets as in the cart (the maintainer, 2026-11-09; TODO 297)',
    impl:   function (a, b) { return this.keyOf(a) === this.keyOf(b); },
  },
  {
    id:     'mount-vehicle-minigun-by-type',
    suite:  'vehicle-mounts',
    module: '../scripts/data/vehicle-mounts.mjs', klass: 'VehicleMounts', method: 'weaponValue', needsOriginal: '_weaponValueOriginal',
    was:    'the Ares Vanquisher and Vengeance (vehicle weapons typed HMG/MMG) counted 2 against a turret, not the table\'s 2.5 (R3R p.140)',
    impl:   function (w) { return w?.type === 'vehicleweapon' && /vanquisher|vengeance/i.test(w.name) ? 2 : this._weaponValueOriginal(w); },
  },
  {
    id:     'mount-turret-holds-silent',
    suite:  'vehicle-mounts',
    module: '../scripts/data/vehicle-mounts.mjs', klass: 'VehicleMounts', method: 'turretHolds',
    was:    'nothing in the designer said what size gun goes into what size turret (the maintainer, 2026-11-09; TODO 297)',
    impl:   () => null,
  },
  {
    id:     'design-availability-unexplained',
    suite:  'vehicle-design',
    module: '../scripts/data/vehicle-design.mjs', klass: 'VehicleDesign', method: 'availability', needsOriginal: '_availabilityOriginal',
    was:    'the designer showed Availability 30 with nothing saying it comes from the whole price (the maintainer, 2026-11-09; TODO 297)',
    impl:   function (...a) { return { ...this._availabilityOriginal(...a), why: '' }; },
  },
  {
    id:     'designer-suncell-main-plant-only',
    suite:  'vehicle-designer-shop',
    module: '../scripts/data/mod-catalog.mjs', klass: 'ModCatalog', method: 'electricExtra',
    was:    'SunCell refused a gasoline car with a Hybrid Engine or an electric auxiliary engine (the maintainer, 2026-11-09; TODO 297)',
    impl:   () => false,
  },
  {
    id:     'token-scale-ignores-grid',
    suite:  'token-scale',
    module: '../scripts/data/token-scale.mjs', klass: 'TokenScale', method: 'gridMetres',
    was:    'vehicle tokens sized as if every scene had 1 m squares (the maintainer, 2026-11-10: "always to scale"; TODO 297)',
    impl:   () => 1,
  },
  {
    id:     'token-scale-rename-loses-size',
    suite:  'token-scale',
    module: '../scripts/data/token-scale.mjs', klass: 'TokenScale', method: 'stamp',
    was:    'a renamed pack vehicle lost its to-scale size (the maintainer, 2026-11-11; TODO 297)',
    impl:   () => null,
  },
  {
    id:     'rideable-seats-ignored',
    suite:  'token-scale',
    module: '../scripts/data/token-scale.mjs', klass: 'TokenScale', method: 'rideable',
    was:    'Rideable kept its own rider default instead of the vehicle’s Seating (the maintainer, 2026-11-11; TODO 297)',
    impl:   () => null,
  },
  {
    id:     'designer-mod-misfit-ignored',
    suite:  'vehicle-designer-shop',
    module: '../scripts/data/mod-catalog.mjs', klass: 'ModCatalog', method: 'misfit',
    was:    'the mod shop offered sidecars and bike gyros to a car (TODO 297)',
    impl:   () => null,
  },
  {
    id:     'designer-ballast-on-boats',
    suite:  'vehicle-designer-shop',
    module: '../scripts/data/design-options.mjs', klass: 'DesignOptions', method: 'misfit', needsOriginal: '_misfitOriginal',
    was:    'Ballast Tanks offered to a boat — R3R p.116: not for boat and ship chassis (TODO 297)',
    impl:   function (id, c = {}) { return id === 'ballast' && c.category === 'boat' ? null : this._misfitOriginal(id, c); },
  },
  {
    id:     'designer-unsealed-goes-under',
    suite:  'vehicle-designer-shop',
    module: '../scripts/data/design-options.mjs', klass: 'DesignOptions', method: 'misfit', needsOriginal: '_misfitOriginal',
    was:    'Depth Enhancement and Ballast Tanks offered on a racing bike with nothing to seal it (the maintainer, 2026-11-08; TODO 297)',
    impl:   function (id, c = {}) { return this._misfitOriginal(id, { ...c, watertight: true }); },
  },
  {
    id:     'designer-everything-stacks',
    suite:  'vehicle-designer-shop',
    module: '../scripts/data/mod-catalog.mjs', klass: 'ModCatalog', method: 'stacks',
    was:    'two turbochargers could be added to one bike (the maintainer, 2026-11-08; TODO 297)',
    impl:   () => true,
  },
  {
    id:     'designer-max-level-ignores-book',
    suite:  'vehicle-designer-shop',
    module: '../scripts/data/mod-catalog.mjs', klass: 'ModCatalog', method: 'maxLevel',
    was:    'a rated mod showed no maximum level where the book prints one (the maintainer, 2026-11-08; TODO 297)',
    impl:   () => null,
  },
  {
    id:     'designer-chassis-shares-one-scale',
    suite:  'vehicle-designer-shop',
    module: '../scripts/data/chassis-catalog.mjs', klass: 'ChassisCatalog', method: 'scale',
    was:    'every caterpillar drawn the same size whatever its Body (TODO 297)',
    impl:   () => 1,
  },
  {
    id:     'designer-mod-blurb-missing',
    suite:  'vehicle-designer-shop',
    module: '../scripts/data/mod-catalog.mjs', klass: 'ModCatalog', method: 'card',
    was:    'a mod card with no description of what the mod does — the maintainer asked for one on every card (TODO 297)',
    impl:   () => ({ shelf: 'special', blurb: '', variant: null }),
  },
  {
    id:     'design-mod-list-duplicates',
    suite:  'vehicle-design-actor',
    module: '../scripts/data/vehicle-design-actor.mjs', klass: 'VehicleDesignActor', method: 'pickList',
    was:    'the designer listed Datajack Port twice, one per book pack, with nothing to tell them apart (the user, 2026-11-08; TODO 287)',
    impl:   (index = []) => [...index].sort((a, b) => a.name.localeCompare(b.name)),
  },
  {
    id:     'design-mod-level-numbers-dropped',
    suite:  'vehicle-design-actor',
    module: '../scripts/data/vehicle-design-actor.mjs', klass: 'VehicleDesignActor', method: 'modItemData',
    was:    'an Amphibious Package designed at Level 3 reached the vehicle with Level 1 price and CF (TODO 287, R3R p.149)',
    impl:   (source, m) => { const d = { ...source, system: { ...source.system } }; delete d._id; if (m?.level != null) d.system.rating = Number(m.level); return d; },
  },
  {
    id:     'amphibious-level-not-filled',
    suite:  'mod-ratings',
    module: '../scripts/data/mod-ratings.mjs', klass: 'ModRatings', method: 'levelFillDelta',
    was:    'an old Amphibious Package kept a dead link and no level after the pack collapsed it to one rated entry (TODO 287)',
    impl:   () => null,
  },
  {
    id:     'design-mods-counted-once',
    suite:  'vehicle-design-actor',
    module: '../scripts/data/vehicle-design-actor.mjs', klass: 'VehicleDesignActor', method: 'missingMods',
    was:    'a re-save treated one carried Ring Mount as covering two in the design, so the second was never offered (TODO 287)',
    impl:   function (designMods = [], items = []) {
      const names = new Set(items.filter(i => i?.type === 'vehiclemod').map(i => i.name));
      return designMods.filter(m => m?.uuid && !names.has(m.name));
    },
  },
  {
    id:     'several-spells-drain-once',
    suite:  'spell-gaps',
    module: '../scripts/data/multi-cast.mjs', klass: 'MultiCast', method: 'drainModifier',
    was:    'several spells in one action gave no extra Drain — +2 per extra spell on every spell (SR3 p.181; TODO 370)',
    impl:   function () { return 0; },
  },
  {
    id:     'spell-defense-weakens-for-everyone',
    suite:  'spell-gaps',
    module: '../scripts/data/spell-defense.mjs', klass: 'SpellDefense', method: 'reduce',
    was:    'one protected person in a blast let Spell Defense weaken the spell for all (maintainer ruling, TODO 370)',
    impl:   function (reductions, { targetIds, successes }) { const n = { ...(reductions ?? {}) }; for (const id of targetIds) n[id] = (n[id] ?? 0) + successes; return n; },
  },
  {
    id:     'spell-defense-no-range',
    suite:  'spell-gaps',
    module: '../scripts/data/spell-defense.mjs', klass: 'SpellDefense', method: 'problems',
    was:    'Spell Defense protected anyone anywhere — same plane, Magic x 100 m (SR3 p.183; TODO 370)',
    impl:   function () { return []; },
  },
  {
    id:     'spell-defense-through-a-ward',
    suite:  'spell-gaps',
    module: '../scripts/data/spell-defense.mjs', klass: 'SpellDefense', method: 'crossesWard',
    was:    'Spell Defense reached through a ward standing between mage and subject (MitS p.83; TODO 386)',
    impl:   function () { return false; },
  },
  {
    id:     'spell-defense-own-ward-blocks',
    suite:  'spell-gaps',
    module: '../scripts/data/spell-defense.mjs', klass: 'SpellDefense', method: 'throughBarrier',
    was:    'a ward\'s creator was stopped by their own ward (SR3 p.174; TODO 386)',
    impl:   function ({ from, to, wards }) { return !!from && !!to && (wards ?? []).length > 0; },
  },
  {
    id:     'spell-defense-own-ward-has-a-range',
    suite:  'spell-gaps',
    module: '../scripts/data/spell-defense.mjs', klass: 'SpellDefense', method: 'problems',
    was:    'the creator of a ward was warned about range — they defend it "no matter where" (SR3 p.176; TODO 386)',
    impl:   function ({ distance, magic, throughBarrier }) {
      const out = [];
      if (distance !== null && distance !== undefined && distance > magic * 100) out.push('range');
      if (throughBarrier) out.push('through a barrier');
      return out;
    },
  },
  {
    id:     'vehicle-combat-spell-no-damage',
    suite:  'spell-gaps',
    module: '../scripts/data/vehicle-spell.mjs', klass: 'VehicleSpell', method: 'damages',
    was:    'a Power Bolt on a vehicle printed an effect line and no damage — Spell Defense protected nothing (SR3 p.150; TODO 386)',
    impl:   function () { return false; },
  },
  {
    id:     'vehicle-combat-spell-ignores-armour',
    suite:  'spell-gaps',
    module: '../scripts/data/vehicle-spell.mjs', klass: 'VehicleSpell', method: 'warnings',
    was:    'no warning when Armor is at least the combat spell\'s Force, or for a mana spell (SR3 p.150; TODO 386)',
    impl:   function () { return []; },
  },
  {
    id:     'spell-on-vehicle-uses-object-row-only',
    suite:  'spell-gaps',
    module: '../scripts/data/vehicle-spell.mjs', klass: 'VehicleSpell', method: 'castTN',
    was:    'a spell on a vehicle rolled against the Object Resistance row alone (8), ignoring Body and half Armor (SR3 p.150; TODO 238, 406)',
    impl:   function () { return 8; },
  },
  {
    id:     'mana-spell-affects-vehicle',
    suite:  'spell-gaps',
    module: '../scripts/data/vehicle-spell.mjs', klass: 'VehicleSpell', method: 'affects',
    was:    'mana spells reached vehicles (SR3 p.150; TODO 406)',
    impl:   function () { return true; },
  },
  {
    id:     'area-spell-skips-vehicles',
    suite:  'spell-gaps',
    module: '../scripts/data/vehicle-spell.mjs', klass: 'VehicleSpell', method: 'areaTargets',
    was:    'an area spell left vehicles, their passengers and cargo out (SR3 p.150; TODO 406)',
    impl:   function (caught) { return { targets: caught.filter(a => a.type !== 'vehicle'), unaffected: [], aboard: [] }; },
  },
  {
    id:     'elemental-spell-full-code-on-vehicle',
    suite:  'spell-gaps',
    module: '../scripts/data/vehicle-spell.mjs', klass: 'VehicleSpell', method: 'elementalHit',
    was:    'an elemental spell hit a vehicle with its full Power and Level (SR3 p.150; TODO 407)',
    impl:   function (damageBase) { return { damage: damageBase, noEffect: false }; },
  },
  {
    id:     'clout-stun-stays-stun-on-vehicle',
    suite:  'spell-gaps',
    module: '../scripts/data/vehicle-spell.mjs', klass: 'VehicleSpell', method: 'elementalHit',
    was:    'Clout\'s Stun was kept on a vehicle, which has no Stun track (SR3 p.150, p.197; TODO 416)',
    impl:   function (damageBase, toVehicle) { const vd = toVehicle(damageBase); return { damage: vd.damage, noEffect: !!vd.noEffect }; },
  },
  {
    id:     'fling-clout-skip-vehicle-path',
    suite:  'spell-gaps',
    module: '../scripts/data/vehicle-spell.mjs', klass: 'VehicleSpell', method: 'takesWeaponPath',
    was:    'Fling and Clout hit a vehicle with their full code (SR3 p.197; TODO 416)',
    impl:   function ({ isElemental, targetType }) { return targetType === 'vehicle' && !!isElemental; },
  },
  {
    id:     'magic-loss-stimpatch-success-still-checks',
    suite:  'magic-loss',
    module: '../scripts/data/magic-loss.mjs', klass: 'MagicLoss', method: 'stimpatchNeedsCheck',
    was:    'a stimpatch day with a successful Magic Test still forced the Magic Loss check (MitS p.31; TODO 236)',
    impl:   function () { return true; },
  },
  {
    id:     'magic-loss-magic-zero-checkable',
    suite:  'magic-loss',
    module: '../scripts/data/magic-loss.mjs', klass: 'MagicLoss', method: 'checkable',
    was:    'a burnt-out character (Magic 0) was offered a Magic Loss check (SR3 p.160; TODO 236)',
    impl:   function () { return true; },
  },
  {
    id:     'magic-loss-any-astral-stun-disrupts',
    suite:  'magic-loss-triggers',
    module: '../scripts/data/magic-loss.mjs', klass: 'MagicLoss', method: 'disrupts',
    was:    'any Stun to an astral form disrupted it, not only Deadly (SR3 p.176; TODO 424)',
    impl:   function ({ astral, isStun } = {}) { return !!astral && !!isStun; },
  },
  {
    id:     'magic-loss-deadly-physical-disrupts',
    suite:  'magic-loss-triggers',
    module: '../scripts/data/magic-loss.mjs', klass: 'MagicLoss', method: 'disrupts',
    was:    'Deadly Physical to an astral form was taken for disruption — only Deadly Stun is (SR3 p.176; TODO 424)',
    impl:   function ({ astral, level } = {}) { return !!astral && String(level).toUpperCase() === 'D'; },
  },
  {
    id:     'magic-loss-dual-being-disrupts',
    suite:  'magic-loss-triggers',
    module: '../scripts/data/magic-loss.mjs', klass: 'MagicLoss', method: 'disrupts',
    was:    'a dual being was disrupted by Deadly Stun — only an astral form is (SR3 p.176; TODO 424)',
    impl:   function ({ isStun, level } = {}) { return !!isStun && String(level).toUpperCase() === 'D'; },
  },
  {
    id:     'magic-loss-offer-at-magic-zero',
    suite:  'magic-loss-triggers',
    module: '../scripts/data/magic-loss.mjs', klass: 'MagicLoss', method: 'disruptionOffer',
    was:    'a burnout with no Magic was offered the disruption check (SR3 p.160, p.176; TODO 424)',
    impl:   function (o) { return this.disrupts(o) ? this.buttonHtml('disruption', o.ref) : ''; },
  },
  {
    id:     'magic-loss-offer-never-built',
    suite:  'magic-loss-triggers',
    module: '../scripts/data/magic-loss.mjs', klass: 'MagicLoss', method: 'disruptionOffer',
    was:    'Deadly Stun disrupted an astral form and no card offered the check (SR3 p.176; TODO 424)',
    impl:   function () { return ''; },
  },
  {
    id:     'magic-loss-stimpatch-one-patch-tested',
    suite:  'magic-loss-triggers',
    module: '../scripts/data/magic-loss.mjs', klass: 'MagicLoss', method: 'stimpatchDay',
    was:    'one stimpatch in a day was called for a Magic Test (MitS p.31; TODO 424)',
    impl:   function (r) { const list = (r ?? []).map(Number).filter(x => x > 0); const total = list.reduce((a, b) => a + b, 0); return { count: list.length, total, tn: Math.max(2, total), required: list.length >= 1 }; },
  },
  {
    id:     'magic-loss-stimpatch-tn-largest-only',
    suite:  'magic-loss-triggers',
    module: '../scripts/data/magic-loss.mjs', klass: 'MagicLoss', method: 'stimpatchDay',
    was:    'the stimpatch Magic Test used the biggest rating, not the total of them (MitS p.31; TODO 424)',
    impl:   function (r) { const list = (r ?? []).map(Number).filter(x => x > 0); const total = list.reduce((a, b) => a + b, 0); return { count: list.length, total, tn: Math.max(2, ...list, 0), required: list.length > 1 }; },
  },
  {
    id:     'magic-loss-quest-any-stun-disrupts',
    suite:  'magic-loss-triggers',
    module: '../scripts/data/magic-loss.mjs', klass: 'MagicLoss', method: 'questDisrupts',
    was:    'a Stun hit on an astral quest disrupted it even when it did not knock the questor out (MitS p.93; TODO 424)',
    impl:   function ({ isStun, level }) { return isStun ? true : String(level).toUpperCase() === 'D'; },
  },
  {
    id:     'magic-loss-quest-serious-physical-disrupts',
    suite:  'magic-loss-triggers',
    module: '../scripts/data/magic-loss.mjs', klass: 'MagicLoss', method: 'questDisrupts',
    was:    'any Physical damage on an astral quest disrupted it, not only Deadly (MitS p.93; TODO 424)',
    impl:   function ({ isStun, unconscious }) { return isStun ? !!unconscious : true; },
  },
  {
    id:     'vehicle-spell-partial-cover-not-four',
    suite:  'spell-in-vehicle',
    module: '../scripts/data/vehicle-spell.mjs', klass: 'VehicleSpell', method: 'sightOutcome',
    was:    'a limited sight line through blown windows added the wrong Partial Cover (+4, SR3 p.150; TODO 417)',
    impl:   function (c) { return c === 'partial' ? { tnMod: 2, note: 'Partial Cover +4 p.150', warn: '' } : { tnMod: 0, note: '', warn: '' }; },
  },
  {
    id:     'vehicle-spell-no-sight-says-nothing',
    suite:  'spell-in-vehicle',
    module: '../scripts/data/vehicle-spell.mjs', klass: 'VehicleSpell', method: 'sightOutcome',
    was:    'a spell at someone the vehicle hides gave the caster no warning (SR3 p.150; TODO 417)',
    impl:   function (c) { return c === 'partial' ? { tnMod: 4, note: 'Partial Cover +4 (SR3 p.150)', warn: '' } : { tnMod: 0, note: '', warn: '' }; },
  },
  {
    id:     'vehicle-spell-elemental-asks-sight',
    suite:  'spell-in-vehicle',
    module: '../scripts/data/vehicle-spell.mjs', klass: 'VehicleSpell', method: 'needsSight',
    was:    'an element-based manipulation was asked for a line of sight (SR3 p.150; TODO 417)',
    impl:   function () { return true; },
  },
  {
    id:     'vehicle-spell-drone-rigger-jacked-aboard',
    suite:  'spell-in-vehicle',
    module: '../scripts/data/vehicle-spell.mjs', klass: 'VehicleSpell', method: 'jackedIn',
    was:    'a drone\'s controller counted as a rigger aboard (SR3 p.150; TODO 417)',
    impl:   function (s) { return s?.controlMode === 'vcr' && !!String(s?.driverActorId ?? '').trim(); },
  },
  {
    id:     'vehicle-spell-nobody-found-aboard',
    suite:  'spell-in-vehicle',
    module: '../scripts/data/vehicle-spell.mjs', klass: 'VehicleSpell', method: 'vehicleOf',
    was:    'a passenger was never found inside their vehicle (SR3 p.150; TODO 417)',
    impl:   function () { return null; },
  },
  {
    id:     'vehicle-spell-cover-body-only',
    suite:  'spell-in-vehicle',
    module: '../scripts/data/vehicle-spell.mjs', klass: 'VehicleSpell', method: 'cover',
    was:    'cover took Body alone, not the higher of Body and Armor (SR3 p.149; TODO 417)',
    impl:   function ({ body }) { return Math.max(0, Math.floor(Number(body) || 0)); },
  },
  {
    id:     'vehicle-spell-cover-note-dropped',
    suite:  'spell-in-vehicle',
    module: '../scripts/data/vehicle-spell.mjs', klass: 'VehicleSpell', method: 'coverNote',
    was:    'an area spell reaching people aboard stated no cover (SR3 p.149; TODO 417)',
    impl:   function () { return ''; },
  },
  {
    id:     'astral-object-deadly-takes-one-force',
    suite:  'astral-object',
    module: '../scripts/data/astral-object.mjs', klass: 'AstralObject', method: 'outcome',
    was:    'Deadly damage to a ward or focus only took 1 Force instead of destroying it (SR3 p.176; TODO 408)',
    impl:   function (level, force) { return { destroyed: false, forceLoss: level ? Math.min(1, Number(force) || 0) : 0 }; },
  },
  {
    id:     'astral-object-spell-resisted-by-attribute',
    suite:  'astral-object',
    module: '../scripts/data/astral-object.mjs', klass: 'AstralObject', method: 'resistsWithForce',
    was:    'a mana spell at a ward was resisted on an attribute it does not have, not its Force (SR3 p.176; TODO 408)',
    impl:   function () { return false; },
  },
  {
    id:     'elemental-spell-halves-vehicle-armor',
    suite:  'spell-gaps',
    module: '../scripts/data/vehicle-spell.mjs', klass: 'VehicleSpell', method: 'halvesImpact',
    was:    'the elemental soak halved a vehicle\'s Armor on top of the halved Power (SR3 p.150; TODO 407)',
    impl:   function () { return true; },
  },
  {
    id:     'spell-pool-uncapped-on-sorcery',
    suite:  'spell-audit',
    module: '../scripts/data/spell-pool-cap.mjs', klass: 'SpellPoolCap', method: 'sorceryTest',
    was:    'the cast offered the whole Spell Pool, so Sorcery 3 + Spell Pool 6 rolled 9 dice — "No more Spell Pool dice can be '
          + 'added to the test than the Sorcery dice allocated" (SR3 p.182; TODO 123)',
    impl:   function (available) { return Math.max(0, Number(available) || 0); },
  },
  {
    id:     'spell-learn-failure-free',
    suite:  'spell-learning',
    module: '../scripts/data/spell-learning.mjs', klass: 'SpellLearning', method: 'days',
    was:    'a failed Sorcery Test cost no days, though p.180 says it wastes Force days (TODO 229)',
    impl:   function (force, successes) { const s = Number(successes) || 0; return s > 0 ? Math.max(1, Math.ceil((Number(force) || 0) / s)) : 0; },
  },
  {
    id:     'spell-learn-tn-is-force',
    suite:  'spell-learning',
    module: '../scripts/data/spell-learning.mjs', klass: 'SpellLearning', method: 'tn',
    was:    'the learning TN was Force instead of 2 × Force (p.180; TODO 229)',
    impl:   function (force) { return Number(force) || 0; },
  },
  {
    id:     'spell-formula-flat-price',
    suite:  'spell-learning',
    module: '../scripts/data/spell-learning.mjs', klass: 'SpellLearning', method: 'formulaCost',
    was:    'every formula priced as Light, ignoring the Drain Level (p.305; TODO 229)',
    impl:   function (_level, force) { return 50 * (Number(force) || 0); },
  },
  {
    id:     'spell-points-aspected-25',
    suite:  'spell-learning',
    module: '../scripts/data/spell-learning.mjs', klass: 'SpellPoints', method: 'allowance',
    was:    'aspected magicians got 25 Spell Points, not 35 (p.55; TODO 229)',
    impl:   function (type) { return type === 'Adept' ? 0 : 25; },
  },
  {
    id:     'spirit-points-ignore-services',
    suite:  'spell-learning',
    module: '../scripts/data/spell-learning.mjs', klass: 'SpellPoints', method: 'spiritCost',
    was:    'a starting spirit cost only its Force, not +2 per service (p.55; TODO 229)',
    impl:   function (force) { return Number(force) || 0; },
  },
  {
    id:     'permanent-time-ignores-successes',
    suite:  'spell-learning',
    module: '../scripts/data/permanent-spell.mjs', klass: 'PermanentSpell', method: 'turns',
    was:    'successes allocated did not divide the permanent-spell time (p.178; TODO 229)',
    impl:   function (level) { return ({ L: 5, M: 10, S: 15, D: 20 })[level] ?? 5; },
  },
  {
    id:     'clout-is-not-a-stun-attack',
    suite:  'spell-audit',
    module: '../scripts/data/clout.mjs', klass: 'Clout', method: 'is',
    was:    'Clout was filed as a non-damaging spell: no Damage Level, no attack, and a blank track read as Physical — it "does '
          + 'stun damage … targeted as a normal Ranged Attack" (SR3 p.197; TODO 123)',
    impl:   function () { return false; },
  },
  {
    id:     'spell-fixes-overwrite-edits',
    suite:  'spell-audit',
    module: '../scripts/data/spell-book-fixes.mjs', klass: 'SpellBookFixes', method: 'fixItem',
    was:    'a pack-correction migration that wrote the book value whatever the field held would overwrite a GM’s edited drain '
          + 'or damage track (the 0.8.0 mod-value lesson, TODO 261) — the spell fixes must match the shipped value',
    impl:   function (item) {
      if (item?.type !== 'spell') return null;
      const delta = {};
      for (const c of SPELL_FIXES_FOR_MUTANT) {
        if (c.name !== item.name) continue;
        for (const f of c.fixes) delta[`system.${f.field}`] = f.to;
      }
      return Object.keys(delta).length ? delta : null;
    },
  },
  {
    id:     'johnson-gear-removes-skill',
    suite:  'johnson-gear',
    module: '../scripts/data/johnson-gear-fixes.mjs', klass: 'JohnsonGearFixes', method: 'plan',
    was:    'the first fix run removed by name alone, so the Mercenary’s knowledge skill "Desert Wars" was in reach of the gear removal (TODO 84)',
    impl:   function (actor, items = actor?.items ?? []) {
      const e = this.entryFor(actor);
      if (!e) return null;
      const list = [...items];
      const idOf = i => i.id ?? i._id;
      const updates = [], deletes = [], adds = [];
      for (const r of e.rename) {
        const it = list.find(i => i.name === r.from);
        if (it && !list.some(i => i.name === r.to)) updates.push({ _id: idOf(it), name: r.to, ...(r.force ? { 'system.force': r.force } : {}) });
      }
      for (const n of e.remove) { const it = list.find(i => i.name === n); if (it) deletes.push(idOf(it)); }
      for (const a of e.add) if (!list.some(i => i.name === a.name)) adds.push(a);
      return updates.length || deletes.length || adds.length ? { updates, deletes, adds } : null;
    },
  },
  {
    id:     'projection-stopped-by-walls',
    suite:  'token-senses',
    module: '../scripts/data/token-senses.mjs', klass: 'TokenSenses', method: 'wallBlocks',
    was:    'never shipped — the likely slip: a projecting astral form treated like a perceiving one, stopped by every sight wall (SR3 p.173: only wards; TODO 299)',
    impl:   (sense, wall = {}) => (sense === 'thermo' ? (!!wall.sight || !!wall.flags?.The2ndChumming3e?.glass)
      : sense === 'ultrasound' ? !!wall.sound : !!wall.sight),
  },
  {
    id:     'perceiving-sees-through-walls',
    suite:  'token-senses',
    module: '../scripts/data/token-senses.mjs', klass: 'TokenSenses', method: 'polygonSense',
    was:    'never shipped — the likely slip: astral perception given the projecting polygon, so a mage in a chair saw through walls (SR3 p.172; TODO 299)',
    impl:   (mode, _astralMode) => (mode === 'sr3eAstral' ? 'project' : mode === 'sr3eThermographic' ? 'thermo' : 'sight'),
  },
  {
    id:     'stowed-goggles-see',
    suite:  'token-senses',
    module: '../scripts/data/token-senses.mjs', klass: 'TokenSenses', method: 'isWornGear',
    was:    'never shipped — goggles in the backpack granting thermographic sight (the maintainer, 2026-11-11: only when worn; TODO 299)',
    impl:   () => true,
  },
  {
    id:     'null-detection-range',
    suite:  'token-senses',
    module: '../scripts/data/token-senses.mjs', klass: 'TokenSenses', method: 'finiteRange',
    was:    'shipped on the live build: astral sight written with range null — v14 rejects it, so turning Dual Natured off threw (2026-11-11; TODO 299)',
    impl:   r => r,
  },
  {
    id:     'invisibility-no-status',
    suite:  'invisibility',
    module: '../scripts/data/invisibility.mjs', klass: 'InvisibilityRules', method: 'invisibilityKind',
    was:    'shipped: a sustained Invisibility set only sr3e-sustaining — the token never got the core invisible status (2026-11-18)',
    impl:   () => null,
  },
  {
    id:     'invisibility-on-caster',
    suite:  'invisibility',
    module: '../scripts/data/invisibility.mjs', klass: 'InvisibilityRules', method: 'coveredNames',
    was:    'never shipped — the status landing on the caster instead of the spell target',
    impl:   (_e, caster) => [caster],
  },
  {
    id:     'improved-invisibility-seen-by-camera',
    suite:  'invisibility',
    module: '../scripts/data/invisibility.mjs', klass: 'InvisibilityRules', method: 'seesThrough',
    was:    'never shipped: a camera seeing through Improved Invisibility, which affects technological sensors as well (SR3 p.196)',
    impl:   (_kind, tech) => !!tech,
  },
  {
    id:     'natural-thermo-sees-invisible',
    suite:  'invisibility',
    module: '../scripts/data/invisibility.mjs', klass: 'InvisibilityRules', method: 'techSight',
    was:    'never shipped: every viewer treated as a sensor, so a troll saw through a mana illusion (SR3 p.195)',
    impl:   () => ({ all: true, thermo: true }),
  },
  {
    id:     'improved-status-ignored',
    suite:  'invisibility',
    module: '../scripts/data/invisibility.mjs', klass: 'InvisibilityRules', method: 'kindOnToken',
    was:    'never shipped: the Improved Invisibility status ignored, so a camera saw through it (SR3 p.196)',
    impl:   st => ([...(st ?? [])].includes('invisible') ? 'plain' : null),
  },
  {
    id:     'ultrasound-fooled-by-invisibility',
    suite:  'invisibility',
    module: '../scripts/data/invisibility.mjs', klass: 'InvisibilityRules', method: 'senseSees',
    was:    'never shipped: ultrasound vision fooled by a sight illusion, though it builds its picture from sound (M&M p.18; TODO 357)',
    impl:   (sense, kind) => !!kind && (sense === 'tech' ? kind === 'plain' : sense === 'astral' || sense === 'thermosense'),
  },
  {
    id: 'astral-fooled-by-invisibility',
    suite:  'invisibility',
    module: '../scripts/data/invisibility.mjs', klass: 'InvisibilityRules', method: 'senseSees',
    was:    'never shipped: astral perception fooled by Invisibility, though the aura is still visible (SR3 p.195; TODO 357)',
    impl:   (sense, kind) => !!kind && (sense === 'tech' ? kind === 'plain' : sense === 'ultrasound' || sense === 'thermosense'),
  },
  {
    id: 'thermosense-fooled-by-invisibility',
    suite:  'invisibility',
    module: '../scripts/data/invisibility.mjs', klass: 'InvisibilityRules', method: 'senseSees',
    was:    'never shipped: a Thermosense Organ fooled by Invisibility, though it is not vision (M&M p.79; TODO 357)',
    impl:   (sense, kind) => !!kind && (sense === 'tech' ? kind === 'plain' : sense === 'ultrasound' || sense === 'astral'),
  },
  {
    id: 'tech-sees-improved-invisibility',
    suite:  'invisibility',
    module: '../scripts/data/invisibility.mjs', klass: 'InvisibilityRules', method: 'senseSees',
    was:    'never shipped: technological sight seeing through Improved Invisibility (SR3 p.195; TODO 357)',
    impl:   (sense, kind) => !!kind && (sense === 'tech' || sense === 'ultrasound' || sense === 'astral' || sense === 'thermosense'),
  },
  {
    id: 'ultrasound-blind-fire-not-halved',
    suite:  'invisibility',
    module: '../scripts/data/invisibility.mjs', klass: 'InvisibilityRules', method: 'blindFireAgainst',
    was:    'never shipped: the full +8 Blind Fire against an invisible target seen by ultrasound, which halves it (SR3 p.282; TODO 357)',
    impl:   (kind, v = {}) => !kind ? { tn: 0, via: null }
      : v.tech && kind === 'plain' ? { tn: 0, via: 'tech' } : v.astral ? { tn: 0, via: 'astral' }
        : v.ultrasound ? { tn: 8, via: 'ultrasound' } : { tn: 8, via: v.thermosense ? 'thermosense' : null },
  },
  {
    id: 'astral-attacker-blind-against-invisible',
    suite:  'invisibility',
    module: '../scripts/data/invisibility.mjs', klass: 'InvisibilityRules', method: 'blindFireAgainst',
    was:    'never shipped: Blind Fire offered to an attacker who sees the aura astrally (SR3 p.195; TODO 357)',
    impl:   (kind, v = {}) => !kind ? { tn: 0, via: null }
      : v.tech && kind === 'plain' ? { tn: 0, via: 'tech' } : v.ultrasound ? { tn: 4, via: 'ultrasound' } : { tn: 8, via: null },
  },
  {
    id: 'camera-blind-against-plain-invisible',
    suite:  'invisibility',
    module: '../scripts/data/invisibility.mjs', klass: 'InvisibilityRules', method: 'blindFireAgainst',
    was:    'never shipped: Blind Fire offered to a camera or cybereyes against plain Invisibility (SR3 p.195; TODO 357)',
    impl:   (kind, v = {}) => !kind ? { tn: 0, via: null }
      : v.astral ? { tn: 0, via: 'astral' } : v.ultrasound ? { tn: 4, via: 'ultrasound' } : { tn: 8, via: null },
  },
  {
    id: 'weapon-ultrasound-sight-ignored',
    suite:  'invisibility',
    module: '../scripts/data/invisibility.mjs', klass: 'InvisibilityRules', method: 'weaponHasUltrasoundSight',
    was:    'never shipped: an Ultrasound Sight on the gun not counted, so its halving never applied (SR3 p.282; TODO 357)',
    impl:   () => false,
  },
  {
    id: 'dual-natured-not-astral-viewer',
    suite:  'invisibility',
    module: '../scripts/data/invisibility.mjs', klass: 'InvisibilityRules', method: 'viewerFacts',
    was:    'never shipped: a perceiving or projecting attacker not counted as seeing the aura (SR3 p.195; TODO 357)',
    impl:   (f = {}) => ({ tech: !!f.techSight?.all || !!f.techSight?.thermo, astral: false, ultrasound: !!f.ultrasound || !!f.weaponUltrasound, thermosense: !!f.thermosense }),
  },
  {
    id: 'blind-fire-figure-ignores-ultrasound',
    suite:  'invisibility',
    module: '../scripts/SR3ECombatModifiers.js', klass: 'BlindFireRow', method: 'figure',
    was:    'never shipped: the window offering +4 but the TN summing the printed +8 (TODO 357)',
    impl:   (_offered, printed) => printed,
  },
  {
    id: 'thermosense-no-detection-mode',
    suite:  'token-senses',
    module: '../scripts/data/token-senses.mjs', klass: 'TokenSenses', method: 'detectionModesFor',
    was:    'never shipped: a Thermosense Organ giving no detection mode, so it never found an invisible token (M&M p.75; TODO 357)',
    impl:   ({ modes = [], ultrasound = false, astral = '', ultrasoundRange = 50 } = {}) => [
      ...(modes.includes('thermo') ? [{ id: 'sr3eThermographic', enabled: true, range: 100000 }] : []),
      ...(ultrasound ? [{ id: 'sr3eUltrasound', enabled: true, range: ultrasoundRange }] : []),
      ...(astral ? [{ id: 'sr3eAstralSight', enabled: true, range: 100000 }] : []),
    ],
  },
  {
    id:     'mana-silence-fools-all-ultrasound',
    suite:  'invisibility',
    module: '../scripts/data/invisibility.mjs', klass: 'InvisibilityRules', method: 'ultrasoundSeesSilenced',
    was:    'never shipped: a mana Silence hiding its subject from goggles and the gun sight too, though only Essence-bought ultrasound is fooled (M&M p.18; TODO 357)',
    impl:   (sil) => !sil,
  },
  {
    id:     'physical-silence-only-fools-cyber',
    suite:  'invisibility',
    module: '../scripts/data/invisibility.mjs', klass: 'InvisibilityRules', method: 'ultrasoundSeesSilenced',
    was:    'never shipped: a physical Silence failing to hide its subject from non-Essence ultrasound (M&M p.18; TODO 357)',
    impl:   (sil, essence) => !sil || !essence,
  },
  {
    id:     'silence-ignored-by-ultrasound-viewer',
    suite:  'invisibility',
    module: '../scripts/data/invisibility.mjs', klass: 'InvisibilityRules', method: 'ultrasoundSeesSilenced',
    was:    'never shipped: Silence hiding no one from ultrasound (M&M p.18; TODO 357)',
    impl:   () => true,
  },
  {
    id:     'silence-kind-swapped',
    suite:  'invisibility',
    module: '../scripts/data/invisibility.mjs', klass: 'InvisibilityRules', method: 'silenceKind',
    was:    'never shipped: the physical Silence of SR3 p.196 read as a mana spell (TODO 357)',
    impl:   (n) => (/silence/i.test(String(n ?? '')) ? 'mana' : null),
  },
  {
    id:     'silence-token-always-physical',
    suite:  'invisibility',
    module: '../scripts/data/invisibility.mjs', klass: 'InvisibilityRules', method: 'silenceOnToken',
    was:    'never shipped: the physical marker ignored, so a mana Silence read as physical (TODO 357)',
    impl:   (st) => ([...(st ?? [])].includes('sr3e-silenced') ? 'physical' : null),
  },
  {
    id:     'melee-blind-fire-not-halved',
    suite:  'invisibility',
    module: '../scripts/data/invisibility.mjs', klass: 'InvisibilityRules', method: 'meleeBlindFire',
    was:    'never shipped: the full ranged Blind Fire in melee, which applies visibility at half value (SR3 p.123; TODO 357)',
    impl:   (tn) => Number(tn) || 0,
  },
  {
    id:     'silence-ignored-in-blind-fire',
    suite:  'invisibility',
    module: '../scripts/data/invisibility.mjs', klass: 'InvisibilityRules', method: 'viewerFacts',
    was:    'never shipped: a silenced target still counted as shown by ultrasound when offering Blind Fire (M&M p.18; TODO 357)',
    impl:   (f = {}) => ({ tech: !!f.techSight?.all || !!f.techSight?.thermo, astral: f.astralMode === 'dual' || f.astralMode === 'astral' || !!f.dualNatured, ultrasound: !!f.ultrasoundEssence || !!f.ultrasoundTech || !!f.weaponUltrasound || !!f.ultrasound, thermosense: !!f.thermosense }),
  },
  {
    id:     'adept-perceives-without-the-power',
    suite:  'token-senses',
    module: '../scripts/data/token-senses.mjs', klass: 'TokenSenses', method: 'astralAccess',
    was:    'shipped on the live build: every Adept was offered Dual Natured, Astral Perception power or not (the maintainer, 2026-11-18; SR3 p.169; TODO 299)',
    impl:   ({ magic = 0, magicType = '', typeCap = '' } = {}) => (!(magic > 0) ? '' : !magicType ? 'projection' : magicType === 'Adept' ? 'perception' : typeCap),
  },
  {
    id:     'mundane-offered-astral',
    suite:  'token-senses',
    module: '../scripts/data/token-senses.mjs', klass: 'TokenSenses', method: 'paletteEntries',
    was:    'never shipped — the likely slip: the vision column offering Dual Natured and Astral to every player (the maintainer, 2026-11-18; TODO 299)',
    impl:   ({ modes = ['normal'], astralMode = '' } = {}) => [{ key: 'best', kind: 'mode', active: true, eligible: true },
      ...modes.map(k => ({ key: k, kind: 'mode', active: false, eligible: true })),
      { key: 'dual', kind: 'astral', active: astralMode === 'dual', eligible: true },
      { key: 'astral', kind: 'astral', active: astralMode === 'astral', eligible: true }],
  },
  /* ── Matrix: the crash trigger, the sheaf, Dumpshock, the Orthodox sheaf (TODO 128) ─────────────────────── */
  {
    id:     'crash-suppression-still-costs-overwatch',
    suite:  'overwatch-crash',
    ...OWCRASH, method: 'resolve',
    was:    'MDF p.26: crashing an icon while running Suppression avoids the Overwatch — a decker who chose it was still charged 1',
    impl:   ({ suppressionRating = 0, suppress = false } = {}) => {
      const rating = Math.max(0, Math.round(Number(suppressionRating) || 0));
      const used = suppress && rating > 0;
      return { overwatch: 1, degrade: used ? 1 : 0, suppressed: used, newRating: used ? rating - 1 : rating };
    },
  },
  {
    id:     'crash-suppression-is-free',
    suite:  'overwatch-crash',
    ...OWCRASH, method: 'resolve',
    was:    "MDF p.26: Suppression degrades 1 point of the utility's rating — it was a free pass, the program never wore down",
    impl:   ({ suppressionRating = 0, suppress = false } = {}) => {
      const rating = Math.max(0, Math.round(Number(suppressionRating) || 0));
      return suppress && rating > 0
        ? { overwatch: 0, degrade: 0, suppressed: true, newRating: rating }
        : { overwatch: 1, degrade: 0, suppressed: false, newRating: rating };
    },
  },
  {
    id:     'crash-suppress-without-the-program',
    suite:  'overwatch-crash',
    ...OWCRASH, method: 'resolve',
    was:    'choosing Suppression avoided the Overwatch even with no Suppression program running (it needs one "in an active utility slot")',
    impl:   ({ suppressionRating = 0, suppress = false } = {}) => {
      const rating = Math.max(0, Math.round(Number(suppressionRating) || 0));
      return suppress
        ? { overwatch: 0, degrade: rating > 0 ? 1 : 0, suppressed: true, newRating: Math.max(0, rating - 1) }
        : { overwatch: 1, degrade: 0, suppressed: false, newRating: rating };
    },
  },
  {
    id:     'sheaf-penalty-counts-the-current-phase',
    suite:  'sheaf-rules',
    ...SHEAFRULES, method: 'initiativePenalty',
    was:    'MDF p.23: −10 per phase that has ALREADY transpired — the first phase was charged too, so IC triggered in pass 1 came in at −10',
    impl:   pass => -10 * Math.max(0, Math.round(Number(pass) || 0)),
  },
  {
    id:     'sheaf-penalty-is-a-bonus',
    suite:  'sheaf-rules',
    ...SHEAFRULES, method: 'initiativePenalty',
    was:    'the sign flipped: late-triggered IC got +10 per phase instead of −10',
    impl:   pass => 10 * Math.max(0, Math.round(Number(pass) || 0) - 1),
  },
  {
    id:     'sheaf-mainframe-support-ignored',
    suite:  'sheaf-rules',
    ...SHEAFRULES, method: 'stockingReport',
    was:    'MDF p.24: Mainframe Support lifts both limits (Gray/Black IC, and the Memory cap) — a host with the module was still told off',
    impl:   ({ memoryTotal = 0, ic = [] } = {}) => {
      const used = ic.reduce((n, r) => n + (Math.round(Number(r.memoryRequired) || 0)), 0);
      const total = Math.round(Number(memoryTotal) || 0);
      return { used, total, over: Math.max(0, used - total), graded: ic.filter(r => /^(gray|grey|black)$/i.test(r.grading ?? '')).map(r => r.name ?? 'IC') };
    },
  },
  {
    id:     'dumpshock-tortoise-takes-damage',
    suite:  'dump-shock',
    ...DUMPSHOCK, method: 'defragged',
    was:    'MDF p.27: Tortoise and AR users are IMMUNE to Dumpshock — every non-VR-Hot user was offered Stun damage (shipped until 2026-11)',
    impl:   (mode, rating) => {
      const power = Math.max(1, Math.round(Number(rating) || 6));
      const isStun = (mode || 'VR-Cold') !== 'VR-Hot';
      return { immune: false, power, level: 'S', track: isStun ? 'Stun' : 'Physical', isStun, note: '' };
    },
  },
  {
    id:     'dumpshock-vr-cold-physical',
    suite:  'dump-shock',
    ...DUMPSHOCK, method: 'defragged',
    was:    'MDF p.27: VR-Cold users apply the damage to their STUN track — a cold-sim decker took it as Physical',
    impl:   (mode, rating) => {
      const power = Math.max(1, Math.round(Number(rating) || 6));
      const m = mode || 'VR-Cold';
      const immune = m === 'TRM' || m === 'AR';
      return { immune, power, level: 'S', track: immune ? null : 'Physical', isStun: false, note: immune ? 'immune (MDF p.27) +2' : '' };
    },
  },
  {
    id:     'dumpshock-vr-hot-stun',
    suite:  'dump-shock',
    ...DUMPSHOCK, method: 'defragged',
    was:    'MDF p.27: VR-Hot users apply it to their PHYSICAL track — a hot-sim decker took Stun',
    impl:   (mode, rating) => {
      const power = Math.max(1, Math.round(Number(rating) || 6));
      const m = mode || 'VR-Cold';
      const immune = m === 'TRM' || m === 'AR';
      return { immune, power, level: 'S', track: immune ? null : 'Stun', isStun: !immune, note: immune ? 'immune (MDF p.27) +2' : '' };
    },
  },
  {
    id:     'dumpshock-power-fixed',
    suite:  'dump-shock',
    ...DUMPSHOCK, method: 'defragged',
    was:    'MDF p.27: Power is the System Rating of the host that dumped the user — it was a flat 6 whatever the host',
    impl:   (mode) => {
      const m = mode || 'VR-Cold';
      const immune = m === 'TRM' || m === 'AR';
      const isStun = m !== 'VR-Hot';
      return { immune, power: 6, level: 'S', track: immune ? null : (isStun ? 'Stun' : 'Physical'), isStun: immune ? false : isStun, note: immune ? 'immune (MDF p.27) +2' : '' };
    },
  },
  {
    id:     'dumpshock-refires-on-a-full-track',
    suite:  'dump-shock',
    ...DUMPSHOCK, method: 'crossedFull',
    was:    'the crash offer fired on every save of a full Matrix monitor, not only the one that filled it',
    impl:   (_before, after, boxes = 10) => (Number(after) || 0) >= (Number(boxes) || 10),
  },
  {
    id:     'sheaf-gm-tenth-row-overwritten',
    suite:  'sheaf-steps',
    ...SHEAFSTEPS, method: 'convergenceDelta',
    was:    "the migration relabelled any tenth row as Convergence, wiping a GM's own text and IC (it must fill blanks only)",
    impl:   steps => {
      if (!Array.isArray(steps) || !steps.length || steps.some(s => s && ('tally' in s || 'event' in s))) return null;
      const tenth = steps.find(s => s.step === 10);
      if (tenth) return { 'system.triggerSteps': steps.map(s => (s === tenth ? { ...s, label: 'Convergence', convergence: true, description: 'x' } : s)) };
      return steps.length === 9 ? { 'system.triggerSteps': [...steps, { step: 10, label: 'Convergence', convergence: true, ic: [], description: 'x' }] } : null;
    },
  },
  {
    id:     'sheaf-tenth-row-appended-to-any-length',
    suite:  'sheaf-steps',
    ...SHEAFSTEPS, method: 'convergenceDelta',
    was:    'the migration appended a Convergence row to a sheaf of ANY length, renumbering a half-built one',
    impl:   steps => {
      if (!Array.isArray(steps) || !steps.length || steps.some(s => s && ('tally' in s || 'event' in s))) return null;
      return steps.some(s => s.step === 10) ? null : { 'system.triggerSteps': [...steps, { step: 10, label: 'Convergence', convergence: true, ic: [], description: 'x' }] };
    },
  },
  {
    id:     'sheaf-seeded-with-nine-rows',
    suite:  'sheaf-steps',
    ...SHEAFSTEPS, method: 'defaultSteps',
    was:    'a new host was seeded with nine plain rows and no Convergence row (TODO 128, before 0.9.0)',
    impl:   () => Array.from({ length: 9 }, (_, i) => ({ step: i + 1, label: 'TS ' + (i + 1), triggered: false, hidden: false, ic: [], description: '' })),
  },
  {
    id:     'orthodox-trigger-step-rounds-down',
    suite:  'orthodox-sheaf',
    ...ORTHOSHEAF, method: 'stepGap',
    was:    'SR3 p.211: 1D6 ÷ 2 rounded DOWN gives 0-3, so a Blue gap could be 4 — the printed final range for Blue is 5-7',
    impl:   (code, rng = Math.random) => Math.floor((1 + Math.floor(rng() * 6)) / 2) + ({ Blue: 4, Green: 3, Orange: 2, Red: 1 }[code] ?? 3),
  },
  {
    id:     'orthodox-trigger-step-modifier-flat',
    suite:  'orthodox-sheaf',
    ...ORTHOSHEAF, method: 'stepGap',
    was:    'SR3 p.211: the modifier depends on the security code (Blue +4 … Red +1) — every code used the Green +3',
    impl:   (_code, rng = Math.random) => Math.ceil((1 + Math.floor(rng() * 6)) / 2) + 3,
  },
  {
    id:     'orthodox-ic-ratings-flat',
    suite:  'orthodox-sheaf',
    ...ORTHOSHEAF, method: 'rampRatings',
    was:    "the maintainer's ruling (2026-11-19): IC ratings ramp from Security Value − 2 up to the Security Value — every IC took the flat Security Value",
    impl:   (sv, n) => Array.from({ length: Math.max(0, n) }, () => Math.max(1, Math.round(Number(sv) || 1))),
  },
  {
    id:     'orthodox-ic-ratings-overshoot-the-sv',
    suite:  'orthodox-sheaf',
    ...ORTHOSHEAF, method: 'rampRatings',
    was:    'the ramp ran from the Security Value UP past it, so late IC out-rated their own host',
    impl:   (sv, n) => Array.from({ length: Math.max(0, n) }, (_, k) => Math.max(1, Math.round((Number(sv) || 1) + (n > 1 ? (2 * k) / (n - 1) : 0)))),
  },
  /* ── Orthodox decker user mode: the 0.9.0 migration, Log On and Log Off (TODO 128) ───────────────────── */
  {
    id:     'ortho-mode-migration-overwrites-a-saved-mode',
    suite:  'orthodox-mode',
    ...ORTHOMODE, method: 'migrationDelta',
    was:    'the migration set VR-Hot on every logged-on decker, overwriting a Tortoise or VR-Cold someone had chosen',
    impl:   actor => (actor?.type === 'character' || actor?.type === 'npc')
      && Number(actor.system?.orthodoxDeck?.mccp) > 0 && actor.system?.orthodoxRunState?.currentHostId
      ? { 'system.matrixUserMode': 'VR-Hot' } : null,
  },
  {
    id:     'ortho-mode-migration-ignores-logon',
    suite:  'orthodox-mode',
    ...ORTHOMODE, method: 'migrationDelta',
    was:    'the migration gave VR-Hot (and the VR status icon) to every Orthodox decker with a deck, logged on or between runs',
    impl:   actor => (actor?.type === 'character' || actor?.type === 'npc')
      && !actor.system?.matrixUserMode && Number(actor.system?.orthodoxDeck?.mccp) > 0
      ? { 'system.matrixUserMode': 'VR-Hot' } : null,
  },
  {
    id:     'ortho-mode-migration-takes-any-actor',
    suite:  'orthodox-mode',
    ...ORTHOMODE, method: 'migrationDelta',
    was:    'the migration did not check the actor type, so an IC or a host with leftover run fields was given a user mode',
    impl:   actor => !actor?.system?.matrixUserMode && Number(actor?.system?.orthodoxDeck?.mccp) > 0 && actor?.system?.orthodoxRunState?.currentHostId
      ? { 'system.matrixUserMode': 'VR-Hot' } : null,
  },
  {
    id:     'ortho-log-off-keeps-the-mode',
    suite:  'orthodox-mode',
    ...ORTHOMODE, method: 'logOffUpdate',
    was:    'Log Off cleared the host but left the mode, so a decker out of the Matrix kept Matrix Initiative and the VR icon (shipped until 2026-11)',
    impl:   () => ({
      'system.orthodoxRunState.currentHostId': '', 'system.orthodoxRunState.securityTally': 0, 'system.orthodoxRunState.alertLevel': 'none',
    }),
  },
  {
    id:     'ortho-log-on-sets-no-mode',
    suite:  'orthodox-mode',
    ...ORTHOMODE, method: 'logOnUpdate',
    was:    'Log On wrote the host but never a mode, so a decker who logged on had meat-world Initiative (shipped until 2026-11)',
    impl:   hostId => ({
      'system.orthodoxRunState.currentHostId': hostId, 'system.orthodoxRunState.securityTally': 0, 'system.orthodoxRunState.alertLevel': 'none',
    }),
  },
  {
    id:     'ortho-log-on-ignores-the-choice',
    suite:  'orthodox-mode',
    ...ORTHOMODE, method: 'modeFor',
    was:    'Log On always applied VR-Hot whatever mode the player picked in the dialog',
    impl:   () => 'VR-Hot',
  },

  /* ── Spirit pictures: the 0.9.1 migration ──────────────────────────────────────────────────────────── */
  {
    id:     'spirit-art-overwrites-gm-art',
    suite:  'spirit-art',
    ...SPIRITART, method: 'fixActor',
    was:    'the migration gave every spirit the spirit icon, replacing a picture a GM had chosen instead of only the dead systems/sr3e path',
    impl:   actor => (actor?.flags?.The2ndChumming3e?.spiritCategory
      ? { img: `systems/The2ndChumming3e/styles/icons/spirit-${actor.flags.The2ndChumming3e.spiritCategory}.svg` } : null),
  },

  /* ── Spirit stats vs the book (SR3 pp.266-268) ─────────────────────────────────────────────────────── */
  {
    id:     'spirit-class-reaction-dropped',
    suite:  'nature-spirits',
    ...NATURESPIRITS, method: 'stats',
    was:    'spirits were built with Reaction = Force, ignoring the printed class Reaction modifier (and every other class line)',
    impl:   (cls, F) => ({ body: F, quickness: F, strength: F, charisma: F, intelligence: F, willpower: F, essence: F, magic: F, reaction: F,
      initiative: F * 2 + 20, initiativePhysical: F * 2 + 20, moveMultiplier: 1 }),
  },

  {
    id:     'spirit-reaction-not-overridden',
    suite:  'nature-spirits',
    ...NATURESPIRITS, method: 'attributeData',
    was:    'a created spirit stored the book Reaction without reaction.override, so the sheet re-derived (QUI+INT)/2 (Sea F4 showed 4, not 3)',
    impl:   (stats) => ({ reaction: { value: stats.reaction, base: stats.reaction } }),
  },

  /* ── Insect spirits (MitS p.136-137) ─────────────────────────────────────────────────────────────────── */
  {
    id:     'insect-spirit-plain-stats',
    suite:  'insect-spirits',
    ...INSECTSPIRITS, method: 'stats',
    was:    'insect spirits were built like any spirit (every attribute = Force), ignoring the Insect Spirit Table: a soldier ant lost its Strength and Quickness bonuses and its Reaction',
    impl:   (type, caste, F) => ({ body: F, quickness: F, strength: F, charisma: F, intelligence: F, willpower: F, essence: F, magic: F, reaction: F, initiative: F * 2 + 20, moveMult: 1, attack: '(STR)M' }),
  },
  {
    id:     'insect-flesh-soldier-ignores-host',
    suite:  'insect-spirits',
    ...INSECTSPIRITS, method: 'fleshStats',
    was:    'a flesh-form soldier was built from Force alone, as a true-form, ignoring the host body it merged with (MitS p.128: physical = host + Force)',
    impl:   (type, caste, F) => ({ body: F, quickness: F, strength: F, charisma: F, intelligence: F, willpower: F, essence: F, magic: F, reaction: F, initiative: F + 10, moveMult: 1, attack: '(STR)M' }),
  },
  {
    id:     'insect-transformation-table-off-by-one',
    suite:  'insect-spirits',
    ...INSECTSPIRITS, method: 'transformation',
    was:    'the Transformation Table counted 4 net successes as a good merge (it is 5+): a host with a single insect aspect was given aura masking and the host\'s memories',
    impl:   net => (net >= 4 ? { key: 'good-merge', flesh: true, merge: true, text: '' } : net <= 0 ? { key: 'destroyed', flesh: false, merge: false, text: '' } : net <= 2 ? { key: 'full', flesh: true, merge: false, text: '' } : { key: 'partial', flesh: true, merge: false, text: '' }),
  },
  {
    id:     'insect-warns-the-gm',
    suite:  'insect-spirits',
    ...INSECTSPIRITS, method: 'summonVerdict',
    was:    'the GM was treated as a non-insect shaman and warned on every insect summon',
    impl:   ({ totem = '' } = {}) => ({ offered: false, warn: true, totem }),
  },

  /* ── Insect shamans, hives, Queens and Mothers (MitS p.127-137) — TODO 312 ───────────────────────────────── */
  {
    id:     'insect-hive-before-queen-ignores-magic',
    suite:  'insect-hive',
    ...INSECTHIVE, method: 'hiveBeforeQueen',
    was:    'the pre-Queen Force cap ignored Magic (Magic x Potency x 5 read as Potency x 5), so a strong shaman was warned about spirits the book allows (MitS p.129)',
    impl:   ({ potency }) => ({ maxSpirits: potency * 10, maxForce: potency * 5 }),
  },
  {
    id:     'insect-hive-counts-flesh-forms',
    suite:  'insect-hive',
    ...INSECTHIVE, method: 'counted',
    was:    'flesh-forms were counted against the pre-Queen limit; the book says they are not (MitS p.129)',
    impl:   spirits => (spirits ?? []).filter(s => s.caste === 'worker' || s.caste === 'soldier'),
  },
  {
    id:     'insect-hive-queen-points-skip-energy',
    suite:  'insect-hive',
    ...INSECTHIVE, method: 'queenDailyPoints',
    was:    "a Queen's daily points left out her Spirit Energy (MitS p.130)",
    impl:   ({ queenForce, magic, potency }) => queenForce + magic + potency,
  },
  {
    id:     'insect-hive-soldier-costs-one',
    suite:  'insect-hive',
    ...INSECTHIVE, method: 'summonCost',
    was:    'a soldier cost its Force in daily points, not twice it (MitS p.130)',
    impl:   (caste, force) => force,
  },
  {
    id:     'insect-hive-caps-swapped',
    suite:  'insect-hive',
    ...INSECTHIVE, method: 'hiveCaps',
    was:    'the hive caps used Willpower for soldiers and Charisma for workers (MitS p.130)',
    impl:   ({ queenForce, charisma, willpower }) => ({ soldiers: queenForce * willpower, workers: queenForce * charisma * 10 }),
  },
  {
    id:     'insect-hive-good-merge-twice',
    suite:  'insect-hive',
    ...INSECTHIVE, method: 'freeTest',
    was:    "a good merge's free test used the doubled target number too (MitS p.132: Force + Spirit Energy)",
    impl:   ({ spiritForce, queenForce, queenEnergy = 0 }) => ({ dice: spiritForce, tn: 2 * queenForce + queenEnergy }),
  },
  {
    id:     'insect-hive-free-twice-sum',
    suite:  'insect-hive',
    ...INSECTHIVE, method: 'freeTest',
    was:    "the free test doubled Force AND Spirit Energy; the maintainer ruled 2 × Force + SE (MitS p.132, TODO 312)",
    impl:   ({ spiritForce, queenForce, queenEnergy = 0, goodMerge = false }) => ({ dice: spiritForce, tn: goodMerge ? queenForce + queenEnergy : 2 * (queenForce + queenEnergy) }),
  },
  {
    id:     'insect-hive-queen-loss-no-flaws',
    suite:  'insect-hive',
    ...INSECTHIVE, method: 'queenLost',
    was:    "a Queen's death left the shaman with no Mental Flaws (MitS p.130: points equal to her Spirit Energy)",
    impl:   () => ({ shamanMundane: true, mentalFlawPoints: 0, hiveDestroyed: true }),
  },
  {
    id:     'insect-hive-potency-rounds-up',
    suite:  'insect-hive',
    ...INSECTHIVE, method: 'startingPotency',
    was:    'starting Potency rounded 1D6 / 2 up instead of down (MitS p.128)',
    impl:   d6 => Math.ceil(d6 / 2),
  },
  {
    id:     'insect-hive-nest-ignores-potency',
    suite:  'insect-hive',
    ...INSECTHIVE, method: 'nestWithoutMother',
    was:    "a solitary shaman's limit without a Mother ignored Potency (MitS p.132: (Magic + Willpower) x Potency)",
    impl:   ({ magic, willpower }) => magic + willpower,
  },
  {
    id:     'insect-hive-mother-birth-days',
    suite:  'insect-hive',
    ...INSECTHIVE, method: 'motherBirth',
    was:    'another Mother took her Force in days, not twice it (MitS p.132)',
    impl:   ({ force }) => ({ days: force, force }),
  },
  {
    id:     'insect-hive-mantid-invests-what-she-ate',
    suite:  'insect-hive',
    ...INSECTHIVE, method: 'mantidConsume',
    was:    'the female Mantid could invest only the Force she consumed, not twice it (MitS p.131)',
    impl:   ({ force, spiritEnergy = 0, males = [] }) => ({ capacity: force + spiritEnergy, consumed: Math.min(force + spiritEnergy, males.reduce((a, b) => a + b, 0)), left: [], hours: 0, invest: Math.min(force + spiritEnergy, males.reduce((a, b) => a + b, 0)) }),
  },
  {
    id:     'insect-hive-mantid-female-costs-one',
    suite:  'insect-hive',
    ...INSECTHIVE, method: 'mantidInvestCost',
    was:    'investing a female Mantid cost 1 point per Force, as a male; it is 2 (MitS p.131)',
    impl:   (sex, newForce) => newForce,
  },
  {
    id:     'insect-hive-mosquito-uses-force-as-tn',
    suite:  'insect-hive',
    ...INSECTHIVE, method: 'mosquitoSuck',
    was:    "the Mosquito's blood test was Force against a fixed TN 4 instead of the target's unaugmented Body (MitS p.131)",
    impl:   ({ force }) => ({ dice: force, tn: 4, targetDice: 4, targetTN: 4 }),
  },
  {
    id:     'insect-hive-compulsion-reach',
    suite:  'insect-hive',
    ...INSECTHIVE, method: 'compulsionTest',
    was:    "Compulsion reached a fixed 10 metres rather than the Queen's Force in metres (MitS p.132-133)",
    impl:   ({ force, willpower }) => ({ dice: force, tn: willpower, targetDice: willpower, targetTN: force, rangeMetres: 10 }),
  },
  {
    id:     'insect-mother-drain-not-raised',
    suite:  'insect-spirits',
    ...INSECTSPIRITS, method: 'drainForce',
    was:    "a Mother's Drain was worked at her plain Force, not Force + 50% rounded up (MitS p.132: F5 = 8)",
    impl:   (caste, F) => F,
  },
  {
    id:     'insect-incubation-always-weeks',
    suite:  'insect-spirits',
    ...INSECTSPIRITS, method: 'incubation',
    was:    'every insect incubated for Force weeks; a Mosquito, a Roach and a Mother take 10 days (MitS p.131-132)',
    impl:   (type, caste, F) => ({ unit: 'weeks', amount: F, seconds: F * 7 * 86400 }),
  },
  {
    id:     'insect-female-mantid-true-form',
    suite:  'insect-spirits',
    ...INSECTSPIRITS, method: 'formsAvailable',
    was:    'the female Mantid was offered a true-form and a Queen a flesh-form (MitS p.128, 131: the Mantid is always flesh, a Queen always true)',
    impl:   () => ({ true: true, flesh: true }),
  },
  {
    id:     'insect-queen-karma-pool',
    suite:  'insect-spirits',
    ...INSECTSPIRITS, method: 'karmaPool',
    was:    "a Queen/Mother started with a Karma Pool of 2, a true-form's; it is 4 (MitS p.129)",
    impl:   (form, { hostKarmaPool = 0, merge = false } = {}) => (form === 'flesh' ? (merge ? Math.ceil(hostKarmaPool / 2) : 1) : 2),
  },
  {
    id:     'insect-queen-needs-no-invoking',
    suite:  'insect-spirits',
    ...INSECTSPIRITS, method: 'needsInvoking',
    was:    'a Queen was summoned with no mention that great-form Invoking is required (MitS p.128)',
    impl:   () => false,
  },

  /* ── Blood spirits (MitS p.134) — TODO 315 ────────────────────────────────────────────────────────────────── */
  {
    id:     'blood-spirit-plain-stats',
    suite:  'blood-spirits',
    ...BLOODSPIRITS, method: 'stats',
    was:    'a blood spirit was built like a plain spirit (every attribute = Force, astral Init F+20), losing the p.134 line: B F+1, Q F+2, S F-2, R F+1, Init (F+1)+20',
    impl:   F => ({ body: F, quickness: F, strength: F, charisma: F, intelligence: F, willpower: F, essence: F, magic: F, reaction: F, initiative: F + 20, initiativePhysical: F + 10, moveMultiplier: 3 }),
  },
  {
    id:     'blood-refuses-non-sacrificer',
    suite:  'blood-spirits',
    ...BLOODSPIRITS, method: 'summonVerdict',
    was:    'a conjurer without Sacrificing was refused a blood spirit instead of warned (warn, never refuse)',
    impl:   ({ isGM = false, knowsSacrificing = false } = {}) => ({ offered: isGM || knowsSacrificing, warn: !isGM && !knowsSacrificing }),
  },

  {
    id:     'spirit-portrait-overwrites-gm-art',
    suite:  'spirit-art',
    ...SPIRITART, method: 'fixActor',
    was:    'the portrait upgrade replaced any spirit picture with its type portrait, not only our own neon default - a GM-chosen art was lost',
    impl:   actor => (actor?.flags?.The2ndChumming3e?.isSpirit
      ? { img: 'systems/The2ndChumming3e/styles/spirits/earth-elemental.webp' } : null),
  },

  {
    id:     'gunsmith-design-markup-eight',
    suite:  'gunsmithing',
    ...GUNSMITHING, method: 'designCost', needsOriginal: '_designOriginal',
    was:    'a design was priced at the customisation markup (DP x 8) instead of the design markup (DPV x 5, CC p.78) (TODO 279)',
    impl:   function (d) { const o = this._designOriginal(d); return { ...o, nuyen: o.dpv * 8 }; },
  },
  {
    id:     'gunsmith-fcu-at-base-allowed',
    suite:  'gunsmithing',
    ...GUNSMITHING, method: 'fcuOverrun',
    was:    'FCU used equal to the base FCU warned "cannot be made", yet the book\'s own worked example (CC p.78, the Thunderer) uses all 2.5 (TODO 360)',
    impl:   (base, used) => used >= base,
  },
  {
    id:     'gunsmith-r-fcu-always-counted',
    suite:  'gunsmithing',
    ...GUNSMITHING, method: 'fcuOf',
    was:    'a (r) mod used FCU even when bolted on rather than permanently built in (CC pp.80-84) (TODO 279)',
    impl:   mod => { const d = MODIFICATIONS_FOR_MUTANT[typeof mod === 'string' ? mod : mod?.key]; return Number(d?.fcu) || 0; },
  },
  {
    id:     'gunsmith-mode-points-not-returned',
    suite:  'gunsmithing',
    ...GUNSMITHING, method: 'firingModeDp',
    was:    'a firing mode change charged the new modes in full and returned nothing for the ones dropped (CC pp.74-75) (TODO 279)',
    impl:   (frameKey, modes) => String(modes ?? '').split('/').reduce((s, m) => s + ({ SS: -5, SA: 5, BF: 100, FA: 120 }[m] ?? 0), 0),
  },
  {
    id:     'gunsmith-custom-price-design-markup',
    suite:  'gunsmithing',
    ...GUNSMITHING, method: 'customPrice', needsOriginal: '_customOriginal',
    was:    'customising an existing gun was priced at the design markup (x5) instead of x8 (CC p.80) (TODO 279)',
    impl:   function (m, c, ctx) { return this._customOriginal(m, c, ctx) / 8 * 5; },
  },

  /* ── Gunsmithing in play (TODO 360) ─────────────────────────────────────────────────────────────────── */
  {
    id:     'gunsmith-rc-not-summed',
    suite:  'gunsmithing',
    ...GUNSMITHING, method: 'designCost', needsOriginal: '_designOriginal2',
    was:    'a design reported no Recoil Compensation — the Thunderer\'s heavy barrel, foregrip and shock pads (CC p.78: RC 3) were left out (TODO 360)',
    impl:   function (d) { return { ...this._designOriginal2(d), rc: 0 }; },
  },
  {
    id:     'gunsmith-fullauto-sawedoff-in-design',
    suite:  'gunsmithing',
    ...GUNSMITHING, method: 'designCost', needsOriginal: '_designOriginal3',
    was:    'Full-Auto and the Sawed-Off Barrel were accepted in a design without a word — CC p.78 says every other modification may be built in, these two may not (TODO 360)',
    impl:   function (d) { const o = this._designOriginal3(d); return { ...o, warnings: o.warnings.filter(w => !/cannot be built into a design/.test(w)) }; },
  },
  {
    id:     'gunsmith-gunfcu-base-ignores-frame',
    suite:  'gunsmithing',
    ...GUNSMITHING, method: 'gunFcu', needsOriginal: '_gunFcuOriginal',
    was:    'a stock gun\'s base FCU was not read from its category\'s frame (CC p.75), so the sheet could not say what was left (TODO 360)',
    impl:   function (g) { const o = this._gunFcuOriginal(g); return { ...o, base: Number(g?.system?.fcu) > 0 ? o.base : null, left: null }; },
  },
  {
    id:     'gunsmith-gunfcu-uncounted',
    suite:  'gunsmithing',
    ...GUNSMITHING, method: 'gunFcu', needsOriginal: '_gunFcuOriginal2',
    was:    'the mods installed in a gun used no FCU on the sheet (CC p.80) (TODO 360)',
    impl:   function (g) { const o = this._gunFcuOriginal2(g); return { ...o, used: 0, left: o.base }; },
  },
  {
    id:     'gunsmith-install-warns-nothing',
    suite:  'gunsmithing',
    ...GUNSMITHING, method: 'installWarnings',
    was:    'installing a mod that needs more FCU than the gun has left raised no warning (CC p.80) (TODO 360)',
    impl:   () => [],
  },
  {
    id:     'gunsmith-unlisted-design-markup',
    suite:  'gunsmithing',
    ...GUNSMITHING, method: 'unlistedPrice', needsOriginal: '_unlistedOriginal',
    was:    'an unlisted modification put into a stock gun was priced at DP x 5 (design) instead of DP x 8 (CC p.80) (TODO 360)',
    impl:   function (g, m) { const o = this._unlistedOriginal(g, m); return o && { ...o, nuyen: o.dp * 5 }; },
  },
  {
    id:     'gunsmith-unlisted-overrides-listed-price',
    suite:  'gunsmithing',
    ...GUNSMITHING, method: 'unlistedPrice', needsOriginal: '_unlistedOriginal2',
    was:    'a modification that HAS a listed price was re-priced at DP x 8 — CC p.79 says a listed accessory uses its own price (TODO 360)',
    impl:   function (g, m) { return this._unlistedOriginal2(g, { ...m, system: { ...m?.system, cost: 0 } }); },
  },
  {
    id:     'gunsmith-install-test-one-skill',
    suite:  'gunsmithing',
    ...GUNSMITHING, method: 'installTest', needsOriginal: '_installTestOriginal',
    was:    'a modification listing two B/R skills was tested with only the first (CC p.80: two skills, two tests) (TODO 360)',
    impl:   function (m, s) { const o = this._installTestOriginal(m, s); return o && { ...o, skills: o.skills.slice(0, 1) }; },
  },
  {
    id:     'gunsmith-built-item-design-markup-eight',
    suite:  'gunsmithing',
    ...GUNSMITHING, method: 'buildItem', needsOriginal: '_buildOriginal',
    was:    'a gun designed from a frame was priced at DP x 8 on the item (CC p.78 says x 5) (TODO 360)',
    impl:   function (d, o) { const r = this._buildOriginal(d, o); if (r.item) r.item.system.cost = r.dpv * 8; return r; },
  },
  {
    id:     'gunsmith-frame-link-trusts-figures',
    suite:  'gunsmithing-play',
    module: '../scripts/data/gear-design.mjs', klass: 'GearDesign', method: 'normaliseFrame',
    was:    'a design link\'s typed option figures and unchecked choices were kept — a hand-edited link could price a gun by hand (TODO 360)',
    impl:   raw => (raw && raw.frame ? raw : null),
  },
  {
    id:     'gunsmith-gasvent-removal-copy',
    suite:  'gunsmithing-play',
    source: { file: 'scripts/data/mod-removal.mjs',
              to:   'tn: MODIFICATIONS.gasVent.tn, baseHours: MODIFICATIONS.gasVent.baseHours',
              from: 'tn: 4, baseHours: 20' },
    was:    'the gas-vent removal test kept its own copy of the table row\'s TN and hours (TODO 360)',
  },
  {
    id:     'gunsmith-unlisted-beats-smartgun-price',
    suite:  'gunsmithing-play',
    source: { file: 'scripts/SR3EItemMods.js',
              to:   'smartCost === null ? Gunsmithing.unlistedPrice(',
              from: 'true ? Gunsmithing.unlistedPrice(' },
    was:    'an internal smartgun put into a stock gun was re-priced DP x 8 over the gun-price rule of mods ruling Q10 (TODO 360)',
  },
  {
    id:     'gunsmith-sheet-no-fcu',
    suite:  'gunsmithing-play',
    source: { file: 'scripts/sheets/SR3EItemSheet.js',
              to:   "item.type === 'firearm' ? this._gunFcu(item)",
              from: "item.type === 'nothing' ? this._gunFcu(item)" },
    was:    'the gun\'s sheet showed no FCU used / left (TODO 360)',
  },
  {
    id:     'character-pack-merge-repoints-everything',
    suite:  'character-pack-merge',
    module: '../scripts/data/character-pack-merge.mjs', klass: 'CharacterPackMerge', method: 'repoint',
    was:    'the compendium-source re-point rewrote any source naming the old pack (a Johnson contact id, an unmoved id) instead of only the four moved actors',
    impl:   source => /sr3e-example-characters/.test(String(source ?? '')) ? String(source).replace('sr3e-example-characters', 'sr3e-sr3-archetypes') : null,
  },

  /* ── Astral projection and domains (SR3 pp.172-186, TODO 371) — rules that were not built before ─────── */
  {
    id:     'projection-costs-no-essence',
    suite:  'astral-domains',
    ...PROJECTION, method: 'bodyEssence',
    was:    'not shipped — guards TODO 371: the body loses 1 Essence at the end of every hour projected (SR3 p.173)',
    impl:   essence => essence,
  },
  {
    id:     'domain-never-warned',
    suite:  'astral-domains',
    ...DOMAINS, method: 'summonWarnings',
    was:    'the domain was only a label: a shaman was never told a spirit was outside its domain (TODO 371)',
    impl:   () => [],
  },
  {
    id:     'leaving-domain-keeps-services',
    suite:  'astral-domains',
    ...DOMAINS, method: 'stranded',
    was:    'leaving a domain left its spirits their services (SR3 p.184, TODO 371)',
    impl:   () => [],
  },
  {
    id:     'elementals-vanish-at-sunrise',
    suite:  'astral-domains',
    ...DOMAINS, method: 'vanishesAtSunrise',
    was:    'not shipped — guards TODO 371: only nature spirits vanish at sunrise and sunset (SR3 p.186)',
    impl:   () => true,
  },

  {
    id:     'character-folders-deletes-busy-folder',
    suite:  'character-folders',
    module: '../scripts/data/character-folders.mjs', klass: 'CharacterFolders', method: 'plan',
    was:    'the folder repair deleted an Example/Sample Characters folder that still held another pack or a sub-folder (TODO 345)',
    impl:   ({ current = null, folders = [] } = {}) => {
      const parent = folders.find(f => f.name === 'Reference' && !f.parentId) ?? null;
      const target = folders.find(f => f.name === 'Characters') ?? null;
      const create = target ? null : { name: 'Characters', parentId: parent?.id ?? null };
      const want = target?.id ?? '*';
      const moveTo = current === want ? null : want;
      const deletes = folders.filter(f => ['Example Characters', 'Sample Characters'].includes(f.name)).map(f => f.id);
      return (!create && !moveTo && !deletes.length) ? null : { create, moveTo, deletes };
    },
  },

  // ── TODO 322 / 323 — the deck designer and programming calculator (MDF p.13, p.33, p.37) ──
  {
    id:     'deck-response-cap-no-minimum',
    suite:  'deck-design',
    module: '../scripts/data/deck-design.mjs', klass: 'DeckDesign', method: 'maxResponse',
    was:    'Response capped at ⌊MPCP ÷ 3⌋ without MDF p.13\'s minimum of 1 — every MPCP 1-2 deck warned on Response 1',
    impl:   mpcp => Math.floor(mpcp / 3),
  },
  {
    id:     'program-price-flat',
    suite:  'deck-design',
    module: '../scripts/data/deck-design.mjs', klass: 'ProgramDesign', method: 'price',
    was:    'every program priced at Mp × 100¥, ignoring MDF p.33\'s rating bands (200 / 500 / 1,000¥)',
    impl:   (_rating, sizeMp) => ({ cost: sizeMp * 100, availability: '2/7 days', streetIndex: 1 }),
  },
  {
    id:     'program-days-rounded-down',
    suite:  'deck-design',
    module: '../scripts/data/deck-design.mjs', klass: 'ProgramDesign', method: 'days',
    was:    'the task period rounded down — 144 days ÷ 5 successes gave 28, not 29',
    impl:   (base, s) => (s >= 1 ? Math.floor(base / s) : null),
  },
  {
    id:     'agent-multiplier-skips-skillsofts',
    suite:  'deck-design',
    module: '../scripts/data/deck-design.mjs', klass: 'ProgramDesign', method: 'agentMultiplier',
    was:    'an agent\'s skillsofts added nothing to its multiplier (MDF p.37: +1 each)',
    impl:   ({ utilities = [] } = {}) => 1 + utilities.reduce((s, u) => s + u.multiplier, 0),
  },
  {
    id:     'weapon-description-overwrites-gm-text',
    suite:  'weapon-descriptions',
    module: '../scripts/data/weapon-descriptions.mjs', klass: 'WeaponDescriptions', method: 'fixItem',
    was:    'the 0.9.2 weapon-description migration filled every known weapon, round and grenade, replacing a description the GM had already written',
    impl:   item => ({ 'system.description': '<p>overwritten</p>' }),
  },

  {
    id:     'ware-note-medical-into-description',
    suite:  'ware-descriptions',
    module: '../scripts/data/ware-descriptions.mjs', klass: 'WareDescriptions', method: 'fieldOf',
    was:    "medical notes written to `description`, which MedicalData does not have: Foundry dropped them and the 0.10.0 migration rewrote them on every run (e2e, 2026-12-14)",
    impl:   () => 'description',
  },

  {
    id:     'ware-note-drug-into-description',
    suite:  'ware-descriptions',
    module: '../scripts/data/ware-descriptions.mjs', klass: 'WareDescriptions', method: 'fieldOf',
    was:    "drug notes written to `description`, which DrugData does not have: nobody ever saw one and the 0.10.0 migration rewrote them on every run (e2e, 2026-12-28)",
    impl:   item => (item?.type === 'medical' ? 'notes' : 'description'),
  },

  {
    id:     'ware-note-overwrites-text',
    suite:  'ware-descriptions',
    module: '../scripts/data/ware-descriptions.mjs', klass: 'WareDescriptions', method: 'withNote',
    was:    "the ware note REPLACED the description instead of being appended - the curator's stat line (and a GM's own text) was lost",
    impl:   () => '<div class="sr3e-ware-note"><p>note</p></div>',
  },

  {
    id:     'gear-description-overwrites-gm-text',
    suite:  'gear-descriptions',
    module: '../scripts/data/gear-descriptions.mjs', klass: 'GearDescriptions', method: 'fillDelta',
    was:    'the 0.9.2 gear migration replaced the description (or armour notes) outright instead of appending the note after a GM own text',
    impl:   item => { const en = GEAR_DESC_FOR_MUTANT.entryOf(item); return en ? { [`system.${en.field}`]: GEAR_DESC_FOR_MUTANT.GearDescriptions.withNote(item, '') } : null; },
  },

  {
    id:     'vm-description-overwrites-gm-note',
    suite:  'vehicle-matrix-descriptions',
    module: '../scripts/data/vehicle-matrix-descriptions.mjs', klass: 'VmDescriptions', method: 'fillDelta',
    was:    'the migration refilled a document that already carried a note, replacing a GM-edited one',
    impl:   d => (d?.system?.notes !== undefined || d?.system?.description !== undefined ? { 'system.notes': 'x' } : null),
  },
  {
    id:     'vm-description-mixes-rulesets',
    suite:  'vehicle-matrix-descriptions',
    module: '../scripts/data/vehicle-matrix-descriptions.mjs', klass: 'VmDescriptions', method: 'entryOf',
    was:    'a Defragged deck or program was described with the Orthodox formulas (SR3 p.207 Hacking Pool, SR3 p.223 sizes)',
    impl:   d => ({ book: 'SR3 p.207', does: 'Hacking Pool (SR3 p.207); size (SR3 p.223).', sys: 'Automated: x' }),
  },
  {
    id:     'clip-ignores-per-10-footnote',
    suite:  'clip-conceal',
    module: '../scripts/data/clip-conceal.mjs', klass: 'ClipConceal', method: 'clipConceal',
    was:    '0.9.2 rules check: every N-Rnd Clip shipped the per-10 Concealability, ignoring SR3 p.281 "-1 per extra 10 rounds"',
    impl:   per10 => String(per10 ?? ''),
  },
  {
    id:     'clip-migration-corrects-twice',
    suite:  'clip-conceal',
    module: '../scripts/data/clip-conceal.mjs', klass: 'ClipConceal', method: 'fixItem',
    was:    'a migration that ignores its own flag would take the footnote off an already-corrected clip on every force()',
    impl:   item => (/^\d+-Rnd Clip/.test(item?.name ?? '') ? { 'system.concealability': '0', 'flags.The2ndChumming3e.clipConceal': true } : null),
  },

  {
    id:     'belt-footnote-not-applied',
    suite:  'belt-availability',
    module: '../scripts/data/belt-availability.mjs', klass: 'BeltAvailability', method: 'beltAvailability',
    was:    '0.9.2 rules check: belted ammunition shipped the loose rounds Availability, ignoring SR3 p.281 "add rounds/100"',
    impl:   base => String(base ?? ''),
  },
  {
    id:     'belt-migration-corrects-twice',
    suite:  'belt-availability',
    module: '../scripts/data/belt-availability.mjs', klass: 'BeltAvailability', method: 'fixItem',
    was:    'a belt migration that ignores its own flag and the GM figure would add the footnote again on every force()',
    impl:   item => (/Belt (d+)$/.test(item?.name ?? '') ? { 'system.availability': '99/1day', 'flags.The2ndChumming3e.beltAvail': true } : null),
  },
  {
    id:     'book-correction-note-duplicates',
    suite:  'book-corrections-092',
    module: '../scripts/data/book-corrections-092.mjs', klass: 'BookCorrections092', method: 'fixItem',
    was:    '0.9.2 formula-note rows appended their paragraph on every run (the migration is not idempotent) or replaced a GM description outright',
    impl:   doc => (doc?.type === 'melee' && doc.name === 'Spur' ? { 'system.description': `${doc.system?.description ?? ''}<p>again</p>` } : null),
  },

  {
    id:     'book-correction-overwrites-gm-edit',
    suite:  'book-corrections-092',
    module: '../scripts/data/book-corrections-092.mjs', klass: 'BookCorrections092', method: 'fixItem',
    was:    '0.9.2 core-book migration: a row fired whatever the copy held, so a GM-typed figure was replaced by the book\'s (and a second run changed it again)',
    impl:   doc => (doc?.name === 'Camo Jacket (Desert)' && doc.type === 'armor'
      ? { 'system.ballistic': 5, 'system.impact': 3, 'system.weight': 2, 'system.availability': '5/36hrs', 'system.cost': 1200 } : null),
  },
  {
    id:     'book-correction-ignores-type',
    suite:  'book-corrections-092',
    module: '../scripts/data/book-corrections-092.mjs', klass: 'BookCorrections092', method: 'fixItem',
    was:    '0.9.2 core-book migration: matched on the name alone, so any document sharing a shipped name (a GM\'s own melee weapon called "Whip") was rewritten whatever its type',
    impl:   doc => {
      const out = {};
      for (const r of BOOKFIX_FOR_MUTANT.ROWS.filter(x => x.name === doc?.name)) {   // the real rule, minus the `r.type !== doc.type` guard
        const cur = BOOKFIX_FOR_MUTANT.valueAt(doc, r.field);
        if (cur !== undefined && cur !== null && String(cur) === String(r.from)) out[r.field === 'name' ? 'name' : `system.${r.field}`] = r.to;
      }
      return Object.keys(out).length ? out : null;
    },
  },
  {
    id:     'book-correction-overwrites-edited-value',
    suite:  'book-corrections-092',
    module: '../scripts/data/book-corrections-092.mjs', klass: 'BookCorrections092', method: 'fixItem',
    was:    '0.9.2 core-book migration (AV clip prices, Wasp Load, Hi-C pages): fired whatever the copy held, so a GM\'s own price or Load was overwritten — the rule is "only a value still at the shipped figure"',
    impl:   doc => {
      const out = {};
      for (const r of BOOKFIX_FOR_MUTANT.ROWS.filter(x => x.name === doc?.name && x.type === doc?.type)) {   // the real rule, minus the `from` comparison
        const cur = BOOKFIX_FOR_MUTANT.valueAt(doc, r.field);
        if (cur !== undefined && cur !== null) out[r.field === 'name' ? 'name' : `system.${r.field}`] = r.to;
      }
      return Object.keys(out).length ? out : null;
    },
  },

  // ── IC damage from the stat blocks (TODO 292, MDF pp.40-44, p.26) ──
  {
    id:     'ic-damage-old-pack-codes',
    suite:  'ic-damage',
    ...ICDAMAGE, method: 'forType',
    was:    'sr3e-mdf-ic shipped "6S Stun", "6M Stun", "6D" — codes authored from the old gradings, fixed at Rating 6, with a Stun the book never prints (Overload is the Matrix CM, p.26)',
    impl:   type => {
      const OLD = { Killer: '6S', Ripper: '6D', Sparky: '6S Stun', Blaster: '6S Stun', Crippler: '6M Stun' };
      return OLD[type] ? { damage: OLD[type], biofeedbackDamage: '', bioName: '', page: 0 } : { damage: '6L Stun', biofeedbackDamage: '', bioName: '', page: 0 };
    },
  },
  {
    id:     'ic-damage-biofeedback-everyone-stun',
    suite:  'ic-damage',
    ...ICDAMAGE, method: 'biofeedbackTrack',
    was:    'MDF p.27: Tortoise and AR users are immune to Biofeedback — the dumpshock card offered every non-VR-Hot user Stun before 2026-11, the same mistake here',
    impl:   mode => (mode === 'VR-Hot' ? 'physical' : 'stun'),
  },
  {
    id:     'ic-damage-migration-overwrites-edit',
    suite:  'ic-damage',
    ...ICDAMAGE, method: 'fixActor',
    was:    'a pack-fix migration that rewrote every IC damage code, so the GM houserule code was lost — the rule is "only while it still equals the shipped string"',
    impl:   actor => {
      if (actor?.type !== 'ic') return null;
      const k = ICDAMAGE_KEY(actor.system?.icType);
      if (!k) return null;
      const r = Math.max(1, Math.floor(Number(actor.system.rating) || 1));
      return { 'system.damage': `${r}${ICDAMAGE_BOOK.BOOK[k].level}` };
    },
  },

  // ── The Defragged host run (TODO 120) ──
  {
    id:     'host-run-vr-hot-only',
    suite:  'host-run',
    ...HOSTRUN, method: 'roleOf',
    was:    'the maintainer ruled every decker on the host gets run cards in ANY user mode (AR, VR-Cold, Tortoise act on their meat turn); a VR-Hot-only reading left them out',
    impl:   (actor, hostId) => {
      const s = actor?.system ?? {};
      if (!actor || !hostId || s.activeHostId !== hostId) return null;
      if (actor.type === 'character' || actor.type === 'npc') return s.matrixUserMode === 'VR-Hot' ? 'decker' : null;
      if (actor.type === 'ic') return s.deployed === false ? null : 'ic';
      return actor.type === 'agent' ? 'ic' : null;
    },
  },
  {
    id:     'host-run-move-anywhere',
    suite:  'host-run',
    ...HOSTRUN, method: 'adjacent',
    was:    'the maintainer ruled Move goes to an ADJACENT node along the pathways; offering every node made the map meaningless',
    impl:   (nodes = [], _pathways = [], nodeId = '') => (nodeId ? nodes.filter(n => n.id !== nodeId).map(n => ({ id: n.id, name: n.abbreviation, blocked: false })) : []),
  },
  {
    id:     'host-run-logoff-ignores-link-lock',
    suite:  'host-run',
    ...HOSTRUN, method: 'logOffTest',
    was:    'MDF p.17: a Link-Locked icon terminates with Willpower vs 10, not Computer vs 4',
    impl:   () => ({ kind: 'skill', key: 'computer', tn: 4, label: 'Terminate Session', page: 'MDF p.17' }),
  },
  {
    id:     'host-run-failed-logoff-no-dumpshock',
    suite:  'host-run',
    ...HOSTRUN, method: 'afterTest',
    was:    'MDF p.17/p.27: failing Terminate Session means Dumpshock — offering a plain retry let the decker off free',
    impl:   (which, successes) => ((Number(successes) || 0) >= 1 ? (which === 'logon' ? 'enter' : 'leave') : 'retry'),
  },
  {
    id: 'host-run-killjoy-opens-on-overload', suite: 'host-run-wiring',
    was: "the IC card's Attack: Killjoy button opened the dialog on the ordinary Overload attack (found live 2026-12-25)",
    source: { file: 'scripts/SR3EHostRun.js', to: "rollICAttack({ bio: kind === 'attack-bio' })", from: 'rollICAttack()' },
  },
  {
    id:     'open-steps-sheaf-each-button',
    suite:  'host-run-wiring',
    ...OPENSTEPS_M, method: 'isDone',
    was:    'the Sheaf card is ONE GM decision (Public / Silent / No); counted per button, it stayed "waiting on the GM" after a choice',
    impl:   (cls, index, acted = {}) => !!(acted ?? {})[`step:${cls}:${index}`],
  },
  {
    id:     'open-steps-sheaf-listed-thrice',
    suite:  'host-run-wiring',
    ...OPENSTEPS_M, method: 'stepsOf',
    was:    'live walk 2026-12-01: the ⏳ panel listed the Sheaf card three times (one per button) until a choice was made',
    impl:   function (buttons = [], acted = {}) {
      const seen = {};
      return buttons.filter(b => this.isStep(b?.cls)).map(b => {
        const index = seen[b.cls] = (seen[b.cls] ?? -1) + 1;
        return { cls: b.cls, index, key: this.key(b.cls, index), done: this.isDone(b.cls, index, acted), ownerId: null };
      });
    },
  },
  // ── Orthodox Black IC (SR3 p.230, TODO 128) ──
  {
    id:     'black-ic-no-hardening',
    suite:  'orthodox-black-ic',
    ...BLACKIC, method: 'deckerResist',
    was:    'SR3 p.230: Hardening reduces the Power of black IC damage (Cybersushi: 10D → 9D)',
    impl:   (kind, staged) => ({ resistAttr: kind === 'nonlethal' ? 'willpower' : 'body', isStun: kind === 'nonlethal',
      power: Math.max(0, Math.floor(Number(staged?.power) || 0)), level: staged?.level ?? 'M', noHackingPool: true }),
  },
  {
    id:     'black-ic-nonlethal-body',
    suite:  'orthodox-black-ic',
    ...BLACKIC, method: 'deckerResist',
    was:    'SR3 p.230: non-lethal black IC deals Mental damage, resisted with Willpower — not Body and Physical as lethal',
    impl:   (_kind, staged, hardening = 0) => ({ resistAttr: 'body', isStun: false,
      power: Math.max(0, (Number(staged?.power) || 0) - (Number(hardening) || 0)), level: staged?.level ?? 'M', noHackingPool: true }),
  },

  // ── The visual host map (TODO 307) ──
  {
    id:     'host-map-no-convergence-box',
    suite:  'host-map',
    ...HOSTMAP, method: 'track',
    was:    'MDF p.23-24: the sheaf has ten boxes and the tenth is Convergence — a 9-row track (or an unmarked 10th) hid it',
    impl:   current => Array.from({ length: 10 }, (_, i) => ({ n: i + 1, filled: i < Math.min(10, Number(current) || 0), convergence: false })),
  },
  {
    id:     'host-map-watches-only-host',
    suite:  'host-map',
    ...HOSTMAP, method: 'watches',
    was:    'TODO 307: the map is live — redrawing only on the host itself left a decker move or an IC deployment stale',
    impl:   (hostId, actor) => !!actor && actor.id === hostId,
  },
  {
    id:     'cart-unpriced-hides-over-maximum',
    suite:  'vehicle-designer-shop',
    module: '../scripts/data/vehicle-designer-view.mjs', klass: 'VehicleDesignerView', method: 'cartWarning',
    was:    'TODO 339 (2026-12-03 e2e): Autonav at Lv 10 said "No design cost printed" — the unpriced check ran first and hid the over-maximum reason',
    impl:   (view, x, max) => {
      if (x.unpriced) return 'No design cost printed for this mod — type its points (R3R p.112)';
      if (max && Number(x.level) > max) return `Level ${x.level} is over the book's maximum of ${max}`;
      return null;
    },
  },
  {
    id:     'condition-monitor-cumulative-marks',
    suite:  'condition-monitor',
    module: '../scripts/data/condition-monitor.mjs', klass: 'ConditionMonitor', method: 'mark',
    was:    'TODO 324 draft: printed a running modifier in every box (+1 at 1-2, +2 at 3-5, +3 at 6-9) instead of the record sheet marks in boxes 1, 3 and 6 only',
    impl:   (kind, n) => {
      if (n === 10) return kind === 'vehicle' ? null : { end: kind === 'stun' ? ['Unc.'] : ['Unc.', 'Maybe', 'Dead'] };
      if (kind === 'vehicle') return null;
      const lvl = n >= 6 ? 3 : n >= 3 ? 2 : 1;
      return { tn: lvl, init: -lvl };
    },
  },
  // ── Sample characters (TODO 329, 330) ──
  {
    id:     'archetype-decker-ships-no-deck',
    suite:  'archetype-fixes',
    ...ARCHFIX, method: 'fixActor',
    was:    'the sample Combat Decker shipped with equippedCyberdeck "" — Hacking Pool blank until the player equipped the CMT Avatar',
    impl:   () => null,
  },
  {
    id:     'archetype-rigger-ships-no-active-vcr',
    suite:  'archetype-fixes',
    ...ARCHFIX, method: 'fixActor',
    was:    'the sample riggers shipped with activeVCRItemId "" — rigged Reaction and Control Pool read unrigged (TODO 346)',
    impl:   a => (a?.name === 'Combat Decker' && !(a.system?.equippedCyberdeck) ? { 'system.equippedCyberdeck': [...a.items][0]?.id } : null),
  },
  {
    id:     'archetype-limit-overwrites-gm-side',
    suite:  'archetype-fixes',
    ...ARCHFIX, method: 'fixItem',
    was:    'a pack-fix migration that set every listed limit regardless — a side the GM chose (learning) was lost',
    impl:   item => (item?.type === 'spell' && /ball|Heal|Analyze/.test(item.name) ? { 'system.limitExclusive': 'drain' } : null),
  },
  // ── Virtual Instructor chips (TODO 310) ──
  {
    id:     'vi-sizes-ratings-apart',
    suite:  'virtual-instructor',
    module: '../scripts/data/virtual-instructor.mjs', klass: 'VirtualInstructor', method: 'price',
    was:    'TODO 310: upstream sized the skill and Instruction ratings apart and added them (Lev 7 / Inst 4 at 195 Mp); SR3 p.95 adds the ratings, then sizes (363 Mp)',
    impl:   ({ skill, instruction, restricted = false }) => {
      const total = skill + instruction, mp = 3 * skill ** 2 + 3 * instruction ** 2;
      return { total, mp, cost: mp * 100, availability: `${restricted ? Math.max(10, total) : total}/72hrs`, streetIndex: restricted ? '2' : '1' };
    },
  },
  {
    id:     'vi-restricted-ignored',
    suite:  'virtual-instructor',
    module: '../scripts/data/virtual-instructor.mjs', klass: 'VirtualInstructor', method: 'price',
    was:    'SR3 p.95: a chip for a restricted skill doubles the Street Index and takes Availability 10+ — a price that ignores it',
    impl:   ({ skill, instruction }) => {
      const total = skill + instruction, mp = total ** 2 * 3;
      return { total, mp, cost: mp * 100, availability: `${total}/72hrs`, streetIndex: '1' };
    },
  },
  {
    id:     'vi-migration-overwrites-gm-price',
    suite:  'virtual-instructor',
    module: '../scripts/data/virtual-instructor.mjs', klass: 'VirtualInstructor', method: 'fixItem',
    was:    'TODO 310 migration that reprices every chip, wiping a GM own price',
    impl:   item => (/^Virt Instr/.test(item?.name ?? '') && item?.type === 'gear' ? { 'system.cost': 1 } : null),
  },
  {
    id:     'vi-instruction-field-ignored',
    suite:  'virtual-instructor',
    module: '../scripts/data/virtual-instructor.mjs', klass: 'VirtualInstructor', method: 'instructionOf',
    was:    'TODO 352: a chip read its Instruction only from its level (at most 4), so the field the GM set changed nothing',
    impl:   item => Math.min(Number(item?.system?.rating) || 1, 4),
  },
  {
    id:     'vi-instruction-zero-is-unset',
    suite:  'virtual-instructor',
    module: '../scripts/data/virtual-instructor.mjs', klass: 'VirtualInstructor', method: 'instructionOf',
    was:    'TODO 352: Instruction 0 read as unset (a falsy test), pricing the chip at the level instead',
    impl:   item => (Number(item?.system?.instruction) || Math.min(Number(item?.system?.rating) || 1, 4)),
  },
  {
    id:     'vi-owned-name-missed',
    suite:  'virtual-instructor',
    module: '../scripts/data/virtual-instructor.mjs', klass: 'VirtualInstructor', method: 'plainName',
    was:    'live 2026-12-04: the 0.10.0 migration matched only the plain name, but an owned chip is "Virt Instr Gen. [7]" — it touched 0 documents',
    impl:   name => String(name ?? ''),
  },
  {
    id:     'implant-name-beats-location-category',
    suite:  'implant-icons',
    module: '../scripts/data/implant-icons.mjs', klass: 'ImplantIcons', method: 'iconOf',
    was:    'TODO 185 draft: the name was read before the Eyeware category, so "Eye, Datajack" showed a datajack',
    impl:   item => (item?.type === 'cyberware' ? (/jack/i.test(item.name) ? 'cyber-datajack' : 'cyber-torso') : item?.type === 'bioware' ? 'bio-gland' : null),
  },
  {
    id:     'implant-all-one-icon',
    suite:  'implant-icons',
    module: '../scripts/data/implant-icons.mjs', klass: 'ImplantIcons', method: 'iconOf',
    was:    'before TODO 185: every implant one bland picture — cyberware a torso, bioware a gland, whatever it was',
    impl:   item => (item?.type === 'cyberware' ? 'cyber-torso' : item?.type === 'bioware' ? 'bio-gland' : null),
  },
  {
    id:     'implant-migration-overwrites-chosen-picture',
    suite:  'implant-icons',
    module: '../scripts/data/implant-icons.mjs', klass: 'ImplantIcons', method: 'fixItem',
    was:    'a pictures migration that sets every implant to its icon, replacing a picture the GM chose',
    impl:   item => (item?.type === 'cyberware' || item?.type === 'bioware' ? { img: 'systems/The2ndChumming3e/styles/icons/x.svg' } : null),
  },
  {
    id:     'firearm-carbine-is-assault-rifle',
    suite:  'firearm-icons',
    module: '../scripts/data/firearm-icons.mjs', klass: 'FirearmIcons', method: 'iconOf',
    was:    'before TODO 181 finished: a carbine showed the assault rifle and a very heavy pistol the heavy pistol',
    impl:   item => (item?.type !== 'firearm' ? null : ({ Carb: 'firearm-assault-rifle', LCarb: 'firearm-assault-rifle', VHP: 'firearm-pistol-heavy' })[item.system?.category]
      ?? { HOPist: 'firearm-pistol-holdout', LPist: 'firearm-pistol-light', MPist: 'firearm-pistol-light', HPist: 'firearm-pistol-heavy', MaPist: 'firearm-machine-pistol', SMG: 'firearm-smg', AsRf: 'firearm-assault-rifle', SptR: 'firearm-sporting-rifle', Snip: 'firearm-sniper-rifle', ShtG: 'firearm-shotgun', LMG: 'firearm-lmg', MMG: 'firearm-heavy-mg', HMG: 'firearm-heavy-mg', MinG: 'firearm-minigun', GrLn: 'firearm-grenade-launcher' }[item.system?.category] ?? null),
  },
  {
    id:     'firearm-all-one-texture',
    suite:  'firearm-icons',
    module: '../scripts/data/firearm-icons.mjs', klass: 'FirearmIcons', method: 'iconOf',
    was:    'before TODO 181: every firearm shared one painted image',
    impl:   () => null,
  },
  {
    id:     'firearm-migration-overwrites-chosen-picture',
    suite:  'firearm-icons',
    module: '../scripts/data/firearm-icons.mjs', klass: 'FirearmIcons', method: 'fixItem',
    was:    'a pictures migration that replaces a firearm picture the GM chose',
    impl:   item => (item?.type === 'firearm' ? { img: 'systems/The2ndChumming3e/styles/icons/x.svg' } : null),
  },
  {
    id:     'drug-route-beats-what-it-is',
    suite:  'drug-icons',
    module: '../scripts/data/drug-icons.mjs', klass: 'DrugIcons', method: 'iconOf',
    was:    'TODO 180 draft: the vector was read before the name, so a tear-gas grenade showed a patch and Fugu a syringe',
    impl:   item => (item?.type !== 'drug' ? null : [[/inhal/i, 'drug-inhaler'], [/inject/i, 'drug-syringe'], [/ingest/i, 'drug-pill'], [/contact/i, 'drug-patch']]
      .find(([re]) => re.test(item.system?.vector ?? ''))?.[1] ?? 'drug-pill'),
  },
  {
    id:     'drug-all-one-picture',
    suite:  'drug-icons',
    module: '../scripts/data/drug-icons.mjs', klass: 'DrugIcons', method: 'iconOf',
    was:    'before TODO 180: every drug one painted picture',
    impl:   item => (item?.type === 'drug' ? 'drug-pill' : null),
  },
  {
    id:     'drug-migration-overwrites-chosen-picture',
    suite:  'drug-icons',
    module: '../scripts/data/drug-icons.mjs', klass: 'DrugIcons', method: 'fixItem',
    was:    'a pictures migration that replaces a drug picture the GM chose',
    impl:   item => (item?.type === 'drug' ? { img: 'systems/The2ndChumming3e/styles/icons/x.svg' } : null),
  },
  {
    id:     'spell-ignores-mana-physical',
    suite:  'spell-icons',
    module: '../scripts/data/spell-icons.mjs', klass: 'SpellIcons', method: 'iconOf',
    was:    'TODO 186 draft: one circle per category, so a Manabolt and a Powerbolt looked the same',
    impl:   item => (item?.type === 'spell' ? `spell-${String(item.system?.category ?? '').trim().toLowerCase() || 'manipulation'}-physical` : null),
  },
  {
    id:     'spell-case-sensitive-category',
    suite:  'spell-icons',
    module: '../scripts/data/spell-icons.mjs', klass: 'SpellIcons', method: 'iconOf',
    was:    'a category compared as written ("Combat" ≠ "combat"), so every shipped spell fell to the plain circle',
    impl:   item => (item?.type === 'spell' ? `spell-${['combat', 'detection', 'health', 'illusion'].includes(item.system?.category) ? item.system.category : 'manipulation'}-${/^mana/i.test(item.system?.type ?? '') ? 'mana' : 'physical'}` : null),
  },
  {
    id:     'spell-migration-overwrites-chosen-picture',
    suite:  'spell-icons',
    module: '../scripts/data/spell-icons.mjs', klass: 'SpellIcons', method: 'fixItem',
    was:    'a pictures migration that replaces a spell picture the GM chose',
    impl:   item => (item?.type === 'spell' ? { img: 'systems/The2ndChumming3e/styles/icons/x.svg' } : null),
  },
  {
    id:     'drone-movement-from-name-only',
    suite:  'vehicle-icons',
    module: '../scripts/data/vehicle-icons.mjs', klass: 'VehicleIcons', method: 'droneMovement',
    was:    'TODO 183 draft: movement read from the name alone — most drones are named by maker and model, so they fell to wheeled',
    impl:   actor => [[/rotor|heli|vtol/i, 'rotor'], [/rpv|wing/i, 'fixedwing']].find(([re]) => re.test(actor?.name ?? ''))?.[1] ?? 'wheeled',
  },
  {
    id:     'vehicle-picture-replaced-by-icon',
    suite:  'vehicle-icons',
    module: '../scripts/data/vehicle-icons.mjs', klass: 'VehicleIcons', method: 'iconOf',
    was:    'every vehicle, not only drones, given the drawn icon — the maintainer ruled vehicles keep their model art (2026-12-04)',
    impl:   actor => (actor?.type !== 'vehicle' ? null : actor.system?.vehicleType === 'drone' ? `drone-${'wheeled'}` : `vehicle-${actor.system?.vehicleType ?? 'car'}`),
  },
  {
    id:     'drone-migration-overwrites-chosen-picture',
    suite:  'vehicle-icons',
    module: '../scripts/data/vehicle-icons.mjs', klass: 'VehicleIcons', method: 'fixActor',
    was:    'a pictures migration that sets every drone to its icon, replacing a picture the GM chose',
    impl:   actor => (actor?.type === 'vehicle' && actor.system?.vehicleType === 'drone' ? { img: 'systems/The2ndChumming3e/styles/icons/drone-wheeled.svg' } : null),
  },
  /* ── Armour pictures · TODO 306 ─────────────────────────────────────────────────────────────────────── */
  {
    id:     'armor-art-import-drops-picture',
    suite:  'armor-art',
    ...ARMORART, method: 'pictureOf',
    was:    'TODO 300 shape: a drawn model picture never reached the imported item — it kept the pack icon',
    impl:   () => null,
  },

  /* 🖨 Character Record Sheet PDF · TODO 355 — guards for the new mapping (no shipped bug yet). */
  {
    id:     'record-sheet-overflow-dropped',
    suite:  'record-sheet',
    ...RECSHEET, method: 'fit',
    was:    'a list longer than the sheet rows was cut off silently, with no "+N more" row',
    impl:   (rows, n) => rows.slice(0, n),
  },
  {
    id:     'record-sheet-bands-overlap',
    suite:  'record-sheet',
    ...RECSHEET, method: 'bands',
    was:    'each range band started at the previous band maximum (0-5, 5-20 …) instead of one past it (SR3 p.111 table)',
    impl:   (category, ranges = {}) => {
      const b = ranges?.[category];
      return Array.isArray(b) ? b.map((max, i) => `${i === 0 ? 0 : b[i - 1]}-${max}`) : ['', '', '', ''];
    },
  },
  {
    id:     'record-sheet-wound-off-by-one',
    suite:  'record-sheet',
    ...RECSHEET, method: 'fields', needsOriginal: '_fieldsOriginal',
    was:    'the condition monitor ticked one box fewer than the damage taken',
    impl:   function (...args) {
      const f = this._fieldsOriginal(...args);
      for (const t of ['stun', 'physical']) {
        let last = 0;
        for (let i = 1; f[`${t}.${i}`] !== undefined; i++) if (f[`${t}.${i}`]) last = i;
        if (last) f[`${t}.${last}`] = false;
      }
      return f;
    },
  },
  {
    id:     'take-aim-ignores-specialisation',
    suite:  'take-aim',
    module: '../scripts/data/take-aim.mjs', klass: 'TakeAim', method: 'max',
    was:    'the Take Aim cap read the base skill only; SR3 p.107 says base skill or specialisation (TODO 341)',
    impl:   (base) => Math.floor((Number(base) || 0) / 2),
  },
  {
    id:     'take-aim-survives-pool-dice',
    suite:  'take-aim',
    module: '../scripts/data/take-aim.mjs', klass: 'TakeAim', method: 'spans',
    was:    'an aim held over several Combat Phases kept its bonus after pool dice were spent (SR3 p.107, TODO 341)',
    impl:   () => false,
  },
  {
    id:     'throwing-knives-ready-all-at-once',
    suite:  'ready-weapon',
    ...READY, method: 'readyUpdate',
    was:    'one Ready Weapon put the whole stack of throwing knives in hand; it is half Quickness (SR3 p.107, TODO 342)',
    impl:   () => ({ 'system.ready': true }),
  },
  {
    id:     'pair-fire-charges-complex-for-simple-modes',
    suite:  'hands', ...HANDSR, method: 'pairAction',
    was:    'firing two guns at once cost two actions; p.106 makes it ONE Simple (Complex only if a gun is on full auto) (TODO 49)',
    impl:   () => 'fireAutomatic',
  },
  {
    id:     'pair-recoil-own-only',
    suite:  'hands', ...HANDSR, method: 'pairRecoil',
    was:    'p.112: uncompensated recoil from one gun also applies to the other; each gun used only its own (TODO 49)',
    impl:   (own) => Math.max(0, Number(own) || 0),
  },
  {
    id:     'blade-pair-bonus-full-strength',
    suite:  'hands', ...HANDSR, method: 'bladePairBonus',
    was:    'p.121: matched implant blades add HALF Strength, rounded down (Logan, STR 6: 6M to 9M), not full Strength (TODO 49)',
    impl:   (str) => Math.max(0, Number(str) || 0),
  },
  {
    id:     'blade-pair-needs-two',
    suite:  'hands', ...HANDSR, method: 'hasBladePair',
    was:    'one spur earned the matched-pair Strength bonus; p.121 asks for two implant weapons (TODO 49)',
    impl:   (items) => [...(items ?? [])].some(i => Hands_isBlade(i)),
  },
  {
    id:     'quick-draw-partner-takes-ready-guns',
    suite:  'hands', ...HANDSR, method: 'quickDrawPartner',
    was:    'the second gun to quick-draw could be one already in hand; only a holstered one is drawn (p.107, TODO 49)',
    impl:   (items, weapon) => [...(items ?? [])].find(i => i.id !== weapon.id) ?? null,
  },
  /* ── Off-road (SR3 p.130-131) — TODO 227 ─────────────────────────────────────────────────────────────────── */
  {
    id:     'off-road-handling-ignored',
    suite:  'off-road',
    module: '../scripts/data/off-road.mjs', klass: 'OffRoad', method: 'handling',
    was:    'every Driving Test, chase action and Crash Test read the on-road Handling, even off-road (SR3 p.130)',
    impl:   v => v?.system?.attributes?.handling?.value ?? 0,
  },
  {
    id:     'off-road-speed-not-halved',
    suite:  'off-road',
    module: '../scripts/data/off-road.mjs', klass: 'OffRoad', method: 'speedRating',
    was:    'a ground vehicle off-road kept its full Speed Rating (SR3 p.131)',
    impl:   v => v?.system?.attributes?.speed?.value ?? 0,
  },
  {
    id:     'off-road-suspension-ignored',
    suite:  'off-road',
    module: '../scripts/data/off-road.mjs', klass: 'OffRoad', method: 'hasSuspension',
    was:    'off-road suspension did not exempt a vehicle from the halving (SR3 p.131)',
    impl:   () => false,
    id:     'initiation-cost-rounds-up',
    suite:  'initiation',
    ...INITIATION, method: 'cost',
    was:    'rounding the Karma cost up (17.5 → 18); MitS p.58: round down',
    impl:   (g, o = {}) => Math.ceil((5 + Number(g)) * (o.group ? (o.ordeal ? 1.5 : 2) : (o.ordeal ? 2.5 : 3))),
  },
  {
    id:     'initiation-ordeal-no-discount',
    suite:  'initiation',
    ...INITIATION, method: 'multiplier',
    was:    'an ordeal that left the multiplier alone; MitS p.58: it lowers it by 0.5',
    impl:   ({ group = false } = {}) => (group ? 2 : 3),
  },
  {
    id:     'initiation-meditation-passes-on-two',
    suite:  'initiation-tests',
    ...INITTESTS, method: 'meditation',
    was:    'a meditation cycle that passed with a failed test; MitS p.61: all three or start over',
    impl:   () => ({ base: 8, days: [8, 4, 3], passed: true, total: 15 }),
  },
  {
    id:     'initiation-poor-lifestyle-ignores-wilderness',
    suite:  'initiation-tests',
    ...INITTESTS, method: 'poorLifestyle',
    was:    'the +2 lifestyle penalty applied in the wilderness with Wilderness Survival 4+; MitS p.61',
    impl:   rows => (rows ?? []).length > 0 && (rows ?? []).every(r => ['Street', 'Squatter'].includes(r.level)),
  },
  {
    id:     'initiation-failed-attempt-retries-at-once',
    suite:  'initiation-tests',
    ...INITTESTS, method: 'attemptWarning',
    was:    'no warning on a retry at the same grade; MitS p.69: a new grade first',
    impl:   () => '',
  },
  {
    id:     'initiation-invoking-spirit-price-single',
    suite:  'initiation-tests',
    ...INITTESTS, method: 'spiritKarma',
    was:    'Invoking from a free spirit at single Karma; MitS p.70: double',
    impl:   energy => Number(energy),
  },
  {
    id:     'initiation-signature-tn-ignores-failures',
    suite:  'initiation',
    ...INITIATION, method: 'signatureTN',
    was:    'the astral signature TN without the +1 per earlier failure (MitS p.58)',
    impl:   g => 6 + Math.max(1, Number(g)),
  },
  {
    id:     'initiation-adept-learns-everything',
    suite:  'initiation',
    ...INITIATION, method: 'canLearn',
    was:    'letting an adept learn any technique; MitS p.69: Centering, Divining and Masking only',
    impl:   () => true,
  },
  {
    id:     'initiation-shed-geas-gains-magic',
    suite:  'initiation',
    ...INITIATION, method: 'option',
    was:    'shedding a geas counted as new Magic; MitS p.58: no new Magic point',
    impl:   key => ({ technique: { net: 1, magic: 1 }, signature: { net: 1, magic: 1 }, geas: { net: 1, magic: 1 } })[key] ?? null,
  },
  {
    id:     'geas-broken-keeps-the-offset',
    suite:  'initiation',
    ...GEASA, method: 'magicBonus',
    was:    'a broken geas that still offset Magic; MitS p.33: break any one and lose every point they cover',
    impl:   (geasa, base) => (Number(base) > 0 ? (Array.isArray(geasa) ? geasa.length : 0) : 0),
  },
  {
    id:     'geas-penalty-once-not-per-geas',
    suite:  'initiation',
    ...GEASA, method: 'skillTN',
    was:    'a flat +1 TN for a broken geas instead of +1 per geas held; MitS p.33',
    impl:   geasa => ((Array.isArray(geasa) ? geasa : []).some(g => g?.broken) ? 1 : 0),
  },
  {
    id:     'geas-limit-ignores-willpower',
    suite:  'initiation',
    ...GEASA, method: 'canTake',
    was:    'no cap on the number of geasa; MitS p.33: at most unaugmented Willpower',
    impl:   (_g, _w, magic) => Number(magic) > 0,
  },
  {
    id:     'geas-ordeal-can-be-shed',
    suite:  'initiation',
    ...GEASA, method: 'shed',
    was:    'letting initiation shed an ordeal geas; MitS p.61: it can never be removed',
    impl:   (geasa, id) => { const l = Array.isArray(geasa) ? geasa : []; return l.some(x => x.id === id) ? l.filter(x => x.id !== id) : null; },
  },
  {
    id:     'geas-penalty-on-every-skill',
    suite:  'initiation',
    ...GEASA, method: 'appliesToCategory',
    was:    'the broken-geas penalty on every skill, not only Magical Skills (MitS p.33)',
    impl:   () => true,
  },
  {
    id:     'street-officer-tn-no-floor',
    suite:  'street',
    module: '../scripts/data/street.mjs', klass: 'Fines', method: 'officerTN',
    was:    'SR3 p.273 - a high-enforcement area lowers the TN "to a minimum of 2"',
    impl:   (level, area = 0) => (Number(level) || 0) + Math.max(-3, Math.min(3, Number(area) || 0)),
  },
  {
    id:     'street-one-success-arrests',
    suite:  'street',
    module: '../scripts/data/street.mjs', klass: 'Fines', method: 'outcome',
    was:    'SR3 p.273 - one success: aware but no arrest; two or more press the issue',
    impl:   successes => (successes > 0 ? { key: 'presses', text: '' } : { key: 'nothing', text: '' }),
  },
  {
    id:     'street-tie-accepts-the-fake',
    suite:  'street',
    module: '../scripts/data/street.mjs', klass: 'Identity', method: 'verify',
    was:    'SR3 p.239 - a tie is an interrogation, not a pass',
    impl:   (a, b) => (a >= b ? { key: 'accepted' } : { key: 'rejected' }),
  },
  {
    id:     'street-permit-tn-is-availability',
    suite:  'street',
    module: '../scripts/data/street.mjs', klass: 'Permits', method: 'testTN',
    was:    'SR3 p.274 - Etiquette against Availability + 2',
    impl:   tn => Math.max(2, Number(tn) || 0),
  },
  {
    id:     'street-permit-fee-flat',
    suite:  'street',
    module: '../scripts/data/street.mjs', klass: 'Permits', method: 'price',
    was:    'SR3 p.274 - 5 percent to possess, 10 to possess and transport',
    impl:   cost => Math.round((Number(cost) || 0) * 0.05),
  },
  {
    id:     'street-fence-no-limits',
    suite:  'street',
    module: '../scripts/data/street.mjs', klass: 'Fencing', method: 'percent',
    was:    'SR3 p.238 - the fence cannot push below 10 percent, the team not above 50',
    impl:   net => 30 + 5 * (Number(net) || 0),
  },
  {
    id:     'street-fence-team-sum',
    suite:  'street',
    module: '../scripts/data/street.mjs', klass: 'Fencing', method: 'teamDice',
    was:    'SR3 p.237 - a team rolls the average skill plus one die each, not the sum',
    impl:   skills => (skills ?? []).reduce((a, b) => a + b, 0),
  },
  {
    id:     'street-scanner-alpha-is-typical',
    suite:  'street',
    module: '../scripts/data/street.mjs', klass: 'Scanners', method: 'cyberTN',
    was:    'SR3 p.237 - TN 3 for typical cyberware, 6 for alphaware',
    impl:   () => ({ tn: 3, printed: true }),
  },

  {
    id: 'dwarf-runs-times-three', suite: 'combat-remainder', ...MOVE_M, method: 'runMultiplier',
    was: 'every metatype running at ×3; SR3 p.108: a dwarf runs at ×2',
    impl: () => 3,
  },
  {
    id: 'standing-up-never-tests', suite: 'combat-remainder', ...MOVE_M, method: 'positionChange',
    was: 'no Willpower (2) Test for a wounded character standing up (SR3 p.106)',
    impl: prone => ({ standing: prone === true, test: false, tn: 2 }),
  },
  {
    id: 'perceiving-costs-nothing', suite: 'combat-remainder', ...PERCEIVE_M, method: 'mundaneTN',
    was: 'no +2 on mundane tasks while perceiving (SR3 p.172)',
    impl: () => 0,
  },
  {
    id: 'mini-grenade-always-arms', suite: 'combat-remainder', ...NADE_M, method: 'armed',
    was: 'a launched mini-grenade bursting inside 5 m (SR3 p.118)',
    impl: () => true,
  },
  {
    id: 'grenade-goes-off-at-once', suite: 'combat-remainder', ...NADE_M, method: 'when',
    was: 'a thrown grenade resolving on the throw; SR3 p.118: the next Combat Phase',
    impl: () => ({ hold: false, text: '' }),
  },
  {
    id: 'optional-grenade-dice-round-down', suite: 'combat-remainder', ...NADE_M, method: 'optionalDice',
    was: 'half the Power rounded down for the optional rule (SR3 p.119: rounded up)',
    impl: power => Math.floor((Number(power) || 0) / 2),
  },
  {
    id: 'laser-works-at-any-range', suite: 'combat-remainder', ...LASER_M, method: 'warnings',
    was: 'the laser sight with no 50 m limit and no weather (SR3 p.112)',
    impl: () => [],
  },
  {
    id: 'control-pool-never-runs-out', suite: 'combat-remainder', ...RIG_M, method: 'availableControlPool',
    was: 'the full Control Pool for every test in the turn; SR3 p.44: it is spent',
    impl: total => Number(total) || 0,
  },
  {
    id: 'rigger-dodge-stun-twice', suite: 'shock-stun', ...ACTOR, method: 'riggerDodgeTN',
    was: 'a rigger stunned by a shock weapon dodged with the vehicle at +4: the stun on its own and again inside standingTN; SR3 p.125: +2',
    impl: (_v, { driver }) => ({ tn: 5 + (driver.flags?.The2ndChumming3e?.stunTurns ? 4 : 0), parts: [] }),
  },
  {
    id: 'rigger-dodges-at-four', suite: 'combat-remainder', ...RIG_M, method: 'vehicleDodge',
    was: 'a vehicle dodge at the personal TN 4; SR3 p.149: the Handling',
    impl: () => ({ tn: 4, parts: [] }),
  },
  {
    id: 'rigger-dodge-ignores-driving-skill', suite: 'combat-remainder', ...RIG_M, method: 'vehicleTestCap',
    was: 'unlimited Control Pool on a dodge or soak; SR3 p.149: up to Driving Skill',
    impl: available => Number(available) || 0,
  },
  {
    id:     'centering-bonus-on-a-failed-test',
    suite:  'metamagic',
    ...CENTERING, method: 'successBonus',
    was:    'adding Centering successes to a test that rolled none (MitS p.73)',
    impl:   c => Math.floor(Math.max(0, c) / 2),
  },
  {
    id:     'centering-takes-the-base-tn',
    suite:  'metamagic',
    ...CENTERING, method: 'penaltyReduction',
    was:    'Centering against penalties lowering the base TN (MitS p.73: modifiers only)',
    impl:   c => Math.floor(Math.max(0, c) / 2),
  },
  {
    id:     'centering-penalty-ignores-grade',
    suite:  'metamagic',
    ...CENTERING, method: 'penaltyTN',
    was:    'the Centering test against penalties not subtracting the grade (MitS p.73)',
    impl:   tn => Math.max(2, tn),
  },
  {
    id:     'shielding-one-cap-for-all',
    suite:  'metamagic',
    ...SHIELDING, method: 'onSubject',
    was:    'one grade cap across stacked shielders (ruled per initiate, TODO 379)',
    impl:   l => ({ dice: l.reduce((n, s) => n + s.dice, 0), tn: Math.min(l.reduce((n, s) => n + s.dice, 0), Math.max(0, ...l.map(s => s.grade))) }),
  },
  {
    id:     'reflect-on-a-tie',
    suite:  'metamagic',
    ...REFLECTING, method: 'outcome',
    was:    'a tie rebounding (MitS p.78: the successes must exceed the caster\'s)',
    impl:   (a, b) => ({ rebound: a >= b, net: Math.max(0, a - b), left: Math.max(0, b - a) }),
  },
  {
    id:     'quickening-pays-any-karma',
    suite:  'metamagic',
    ...QUICKENING, method: 'clampKarma',
    was:    'no ceiling on quickening Karma (ruled twice the Force, TODO 379)',
    impl:   (f, k) => Math.max(f, k),
  },
  {
    id:     'adept-geas-discount-per-level',
    suite:  'adept-geasa',
    ...ADEPTGEASA, method: 'geasedCost',
    was:    "rounding each level's discount or to the nearest quarter, not the total up (MitS p.33: 1.125 is 1.25)",
    impl:   t => Math.max(0.25, Math.floor(Number(t) * 0.75 * 4) / 4),
  },
  {
    id:     'adept-geas-loss-discounted',
    suite:  'adept-geasa',
    ...ADEPTGEASA, method: 'powerCost',
    was:    'a lost-Magic or ordeal geas discounting the power; MitS pp.33, 60: only a voluntary geas does',
    impl:   (system = {}, geasa = []) => { const total = (Number(system.powerCost) || 0) * (system.hasLevels ? (Number(system.level) || 1) : 1); return geasa.some(g => g.id === system.geasId) ? Math.max(0.25, Math.ceil(total * 3 - 1e-9) / 4) : total; },
  },
  {
    id:     'adept-geas-breaks-all',
    suite:  'adept-geasa',
    ...ADEPTGEASA, method: 'powerOff',
    was:    "one broken geas shutting off every geased power, the magician's rule; MitS p.33: only its own",
    impl:   (system = {}, geasa = []) => !!system?.geasId && geasa.some(g => g.broken),
  },
  {
    id:     'adept-geas-voluntary-adds-magic',
    suite:  'adept-geasa',
    ...ADEPTGEASA, method: 'magicBonus',
    was:    'a voluntary geas counted as a lost Magic point; MitS p.31: geasa never add Magic',
    impl:   (geasa, base) => (Number(base) > 0 ? (geasa ?? []).filter(g => !g.broken).length : 0),
  },
  {
    id:     'adept-geas-voluntary-shed',
    suite:  'adept-geasa',
    ...ADEPTGEASA, method: 'shed',
    was:    'initiation shedding a voluntary geas; MitS p.33: it cannot be removed',
    impl:   (geasa, id) => (geasa.some(g => g.id === id && g.source !== 'ordeal') ? geasa.filter(g => g.id !== id) : null),
  },
  {
    id:     'adept-geas-willpower-ignores-voluntary',
    suite:  'adept-geasa',
    ...ADEPTGEASA, method: 'held',
    was:    "voluntary geasa left out of the Willpower limit (the maintainer's ruling: every distinct geas counts)",
    impl:   (sys = {}) => (sys.geasa ?? []).length + (sys.powerGeasa ?? []).filter(g => g.source !== 'voluntary').length,
  },
  {
    id:     'magician-adept-gets-point-and-technique',
    suite:  'adept-geasa',
    ...INITIATION, method: 'powerPointsForgone',
    was:    'a magician adept getting both the Power Point and a technique; MitS p.24: one or the other',
    impl:   () => 0,
  },
  {
    id:     'spell-per-target-keyed-by-id',
    suite:  'spell-per-target',
    module: '../scripts/data/spell-per-target.mjs', klass: 'SpellPerTarget', method: 'key',
    was:    "a cast's per-target TNs keyed by actor id: an unlinked token's own TN was never found, and two copies shared one (SR3 p.182, TODO 395)",
    impl:   target => target.id,
  },

  // ── Orthodox cybercombat (TODO 388, SR3 pp.224-226) ──
  {
    id:     'ortho-cc-target-evades',
    suite:  'orthodox-cybercombat',
    ...ORTHOCC, method: 'resolve',
    was:    'the Orthodox IC attack was an evasion contest: a tie or fewer attack successes did nothing (SR3 p.226 stages by net successes)',
    impl:   ({ atkHits, resHits, level }) => {
      const net = atkHits - resHits;
      if (net <= 0) return { hit: atkHits > 0, damaged: false, level: null, stages: 0, boxes: 0 };
      const L = ['L', 'M', 'S', 'D'], out = L[Math.min(3, L.indexOf(level) + Math.floor(net / 2))];
      return { hit: true, damaged: true, level: out, stages: Math.floor(net / 2), boxes: { L: 1, M: 3, S: 6, D: 10 }[out] };
    },
  },
  {
    id:     'ortho-cc-armor-ignored',
    suite:  'orthodox-cybercombat',
    ...ORTHOCC, method: 'resistTN',
    was:    'the icon resisted against the full Power: the Armor utility reduces it (SR3 p.226)',
    impl:   ({ power }) => Math.max(2, power),
  },
  {
    id:     'ortho-cc-intruding-column',
    suite:  'orthodox-cybercombat',
    ...ORTHOCC, method: 'targetTN',
    was:    "the decker's attack on IC used the Intruding column; deployed IC is a Legitimate icon (SR3 p.224, p.226)",
    impl:   code => ({ Blue: 6, Green: 5, Orange: 4, Red: 3 })[code] ?? 4,
  },
  {
    id:     'ambidex-ignored',
    suite:  'two-weapon', ...TWOW, method: 'secondFirearmTN',
    was:    'Ambidexterity did nothing: every gun of a pair stayed +2 (CC p.96, TODO 375)',
    impl:   () => 2,
  },
  {
    id:     'ambidex-lead-gun-first',
    suite:  'two-weapon', ...TWOW, method: 'secondFirearmTN',
    was:    'the reductions cleared the first gun before the second; the maintainer ruled they alternate (TODO 375)',
    impl:   (points, ordinal = 0) => Math.max(0, 2 - Math.max(0, Math.min(2, Math.floor((Number(points) || 0) / 2) - (ordinal ? 2 : 0)))),
  },
  {
    id:     'ambidex-no-skill-too-early',
    suite:  'two-weapon', ...TWOW, method: 'noOffHandSkillNeeded',
    was:    'only Ambidexterity 6 or 8 does without the Off-Hand skill (CC p.96)',
    impl:   (points) => (Number(points) || 0) >= 2,
  },
  {
    id:     'two-weapon-full-off-skill',
    suite:  'two-weapon', ...TWOW, method: 'offHandDice',
    was:    'the off hand adds HALF its skill, not all of it (CC p.96)',
    impl:   ({ offSkill = 0 } = {}) => ({ dice: offSkill || 0, tnMod: 0, noPool: false, source: 'offhand' }),
  },
  {
    id:     'two-weapon-default-free',
    suite:  'two-weapon', ...TWOW, method: 'offHandDice',
    was:    'without an Off-Hand skill the test is at +4 TN with no Combat Pool (CC p.96)',
    impl:   ({ offSkill = null, quickness = 0 } = {}) => ({ dice: Math.floor((offSkill || quickness) / 2), tnMod: 0, noPool: false, source: offSkill ? 'offhand' : 'quickness' }),
  },
  {
    id:     'two-weapon-pool-uncapped',
    suite:  'two-weapon', ...TWOW, method: 'applyOffHand',
    was:    'Combat Pool stayed capped by nothing; the primary skill rating caps it (CC p.96)',
    impl:   (info, off) => ({ ...info, skillDice: info.skillDice + off.dice, defaultTnMod: off.tnMod }),
  },
  {
    id:     'two-weapon-any-secondary',
    suite:  'two-weapon', ...TWOW, method: 'isSecondaryListed',
    was:    'only the Secondary column may go in the off hand (CC p.96)',
    impl:   () => true,
  },
  {
    id:     'two-weapon-off-skill-is-weapon-skill',
    suite:  'two-weapon', ...TWOW, method: 'isOffHandSkill',
    was:    '"Off-Hand Clubs" includes "Clubs", so a weapon rolled the Off-Hand skill as its own (TODO 375)',
    impl:   () => false,
  },
  {
    id:     'two-weapon-and-matched-blades',
    suite:  'two-weapon', ...TWOW, method: 'bladePair',
    was:    'off-hand dice and the matched-blade Power together; the maintainer ruled one or the other (TODO 375)',
    impl:   ({ offered = false, ticked = false } = {}) => !!offered && !!ticked,
  },
  {
    id:     'two-guns-keep-magnification',
    suite:  'two-weapon', ...TWOW, method: 'withdrawsMagnification',
    was:    'two guns still shifted the range band; CC p.94 gives them nothing from imaging systems',
    impl:   () => false,
  },
  {
    id:     'two-weapon-unarmed-partner',
    suite:  'two-weapon', ...TWOW, method: 'secondaries',
    was:    'bare fists, a horn or a stored implant was offered as the off-hand weapon (TODO 375)',
    impl:   (items, primary) => [...items].filter(i => i.id !== primary.id).map(i => ({ id: i.id, name: i.name, listed: true })),
  },
  {
    id:     'two-weapon-full-auto-never-pairs',
    suite:  'two-weapon', ...HANDSR, method: 'pairModes',
    was:    'full auto could not be paired; CC p.94 lets two full-auto guns fire as one Complex Action (TODO 375)',
    impl:   (mode, partnerModes) => (mode === 'FA' ? [] : partnerModes.filter(m => m !== 'FA')),
  },
  {
    id:     'learning-complement-without-success',
    suite:  'spell-learning',
    module: '../scripts/data/spell-learning.mjs', klass: 'SpellLearning', method: 'complementary',
    was:    'Magic Background successes counting when the Sorcery Test scored none (p.97; TODO 382)',
    impl:   (s, extra) => (Number(s) || 0) + Math.floor((Number(extra) || 0) / 2),
  },
  {
    id:     'learning-place-takes-conjuring-library',
    suite:  'spell-learning',
    module: '../scripts/data/spell-learning.mjs', klass: 'SpellLearning', method: 'placeCheck',
    was:    'any library counting, the Conjuring one included, for learning a spell (p.180; TODO 382)',
    impl:   (items, tradition, force) => {
      const best = Math.max(0, ...(items ?? []).map(x => Number(x.rating) || 0));
      return { ok: best >= force, best, need: force, text: '' };
    },
  },
  {
    id:     'spell-points-forget-foci-and-spirits',
    suite:  'spell-learning',
    module: '../scripts/data/spell-learning.mjs', klass: 'SpellPoints', method: 'tally',
    was:    'the creation tally counting spells only (pp.54-60; TODO 382)',
    impl:   ({ spells = [] } = {}) => {
      const spent = spells.reduce((t, x) => t + x.force - (x.limitOff ?? 0), 0);
      return { spells: spent, foci: 0, spirits: 0, spent, total: 25, warnings: [] };
    },
  },
  {
    id:     'set-aside-successes-still-count',
    suite:  'spell-learning',
    module: '../scripts/data/permanent-spell.mjs', klass: 'PermanentSpell', method: 'effectHits',
    was:    'successes put on time still counting toward the effect (p.178; TODO 382)',
    impl:   hits => Number(hits) || 0,
  },
  {
    id:     'permanent-time-rounds-down',
    suite:  'spell-learning',
    module: '../scripts/data/sustaining.mjs', klass: 'SpellDuration', method: 'permanentTurns',
    was:    'the spell explanation rounding a part turn down while Healing rounded it up (maintainer ruling, TODO 382)',
    impl:   (level, { successesOnTime = 0 } = {}) => Math.max(1, Math.floor(({ L: 5, M: 10, S: 15, D: 20 })[level] / Math.max(1, successesOnTime || 1))),
  },

  {
    id:     'johnson-stubs-edited-removed', suite: 'johnson-stubs',
    module: '../scripts/data/johnson-stubs.mjs', klass: 'JohnsonStubs', method: 'untouched',
    was:    'a compound stub matched by name and type alone would delete one a GM had priced, described, worn or re-pictured (TODO 326)',
    impl:   (item, want) => item?.name === want.name && item.type === (want.type ?? 'gear'),
  },
  {
    id:     'johnson-stubs-grade-overwritten', suite: 'johnson-stubs',
    module: '../scripts/data/johnson-stubs.mjs', klass: 'JohnsonStubs', method: 'initiation',
    was:    'the metamagic stub wrote its Initiate Grade and techniques over ones already on the sheet (TODO 326)',
    impl:   (actor, fix) => ({ update: { 'system.initiateGrade': fix.grade,
      'system.metamagic': fix.techniques.map(t => ({ key: t.key, grade: 0, via: '', area: t.area ?? '' })) } }),
  },
  {
    id:     'johnson-stubs-magic-overwritten', suite: 'johnson-stubs',
    module: '../scripts/data/johnson-stubs.mjs', klass: 'JohnsonStubs', method: 'magicUpdate',
    was:    'the printed Magic Type, tradition and totem written over ones a GM had already chosen (TODO 326)',
    impl:   (_actor, magic) => (magic ? Object.fromEntries(Object.entries(magic).map(([k, v]) => [`system.${k}`, v])) : null),
  },
  {
    id:     'johnson-stubs-essence-summed', suite: 'johnson-stubs',
    module: '../scripts/data/johnson-stubs.mjs', klass: 'JohnsonStubs', method: 'essenceRecorded',
    was:    'the Trid Pirate cyberware swapped on a copy with no recorded Essence, moving the summed figure (LBB p.42)',
    impl:   () => true,
  },
  {
    id:     'johnson-stubs-second-cyberarm', suite: 'johnson-stubs',
    module: '../scripts/data/johnson-stubs.mjs', klass: 'JohnsonStubs', method: 'has',
    was:    'a cyberarm added beside the one a GM had already fitted (LBB p.42)',
    impl:   (list, name) => list.some(i => i.name === name),
  },
  {
    id:     'johnson-stubs-regraded-implant', suite: 'johnson-stubs',
    module: '../scripts/data/johnson-stubs.mjs', klass: 'JohnsonStubs', method: 'stockImplant',
    was:    'cyberears a GM had regraded, stressed or filled with mods were deleted (LBB p.42)',
    impl:   () => true,
  },
  {
    id:     'johnson-stubs-half-suit', suite: 'johnson-stubs',
    module: '../scripts/data/johnson-stubs.mjs', klass: 'JohnsonStubs', method: 'complete',
    was:    'splitting removed the untouched half of a suit a GM had edited (TODO 326)',
    impl:   found => found.some(Boolean),
  },
  {
    id:     'johnson-stubs-equipped-removed', suite: 'johnson-stubs',
    module: '../scripts/data/johnson-stubs.mjs', klass: 'JohnsonStubs', method: 'equippedId',
    was:    'a suit worn through the old equippedArmor field was deleted (TODO 326)',
    impl:   () => null,
  },
  {
    id:     'johnson-stubs-half-run-stranded', suite: 'johnson-stubs',
    module: '../scripts/data/johnson-stubs.mjs', klass: 'JohnsonStubs', method: 'recorded',
    was:    'a grade already written by a failed run left its stub behind for ever (TODO 326)',
    impl:   () => false,
  },
  {
    id:     'johnson-stubs-removes-without-replacement', suite: 'johnson-stubs',
    module: '../scripts/data/johnson-stubs.mjs', klass: 'JohnsonStubs', method: 'copies',
    was:    'the migration removed stubs although the pack lacked a replacement (TODO 326)',
    impl:   (src, names) => [...(src?.items ?? [])].filter(i => names.includes(i.name)),
  },
  {
    id:     'johnson-stubs-ungated', suite: 'johnson-stubs',
    module: '../scripts/data/johnson-stubs.mjs', klass: 'JohnsonStubs', method: 'entryFor',
    was:    'a player character sharing a contact’s name would be rewritten (TODO 326)',
    impl:   function (actor) { return STUBS_FOR_MUTANT.find(c => c.contact === actor?.name) ?? STUBS_FOR_MUTANT.find(c => String(actor?._stats?.compendiumSource ?? '').endsWith(c.id)) ?? null; },
  },
  {
    id:     'johnson-stubs-note-overwrites', suite: 'johnson-stubs',
    module: '../scripts/data/johnson-stubs.mjs', klass: 'JohnsonStubs', method: 'noteStub',
    was:    'the category note was written over a GM’s own text (TODO 326)',
    impl:   (list, name) => list.find(i => i.name === name),
  },
  {
    id:     'johnson-stubs-record-only-unnamed', suite: 'johnson-stubs',
    source: { file: 'scripts/SR3EInitiation.js', to: "?.book ?? 'MitS'} p.", from: "?.page && 'MitS'} p." },
    was:    'Psychometry’s chip cited Magic in the Shadows (TODO 326)',
  },
  {
    id:     'patch-johnson-stats-check-churns', suite: 'pack-churn',
    source: { file: 'tools/patch-johnson-stats.mjs', to: 'ClassicLevel(copy ? copy.dir : PACK,', from: 'ClassicLevel(PACK,' },
    was:    '--check opened the checkout’s own contacts pack and rewrote its log and MANIFEST (TODO 295)',
  },

  {
    id:     'johnson-grade-overwrites-gm',
    suite:  'johnson-grades',
    module: '../scripts/data/johnson-grades.mjs', klass: 'JohnsonGrades', method: 'plan',
    was:    'the contacts pack shipped alphaware as Standard (TODO 294); a regrade matched by item name alone would '
          + 'overwrite a GM’s own grade or price',
    impl:   function (entry, items) {
      if (!entry) return [];
      return (items ?? []).filter(i => entry.items.some(r => r[0] === i.name))
        .map(i => ({ _id: i.id ?? i._id, 'system.grade': entry.grade }));
    },
  },

  {
    id:     'level-change-keeps-only-the-mod-note',
    suite:  'mod-ratings',
    module: '../scripts/data/mod-descriptions.mjs', klass: 'ModDescriptions', method: 'keepNote',
    was:    'picking a level kept only the sr3e-mod-note, so a gear or ware item lost its "At the table" note (TODO 353)',
    impl:   (oldDesc, newDesc) => {
      const m = /<div class="sr3e-mod-note">[\s\S]*?<\/div>/.exec(String(oldDesc ?? ''));
      return !m ? newDesc : (newDesc ? `${newDesc}\n${m[0]}` : m[0]);
    },
  },

  {
    id:     'karma-pool-excess-names-a-burned-pool',
    suite:  'karma',
    ...ACTOR, method: 'karmaPoolExcess',
    was:    'any Pool differing from the career total named, so a burned point was offered back (TODO 217, SR3 p.246)',
    impl:   (sys) => {
      const total = Number(sys?.totalKarma) || 0;
      const expected = 1 + Math.floor(total / (sys?.metatype === 'human' ? 10 : 20));
      return sys?.karmaPool !== expected ? { pool: sys.karmaPool, expected, total } : null;
    },
  },
  {
    id:     'award-undo-keeps-the-recorded-split',
    suite:  'karma',
    module: '../scripts/data/ledger.mjs', klass: 'Ledger', method: 'awardPlan',
    was:    'undoing an older award took back its recorded split, leaving a Pool point the next award granted again (TODO 217)',
    impl:   (e, sys) => {
      const a = e.revert.award ?? {};
      return ['karma', 'totalKarma', 'karmaPool'].filter(k => Number(a[k]) > 0)
        .map(key => ({ key, from: sys[key], to: sys[key] - a[key], delta: -a[key] }));
    },
  },

  /* ── Foci as items · SR3 pp.189-191 (TODO 369) ───────────────────────────────────────────────── */
  {
    id:     'typed-power-focus-ignored-for-foci',
    suite:  'foci',
    ...FOCI, method: 'powerFocusFor',
    was:    'a typed power-focus number did not override the bonded foci, or the foci never fed it (MitS p.24, TODO 418)',
    impl:   (typed, foci) => (foci ?? []).filter(f => f?.kind === 'power').reduce((s, f) => s + (f.force | 0), 0),
  },
  {
    id:     'foci-idle-focus-adds-dice',
    suite:  'foci',
    ...FOCI, method: 'working',
    was:    'a focus that was not bonded or not activated still added its dice; SR3 p.189-190: bonded, then activated',
    impl:   f => !!f,
  },
  {
    id:     'foci-specific-covers-any-spell',
    suite:  'foci',
    ...FOCI, method: 'spellMatches',
    was:    'a Specific Spell Focus that helped every spell; p.190: one spell chosen at purchase',
    impl:   () => true,
  },
  {
    id:     'foci-category-covers-any-category',
    suite:  'foci',
    ...FOCI, method: 'categoryCovers',
    was:    'a Spell Category Focus that helped spells of any category; p.190: one category',
    impl:   () => true,
  },
  {
    id:     'foci-power-focus-counts-when-idle',
    suite:  'foci',
    ...FOCI, method: 'powerMagic',
    was:    'a power focus adding its Force to Magic while unbonded or switched off; p.190',
    impl:   foci => (foci ?? []).filter(f => f?.kind === 'power').reduce((s, f) => s + f.force, 0),
  },
  {
    id:     'foci-spirit-ceiling-ignores-power-focus',
    suite:  'foci',
    ...FOCI, method: 'maxSpiritForce',
    was:    'the spirit Force ceiling left at twice the bare Magic; p.190: a power focus raises Magic for it',
    impl:   magic => 2 * magic,
  },
  {
    id:     'foci-sustaining-holds-any-force',
    suite:  'foci',
    ...FOCI, method: 'sustainCheck',
    was:    'a sustaining focus holding a spell above its own Force; p.190: its Force or lower',
    impl:   () => ({ ok: true, focus: null, reasons: [] }),
  },
  {
    id:     'foci-expendable-refreshes',
    suite:  'foci',
    ...FOCI, method: 'toRefresh',
    was:    'an expendable focus whose dice came back next turn; p.190: used once, the focus is consumed',
    impl:   foci => (foci ?? []).filter(f => f && f.spent > 0).map(f => f.id),
  },
  {
    id:     'foci-weapon-price-forgets-reach',
    suite:  'foci',
    ...FOCI, method: 'price',
    was:    'a weapon focus priced without its Reach; p.305: [(Reach+1) × 100,000¥] + Force × 90,000¥',
    impl:   (kind, force) => ({ nuyen: 100000 + 90000 * force, avail: '8/72 hrs', index: 2, legality: force >= 3 ? `${8 - force}P-T` : 'Legal' }),
  },
  {
    id:     'foci-active-limit-ignores-intelligence',
    suite:  'foci',
    ...FOCI, method: 'activeLimit',
    was:    'the number of active foci not limited by Intelligence; p.190',
    impl:   () => 99,
  },

  /* ── Ritual sorcery · MitS pp.34-38 (TODO 369) ───────────────────────────────────────────────── */
  {
    id: 'ritual-team-limit-is-largest-sorcery', suite: 'ritual-sorcery', ...RITUAL, method: 'maxTeam',
    was: 'the team size limited by the best Sorcery instead of the lowest; MitS p.34',
    impl: members => Math.max(0, ...(members ?? []).map(x => x.sorcery)),
  },
  {
    id: 'ritual-spotter-adds-dice', suite: 'ritual-sorcery', ...RITUAL, method: 'memberDice',
    was: 'the spotter feeding the Ritual Pool; MitS p.37: the spotter does not contribute',
    impl: m => (m?.sorcery ?? 0) + (m?.spec ? 2 : 0),
  },
  {
    id: 'ritual-leaver-keeps-the-dice', suite: 'ritual-sorcery', ...RITUAL, method: 'lose',
    was: 'a member leaving without the pool losing their Sorcery; MitS p.36-37',
    impl: pool => ({ pool, aborted: false }),
  },
  {
    id: 'ritual-elemental-allowed', suite: 'ritual-sorcery', ...RITUAL, method: 'allowed',
    was: 'elemental manipulation cast as a ritual; MitS p.34 excludes it',
    impl: () => true,
  },
  {
    id: 'ritual-sending-ignores-target-type', suite: 'ritual-sorcery', ...RITUAL, method: 'sendingTN',
    was: 'one Sending TN for every target; MitS p.37: places and people 6, objects and astral forms 8',
    impl: ({ fast = false, area = false } = {}) => 6 + (fast ? 2 : 0) + (area ? -1 : 0),
  },
  {
    id: 'ritual-link-ignores-barrier', suite: 'ritual-sorcery', ...RITUAL, method: 'linkTN',
    was: 'the Linking TN without the astral barrier, concealment and astrally-active modifiers; MitS p.37',
    impl: ({ location = 'unknown' } = {}) => ({ county: 5, province: 7, continent: 9, unknown: 11 })[location],
  },
  {
    id: 'ritual-time-not-rounded-up', suite: 'ritual-sorcery', ...RITUAL, method: 'hours',
    was: 'Force hours ÷ successes rounded down, or a time invented for no successes; MitS p.37',
    impl: (force, s) => Math.max(1, Math.floor(force / Math.max(1, s))),
  },
  {
    id: 'ritual-materials-one-price', suite: 'ritual-sorcery', ...RITUAL, method: 'materials',
    was: 'ritual materials priced alike for every category; MitS p.169: 100¥ to 1,000¥ per Force',
    impl: (c, force) => ({ nuyen: 500 * force, perForce: 500, avail: '3/24 hrs', legality: 'Legal' }),
  },
  {
    id: 'ritual-radius-is-the-casters-magic', suite: 'ritual-sorcery', ...RITUAL, method: 'radius',
    was: 'the area radius read off someone other than the leader’s Magic; MitS p.38',
    impl: () => 1,
  },
  {
    id: 'ritual-focus-adds-each-stage', suite: 'ritual-sorcery', ...RITUAL, method: 'focusOnce',
    was: 'a focus adding its dice at every stage; MitS p.36: only once over the ritual',
    impl: (used, force) => force,
  },

  /* ── Conjuring extras · SR3 pp.166-167, 184-188 (TODO 369) ───────────────────────────────────── */
  {
    id: 'sheet-edit-saved-twice-at-once', suite: 'astral-domains',
    was: 'one edit on the character sheet was saved by the field and by the form at the same moment, so changing the domain posted two cards (2026-12-23)',
    source: { file: 'scripts/sheets/SR3EActorSheet.js', to: 'try { await saving; }', from: 'try { void saving; }' },
  },
  {
    id: 'failed-cast-hides-its-tn', suite: 'elemental-spells',
    was: 'a failed cast gave its TN without the reasons (running +4, the GM\'s modifier); only a successful one showed them (2026-12-23)',
    source: { file: 'scripts/documents/SR3EActor.js', to: '0 successes vs TN ${tn}${tnWhy} — spell fails', from: '0 successes — spell fails' },
  },
  {
    id: 'ward-placed-by-detonating', suite: 'astral-object',
    was: 'placing a ward told the player to aim a blast and "left-click to detonate" (2026-12-23)',
    source: { file: 'scripts/documents/SR3EWard.js', to: "`Click where the ward's centre goes", from: "`Aim the blast — left-click to detonate" },
  },
  {
    id: 'conjurer-sheet-keeps-old-services', suite: 'conjuring-extras',
    was: 'a Remote Service, a call or a stand-by left the conjurer\'s open sheet showing the old services: only the spirit had changed (2026-12-23)',
    source: { file: 'scripts/sheets/SR3EActorSheet.js', to: "['createActor', 'updateActor', 'deleteActor'].map(hook => [hook, Hooks.on(hook, redraw)])", from: "[]" },
  },
  {
    id: 'triggered-ic-starts-at-pass-one', suite: 'initiative',
    module: '../scripts/documents/SR3ECombat.js', klass: 'SR3ECombat', proto: true, method: 'buildRoundQueue',
    was: 'IC triggered in pass 2 was queued from pass 1, already over, so it lost its turn (MDF p.23)',
    impl: function () {
      const sr3 = game.settings.get('The2ndChumming3e', 'initiativeMode') === 'sr3', live = this.combatants.contents.filter(c => !c.isDefeated);
      const rank = new Map(live.map(c => [c.id, c.flags?.The2ndChumming3e?.tieBreak ?? 0])), out = [];
      for (const c of live) for (let s = Number(c.initiative) || 0, p = 1; s > 0; s -= 10, p++) out.push({ id: c.id, score: s, pass: p });
      return out.sort((a, b) => (sr3 ? a.pass - b.pass : 0) || (b.score - a.score) || (rank.get(a.id) - rank.get(b.id)) || (a.id > b.id ? 1 : -1));
    },
  },
  {
    id: 'shielding-counts-token-twice', suite: 'actor-ref',
    was: 'dice declared on a sidebar NPC counted again on its unlinked token: Shielding raised the TN by double (MitS p.79; found in play 2026-12-24)',
    source: { file: 'scripts/documents/SR3EActor.js', to: 'const all = holders((game.actors', from: 'const all = both((game.actors' },
  },
  {
    id: 'cast-card-hides-bonus-dice', suite: 'conjuring-extras',
    was: 'the cast card rolled focus and elemental dice without saying where they came from (found in play 2026-12-23)',
    source: { file: 'scripts/documents/SR3EItem.js', to: "${helped.length ? ` + ${helped.join(', ')}` : ''}", from: '' },
  },
  {
    id: 'conjuring-aid-force-refills', suite: 'conjuring-extras', ...CONJEX, method: 'forceNow',
    was: 'an elemental that had given Aid Sorcery dice was at full Force again for its next service (SR3 p.187; found in play 2026-12-23)',
    impl: force => force,
  },
  {
    id: 'conjuring-aid-sorcery-is-free', suite: 'conjuring-extras', ...CONJEX, method: 'aidSpend',
    was: 'Aid Sorcery dice that did not cost the elemental Force; SR3 p.187: each die reduces its Force by one',
    impl: (force, dice) => ({ dice: Math.min(dice, force), left: force, vanished: false }),
  },
  {
    id: 'conjuring-aid-covers-health', suite: 'conjuring-extras', ...CONJEX, method: 'aids',
    was: 'an elemental aiding every spell category; SR3 p.187: one category each, and none aids Health',
    impl: () => true,
  },
  {
    id: 'conjuring-aid-study-repeats', suite: 'conjuring-extras', ...CONJEX, method: 'aidStudyAllowed',
    was: 'the same spirit aiding the same spell twice; SR3 p.187: one spirit, one time',
    impl: () => true,
  },
  {
    id: 'conjuring-bound-sustaining-is-free', suite: 'conjuring-extras', ...CONJEX, method: 'boundForceAfter',
    was: 'a spirit bound to a spell that kept its Force; SR3 p.187: each day or part of one costs a permanent point',
    impl: force => force,
  },
  {
    id: 'conjuring-radius-forgets-times-ten', suite: 'conjuring-extras', ...CONJEX, method: 'radius',
    was: 'the control radius left unmultiplied; SR3 p.187: (Willpower + Charisma + Magic) × 10 m',
    impl: (w, c, m) => w + c + m,
  },
  {
    id: 'conjuring-idle-service-every-hour', suite: 'conjuring-extras', ...CONJEX, method: 'idleServices',
    was: 'a service used up for every hour present instead of every 24; SR3 p.186',
    impl: h => Math.floor(h),
  },
  {
    id: 'conjuring-bind-limit-is-magic', suite: 'conjuring-extras', ...CONJEX, method: 'bindLimit',
    was: 'the number of bound elementals read from the wrong Attribute; SR3 p.186: Charisma',
    impl: () => 3,
  },
  {
    id: 'conjuring-library-cost-linear', suite: 'conjuring-extras', ...CONJEX, method: 'libraryCost',
    was: 'a library priced at rating × 1,000¥ instead of rating²; SR3 p.167',
    impl: rating => rating * 1000,
  },
  {
    id: 'conjuring-materials-ignore-force', suite: 'conjuring-extras', ...CONJEX, method: 'materials',
    was: 'conjuring materials at a flat price; SR3 p.186, p.305: Force × 1,000¥',
    impl: () => ({ nuyen: 1000, avail: '1/24 hrs', usedUp: true }),
  },
  {
    id: 'conjuring-any-circle-will-do', suite: 'conjuring-extras', ...CONJEX, method: 'preparation',
    was: 'a summoning with no library or circle check; SR3 p.186: both rated at least the Force, the circle of the right kind',
    impl: () => ({ ok: true, library: 99, circle: 99, warn: [], materials: { nuyen: 0 }, hours: 0, source: '' }),
  },
  {
    id:     'magical-power-loss-skips-the-power',
    suite:  'magical-power',
    module: '../scripts/data/magical-power.mjs', klass: 'MagicalPower', method: 'loss',
    was:    'Magic loss left Magical Power alone and took the whole point off the other powers; MitS p.22: it comes off Magical Power first',
    impl:   (level, points = 1) => ({ level: Math.max(0, Number(level) || 0), taken: 0, spill: Number(points) || 0, lost: false }),
  },
  {
    id:     'magical-power-zero-is-not-lost',
    suite:  'magical-power',
    module: '../scripts/data/magical-power.mjs', klass: 'MagicalPower', method: 'loss',
    was:    'Magical Power reaching 0 not losing the Magical Skills for good (MitS p.22)',
    impl:   (level, points = 1) => {
      const have = Math.max(0, Math.trunc(Number(level) || 0)), want = Math.max(0, Math.trunc(Number(points) || 0));
      const taken = Math.min(have, want);
      return { level: have - taken, taken, spill: want - taken, lost: false };
    },
  },
  {
    id:     'magical-power-broken-geas-leaves-the-skills',
    suite:  'magical-power',
    module: '../scripts/data/magical-power.mjs', klass: 'MagicalPower', method: 'skillMagic',
    was:    'a broken geas on Magical Power only noted, the Magical Skills still running on its level (MitS p.24)',
    impl:   ({ level = 0, lost = false, focus = 0 } = {}) => (lost ? 0 : Math.max(0, Number(level) || 0) + Math.max(0, Number(focus) || 0)),
  },
  {
    id:     'magical-power-focus-ignored',
    suite:  'magical-power',
    module: '../scripts/data/magical-power.mjs', klass: 'MagicalPower', method: 'skillMagic',
    was:    "a power focus not adding to the magician adept's Magic for Magical Skills (MitS p.24)",
    impl:   ({ level = 0, off = false, lost = false } = {}) => (lost || off ? 0 : Math.max(0, Number(level) || 0)),
  },
  {
    id:     'geas-voluntary-can-be-given-up',
    suite:  'magical-power',
    module: '../scripts/data/geas-surrender.mjs', klass: 'GeasSurrender', method: 'canGiveUp',
    was:    'a voluntary (or ordeal) geas offered for giving up; MitS p.33: a voluntary geas can never be given up',
    impl:   g => !!g,
  },
  {
    id:     'geas-given-up-keeps-the-door-open',
    suite:  'magical-power',
    module: '../scripts/data/geas-surrender.mjs', klass: 'GeasSurrender', method: 'closed',
    was:    'giving up a geas not closing the door on another geas and initiating (MitS p.33)',
    impl:   () => false,
  },
  {
    id:     'geas-magician-gives-up-one',
    suite:  'magical-power',
    module: '../scripts/data/geas-surrender.mjs', klass: 'GeasSurrender', method: 'allAtOnce',
    was:    'a magician giving up only one geas; MitS p.33: a magician gives them all up at once',
    impl:   geasa => (Array.isArray(geasa) ? geasa : []).filter(g => (g.source ?? 'loss') === 'loss').slice(0, 1),
  },
  {
    id:     'adept-given-up-geas-keeps-its-powers',
    suite:  'magical-power',
    ...ADEPTGEASA, method: 'powerOff',
    was:    'powers under a geas the adept gave up still working; MitS p.33: they may no longer use them',
    impl:   (system = {}, geasa = []) => !!(geasa ?? []).find(g => g.id === system?.geasId)?.broken,
  },

  /* ── Foci in Spell Defense, Dispelling, banishing; the MitS foci; focus addiction (TODO 419) ──── */
  {
    id:     'foci-spell-defense-focus-ignores-pool-cap',
    suite:  'foci-defense',
    ...FOCI, method: 'eligible',
    was:    'a spell defense / shielding / centering focus giving its whole Force past the Spell Pool or Centering skill; MitS pp.44-45',
    impl:   (foci, test = {}) => {
      const usable = [], idle = [];
      for (const f of foci ?? []) {
        if (!FOCI_TESTS[f.kind]?.includes(test.kind) || !f.bonded || !f.active) continue;
        usable.push({ ...f, dice: Math.max(0, f.force - f.spent) });
      }
      return { usable, idle };
    },
  },
  {
    id:     'foci-specific-focus-helps-spell-defense',
    suite:  'foci-defense',
    ...FOCI, method: 'eligible',
    was:    'a specific spell focus adding dice to Spell Defense or Dispelling; SR3 p.190: it cannot',
    impl:   (foci, test = {}) => {
      const usable = (foci ?? []).filter(f => f.bonded && f.active && ['specific', 'category', 'power', 'spelldefense'].includes(f.kind)
        && ['defense', 'dispel'].includes(test.kind)).map(f => ({ ...f, dice: f.force }));
      return { usable, idle: [] };
    },
  },
  {
    id:     'foci-power-focus-helps-dispelling',
    suite:  'foci-defense',
    ...FOCI, method: 'eligible',
    was:    'a power focus adding dice to Dispelling; SR3 p.190: power foci dice are for Spell Defense, not Dispelling',
    impl:   (foci, test = {}) => {
      const usable = (foci ?? []).filter(f => f.bonded && f.active && f.kind === 'power' && ['defense', 'dispel'].includes(test.kind)).map(f => ({ ...f, dice: f.force }));
      return { usable, idle: [] };
    },
  },
  {
    id:     'focus-addiction-counts-idle-foci',
    suite:  'foci-defense',
    ...FOCI, method: 'addiction',
    was:    'focus addiction totalling every focus carried, not the active ones; MitS p.45: the total Force of the ACTIVE foci',
    impl:   (foci, magic) => { const total = (foci ?? []).reduce((s, f) => s + (f.force | 0), 0); return { total, limit: 2 * magic, over: total > 2 * magic, tn: Math.max(2, Math.floor(total / 2)) }; },
  },
  {
    id:     'focus-addiction-tn-is-full-force',
    suite:  'foci-defense',
    ...FOCI, method: 'addiction',
    was:    'the focus addiction Magic Test at the total Force instead of half of it (rounded down); MitS p.45',
    impl:   (foci, magic) => { const total = (foci ?? []).filter(f => f.bonded && f.active).reduce((s, f) => s + (f.force | 0), 0); return { total, limit: 2 * magic, over: total > 2 * magic, tn: Math.max(2, total) }; },
  },
  {
    id:     'focus-addiction-at-twice-magic-inclusive',
    suite:  'foci-defense',
    ...FOCI, method: 'addiction',
    was:    'the addiction test triggered AT twice Magic instead of above it; MitS p.45: "greater than twice his Magic"',
    impl:   (foci, magic) => { const total = (foci ?? []).filter(f => f.bonded && f.active).reduce((s, f) => s + (f.force | 0), 0); return { total, limit: 2 * magic, over: total >= 2 * magic, tn: Math.max(2, Math.floor(total / 2)) }; },
  },
  {
    id:     'spell-defense-focus-bonds-as-specific',
    suite:  'foci-defense',
    module: '../scripts/data/karma-uses.mjs', klass: 'GoodKarma', method: 'bondingCost',
    was:    'a spell defense focus bonded at the Specific Spell rate (1 × Force); MitS p.45: 3 × Force, shielding 4 ×',
    impl:   (key, force) => ({ spelldefense: 1, shielding: 1, centering: 1 })[key] * force || null,
  },

  /* ── A spell cast at a bonded focus (TODO 423) ─────────────────────────────────────────────── */
  {
    id:     'focus-struck-deadly-takes-one-force',
    suite:  'focus-target',
    ...FOCI, method: 'struck',
    was:    'a Deadly hit on a focus taking one Force instead of destroying the enchantment; SR3 p.176',
    impl:   (f, level) => ['L', 'M', 'S', 'D'].includes(level) ? { destroyed: false, loss: 1, newLoss: (f.loss | 0) + 1 } : { destroyed: false, loss: 0, newLoss: f.loss | 0 },
  },
  {
    id:     'focus-struck-light-destroys',
    suite:  'focus-target',
    ...FOCI, method: 'struck',
    was:    'a Light, Moderate or Serious hit destroying a focus; SR3 p.176: each of L, M, S takes one Force',
    impl:   (f, level) => level ? { destroyed: true, loss: f.force | 0, newLoss: f.force | 0 } : { destroyed: false, loss: 0, newLoss: f.loss | 0 },
  },
  {
    id:     'focus-force-loss-never-recovers',
    suite:  'focus-target',
    ...FOCI, method: 'toRecover',
    was:    'a hurt focus never getting its Force back; SR3 p.176: it recovers in one Combat Turn with no further damage',
    impl:   () => [],
  },
  {
    id:     'focus-force-recovers-the-same-turn',
    suite:  'focus-target',
    ...FOCI, method: 'toRecover',
    was:    'a focus recovering its Force in the very turn it was hit; SR3 p.176: after one Combat Turn untouched',
    impl:   (foci) => (foci ?? []).filter(f => f && f.loss > 0 && !f.destroyed).map(f => f.id),
  },
  {
    id:     'focus-hurt-resists-with-full-force',
    suite:  'focus-target',
    ...FOCI, method: 'currentForce',
    was:    'a focus hit earlier this turn still resisting with its full Force; SR3 p.176: each level reduces the Force by one',
    impl:   f => (!f || f.destroyed) ? 0 : (f.force | 0),
  },
  /* ── Stacked foci, weapon foci in astral combat, the controlling contest, projecting while jacked in (TODO 425, 426) ── */
  {
    id:     'stack-enchant-tn-sums-everything',
    suite:  'foci-stack',
    ...FSTACK, method: 'enchantTN',
    was:    'the stacked Enchanting TN taking every function\'s full base TN; MitS p.45: the highest, plus HALF the others, plus the average Force',
    impl:   list => { const ps = (list ?? []).filter(p => p.force > 0); const tn = { power: 8, category: 6, spirit: 6, spelldefense: 6, specific: 4 }; return ps.reduce((n, p) => n + tn[p.kind], 0) + Math.floor(ps.reduce((n, p) => n + p.force, 0) / ps.length); },
  },
  {
    id:     'stack-enchant-tn-total-force-not-average',
    suite:  'foci-stack',
    ...FSTACK, method: 'enchantTN',
    was:    'the TOTAL Force added to the Enchanting TN instead of the average (MitS p.45)',
    impl:   list => { const ps = (list ?? []).filter(p => p.force > 0); const tn = { power: 8, category: 6, spirit: 6, spelldefense: 6, specific: 4 }; const t = ps.map(p => tn[p.kind]); const top = Math.max(...t); return top + Math.floor((t.reduce((a, b) => a + b, 0) - top) / 2) + ps.reduce((n, p) => n + p.force, 0); },
  },
  {
    id:     'stack-formula-tn-is-highest',
    suite:  'foci-stack',
    ...FSTACK, method: 'formulaTN',
    was:    'a stacked formula\'s TN taken as the biggest Force; MitS p.44: the sum of the Force ratings',
    impl:   list => Math.max(0, ...(list ?? []).map(p => p.force | 0)),
  },
  {
    id:     'stack-design-days-longest-only',
    suite:  'foci-stack',
    ...FSTACK, method: 'designDays',
    was:    'a stacked focus taking only the longest base time; MitS p.44: the combined base times',
    impl:   list => Math.max(0, ...(list ?? []).filter(p => p.force > 0).map(p => ({ power: 60, category: 30, spirit: 30 })[p.kind] ?? 0)),
  },
  {
    id:     'stack-first-bonding-per-function',
    suite:  'foci-stack',
    ...FSTACK, method: 'firstBondingKarma',
    was:    'first bonding charged by the highest cost times only the first function\'s Force, not the total Force (MitS p.45)',
    impl:   list => { const ps = (list ?? []).filter(p => p.force > 0); const c = { power: 7, category: 5, spirit: 4 }; return ps.length ? Math.max(...ps.map(p => c[p.kind])) * ps[0].force : 0; },
  },
  {
    id:     'stack-works-with-one-function-bonded',
    suite:  'foci-stack',
    ...FOCI, method: 'readAll',
    was:    'a stacked focus working with one of its functions still unbonded; MitS p.45: it cannot be used until completely bonded',
    impl:   (item, { bonded = false } = {}) => {
      const first = { id: item.id, itemId: item.id, stack: 0, ownBonded: !!bonded, name: item.name, kind: item.system.focusKind, force: item.system.focusForce, target: '', bonded: !!bonded, active: !!item.system.focusActive, spent: 0, loss: 0, hurtAt: 0, destroyed: false };
      const extras = (item.system.focusStack ?? []).map((s, i) => ({ ...first, id: `${item.id}#${i + 1}`, stack: i + 1, kind: s.kind, force: s.force, ownBonded: !!s.bonded, bonded: !!s.bonded, spent: 0 }));
      return [first, ...extras];
    },
  },
  {
    id:     'stack-counts-each-purpose-as-an-active-focus',
    suite:  'foci-stack',
    ...FOCI, method: 'activeCount',
    was:    'a two-purpose focus counting twice against the Intelligence limit; it is one focus (SR3 p.190)',
    impl:   foci => (foci ?? []).filter(f => f?.active && f.kind !== 'weapon').length,
  },
  {
    id:     'weapon-focus-astral-die-per-force',
    suite:  'foci-stack',
    ...FOCI, method: 'weaponAstralDice',
    was:    'a weapon focus adding one die per point of Force in astral combat; SR3 p.176: one per 2 points, round down',
    impl:   force => Math.max(0, force | 0),
  },
  {
    id:     'weapon-focus-astral-die-rounds-up',
    suite:  'foci-stack',
    ...FOCI, method: 'weaponAstralDice',
    was:    'a weapon focus\'s astral dice rounded up; SR3 p.176: round down',
    impl:   force => Math.ceil(Math.max(0, force | 0) / 2),
  },
  {
    id:     'control-challenger-adds-charisma',
    suite:  'foci-stack',
    ...SCONTROL, method: 'pool',
    was:    'the challenger adding Charisma dice to the control contest; SR3 p.189: only the spirit\'s summoner does',
    impl:   ({ conjuring = 0, charisma = 0, focusDice = 0 } = {}) => conjuring + charisma + focusDice,
  },
  {
    id:     'control-controller-lacks-charisma',
    suite:  'foci-stack',
    ...SCONTROL, method: 'pool',
    was:    'the controller leaving Charisma out of the control contest; SR3 p.189: the summoner adds Charisma dice',
    impl:   ({ conjuring = 0, focusDice = 0 } = {}) => conjuring + focusDice,
  },
  {
    id:     'control-tie-takes-the-spirit',
    suite:  'foci-stack',
    ...SCONTROL, method: 'resolve',
    was:    'a challenger who only equals the controller taking the spirit; SR3 p.189: control changes only with MORE successes',
    impl:   ({ challenger = 0, controller = 0 } = {}, type = 'elemental') => challenger >= controller && challenger > 0
      ? { kind: 'taken', services: challenger - controller, challengerDrain: true, controllerDrain: true, fate: '' }
      : controller > challenger ? { kind: 'held', services: 0, challengerDrain: true, controllerDrain: false, fate: '' }
        : { kind: 'neither', services: 0, challengerDrain: true, controllerDrain: true, fate: type === 'elemental' ? 'uncontrolled' : 'vanishes' },
  },
  {
    id:     'control-services-not-net-successes',
    suite:  'foci-stack',
    ...SCONTROL, method: 'resolve',
    was:    'the new master getting a service per success instead of per NET success (SR3 p.189)',
    impl:   ({ challenger = 0, controller = 0 } = {}, type = 'elemental') => challenger > controller
      ? { kind: 'taken', services: challenger, challengerDrain: true, controllerDrain: true, fate: '' }
      : challenger === 0 && controller === 0 ? { kind: 'neither', services: 0, challengerDrain: true, controllerDrain: true, fate: type === 'elemental' ? 'uncontrolled' : 'vanishes' }
        : controller > challenger ? { kind: 'held', services: 0, challengerDrain: true, controllerDrain: false, fate: '' }
          : { kind: 'tie', services: 0, challengerDrain: false, controllerDrain: false, fate: '' },
  },
  {
    id:     'control-no-success-spirit-stays-bound',
    suite:  'foci-stack',
    ...SCONTROL, method: 'resolve',
    was:    'a contest nobody wins leaving the spirit controlled; SR3 p.189: an elemental is uncontrolled, a nature spirit vanishes',
    impl:   ({ challenger = 0, controller = 0 } = {}) => challenger === 0 && controller === 0
      ? { kind: 'held', services: 0, challengerDrain: true, controllerDrain: true, fate: '' }
      : controller > challenger ? { kind: 'held', services: 0, challengerDrain: true, controllerDrain: false, fate: '' }
        : challenger > controller ? { kind: 'taken', services: challenger - controller, challengerDrain: true, controllerDrain: true, fate: '' }
          : { kind: 'tie', services: 0, challengerDrain: false, controllerDrain: false, fate: '' },
  },
  {
    id:     'jacked-projection-ar-counts',
    suite:  'rigger-projection',
    ...RIGPROJ, method: 'deckerJacked',
    was:    'AR or a terminal counted as jacked in; MitS p.31 means a datajack\'s immersion (VR)',
    impl:   mode => !!String(mode ?? ''),
  },
  {
    id:     'jacked-projection-offered-on-return',
    suite:  'rigger-projection',
    ...RIGPROJ, method: 'situation',
    was:    'the Willpower (10) Test offered when a jacked-in projector RETURNS to the body, not only when going astral',
    impl:   ({ matrixUserMode = '', riggedVehicles = [] } = {}) => (/^VR/i.test(matrixUserMode) || riggedVehicles.length) ? { decking: /^VR/i.test(matrixUserMode), rigging: riggedVehicles.length > 0, vehicles: riggedVehicles } : null,
  },
  {
    id:     'jacked-projection-decker-loses-interface',
    suite:  'rigger-projection',
    ...RIGPROJ, method: 'losesInterface',
    was:    'a decker (no rigger interface) told they lose control of one; MitS p.31 says it of a rigger',
    impl:   (_sit, successes) => (successes | 0) >= 1,
  },
  {
    id:     'jacked-projection-interface-kept',
    suite:  'rigger-projection',
    ...RIGPROJ, method: 'losesInterface',
    was:    'a rigger who projects keeping control of the vehicle interface; MitS p.31: he loses it',
    impl:   () => false,
  },

  {
    id:     'weapon-focus-adds-force-when-inactive',
    suite:  'foci-stack',
    ...FOCI, method: 'weaponSkillDice',
    was:    'a weapon focus adding its Force to the combat skill while it is not active; SR3 p.191: an ACTIVE weapon focus',
    impl:   system => (system?.isFocus) ? Math.max(0, system.focusForce | 0) : 0,
  },
  {
    id:     'weapon-focus-adds-nothing',
    suite:  'foci-stack',
    ...FOCI, method: 'weaponSkillDice',
    was:    'a weapon focus never adding its Force to the combat skill (SR3 p.191)',
    impl:   () => 0,
  },
  {
    id:     'jacked-rigger-no-sensor-warning',
    suite:  'rigger-projection',
    ...RIGPROJ, method: 'interfaceWarning',
    was:    'a jacked-in rigger casting or assensing with no word that the interface blocks it (MitS p.31)',
    impl:   () => '',
  },
  {
    id:     'stack-resists-with-lowest-force',
    suite:  'foci-stack',
    ...FOCI, method: 'highestForce',
    was:    'a stacked focus resisting a spell with its weakest purpose; the maintainer ruled its HIGHEST Force (TODO 427)',
    impl:   facets => Math.min(...(facets ?? []).map(f => f.force | 0)),
  },
  {
    id:     'stack-resists-with-primary-force',
    suite:  'foci-stack',
    ...FOCI, method: 'resistForce',
    was:    'a stacked focus resisting with the primary purpose\'s own Force instead of its highest (TODO 427)',
    impl:   f => (!f || f.destroyed) ? 0 : Math.max(0, (f.force | 0) - Math.max(0, f.loss | 0)),
  },
  {
    id:     'astral-attack-ignores-weapon-focus',
    suite:  'foci-stack',
    ...ASTROBJ, method: 'attackDice',
    was:    'an astral-object attack ignoring a weapon focus\'s dice; SR3 p.176: +1 die to Charisma per 2 Force',
    impl:   ({ charisma = 0, spiritForce = 0 } = {}) => spiritForce > 0 ? spiritForce : Math.max(1, charisma),
  },
  {
    id:     'astral-attack-spirit-rolls-charisma',
    suite:  'foci-stack',
    ...ASTROBJ, method: 'attackDice',
    was:    'a spirit attacking an astral object with Charisma; SR3 p.176: its Force',
    impl:   ({ charisma = 0, weaponFocusForce = 0 } = {}) => Math.max(1, charisma + Math.floor(weaponFocusForce / 2)),
  },
  {
    id:     'astral-attack-loser-keeps-the-hit',
    suite:  'foci-stack',
    ...ASTROBJ, method: 'contest',
    was:    'the object losing Force on its OWN win; SR3 p.176: the loser\'s rating drops',
    impl:   ({ attacker = 0, object = 0, force = 0 } = {}) => attacker === object ? { winner: 'tie', net: 0, forceAfter: force, zero: false } : { winner: attacker > object ? 'attacker' : 'object', net: Math.abs(attacker - object), forceAfter: Math.max(0, force - Math.abs(attacker - object)), zero: force - Math.abs(attacker - object) <= 0 },
  },
  {
    id:     'astral-attack-tie-hurts',
    suite:  'foci-stack',
    ...ASTROBJ, method: 'contest',
    was:    'a tie reducing the object\'s Force; SR3 p.176: only the winner\'s net successes count',
    impl:   ({ attacker = 0, object = 0, force = 0 } = {}) => attacker >= object ? { winner: 'attacker', net: attacker - object, forceAfter: Math.max(0, force - (attacker - object) - 1), zero: false } : { winner: 'object', net: object - attacker, forceAfter: force, zero: false },
  },
  {
    id:     'astral-destroy-tn-not-doubled',
    suite:  'foci-stack',
    ...ASTROBJ, method: 'destroyTN',
    was:    'the destruction test at the original Force, not twice it (SR3 p.176)',
    impl:   f => Math.max(2, f | 0),
  },
  {
    id:     'astral-destroy-needs-two',
    suite:  'foci-stack',
    ...ASTROBJ, method: 'destroyed',
    was:    'the destruction test wanting more than one success; SR3 p.176: only one is necessary',
    impl:   s => (s | 0) >= 2,
  },
  {
    id:     'astral-focus-karma-pool-forgets-force',
    suite:  'foci-stack',
    ...ASTROBJ, method: 'focusKarmaPool',
    was:    'a focus\'s Karma Pool without the + Force (a Power Focus 3 is 5 + 3 = 8)',
    impl:   (b) => b | 0,
  },
  {
    id:     'focus-attack-not-cumulative',
    suite:  'foci-stack',
    ...FOCI, method: 'reduced',
    was:    'Force reductions on a focus replacing, not adding to, what it already lost; SR3 p.176: cumulative until it refreshes',
    impl:   (f, net) => { const top = f.stackMax ?? f.force; const n = Math.min(top, Math.max(0, net | 0)); return { loss: n, newLoss: n, zero: top - n <= 0 }; },
  },
  {
    id:     'focus-unbonded-is-targetable',
    suite:  'focus-target',
    ...FOCI, method: 'targetable',
    was:    'an unbonded focus offered as a spell target, with no bonder to defend it; SR3 p.176',
    impl:   f => !!f && !f.destroyed && f.force > 0,
  },

  /* ── TODO 420 / 421: ritual resistance and aid; conjuring in time · MitS pp.36-38, SR3 pp.186-187 ─────────────── */
  {
    id: 'ritual-resist-ignores-level', suite: 'ritual-sorcery', ...RITUAL, method: 'resistContext',
    was: 'a ritual combat spell staged at a fixed Level; the leader chooses it and Drain reads it',
    impl: ({ leaderRef, targetRefs = [], willingRefs = [], spell = {}, force = 1 } = {}) => ({ attackerActorId: leaderRef, targetActorIds: targetRefs, willingTargetIds: willingRefs, spellName: spell.name, force, isElemental: false, isCombatSpell: true, noDamage: false, damageBase: { power: force, level: 'M', isStun: false }, rawDamage: `${force}M`, ritualTeam: [] }),
  },
  {
    id: 'ritual-resist-stages-every-spell', suite: 'ritual-sorcery', ...RITUAL, method: 'resistContext',
    was: 'an Illusion spell given damage; only Combat spells stage damage (SR3 p.183)',
    impl: ({ leaderRef, targetRefs = [], spell = {}, force = 1, level = 'M' } = {}) => ({ attackerActorId: leaderRef, targetActorIds: targetRefs, willingTargetIds: [], force, isCombatSpell: false, noDamage: false, damageBase: { power: force, level, isStun: false }, rawDamage: `${force}${level}`, ritualTeam: [] }),
  },
  {
    id: 'ritual-aid-any-element', suite: 'ritual-sorcery', ...RITUAL, method: 'aidCandidates',
    was: 'an elemental aiding any category; SR3 p.187: one category each, none aids Health',
    impl: (h) => h ?? [],
  },
  {
    id: 'ritual-aid-is-free', suite: 'ritual-sorcery', ...RITUAL, method: 'aid',
    was: 'Aid Sorcery dice that cost the elemental nothing; each die takes a point of Force',
    impl: (c, n) => ({ dice: Math.min(n, c.force), left: c.force, vanished: false }),
  },
  {
    id: 'ritual-leader-cannot-fall', suite: 'ritual-sorcery', ...RITUAL, method: 'aborts',
    was: 'a ritual that goes on with its leader down or its spotter lost; MitS pp.36-37',
    impl: () => false,
  },
  {
    id: 'ritual-hold-more-dice-than-left', suite: 'ritual-sorcery', ...RITUAL, method: 'hold',
    was: 'a ritual hold using more dice than the pool has left',
    impl: (m, left, dice) => ({ dice, hours: m * dice, left: Math.max(0, left - dice) }),
  },
  {
    id: 'conjuring-ritual-test-at-once', suite: 'conjuring-calls', ...CONJCALL, method: 'ritual',
    was: 'the Conjuring Test made before the ritual hours have run; SR3 p.186: at the end',
    impl: ({ force }) => ({ hours: force, hoursLeft: 0, complete: true, testNow: true, fails: false, drain: true }),
  },
  {
    id: 'conjuring-interrupted-succeeds', suite: 'conjuring-calls', ...CONJCALL, method: 'ritual',
    was: 'an interrupted ritual that still rolls; SR3 p.186: it fails automatically',
    impl: ({ force, hoursDone = 0 }) => ({ hours: force, hoursLeft: Math.max(0, force - hoursDone), complete: hoursDone >= force, testNow: hoursDone >= force, fails: false, drain: true }),
  },
  {
    id: 'conjuring-interrupted-no-drain', suite: 'conjuring-calls', ...CONJCALL, method: 'ritual',
    was: 'an interrupted ritual with no Drain; SR3 p.186: the summoner must still resist it',
    impl: ({ force, interrupted }) => ({ hours: force, hoursLeft: force, complete: false, testNow: false, fails: !!interrupted, drain: !interrupted }),
  },
  {
    id: 'conjuring-call-is-simple', suite: 'conjuring-calls', ...CONJCALL, method: 'call',
    was: 'calling a bound elemental as a Simple Action; SR3 p.187: an Exclusive Complex Action',
    impl: () => ({ cost: 'simple', exclusive: false, action: 'callElemental', label: '', page: '' }),
  },
  {
    id: 'conjuring-mixed-elements-answer', suite: 'conjuring-calls', ...CONJCALL, method: 'callTogether',
    was: 'elementals of different elements answering one call; SR3 p.187: the same element only',
    impl: () => true,
  },
  {
    id: 'conjuring-idle-charged-twice', suite: 'conjuring-calls', ...CONJCALL, method: 'idleDue',
    was: 'idle services charged again for hours already paid',
    impl: (h) => Math.floor(h / 24),
  },
  {
    id: 'conjuring-idle-below-zero', suite: 'conjuring-calls', ...CONJCALL, method: 'afterIdle',
    was: 'services driven below 0 by the idle charge',
    impl: (s, d) => s - d,
  },
  {
    id: 'conjuring-standby-uncontrolled', suite: 'conjuring-calls', ...CONJCALL, method: 'uncontrolled',
    was: 'an elemental on stand-by made uncontrolled when its master falls; SR3 p.187: only one that is present',
    impl: ({ masterDown }) => !!masterDown,
  },
  {
    id: 'conjuring-uncontrolled-tn-wrong', suite: 'conjuring-calls', ...CONJCALL, method: 'uncontrolledTest',
    was: 'the uncontrolled test at the wrong target number; SR3 p.186: Force (6)',
    impl: (f) => ({ dice: f, tn: 4 }),
  },
  {
    id: 'conjuring-uncontrolled-always-flees', suite: 'conjuring-calls', ...CONJCALL, method: 'uncontrolledOutcome',
    was: 'a spirit that flees on no successes; SR3 p.186: it attacks, or rampages when its master is dead',
    impl: () => 'flees',
  },
  {
    id: 'conjuring-rampage-forgotten', suite: 'conjuring-calls', ...CONJCALL, method: 'uncontrolledOutcome',
    was: 'an elemental whose master is dead attacking the dead; SR3 p.186: it goes on a rampage',
    impl: (n) => (n >= 1 ? 'flees' : 'attacks'),
  },

  /* ── TODO 640 / 641 ──────────────────────────────────────────────────────────────────────────── */
  {
    id: 'ritual-adjust-ignores-tn', suite: 'ritual-sorcery', ...RITUAL, method: 'adjust',
    was: 'a totem modifier that moves dice but not the target number',
    impl: (tn, dice, { diceMod = 0 } = {}) => ({ tn, dice: Math.max(0, dice + diceMod) }),
  },
  {
    id: 'ritual-member-centers-for-successes', suite: 'ritual-sorcery', ...RITUAL, method: 'centersFor',
    was: 'a member centering for successes; MitS p.36: only the leader',
    impl: () => ['success', 'drain'],
  },
  {
    id: 'ritual-lodge-any-totem', suite: 'ritual-sorcery', ...RITUAL, method: 'lodgeWarning',
    was: 'a lodge of another totem passing without a word',
    impl: () => '',
  },
  {
    id: 'ritual-notice-needs-two', suite: 'ritual-sorcery', ...RITUAL, method: 'noticed',
    was: 'a sending noticed only on two successes; MitS p.37: a single success',
    impl: s => s >= 2,
  },
  {
    id: 'ritual-spotter-not-projecting', suite: 'ritual-sorcery', ...RITUAL, method: 'dualPlan',
    was: 'the spotter left dual-natured with the rest; MitS p.36: they project',
    impl: m => ({ dual: (m ?? []).map(x => x.ref), spotter: null }),
  },
  {
    id: 'ritual-dual-includes-leavers', suite: 'ritual-sorcery', ...RITUAL, method: 'dualPlan',
    was: 'members who left the ritual still set dual-natured',
    impl: m => ({ dual: (m ?? []).filter(x => !x.spotter).map(x => x.ref), spotter: (m ?? []).find(x => x.spotter)?.ref ?? null }),
  },
  {
    id: 'ritual-reflect-hits-leader-only', suite: 'ritual-sorcery', ...RITUAL, method: 'resistContext',
    was: 'a reflected ritual spell aimed at the leader alone; MitS p.36: the whole team',
    impl: ({ leaderRef, targetRefs = [], spell = {}, force = 1 }) => ({ attackerActorId: leaderRef, targetActorIds: targetRefs, willingTargetIds: [], force, isCombatSpell: false, noDamage: true, damageBase: { power: force, level: 'M', isStun: false }, rawDamage: `${force}M`, ritualTeam: [] }),
  },
  {
    id: 'conjuring-radius-ignores-remote', suite: 'conjuring-calls', ...CONJCALL, method: 'withinRadius',
    was: 'an elemental on a Remote Service pulled back inside the radius',
    impl: (d, r) => d <= r,
  },
  {
    id: 'conjuring-bound-loses-nothing-in-part-days', suite: 'conjuring-calls', ...CONJCALL, method: 'bound',
    was: 'a bound spirit that lost Force only for whole days; SR3 p.187: each day or part of one',
    impl: ({ force, days }) => ({ force: Math.max(0, force - Math.floor(days)), lost: Math.floor(days), consumed: force - Math.floor(days) <= 0, spellEnds: force - Math.floor(days) <= 0 }),
  },
  {
    id: 'conjuring-bound-never-consumed', suite: 'conjuring-calls', ...CONJCALL, method: 'bound',
    was: 'a bound spirit at Force 0 that goes on; SR3 p.187: it is consumed and the spell ends',
    impl: ({ force, days }) => ({ force: Math.max(0, force - Math.ceil(days)), lost: Math.ceil(days), consumed: false, spellEnds: false }),
  },
  {
    id: 'conjuring-nature-service-per-foe', suite: 'conjuring-calls', ...CONJCALL, method: 'natureCost',
    was: 'a nature spirit’s service costing nothing for a changed parameter',
    impl: () => 1,
  },
  {
    id: 'conjuring-nature-idle-service', suite: 'conjuring-calls', ...CONJCALL, method: 'idleApplies',
    was: 'a nature spirit losing a service every 24 hours; SR3 p.186: elementals only',
    impl: () => true,
  },
  {
    id: 'conjuring-no-charisma-limit', suite: 'conjuring-calls', ...CONJCALL, method: 'mustRelease',
    was: 'no release when Charisma elementals are already bound; SR3 p.186',
    impl: () => false,
  },

  /* ── Spell design and the thesis (MitS p.47-48, p.61 — TODO 399), totems on study (SR3 p.180 — TODO 401), the quest (MitS p.70 — TODO 400) ── */
  {
    id: 'design-base-time-flat', suite: 'spell-design', ...DESIGN, method: 'baseDays',
    was: 'every Drain Level took the same 18 days; MitS p.48: L 6, M 18, S 36, D 60',
    impl: () => 18,
  },
  {
    id: 'design-tn-ignores-magic', suite: 'spell-design', ...DESIGN, method: 'tn',
    was: 'the Design Test TN forgot to subtract the designer\'s Magic; MitS p.48',
    impl: function ({ force = 0, drainMod = 0, defaulting = false, translating = false, upgrading = false, mod = 0 } = {}) {
      return Math.max(2, 2 * force + drainMod + (defaulting ? 2 : 0) + (translating ? 2 : 0) - (upgrading ? 2 : 0) + mod);
    },
  },
  {
    id: 'design-library-bonus-per-point', suite: 'spell-design', ...DESIGN, method: 'placeDice',
    was: 'a library above the skill gave 1 die per point instead of per 2 points; MitS p.48',
    impl: (skill, place) => (place == null ? 0 : Math.max(0, Number(place) - Number(skill))),
  },
  {
    id: 'design-small-library-no-cap', suite: 'spell-design', ...DESIGN, method: 'usableSkill',
    was: 'a library or lodge below the skill did not cap it ("only as good as his tools"); MitS p.48',
    impl: skill => Math.max(0, Math.trunc(Number(skill)) || 0),
  },
  {
    id: 'design-failed-abandons-at-full-time', suite: 'spell-design', ...DESIGN, method: 'abandonDays',
    was: 'a failed design was abandoned only after the whole base time, not half; MitS p.48',
    impl: base => Number(base) || 0,
  },
  {
    id: 'thesis-force-four', suite: 'spell-design', ...DESIGN, method: 'thesis',
    was: 'the thesis was designed at Force 4, not Rating 6; MitS p.61',
    impl: function ({ skill = 0, place = null, magic = 0, aid = 0, totem = 0, karma = 0, mod = 0 } = {}) {
      const force = 4;
      return { force, base: 30, dice: this.dice({ skill, place, aid, totem, karma }),
        tn: this.tn({ force, magic, mod }), warnings: this.warnings({ force, skill, place }) };
    },
  },
  {
    id: 'thesis-lowest-skill', suite: 'spell-design', ...DESIGN, method: 'highestSkill',
    was: 'the thesis was written with the lowest Active Magical Skill, not the highest; MitS p.61',
    impl: function (skills) { return this.magicalSkills(skills).at(-1) ?? null; },
  },
  {
    id: 'thesis-any-skill', suite: 'spell-design', ...DESIGN, method: 'isMagicalSkill',
    was: 'any skill counted as an Active Magical Skill, so Firearms could write a thesis; MitS p.61',
    impl: () => true,
  },
  {
    id: 'totem-penalty-as-bonus', suite: 'spell-design', module: '../scripts/data/totem-spell-dice.mjs', klass: 'TotemSpellDice', method: 'forCategory',
    was: 'a totem\'s −1 die for a category was added as +1; SR3 p.180',
    impl: function (entry, cat) {
      const parts = this.clauses(entry).filter(c => this.covers(c.categories, cat));
      return { dice: parts.reduce((x, p) => x + Math.abs(p.dice), 0), parts, choice: false };
    },
  },
  {
    id: 'totem-manipulation-not-subtypes', suite: 'spell-design', module: '../scripts/data/totem-spell-dice.mjs', klass: 'TotemSpellDice', method: 'covers',
    was: 'a totem\'s Manipulation bonus did not reach Control, Elemental, Telekinetic or Transformation spells',
    impl: (categories, spellCategory) => categories.includes(String(spellCategory ?? '').toLowerCase()),
  },
  {
    id: 'learn-study-ignores-totem', suite: 'spell-learning', module: '../scripts/data/spell-learning.mjs', klass: 'SpellLearning', method: 'studyDice',
    was: 'the learning Sorcery Test left out the shaman\'s totem modifier; SR3 p.180',
    impl: ({ sorcery = 0, instr = 0, aid = 0, karma = 0 } = {}) => Math.max(0, sorcery + instr + aid + karma),
  },
  {
    id: 'learn-aid-any-element', suite: 'spell-learning', module: '../scripts/data/spell-learning.mjs', klass: 'SpellLearning', method: 'bonusWarnings',
    was: 'Aid Study from an elemental of the wrong category went unremarked; SR3 p.180, p.187',
    impl: () => [],
  },
  {
    id: 'initiate-magic-capped-at-essence', suite: 'initiation', module: '../scripts/data/initiation.mjs', klass: 'Initiation', method: 'magicFromEssence',
    was: 'an initiate\'s Magic was capped at Essence, so it never rose past 6 and an adept got no Power Point (MitS p.58; found in play 2026-12-23)',
    impl: (base, effective) => Math.min(Math.trunc(base), Math.floor(effective)),
  },
  {
    id: 'intercept-ignores-held-weapon', suite: 'ready-weapon', module: '../scripts/data/ready-weapon.mjs', klass: 'ReadyWeapon', method: 'interceptWeapon',
    was: 'an Interception used only the equipped weapon, so a knife in hand was passed over for a spur or bare hands (SR3 p.108; found in play 2026-12-23)',
    impl: (items, id) => (items ?? []).find(i => id && i.id === id) ?? null,
  },
  {
    id: 'quest-tn-no-floor', suite: 'initiation', module: '../scripts/data/initiation.mjs', klass: 'Initiation', method: 'questTN',
    was: 'an astral quest for a technique had no minimum target number of 2; MitS p.70',
    impl: (known, mod = 0) => Math.max(0, Math.trunc(Number(known) || 0) + Math.trunc(Number(mod) || 0)),
  },
  {
    id: 'quest-rating-floor-one', suite: 'initiation', module: '../scripts/data/initiation.mjs', klass: 'Initiation', method: 'questRating',
    was: 'a first astral quest was rated 1 instead of the 0 techniques known; MitS p.70',
    impl: known => Math.max(1, Math.trunc(Number(known) || 0)),
  },
  {
    id: 'quest-days-fixed', suite: 'initiation', module: '../scripts/data/initiation.mjs', klass: 'Initiation', method: 'questDays',
    was: 'an astral quest took a fixed 14 days instead of the Quest Rating in days; MitS p.70',
    impl: () => 14,
  },

  /* ── The calendar drives astral projection and sunrise/sunset (SR3 p.173, p.186, TODO 387) ─────── */
  {
    id: 'daynight-sunset-ignored', suite: 'day-night', ...DAYNIGHT, method: 'crossings',
    was: 'not shipped — guards TODO 387: only a sunrise counted; nature spirits also vanish at sunset (SR3 p.186)',
    impl: function (from, to, times = {}) {
      const real = this._crossOrig(from, to, times);
      return { ...real, sunset: { count: 0, last: null }, any: real.sunrise.count > 0, lastKind: real.sunrise.count ? 'sunrise' : null };
    }, needsOriginal: '_crossOrig',
  },
  {
    id: 'daynight-crossing-counts-start', suite: 'day-night', ...DAYNIGHT, method: 'crossings',
    was: 'not shipped — guards TODO 387: a move that STARTS on the sunrise instant counted it again',
    impl: (from, to, times = {}) => {
      const h = { sunrise: (times.sunrise ?? 6) * 3600, sunset: (times.sunset ?? 18) * 3600 };
      const one = off => { if (!(to > from)) return { count: 0, last: null }; const a = Math.ceil((from - off) / 86400), b = Math.floor((to - off) / 86400); return b < a ? { count: 0, last: null } : { count: b - a + 1, last: off + b * 86400 }; };
      const rise = one(h.sunrise), set = one(h.sunset);
      return { sunrise: rise, sunset: set, any: rise.count + set.count > 0,
        lastKind: rise.count + set.count === 0 ? null : ((rise.last ?? -1) >= (set.last ?? -1) ? 'sunrise' : 'sunset'), lastAt: null };
    },
  },
  {
    id: 'daynight-part-hour-counts', suite: 'day-night', ...DAYNIGHT, method: 'wholeHours',
    was: 'not shipped — guards TODO 387: a part hour counted as an hour; the body loses Essence at the END of each hour (SR3 p.173)',
    impl: (from, to) => Math.max(0, Math.ceil(((Number(to) || 0) - (Number(from) || 0)) / 3600)),
  },
  {
    id: 'projection-hours-recounted', suite: 'day-night', ...PROJECTION, method: 'hoursToAdd',
    was: 'not shipped — guards TODO 387: hours already counted (or typed in by the GM) were added again',
    impl: ({ since = null, now = 0, advance = 0 } = {}) => Math.max(0, Math.floor(((since !== null ? Number(now) - Number(since) : Number(advance)) || 0) / 3600)),
  },

  /* ── Magical groups: finding, resources, dues, patrons, generation (MitS pp.64-66, TODO 389) ─────── */
  {
    id: 'find-contacts-raise-tn', suite: 'magic-group-resources', ...GFIND, method: 'tn',
    was: 'not shipped — guards TODO 389: a useful contact raised the finding TN; MitS p.65: −1 each',
    impl: ({ magic = 0, contacts = 0 } = {}) => Math.max(2, 12 - magic + contacts),
  },
  {
    id: 'find-tn-ignores-magic', suite: 'magic-group-resources', ...GFIND, method: 'tn',
    was: 'not shipped — guards TODO 389: the finding TN ignored the seeker\'s Magic; MitS p.65: 12 − Magic',
    impl: ({ contacts = 0 } = {}) => Math.max(2, 12 - contacts),
  },
  {
    id: 'find-days-round-down', suite: 'magic-group-resources', ...GFIND, method: 'search',
    was: 'not shipped — guards TODO 389: 60 days ÷ successes rounded down (the TODO\'s round-up reading)',
    impl: (n, { known = false } = {}) => { const base = known ? 30 : 60; return n > 0 ? { found: true, days: Math.floor(base / n), base } : { found: false, days: base, base }; },
  },
  {
    id: 'find-miss-costs-nothing', suite: 'magic-group-resources', ...GFIND, method: 'search',
    was: 'not shipped — guards TODO 389: a failed search wasted no time; MitS p.65: 60 days for no result',
    impl: (n, { known = false } = {}) => { const base = known ? 30 : 60; return n > 0 ? { found: true, days: Math.ceil(base / n), base } : { found: false, days: 0, base }; },
  },
  {
    id: 'find-known-name-ignored', suite: 'magic-group-resources', ...GFIND, method: 'search',
    was: 'not shipped — guards TODO 389: knowing the group\'s name did not cut the base time to 30 days (MitS p.65)',
    impl: (n) => n > 0 ? { found: true, days: Math.ceil(60 / n), base: 60 } : { found: false, days: 60, base: 60 },
  },
  {
    id: 'group-dues-not-shared', suite: 'magic-group-resources', ...GRES, method: 'shareOf',
    was: 'not shipped — guards TODO 389: dues were the whole lifestyle cost, not split by members; MitS p.64',
    impl: (key) => GRES_COST(key),
  },
  {
    id: 'group-dues-patron-ignored', suite: 'magic-group-resources', ...GRES, method: 'duesOf',
    was: 'not shipped — guards TODO 389: a patron that picks up the resources still left dues; MitS p.64',
    impl: function (group, members) { const typed = Math.max(0, Math.trunc(Number(group?.dues) || 0)); return typed > 0 ? typed : this.shareOf(group?.level, members); },
  },
  {
    id: 'group-dues-typed-ignored', suite: 'magic-group-resources', ...GRES, method: 'duesOf',
    was: 'not shipped — guards TODO 389: a figure the GM typed was overruled by the level (the GM can always override)',
    impl: function (group, members) { if (group?.patron?.on && group.patron.pays) return 0; return this.shareOf(group?.level, members); },
  },
  {
    id: 'group-patron-chance-flat', suite: 'magic-group-resources', ...GRES, method: 'patronMax',
    was: 'not shipped — guards TODO 389: every level had the same patron chance; MitS p.66: Low/Middle 1, High 1-2, Luxury 1-4',
    impl: function (key) { return this.level(key) && !["street", "squatter"].includes(key) ? 1 : 0; },
  },
  {
    id: 'group-ritual-discount-flat', suite: 'magic-group-resources', ...GRES, method: 'ritualPrice',
    was: 'not shipped — guards TODO 389: ritual materials had one discount at every level; MitS p.64: 10/25/50%',
    impl: (price) => Math.ceil(Math.max(0, Number(price) || 0) * 0.9),
  },
  {
    id: 'group-dues-billed-once', suite: 'magic-group-resources', ...GDUES, method: 'monthsDue',
    was: 'not shipped — guards TODO 389: missed months of dues were never added up',
    impl: (dueAt, now) => (dueAt !== null && Number(dueAt) <= Number(now) ? 1 : 0),
  },
  {
    id: 'group-generate-always-rolled', suite: 'magic-group-resources', ...GGEN, method: 'has',
    was: 'not shipped — guards TODO 389: an Always stricture was rolled like the rest; MitS p.66 table',
    impl: function (key, type, d6) { const max = this.STRICTURES[key]?.[type] ?? 0; return Math.min(max, 5) >= Math.trunc(Number(d6) || 0) && Math.trunc(Number(d6) || 0) >= 1; },
  },
  {
    id: 'group-generate-size-additive', suite: 'magic-group-resources', ...GGEN, method: 'rollSize',
    was: 'not shipped — guards TODO 389: the 2D6×5 size row added 5 instead of multiplying; MitS p.66',
    impl: function (r, roll) { const s = this.sizeRow(r); const sum = Array.from({ length: s.dice[0] }, () => roll(s.dice[1])).reduce((a, b) => a + b, 0); return sum + s.plus + (s.mult > 1 ? s.mult : 0); },
  },
  {
    id: 'group-generate-restrictions-shift', suite: 'magic-group-resources', ...GGEN, method: 'restrictions',
    was: 'not shipped — guards TODO 389: restrictions read one row off the table; MitS p.66',
    impl: (r) => (r <= 3 ? [] : r <= 5 ? ["biological"] : r <= 7 ? ["moral"] : r <= 9 ? ["tradition"] : ["social"]),
  },

  /* ── TODO 392: anchoring (MitS pp.70-73, 45, 169) ─────────────────────────────────────────── */
  {
    id: 'anchor-bond-karma-table', suite: 'anchoring', module: '../scripts/data/anchoring.mjs', klass: 'Anchoring', method: 'bondKarma',
    was: 'an anchor was bonded at the First Bonding table\'s 2 × / 5 × Force, which the text, examples and gear table (1 × / 3 ×) all contradict; MitS pp.45, 71, 169',
    impl: (kind, force) => ({ anchorexp: 2, anchorre: 5 }[kind] ?? null) && ({ anchorexp: 2, anchorre: 5 }[kind]) * Math.max(0, Math.trunc(force)),
  },
  {
    id: 'anchor-capacity-ignores-detection', suite: 'anchoring', module: '../scripts/data/anchoring.mjs', klass: 'Anchoring', method: 'capacity',
    was: 'a detection-spell trigger did not count against the anchor\'s Force; MitS p.71',
    impl: (anchorForce, spellForce) => ({ total: spellForce, max: anchorForce, ok: spellForce <= anchorForce, over: Math.max(0, spellForce - anchorForce) }),
  },
  {
    id: 'anchor-link-retry-no-penalty', suite: 'anchoring', module: '../scripts/data/anchoring.mjs', klass: 'Anchoring', method: 'linkTN',
    was: 'the second Linking Test had the same target number; it is +2; MitS p.72',
    impl: spellForce => Math.max(2, Math.trunc(spellForce)),
  },
  {
    id: 'anchor-link-second-fail-no-drain', suite: 'anchoring', module: '../scripts/data/anchoring.mjs', klass: 'Anchoring', method: 'linkOutcome',
    was: 'a second failed Linking Test owed no Drain for the spell; MitS p.72',
    impl: ({ successes = 0, allOnes = false, attempt = 1 } = {}) => allOnes ? { linked: false, retry: false, destroyed: true, owesSpellDrain: false }
      : successes > 0 ? { linked: true, retry: false, destroyed: false, owesSpellDrain: false }
      : attempt < 2 ? { linked: false, retry: true, destroyed: false, owesSpellDrain: false } : { linked: false, retry: false, destroyed: false, owesSpellDrain: false },
  },
  {
    id: 'anchor-linking-drain-no-half-force', suite: 'anchoring', module: '../scripts/data/anchoring.mjs', klass: 'Anchoring', method: 'linkingDrain',
    was: 'the Linking Drain left out half the anchor\'s Force on the Drain Power; MitS p.72',
    impl: ({ anchorForce = 0, detection = null } = {}) => detection
      ? { tn: Math.max(2, detection.tn), level: 'S', withDetection: true } : { tn: Math.max(2, Math.floor(anchorForce / 2)), level: 'M', withDetection: false },
  },
  {
    id: 'anchor-linking-drain-detection-levels', suite: 'anchoring', module: '../scripts/data/anchoring.mjs', klass: 'Anchoring', method: 'linkingDrain',
    was: 'a detection-spell trigger added no +2 Drain Levels to the Linking Drain; MitS p.72',
    impl: ({ anchorForce = 0, detection = null } = {}) => detection
      ? { tn: Math.max(2, detection.tn + Math.floor(anchorForce / 2)), level: detection.level, withDetection: true } : { tn: Math.max(2, Math.floor(anchorForce / 2)), level: 'M', withDetection: false },
  },
  {
    id: 'anchor-expendable-relinks', suite: 'anchoring', module: '../scripts/data/anchoring.mjs', klass: 'Anchoring', method: 'afterUse',
    was: 'an expendable anchor was treated as reusable after it went off; it is used up; MitS p.73',
    impl: ({ deactivated = true } = {}) => (deactivated ? { keepsSpell: false, relink: true, burnedOut: false } : { keepsSpell: true, relink: false, burnedOut: false }),
  },
  {
    id: 'anchor-defeated-sustained-goes-off', suite: 'anchoring', module: '../scripts/data/anchoring.mjs', klass: 'Anchoring', method: 'whenDefeated',
    was: 'a defeated anchor set off every linked spell, not just the instant ones; MitS p.73',
    impl: ({ killed = false } = {}) => ({ triggers: !killed, lost: false, destroyed: !!killed }),
  },
  {
    id: 'anchor-bonded-price-no-multiplier', suite: 'anchoring', module: '../scripts/data/anchoring.mjs', klass: 'Anchoring', method: 'bondedPrice',
    was: 'a bonded anchor cost the same as an unbonded one; the base is × 5, +1,000¥ a Force of spell; MitS p.169',
    impl: (kind, force) => ({ nuyen: (kind === 'anchorexp' ? 3000 : 30000) * force, avail: '5/48 hrs', index: 2 }),
  },
  {
    id: 'anchor-trigger-dice-recomputed', suite: 'anchoring', module: '../scripts/data/anchoring.mjs', klass: 'Anchoring', method: 'triggerDice',
    was: 'a triggered anchor rolled the spell\'s Force instead of the dice noted at linking; MitS p.72',
    impl: anchor => Math.max(0, Math.trunc(anchor?.force ?? 0)),
  },
  /* ── TODO 393: possessing (MitS pp.76-77) ──────────────────────────────────────────────────── */
  {
    id: 'possess-hours-double', suite: 'possessing', module: '../scripts/data/possessing.mjs', klass: 'Possessing', method: 'hours',
    was: 'a possession lasted twice the grade in hours; MitS p.77',
    impl: grade => Math.max(0, Math.trunc(grade)) * 2,
  },
  {
    id: 'possess-unwilling-no-penalty', suite: 'possessing', module: '../scripts/data/possessing.mjs', klass: 'Possessing', method: 'tnModifier',
    was: 'an unwilling host\'s subconscious resistance (+2 to all target numbers) was forgotten; MitS p.77',
    impl: () => 0,
  },
  {
    id: 'possess-mental-from-host', suite: 'possessing', module: '../scripts/data/possessing.mjs', klass: 'Possessing', method: 'attributes',
    was: 'the possessor used the host\'s Mental attributes; he keeps his own and takes the host\'s Physical; MitS p.77',
    impl: (host = {}) => ({ body: host.body, quickness: host.quickness, strength: host.strength, intelligence: host.intelligence, willpower: host.willpower, charisma: host.charisma, reaction: 0, magic: 0 }),
  },
  {
    id: 'possess-willing-no-drain', suite: 'possessing', module: '../scripts/data/possessing.mjs', klass: 'Possessing', method: 'departure',
    was: 'a willing host owed no Drain when the possessor left; Power Magic + grade, Deadly Stun; MitS p.77',
    impl: ({ stunHeld = 0, willing = false } = {}) => ({ stunHeld, hostDrain: willing ? { tn: 0, level: 'L', stun: true } : null, remembers: false }),
  },
  {
    id: 'possess-unconscious-resists', suite: 'possessing', module: '../scripts/data/possessing.mjs', klass: 'Possessing', method: 'contested',
    was: 'an unconscious dual being got to resist; it cannot; MitS p.76',
    impl: ({ willing = false } = {}) => !willing,
  },
  {
    id: 'possess-clock-late', suite: 'possessing', module: '../scripts/data/possessing.mjs', klass: 'Possessing', method: 'clock',
    was: 'the possession\'s hours ran out one second late (strictly greater); MitS p.77',
    impl: ({ startedAt = 0, now = 0, hours = 0 } = {}) => {
      const used = Math.max(0, now - startedAt), left = Math.max(0, hours * 3600 - used);
      return { usedHours: Math.floor(used / 3600), leftHours: Math.ceil(left / 3600), leftSeconds: left, expired: used > hours * 3600 };
    },
  },
  /* ── TODO 394: the metamagic extras ────────────────────────────────────────────────────────── */
  {
    id: 'centering-open-test-rounds-down', suite: 'metamagic', module: '../scripts/data/metamagic.mjs', klass: 'Centering', method: 'openTestBonus',
    was: 'an adept\'s Open Test took half his Centering dice rounded DOWN; it is rounded up; MitS p.74',
    impl: rating => Math.floor(Math.max(0, Math.trunc(rating)) / 2),
  },
  {
    id: 'centering-adept-no-power-drain', suite: 'metamagic-extras', module: '../scripts/data/metamagic.mjs', klass: 'Centering', method: 'adeptCentersDrain',
    was: 'an adept could not center against the Drain of his powers; MitS p.74',
    impl: () => false,
  },
  {
    id: 'greatform-points-round-up', suite: 'metamagic-extras', module: '../scripts/data/metamagic.mjs', klass: 'GreatForm', method: 'points',
    was: 'a great form\'s bonus points were grade ÷ 2 rounded up; they round down; MitS p.107',
    impl: grade => Math.ceil(Math.max(0, Math.trunc(grade)) / 2),
  },
  {
    id: 'greatform-reach-costs-one', suite: 'metamagic-extras', module: '../scripts/data/metamagic.mjs', klass: 'GreatForm', method: 'allocate',
    was: 'a Reach increase cost 1 point instead of 2; MitS p.107',
    impl: (grade, w = {}) => { const have = Math.floor(grade / 2), spent = (w.armor | 0) + (w.body | 0) + (w.reach | 0); return { have, spent, left: have - spent, ok: spent <= have }; },
  },
  {
    id: 'greatform-allies-can-invoke', suite: 'metamagic-extras', module: '../scripts/data/metamagic.mjs', klass: 'GreatForm', method: 'excluded',
    was: 'watchers, allies and ancestor spirits were offered a great form; they have none; MitS p.75',
    impl: () => null,
  },
  {
    id: 'tattoo-radicals-round-down', suite: 'metamagic-extras', module: '../scripts/data/metamagic.mjs', klass: 'TattooQuickening', method: 'radicals',
    was: 'a tattoo\'s inks needed 1 unit of radicals per 2 Force rounded down; MitS p.78',
    impl: force => Math.floor(Math.max(0, Math.trunc(force)) / 2),
  },
  {
    id: 'tattoo-area-not-squared', suite: 'metamagic-extras', module: '../scripts/data/metamagic.mjs', klass: 'TattooQuickening', method: 'minArea',
    was: 'a tattoo\'s minimum size was Force × 100 cm², not Force squared × 100; MitS p.78',
    impl: force => Math.max(0, Math.trunc(force)) * 100,
  },
  {
    id: 'tattoo-dispel-not-doubled', suite: 'metamagic-extras', module: '../scripts/data/metamagic.mjs', klass: 'Quickening', method: 'dispelForce',
    was: 'a tattoo\'s dispel Force was the Karma, not twice the Karma; MitS p.78',
    impl: karma => Math.max(0, Math.trunc(karma)),
  },
  {
    id: 'quickened-barrier-tie-passes', suite: 'metamagic-extras', module: '../scripts/data/metamagic.mjs', klass: 'Quickening', method: 'barrier',
    was: 'a quickened spell won a tie against an astral barrier; a tie goes to the barrier; MitS p.83',
    impl: (s, b) => ({ passes: s >= b, destroyed: !(s >= b), creatorKnows: s >= b }),
  },
  {
    id: 'sacrifice-kill-full-essence', suite: 'metamagic-extras', module: '../scripts/data/metamagic.mjs', klass: 'Sacrificing', method: 'reduction',
    was: 'a killed donor lowered the Force by his whole Essence instead of half; MitS p.133',
    impl: ({ boxes = 0, killed = false, essence = 0 } = {}) => boxes + (killed ? Math.floor(essence) : 0),
  },
  {
    id: 'sacrifice-force-can-hit-zero', suite: 'metamagic-extras', module: '../scripts/data/metamagic.mjs', klass: 'Sacrificing', method: 'effectiveForce',
    was: 'sacrificing could take the Drain Force below 1; MitS p.133',
    impl: (force, { boxes = 0, killed = false, essence = 0 } = {}) => Math.max(0, force - (boxes + (killed ? Math.floor(essence / 2) : 0))),
  },
  {
    id: 'maskward-needs-highest-grade', suite: 'metamagic-extras', module: '../scripts/data/metamagic.mjs', klass: 'MaskingWard', method: 'needed',
    was: 'a ward made by several initiates used the highest grade instead of the lowest; MitS p.89',
    impl: (creators, viewer) => Math.max(1, Math.max(...(Array.isArray(creators) ? creators : [creators])) - viewer),
  },
  {
    id: 'maskward-unmasked-force', suite: 'metamagic-extras', module: '../scripts/data/metamagic.mjs', klass: 'MaskingWard', method: 'masks',
    was: 'a masking ward hid effects of any Force; only its own Force or less; MitS p.89',
    impl: () => true,
  },
  {
    id: 'maskcover-grade-not-force', suite: 'metamagic-extras', module: '../scripts/data/metamagic.mjs', klass: 'Masking', method: 'coverage',
    was: 'a mask hid any number of foci and spells; only Force equal to the grade without a deliberate test; MitS p.76',
    impl: () => ({ total: 0, free: 0, hidden: true, needsDeliberate: false, tn: null }),
  },
  {
    id: 'sustain-offer-drops-cast-centering', suite: 'metamagic-extras',
    source: { file: 'scripts/documents/SR3EActor.js',
              to:   'castCentering: sc.centeringDrain ?? 0,',
              from: 'castCentering: 0,' },
    was: 'the sustain offer left out the cast\'s Centering successes, so quickening\'s second Drain test could not use them; MitS p.78 (TODO 394)',
  },
  {
    id: 'quicken-second-drain-no-centering', suite: 'metamagic-extras',
    source: { file: 'scripts/SR3EMetamagic.js',
              to:   'centeringDrain: Quickening.secondDrainCentering(e.castCentering) }).replace',
              from: '}).replace' },
    was: 'quickening\'s second Drain test ignored the cast\'s Centering successes; MitS p.78 (TODO 394)',
  },
  {
    id: 'invoke-allows-allies', suite: 'metamagic-extras',
    source: { file: 'scripts/SR3EMetamagic.js',
              to:   'const none = GreatForm.excluded(typeKey, label);',
              from: 'const none = null;' },
    was: 'invoking a watcher, ally or ancestor spirit went ahead; they have no great form; MitS p.75 (TODO 394)',
  },
  {
    id: 'anchor-trigger-rolls-force', suite: 'anchoring',
    source: { file: 'scripts/SR3EAnchoring.js',
              to:   'Math.max(1, Anchoring.triggerDice(a))',
              from: 'Math.max(1, a.force)' },
    was: 'a triggered anchor rolled the spell\'s Force, not the dice noted at linking; MitS p.72 (TODO 392)',
  },
  {
    id: 'boost-drain-no-adept-centering', suite: 'metamagic-extras',
    source: { file: 'scripts/documents/SR3EActor.js',
              to:   'game.sr3e.SR3EMetamagic?.canCenterPowerDrain(actor)',
              from: 'false' },
    was: 'a lapsed Attribute Boost never offered an adept Centering against its Drain; MitS p.74 (TODO 394)',
  },
  {
    id: 'sacrifice-ignores-reduction', suite: 'metamagic-extras',
    source: { file: 'scripts/SR3EMetamagic.js',
              to:   'Sacrificing.effectiveForce(out.force, out)',
              from: 'out.force' },
    was: 'Sacrificing resisted Drain at the full Force; MitS p.133 (TODO 394)',
  },
  {
    id: 'anchor-link-pool-unpaid', suite: 'anchoring',
    source: { file: 'scripts/SR3EAnchoring.js',
              to:   'const linkPool = Math.max(0, spent - Math.min(out.castPool, spent));',
              from: 'const linkPool = out.lPool;' },
    was: 'the Linking Test rolled Spell Pool dice that were asked for, not paid for (TODO 392)',
  },
  {
    id: 'possession-clock-unhooked', suite: 'possessing',
    source: { file: 'scripts/sr3e.js',
              to:   "Hooks.on('updateWorldTime', () => SR3EPossession.checkClock());",
              from: '' },
    was: 'a possession\'s hours were never checked when the world clock moved; MitS p.77 (TODO 393)',
  },
  {
    id: 'quickened-barrier-unregistered', suite: 'metamagic-extras',
    source: { file: 'scripts/documents/SR3EActor.js',
              to:   "quickbarrier:   ['SR3EMetamagic', '_postQuickBarrier']",
              from: '' },
    was: 'the quickened-spell barrier test had no result poster; MitS p.83 (TODO 394)',
  },

  /* ── TODO 219: Good Karma and spirits (MitS pp.44-45, 98-100, 104, 108-116) ──────────────────────────── */
  {
    id: 'watcher-ignores-ritual-materials', suite: 'spirit-karma', ...SPIRITK('Watchers'), method: 'lifeSpanPayment',
    was: 'every week paid in Karma, whatever the ritual materials on hand; MitS p.100 lets them stand in at 1,000¥ a unit',
    impl: ({ weeks = 0 } = {}) => ({ weeks, units: 0, karma: weeks, nuyen: 0, surplus: 0 }),
  },
  {
    id: 'watcher-force-rounds-down', suite: 'spirit-karma', ...SPIRITK('Watchers'), method: 'maxForce',
    was: 'Magic ÷ 2 rounded DOWN; MitS p.100 says round up',
    impl: magic => Math.floor((Number(magic) || 0) / 2),
  },
  {
    id: 'guard-karma-is-flat', suite: 'spirit-karma', ...SPIRITK('GuardSpirits'), method: 'karma',
    was: 'a guard elemental bound for 1 Karma whatever its Force; MitS p.98 says Karma equal to its Force',
    impl: () => 1,
  },
  {
    id: 'guard-still-counts-against-charisma', suite: 'spirit-karma', ...CONJEX, method: 'boundCount',
    was: 'a guard elemental counted toward the bound-elementals limit; MitS p.98 says it no longer does',
    impl: spirits => (spirits ?? []).filter(s => s.elemental && (s.services > 0 || s.remote)).length,
  },
  {
    id: 'ally-force-cost-uses-new-force', suite: 'spirit-karma', ...SPIRITK('AllyKarma'), method: 'forceCost',
    was: 'raising Force charged 5 × the NEW Force; MitS p.110 prices a step at 5 × the CURRENT Force (1→2 is 5)',
    impl: (from, to) => { let t = 0; for (let f = Number(from) || 0; f < (Number(to) || 0); f++) t += 5 * (f + 1); return t; },
  },
  {
    id: 'ally-attribute-cost-is-flat', suite: 'spirit-karma', ...SPIRITK('AllyKarma'), method: 'attributeCost',
    was: 'each Attribute step charged the first rating; MitS p.110 charges the current rating each time (4→7 is 4+5+6)',
    impl: (from, to) => Math.max(0, (Number(to) || 0) - (Number(from) || 0)) * (Number(from) || 0),
  },
  {
    id: 'ally-complexity-rounds-up', suite: 'spirit-karma', ...SPIRITK('AllyKarma'), method: 'complexity',
    was: 'complexity rounded UP; MitS p.111 rounds to the nearest whole number (47 ÷ 5 = 9.4 → 9)',
    impl: karma => Math.ceil((Number(karma) || 0) / 5),
  },
  {
    id: 'ally-formula-absence-costs-one-day', suite: 'spirit-karma', ...SPIRITK('AllyKarma'), method: 'formulaDaysAfterAbsence',
    was: 'a day away added one day; MitS p.111 adds two days for every day spent away',
    impl: ({ total = 0, worked = 0, away = 0 } = {}) => Math.max(0, total - worked) + away,
  },
  {
    id: 'ally-change-tn-ignores-points', suite: 'spirit-karma', ...SPIRITK('AllyKarma'), method: 'change',
    was: 'the ritual of change rolled at the Force; MitS p.112 adds the points the ritual adds',
    impl: (a = {}) => { const f = Math.max(1, Number(a.force) || 1); const to = Math.max(f, Number(a.forceTo) || f);
      let karma = 0; for (let x = f; x < to; x++) karma += 5 * x;
      for (const r of a.attributes ?? []) for (let x = r.from; x < r.to; x++) karma += x;
      return { karma, points: 0, poolPoints: 0, tn: to, days: to, materialsNuyen: to * 1000 }; },
  },
  {
    id: 'free-ratio-mundane-is-even', suite: 'spirit-karma', ...SPIRITK('FreeSpiritKarma'), method: 'ratioFor',
    was: 'a mundane gave Good Karma 1:1 like a magician; MitS p.116 makes it 3:1 (2:1 for aspected magicians and adepts)',
    impl: () => 1,
  },
  {
    id: 'free-ritual-improves-twice', suite: 'spirit-karma', ...SPIRITK('FreeSpiritKarma'), method: 'improvedRatio',
    was: 'the Conjuring ritual improved the ratio by 2; MitS p.116 improves it by 1',
    impl: (ratio, ok) => (ok ? Math.max(1, (Number(ratio) || 0) - 2) : Number(ratio) || 0),
  },
  {
    id: 'free-force-raise-uses-old-force', suite: 'spirit-karma', ...SPIRITK('FreeSpiritKarma'), method: 'raiseForce',
    was: 'raising Force charged 3 × the CURRENT Force; MitS p.116 charges 3 × the new Force (Force 5 → 6 is 18)',
    impl: ({ force = 1, spiritEnergy = 0, karma = 0 } = {}) => { const cost = 3 * force; return { cost, short: Math.max(0, cost - karma), convert: Math.max(0, cost - karma),
      ok: spiritEnergy >= 1, forceAfter: force + 1, spiritEnergyAfter: spiritEnergy - 1, karmaAfter: 0, karmaSpent: Math.min(cost, karma) }; },
  },
  {
    id: 'free-force-raise-forgets-the-sacrificed-point', suite: 'spirit-karma', ...SPIRITK('FreeSpiritKarma'), method: 'raiseForce',
    was: 'converting Spirit Energy to Karma ignored the point the Force raise itself sacrifices; MitS p.116 pays both',
    impl: ({ force = 1, spiritEnergy = 0, karma = 0 } = {}) => { const cost = 3 * (force + 1); const short = Math.max(0, cost - karma);
      return { cost, short, convert: short, ok: spiritEnergy >= short, forceAfter: force + 1, spiritEnergyAfter: Math.max(0, spiritEnergy - short), karmaAfter: 0, karmaSpent: Math.min(cost, karma) }; },
  },
  {
    id: 'first-bond-uses-the-reband-table', suite: 'spirit-karma', ...FIRSTBOND, method: 'base',
    was: 'a first bonding priced from the SR3 p.190 re-bonding table; MitS p.45 has its own First Bonding Cost Table',
    impl: (kind, force) => { const t = { specific: 1, sustaining: 1, spirit: 2, centering: 3, category: 3, spelldefense: 3, shielding: 4, power: 5, weapon: 8, expendable: 0, homunculus: 3 };
      return t[kind] == null ? null : t[kind] * force; },
  },
  {
    id: 'first-bond-no-floor', suite: 'spirit-karma', ...FIRSTBOND, method: 'cost',
    was: 'reductions could take a first bonding below the Force of the focus; MitS p.44 stops at that minimum',
    impl: ({ base = 0, force = 0, virgin = false, radicalUnits = 0, radicalKinds = 0, orichalcum = 0, successes = 0 } = {}) =>
      Math.max(0, base - ((virgin ? 2 : 0) + (radicalUnits >= force ? ({ 0: 0, 1: 1, 2: 2, 3: 4 }[Math.min(3, radicalKinds)] ?? 0) : 0) + orichalcum + Math.floor(successes / 2))),
  },
  {
    id: 'first-bond-radicals-without-enough-units', suite: 'spirit-karma', ...FIRSTBOND, method: 'reduction',
    was: 'any radicals reduced the bonding; MitS p.44 needs a number of units equal to the focus\'s Force',
    impl: ({ virgin = false, radicalKinds = 0, orichalcum = 0, successes = 0 } = {}) => (virgin ? 2 : 0) + ({ 0: 0, 1: 1, 2: 2, 3: 4 }[Math.min(3, radicalKinds)] ?? 0) + orichalcum + Math.floor(successes / 2),
  },
  {
    id: 'first-bond-success-each-point', suite: 'spirit-karma', ...FIRSTBOND, method: 'reduction',
    was: 'every success on the extra Enchanting Test lowered the cost by 1; MitS p.44 says every 2 successes',
    impl: ({ force = 0, virgin = false, radicalUnits = 0, radicalKinds = 0, orichalcum = 0, successes = 0 } = {}) =>
      (virgin ? 2 : 0) + (radicalUnits >= force ? ({ 0: 0, 1: 1, 2: 2, 3: 4 }[Math.min(3, radicalKinds)] ?? 0) : 0) + orichalcum + successes,
  },
  {
    id: 'spirit-karma-verb-overwrites', suite: 'spirit-karma',
    source: { file: 'scripts/SR3EQuery.js',
              to:   'const karma = have + Math.max(0, Math.trunc(Number(add) || 0));',
              from: 'const karma = Math.max(0, Math.trunc(Number(add) || 0));' },
    was: 'a gift of Good Karma replaced the spirit\'s balance instead of adding to it (TODO 219)',
  },
  {
    id: 'spirit-karma-button-open-to-players', suite: 'spirit-karma',
    source: { file: 'scripts/sr3e.js',
              to:   "if (!game.user.isGM) return _denyBtn(btn, 'The GM spends a free spirit\\'s Good Karma.');",
              from: '' },
    was: 'a player could press the free spirit\'s spend button (TODO 219)',
  },
  {
    id: 'spend-karma-forgets-the-donation', suite: 'spirit-karma',
    source: { file: 'scripts/sheets/SR3EActorSheet.js',
              to:   "magicHtml.push(row('donate',",
              from: "magicHtml.push(row('donateX'," },
    was: 'the Spend Karma window offered no gift of Good Karma to a free spirit (TODO 219)',
  },
  {
    id: 'spirit-karma-charge-without-undo', suite: 'spirit-karma',
    source: { file: 'scripts/SR3ESpiritKarma.js',
              to:   '{ ledgerReason: reason, ledgerRevert: { actor: revertActor, ...(others.length ? { others } : {}) } }',
              from: '{ ledgerReason: reason }' },
    was: 'a spirit Karma charge could not be undone from the ledger (TODO 212, 219)',
  },
  {
    id:     'rocket-specialized-launcher-takes-any-round',
    suite:  'rocket',
    module: '../scripts/data/rocket.mjs', klass: 'Rocket', method: 'fitsLauncher',
    was:    'a Ballista, Arbelast or M79B1 loaded or bought any rocket or missile; CC p.28: a specialized launcher takes only its own (TODO 365)',
    impl:   () => true,
  },
  {
    id:     'rocket-generic-launcher-takes-named-rounds',
    suite:  'rocket',
    module: '../scripts/data/rocket.mjs', klass: 'Rocket', method: 'fitsLauncher',
    was:    'an IWS, Lasher or Spike was offered the Ballista\'s and Great Dragon\'s own missiles (TODO 365)',
    impl:   function (sys, name) {
      const named = this.roundLaunchers(sys);
      return named.length ? named.some(n => n.toLowerCase() === String(name).trim().toLowerCase()) : true;
    },
  },
  {
    id:     'rocket-scatter-bonus-dropped',
    suite:  'rocket',
    module: '../scripts/data/rocket.mjs', klass: 'Rocket', method: 'scatterDistance',
    was:    'the Arbelast II and the LAW scattered 2D6 instead of 2D6 + 2 (CC p.28, TODO 365)',
    impl:   rolls => rolls.reduce((a, b) => a + b, 0),
  },
  {
    id:     'rocket-briefcase-full-range',
    suite:  'rocket',
    module: '../scripts/data/rocket.mjs', klass: 'Rocket', method: 'rangeBands',
    was:    'the Briefcase Rocket fired at the LAW\'s full ranges, not half (SotA2064 p.34, TODO 365)',
    impl:   bands => bands,
  },
  {
    id:     'rocket-law-exhaust-is-generic',
    suite:  'rocket',
    module: '../scripts/data/rocket.mjs', klass: 'Rocket', method: 'exhaust',
    was:    'the M79B1 LAW\'s launch exhaust stated as the generic 1 m by 12 m, 12M instead of 1 m by 10 m, 10M (CC p.28, TODO 365)',
    impl:   () => ({ width: 1, length: 12, power: 12, level: 'M' }),
  },
  {
    id:     'rocket-disposable-reusable',
    suite:  'rocket',
    module: '../scripts/data/rocket.mjs', klass: 'Rocket', method: 'disposable',
    was:    'the Spike, the LAW and the Briefcase Rocket were treated as reusable once fired (CC p.27-28, TODO 365)',
    impl:   () => false,
  },
  {
    id: 'rocket-reload-offers-any-round', suite: 'rocket',
    source: { file: 'scripts/documents/SR3EItem.js',
              to:   '(Rocket.isRocket(i.system) && Rocket.fitsLauncher(i.system, this.name))',
              from: 'Rocket.isRocket(i.system)' },
    was: 'reloading a specialized launcher offered every rocket in the pack (CC p.28, TODO 365)',
  },
  {
    id: 'rocket-round-tn-dropped', suite: 'rocket',
    source: { file: 'scripts/documents/SR3EItem.js',
              to:   'const baseTN     = 4 + pre.mod + roundTN;',
              from: 'const baseTN     = 4 + pre.mod;' },
    was: 'the Vogeljager fired at the ground without its +4 target number (CC p.28, TODO 365)',
  },
  {
    id: 'rocket-spent-launcher-never-marked', suite: 'rocket',
    source: { file: 'scripts/documents/SR3EItem.js',
              to:   "if (rocket && Rocket.disposable(this.name, this.system)) await this.setFlag('The2ndChumming3e', 'spent', true);",
              from: '' },
    was: 'a fired disposable launcher stayed in service (CC p.28, TODO 365)',
  },
  {
    id: 'rocket-scatter-bonus-not-carried', suite: 'rocket',
    source: { file: 'scripts/documents/SR3EActor.js',
              to:   'const rawDist   = Rocket.scatterDistance(distRolls, state.aoeScatterBonus);',
              from: 'const rawDist   = Rocket.scatterDistance(distRolls);' },
    was: 'the resolver ignored the round\'s scatter bonus even when the item carried it (TODO 365)',
  },
  {
    id:     'rocket-briefcase-full-minimum-range',
    suite:  'rocket',
    module: '../scripts/data/rocket.mjs', klass: 'Rocket', method: 'minRange',
    was:    'the Briefcase Rocket\'s minimum range stayed 20 m while its other ranges were halved (SotA2064 p.34, maintainer 2026-12-16)',
    impl:   () => 20,
  },
  {
    id: 'rocket-dialog-min-range-ignores-launcher', suite: 'rocket',
    source: { file: 'scripts/documents/SR3EItem.js',
              to:   'Rocket.tooClose(throwDist, opts.launcherName)',
              from: 'Rocket.tooClose(throwDist)' },
    was: 'the fire dialog warned at 20 m for every launcher, the Briefcase Rocket too',
  },
  {
    id:     'launcher-skill-field-stays-gunnery',
    suite:  'weapon-category-fixes',
    ...WCATFIX, method: 'fixItem',
    was:    'owned Arbelast, Lasher, M79B1, Spike, Briefcase and IWS kept the Gunnery/Quickness skill fields and text (CC p.28; maintainer 2026-12-16)',
    impl:   function (item) {
      if (item?.type !== 'firearm' || ['Arbelast II MAW', 'Aztechnology Lasher', 'M79B1 LAW', 'Spike', 'Briefcase Rocket', 'IWS Multi-Launcher'].includes(item.name)) return null;
      const delta = {};
      for (const f of this.FIXES) if (f.name === item.name && String(item.system?.[f.field] ?? '') === String(f.from)) delta[`system.${f.field}`] = f.to;
      return Object.keys(delta).length ? delta : null;
    },
  },
  // ── TODO 413: the Sling Launcher (CC p.13) ────────────────────────────────────────────────────────────
  {
    id: 'sling-anchors-add-no-target-number', suite: 'sling-launcher', ...SLING, method: 'tnMod',
    was: 'two anchors holding the ends cost no extra target number (CC p.13, TODO 413)',
    impl: () => 0,
  },
  {
    id: 'sling-anchors-add-no-scatter-die', suite: 'sling-launcher', ...SLING, method: 'extraScatterDice',
    was: 'two anchors held the ends and the payload scattered with the ordinary dice (CC p.13, TODO 413)',
    impl: () => 0,
  },
  {
    id: 'sling-range-at-highest-strength', suite: 'sling-launcher', ...SLING, method: 'strength',
    was: 'range was measured from the strongest of the three, not the lowest (CC p.13, TODO 413)',
    impl: (drawer, anchors = [], anchored = false) => {
      const all = [drawer, ...(anchored ? anchors : [])].map(Number).filter(n => n > 0);
      return all.length ? Math.max(...all) : null;
    },
  },
  {
    id: 'sling-anchor-under-minimum-unnoticed', suite: 'sling-launcher', ...SLING, method: 'short',
    was: 'an anchor below the Strength Minimum was never named (CC p.13, TODO 413)',
    impl: () => [],
  },
  {
    id: 'sling-range-uses-drawers-strength', suite: 'sling-launcher',
    source: { file: 'scripts/documents/SR3EItem.js',
              to:   'Math.max(1, opts.slingStrength ?? actor?.system',
              from: 'Math.max(1, actor?.system' },
    was: 'the sling launcher ranged at the drawer\'s own Strength even with weaker anchors (CC p.13, TODO 413)',
  },
  {
    id: 'sling-ranges-as-any-grenade', suite: 'sling-launcher',
    source: { file: 'scripts/documents/SR3EItem.js',
              to:   '.filter(([k]) => !opts.slingStrength || k === SlingLauncher.GRENADE_TYPE));',
              from: ';' },
    was: 'the sling launcher offered every grenade row instead of the aerodynamic grenade\'s (CC p.13, SR3 p.119, TODO 413)',
  },
  {
    id: 'sling-launcher-does-not-scatter', suite: 'sling-launcher',
    source: { file: 'scripts/documents/SR3EItem.js',
              to:   'const isAoE = sling || (this.system.isAoE ?? false);',
              from: 'const isAoE = this.system.isAoE ?? false;' },
    was: 'the sling launcher rolled as a single-target weapon and never scattered (CC p.13, TODO 413)',
  },
  {
    id: 'sling-extra-scatter-die-ignored', suite: 'sling-launcher',
    source: { file: 'scripts/documents/SR3EActor.js',
              to:   '(gCfg.scatterDice ?? 1) + Math.max(0, Number(state.aoeScatterDice) || 0)',
              from: '(gCfg.scatterDice ?? 1)' },
    was: 'the resolver rolled the ordinary scatter dice though the roll carried the anchors\' extra one (CC p.13, TODO 413)',
  },
  {
    id: 'sling-grenade-not-used-up', suite: 'sling-launcher',
    source: { file: 'scripts/documents/SR3EItem.js',
              to:   'if (sling && grenade) await grenade._consumeThrown();',
              from: '' },
    was: 'a grenade thrown from the sling launcher stayed in the pack (CC p.13, TODO 413)',
  },
  // ── TODO 367: damage to a weapon (SR3 p.114, p.119, p.124-125; CC p.86) ───────────────────────────────
  {
    id: 'weapon-damage-shot-read-at-normal-rating', suite: 'weapon-damage', ...WDMG, method: 'assess', needsOriginal: '_orig',
    was: 'a called shot at a weapon was read against its normal Barrier Rating, not twice it (SR3 p.125, TODO 367)',
    impl: function (a) { return this._orig({ ...a, cause: 'dropped' }); },
  },
  {
    id: 'weapon-damage-drop-hurts-with-no-power', suite: 'weapon-damage', ...WDMG, method: 'assess', needsOriginal: '_orig',
    was: 'a dropped weapon took damage though a disarmed weapon "suffers none" (CC p.86, TODO 367)',
    impl: function (a) { return this._orig({ ...a, power: a.cause === 'dropped' ? Math.max(6, Number(a.power) || 0) : a.power }); },
  },
  {
    id: 'weapon-damage-never-out-of-action', suite: 'weapon-damage', ...WDMG, method: 'assess', needsOriginal: '_orig',
    was: 'a weapon reduced to half its rating or less was never put out of action (SR3 p.125 by analogy, TODO 367)',
    impl: function (a) { return { ...this._orig(a), outOfAction: false }; },
  },
  {
    id: 'weapon-damage-out-of-action-only-at-zero', suite: 'weapon-damage', ...WDMG, method: 'assess', needsOriginal: '_orig',
    was: 'a weapon was out of action only when its rating reached 0, not at half (SR3 p.125 by analogy, TODO 367)',
    impl: function (a) { const r = this._orig(a); return { ...r, outOfAction: r.nothing ? r.outOfAction : r.after <= 0 }; },
  },
  {
    id: 'weapon-damage-harmless-hit-marks', suite: 'weapon-damage', ...WDMG, method: 'assess', needsOriginal: '_orig',
    was: 'a hit that did nothing still put a weapon at half its rating out of action (TODO 367)',
    impl: function (a) { const r = this._orig(a); return { ...r, outOfAction: r.outOfAction || r.after <= r.base / 2 }; },
  },
  {
    id: 'weapon-damage-forgets-earlier-hits', suite: 'weapon-damage', ...WDMG, method: 'assess', needsOriginal: '_orig',
    was: 'each hit on a weapon started from its full rating, so damage never added up (TODO 367)',
    impl: function (a) { return this._orig({ ...a, record: null }); },
  },
  {
    id: 'weapon-damage-sub-word-weapon-match', suite: 'weapon-damage', ...WDMG, method: 'mentionsWeapon',
    was: 'a called shot at the "gunner\'s seat" was offered as a shot at a weapon (TODO 367)',
    impl: text => /gun|pistol|rifle|weapon|sword|blade/i.test(String(text ?? '')),
  },
  {
    id: 'weapon-damage-repair-is-free', suite: 'weapon-damage',
    module: '../scripts/data/mod-removal.mjs', klass: 'ModRemoval', method: 'repairCost',
    was: 'a weapon put out of action had no repair price (TODO 367, TODO 278)',
    impl: (gun, part = 'barrel') => (part === 'frame' ? null : Math.round(Math.max(0, Number(gun?.system?.cost) || 0) * 0.5)),
  },
  {
    id: 'weapon-damage-repair-keeps-the-rating', suite: 'weapon-damage',
    source: { file: 'scripts/SR3EItemMods.js',
              to:   "await gun.unsetFlag('The2ndChumming3e', 'weaponDamage');",
              from: '' },
    was: 'a repaired weapon kept its lowered Barrier Rating (TODO 367)',
  },
  {
    id: 'weapon-damage-players-may-record', suite: 'weapon-damage',
    source: { file: 'scripts/sr3e.js',
              to:   "if (!game.user.isGM) return _denyBtn(btn, 'Only the GM rules on damage to a weapon.');",
              from: '' },
    was: 'a player could record damage to a weapon from the card (TODO 367)',
  },
  {
    id: 'weapon-damage-blast-never-offers', suite: 'weapon-damage',
    source: { file: 'scripts/documents/SR3EActor.js',
              to:   "postRollHtml += SR3EActor._weaponDamageOffer({ cause: 'blast',",
              from: "void ({ cause: 'blast'," },
    was: 'a blast card never offered the GM damage to the weapons of those caught (TODO 367)',
  },
  {
    id: 'ledger-others-dropped', suite: 'spirit-karma', module: '../scripts/data/ledger.mjs', klass: 'Ledger', method: 'revertPlan',
    was: 'the undo plan forgot what the purchase wrote on other actors, so ↺ left a guard elemental guarding (TODO 219)',
    impl: e => { const r = e?.revert ?? {}; return { refund: Math.abs(Number(e.delta) || 0), actor: [], items: [], deleteItems: [], others: [] }; },
  },
  {
    id: 'undo-writes-other-actors-directly', suite: 'spirit-karma',
    source: { file: 'scripts/sheets/SR3EActorSheet.js',
              to:   "await game.sr3e.SR3EQuery.asGM('sr3e.actor.set', { uuid: o.uuid, changes: o.update });",
              from: "await fromUuidSync(o.uuid)?.update(o.update);" },
    was: 'the undo wrote another actor on the clicking client, which a player may not own (TODO 219)',
  },
  /* ── TODO 390 — movement on every test (SR3 p.108) ── */
  {
    id: 'walking-costs-nothing-on-a-test', suite: 'movement-everywhere', ...MOVE_M, method: 'testMod',
    was: 'a walking or running character taking no modifier on a test outside the ranged window (SR3 p.108: +1 / +4)',
    impl: () => 0,
  },
  {
    id: 'rough-ground-ignored', suite: 'movement-everywhere', ...MOVE_M, method: 'testMod',
    was: 'rough or difficult ground adding nothing: walking +1 and running +4 whatever the ground (p.108: +2 / +6)',
    impl: mode => ({ walk: 1, run: 4 })[mode] ?? 0,
  },
  {
    id: 'running-is-plus-two', suite: 'movement-everywhere', ...MOVE_M, method: 'testMod',
    was: 'running at +2 (the ranged TARGET-running figure) on the mover\'s own test; p.108: +4',
    impl: (mode, rough = false) => ({ walk: [1, 2], run: [2, 4] })[mode]?.[rough === true ? 1 : 0] ?? 0,
  },
  {
    id: 'melee-movement-lands-on-attacker', suite: 'movement-everywhere', ...MOVE_M, method: 'meleeDeltas',
    was: 'the melee window putting both fighters\' movement on the attacker\'s TN; each fighter takes their own',
    impl: function ({ atk = '', def = '', rough = false } = {}) { return { atk: this.testMod(atk, rough) + this.testMod(def, rough), def: 0 }; },
  },
  {
    id: 'melee-defender-movement-dropped', suite: 'movement-everywhere', ...MOVE_M, method: 'meleeDeltas',
    was: 'a moving defender taking nothing on his own melee test',
    impl: function ({ atk = '', rough = false } = {}) { return { atk: this.testMod(atk, rough), def: 0 }; },
  },
  {
    id: 'sprint-adds-nothing', suite: 'movement-everywhere', ...MOVE_M, method: 'sprint',
    was: 'Athletics (Running) successes not raising Quickness (p.108: each success adds 1)',
    impl: function ({ quickness = 0, metatype = '', passes = 1 } = {}) {
      const rates = this.rates(quickness, metatype);
      return { boost: 0, quickness, ...rates, perPassWalk: this.perPass(rates.walk, passes), perPassRun: this.perPass(rates.run, passes) };
    },
  },
  {
    id: 'sprint-boost-on-walking-only', suite: 'movement-everywhere', ...MOVE_M, method: 'sprint',
    was: 'the Running boost applied to the walking rate only, the running rate staying at the old Quickness',
    impl: function ({ successes = 0, quickness = 0, metatype = '', passes = 1 } = {}) {
      const q = quickness + successes;
      const base = this.rates(quickness, metatype);
      return { boost: successes, quickness: q, walk: q, run: base.run, perPassWalk: this.perPass(q, passes), perPassRun: this.perPass(base.run, passes) };
    },
  },
  {
    id: 'interception-target-number-five', suite: 'movement-everywhere', ...MOVE_M, method: 'interception',
    was: 'an Interception rolled at the ordinary TN instead of the book\'s 4',
    impl: weaponReady => ({ tn: 5, skill: weaponReady ? 'melee' : 'unarmed', defenderFullDefense: true, free: true, note: '' }),
  },
  {
    id: 'interception-always-melee-skill', suite: 'movement-everywhere', ...MOVE_M, method: 'interception',
    was: 'an interceptor with nothing ready still using the Combat Skill; p.108: Unarmed Combat',
    impl: () => ({ tn: 4, skill: 'melee', defenderFullDefense: true, free: true, note: '' }),
  },
  {
    id: 'interception-no-full-defense', suite: 'movement-everywhere', ...MOVE_M, method: 'interception',
    was: 'the passer not taken as in Full Defense (p.108 → p.123)',
    impl: weaponReady => ({ tn: 4, skill: weaponReady ? 'melee' : 'unarmed', defenderFullDefense: false, free: true, note: '' }),
  },
  {
    id: 'spell-window-doubles-movement', suite: 'movement-everywhere',
    source: { file: 'scripts/documents/SR3EItem.js',
              to:   'if (!_windowAdjudicated) {\n      const mv = Movement.declared(actor.system);',
              from: 'if (true) {\n      const mv = Movement.declared(actor.system);' },
    was: 'a cast the GM already looked at taking the declared movement a second time on top of the window\'s ticked row',
  },
  {
    id: 'skill-dialog-ignores-movement', suite: 'movement-everywhere',
    source: { file: 'scripts/sheets/SR3EActorSheet.js',
              to:   '+ percFor(defSkill) + moveTN.mod}',
              from: '+ percFor(defSkill)}' },
    was: 'the sheet\'s skill roll dialog leaving the Target Number at 4 for a running character',
  },
  {
    id: 'attribute-dialog-ignores-movement', suite: 'movement-everywhere',
    source: { file: 'scripts/sheets/SR3EActorSheet.js',
              to:   'sustainTN + moveTN.mod + qtnFor(selectedKey)',
              from: 'sustainTN + qtnFor(selectedKey)' },
    was: 'the sheet\'s attribute roll dialog leaving the Target Number at 4 for a running character',
  },
  {
    id: 'interception-charges-an-action', suite: 'movement-everywhere',
    source: { file: 'scripts/documents/SR3EItem.js',
              to:   '!_mSameAction && !intercept',
              from: '!_mSameAction' },
    was: 'an Interception costing the interceptor a Complex Action; it is a free attack (p.108)',
  },

  /* ── TODO 391 — credstick grades (SR3 p.239) ── */
  {
    id: 'credstick-silver-limit-wrong', suite: 'credsticks', ...CREDSTICK_M, method: 'gradeFor',
    was: 'the lowest grade covering a payment picked by a wrong ceiling (SR3 p.239: 5,000 / 20,000 / 200,000 / 1,000,000)',
    impl: amount => {
      const a = Number(amount) || 0;
      const G = ['standard', 'silver', 'gold', 'platinum', 'ebony'];
      const L = [5000, 50000, 200000, 1000000, null];
      const i = L.findIndex(l => l == null || a <= l);
      return { key: G[i], label: G[i][0].toUpperCase() + G[i].slice(1), limit: L[i] };
    },
  },
  {
    id: 'credstick-limit-inclusive-off-by-one', suite: 'credsticks', ...CREDSTICK_M, method: 'warning',
    was: 'a payment of exactly the stick\'s limit warned; the table says 1-5,000 pays 5,000',
    impl: function (amount, items) {
      const a = Math.round(Number(amount) || 0);
      const { grade } = this.best(items);
      return grade && grade.limit != null && a >= grade.limit ? 'over' : '';
    },
  },
  {
    id: 'credstick-ebony-has-a-ceiling', suite: 'credsticks', ...CREDSTICK_M, method: 'warning',
    was: 'an ebony stick treated as limited; the table says unlimited',
    impl: function (amount, items) {
      const a = Math.round(Number(amount) || 0);
      const { grade } = this.best(items);
      return grade && a > (grade.limit ?? 1000000) ? 'over' : '';
    },
  },
  {
    id: 'credstick-warns-without-a-stick', suite: 'credsticks', ...CREDSTICK_M, method: 'warning',
    was: 'a character carrying no registered stick warned of a limit (cash and bank transfers have none on this table)',
    impl: amount => (Number(amount) > 5000 ? 'over' : ''),
  },
  {
    id: 'credstick-best-takes-the-first', suite: 'credsticks', ...CREDSTICK_M, method: 'best',
    was: 'the first stick carried judged, not the best one',
    impl: function (items = []) {
      const first = (items ?? []).map(i => this.gradeOf(i?.name)).find(Boolean) ?? null;
      return { grade: first, certified: false, count: first ? 1 : 0 };
    },
  },
  {
    id: 'credstick-stored-stick-counts', suite: 'credsticks', ...CREDSTICK_M, method: 'best',
    was: 'a stick left in storage counted as carried',
    impl: function (items = []) {
      let grade = null;
      for (const it of items ?? []) { const g = this.gradeOf(it?.name); if (g && (!grade || this.rank(g) > this.rank(grade))) grade = g; }
      return { grade, certified: false, count: grade ? 1 : 0 };
    },
  },
  {
    id: 'credstick-certified-still-warns', suite: 'credsticks', ...CREDSTICK_M, method: 'best',
    was: 'a carried Certified Credstick (worth the amount encoded, no grade) not recognised, so a standard stick beside it still warned',
    impl: function (items = []) {
      let grade = null;
      for (const it of items ?? []) { const g = this.gradeOf(it?.name); if (g && (!grade || this.rank(g) > this.rank(grade))) grade = g; }
      return { grade, certified: false, count: grade ? 1 : 0 };
    },
  },
  {
    id: 'credstick-warning-in-purchase-dropped', suite: 'credsticks',
    source: { file: 'scripts/SR3EPurchase.js',
              to:   'const stickWarn = Credsticks.warning(price, actor.items',
              from: 'const stickWarn = ""; void (price, actor.items' },
    was: 'the pay dialog never mentioning that a payment is above what the stick can pay',
  },
  /* ── Vehicle weapon recoil and side-firing mounts · TODO 282, TODO 308 ───────────────────────────────────────── */
  {
    id: 'vweapon-laser-recoils', suite: 'vehicle-weapon-recoil', ...VWRECOIL, method: 'profile',
    was: 'a vehicle laser got a recoil dialog and a recoil modifier — R3R p.88: laser weapons do not generate recoil (TODO 282)',
    impl: function (w) { const modes = this.modes(w); return { recoils: modes.some(m => m !== 'SS'), heavy: false, modes, why: '' }; },
  },
  {
    id: 'vweapon-water-cannon-recoils', suite: 'vehicle-weapon-recoil', ...VWRECOIL, method: 'profile',
    was: 'the water cannon suffered recoil — SR3 p.307: it suffers no recoil penalty (TODO 282)',
    impl: function (w) { const modes = this.modes(w); const t = String(w?.system?.weaponType ?? '').toLowerCase();
      return { recoils: t !== 'laser' && modes.some(m => m !== 'SS'), heavy: false, modes, why: '' }; },
  },
  {
    id: 'vweapon-comp-before-halving', suite: 'vehicle-weapon-recoil', ...VWRECOIL, method: 'recoilTN',
    was: 'compensation came off BEFORE a fixed mount halved the recoil — SR3 p.151: reduce by half before applying compensation (TODO 282)',
    impl: ({ mode, roundsBefore = 0, roundsThisShot = 0, comp = 0, heavy = false, halve = false } = {}) => {
      const own = mode === 'BF' ? 3 : mode === 'FA' ? roundsThisShot : 0;
      const raw = roundsBefore + own;
      return Math.max(0, halve ? Math.floor((raw - comp) / 2) : raw - comp) * (heavy && !halve ? 2 : 1);
    },
  },
  {
    id: 'vweapon-mount-keeps-heavy-double', suite: 'vehicle-weapon-recoil', ...VWRECOIL, method: 'recoilTN',
    was: 'a heavy vehicle weapon on a fixed mount or turret still doubled its recoil — the mount cancels the double (SR3 p.151, TODO 282)',
    impl: ({ mode, roundsBefore = 0, roundsThisShot = 0, comp = 0, heavy = false, halve = false } = {}) => {
      const own = mode === 'BF' ? 3 : mode === 'FA' ? roundsThisShot : 0;
      const raw = roundsBefore + own;
      return Math.max(0, (halve ? Math.floor(raw / 2) : raw) - comp) * (heavy ? 2 : 1);
    },
  },
  {
    id: 'vweapon-adjuster-on-any-mount', suite: 'vehicle-weapon-recoil', ...VWRECOIL, method: 'compensation',
    was: 'a gunnery recoil adjuster or gyro counted on a pintle or an unmounted weapon — R3R pp.137, 142: fixed mounts and turrets only (TODO 282)',
    impl: function ({ mount = null, adjuster = 0, gyro = 0, vehicleRc = 0 } = {}) {
      const rc = (Number(mount?.rc) || 0) + adjuster + gyro + vehicleRc;
      return { rc, parts: [], warnings: [] };
    },
  },
  {
    id: 'vweapon-adjuster-and-gyro-unwarned', suite: 'vehicle-weapon-recoil', ...VWRECOIL, method: 'compensation',
    was: 'a recoil adjuster beside a gyro said nothing — R3R p.137: not compatible with vehicle gyro-stabilisation (TODO 282)',
    impl: function ({ mount = null, adjuster = 0, gyro = 0, vehicleRc = 0 } = {}) {
      const on = !!mount?.halve;
      const warnings = (!on && (adjuster > 0 || gyro > 0)) ? ['not counted'] : [];
      return { rc: (Number(mount?.rc) || 0) + vehicleRc + (on ? adjuster + gyro : 0), parts: [], warnings };
    },
  },
  {
    id: 'vweapon-side-craft-factor-dropped', suite: 'vehicle-weapon-recoil', ...VWRECOIL, method: 'handlingFactor',
    was: 'a hovercraft or watercraft added its recoil to Handling singly — R3R p.136: double for hovercraft, triple for watercraft (TODO 308)',
    impl: () => 1,
  },
  {
    id: 'vweapon-turret-side-fires', suite: 'vehicle-weapon-recoil', ...VWRECOIL, method: 'isSideFiring',
    was: 'a turret or pintle set to "side" put its recoil on Handling — only a FIXED mount has a side-firing arc (SR3 p.307, TODO 308)',
    impl: mount => String(mount?.mod?.system?.arc ?? '').toLowerCase() === 'side',
  },
  {
    id: 'vweapon-side-forward-fires', suite: 'vehicle-weapon-recoil', ...VWRECOIL, method: 'isSideFiring',
    was: 'every fixed mount counted as side-firing — only the side-facing ones interfere with handling (R3R p.136, TODO 308)',
    impl: mount => mount?.kind === 'fixed',
  },
  {
    id: 'vweapon-side-recoil-not-added', suite: 'vehicle-weapon-recoil', ...VWRECOIL, method: 'sideFire',
    was: 'the side-firing card told the driver to test against the plain Handling — the weapon\'s recoil is ADDED to it (SR3 p.307, TODO 308)',
    impl: function ({ mount, recoil = 0, handling = 0 } = {}) {
      if (!this.isSideFiring(mount)) return null;
      return { added: 0, against: Number(handling), factor: 1, note: 'Crash Test' };
    },
  },
  {
    id: 'vweapon-recoil-not-in-tn', suite: 'vehicle-weapon-recoil',
    source: { file: 'scripts/documents/SR3EItem.js',
              to:   'pilotSustain + pilotPerceive + vFire.recoilTN;',
              from: 'pilotSustain + pilotPerceive;' },
    was: 'the vehicle weapon rolled its fire-mode dialog but the recoil never reached the target number (TODO 282)',
  },
  {
    id: 'vweapon-side-card-not-posted', suite: 'vehicle-weapon-recoil',
    source: { file: 'scripts/documents/SR3EItem.js',
              to:   'await SR3EItem._postSideFireCard(actor, vmount, vFire.recoilTN);',
              from: 'void (actor, vmount, vFire.recoilTN);' },
    was: 'firing a side-facing fixed mount never posted the Handling penalty or offered the Crash Test (TODO 308)',
  },
  {
    id: 'weapon-damage-wooden-weapon-is-heavy-material', suite: 'weapon-damage', ...WDMG, method: 'defaultFor',
    was: 'a bow, a club or a whip started at Heavy Material 6 like a gun (the maintainer, 2026-12-17, TODO 367)',
    impl: () => 6,
  },
  {
    id: 'weapon-damage-tool-ignores-material', suite: 'weapon-damage',
    source: { file: 'scripts/SR3EWeaponDamage.js',
              to:   'rec ? WeaponDamage.rating(rec).base : WeaponDamage.defaultFor(weapon)',
              from: 'WeaponDamage.rating(rec).base' },
    was: 'the Weapon Damage dialog pre-filled 6 whatever the weapon was made of (TODO 367)',
  },
  // ── TODO 403 / 405 — Orthodox cybercombat: the icon's monitor, simsense overload, maneuvers, Slow ──
  {
    id: 'orthocc-monitor-modifies-nothing', suite: 'orthodox-cybercombat', ...ORTHOCC, method: 'cmPenalty',
    was: 'a damaged icon making its tests at the undamaged target number (the attack TN ignored orthodoxMatrixCM)',
    impl: () => 0,
  },
  {
    id: 'orthocc-monitor-uses-mdf-table', suite: 'orthodox-cybercombat', ...ORTHOCC, method: 'cmPenalty',
    was: 'the Orthodox sheet quoting MDF p.12 (+1 / +2 / +3 / +4) for the icon\'s monitor instead of the standard monitor, SR3 p.125',
    impl: function (b) { return b >= 10 ? 4 : b >= 6 ? 3 : b >= 3 ? 2 : b >= 1 ? 1 : 0; },
  },
  {
    id: 'orthocc-simsense-tn-flat', suite: 'orthodox-cybercombat', ...ORTHOCC, method: 'simsenseTN',
    was: 'the overload Willpower Test at one number whatever level the icon took (p.226: 2 / 3 / 5)',
    impl: () => 3,
  },
  {
    id: 'orthocc-simsense-deadly-tests', suite: 'orthodox-cybercombat', ...ORTHOCC, method: 'simsenseTN',
    was: 'Deadly damage asking for an overload test instead of crashing the icon outright (p.227)',
    impl: l => ({ L: 2, M: 3, S: 5, D: 5 })[l] ?? null,
  },
  {
    id: 'orthocc-simsense-from-black-ic', suite: 'orthodox-cybercombat', ...ORTHOCC, method: 'simsenseApplies',
    was: 'simsense overload on top of black IC damage (p.227: "no side effect")',
    impl: ({ attackerIsIC }) => !!attackerIsIC,
  },
  {
    id: 'orthocc-simsense-from-decker-attack', suite: 'orthodox-cybercombat', ...ORTHOCC, method: 'simsenseApplies',
    was: 'overload from another decker\'s Attack utility (only white or gray IC causes it, p.227)',
    impl: ({ blackIC }) => !blackIC,
  },
  {
    id: 'orthocc-ic-never-crashes', suite: 'orthodox-cybercombat', ...ORTHOCC, method: 'addBoxes',
    was: 'an IC icon taking 10 boxes and not crashing',
    impl: (cur, boxes) => ({ value: Math.min(10, (cur | 0) + (boxes | 0)), crashed: false, newlyCrashed: false }),
  },
  {
    id: 'orthocc-black-hammer-is-an-attack', suite: 'orthodox-cybercombat', ...ORTHOCC, method: 'offensiveKind',
    was: 'Black Hammer, Killjoy and Slow not told apart from the Attack utility (the dialog offered none of them)',
    impl: n => (/^\s*attack\b/i.test(n ?? '') ? 'attack' : null),
  },
  {
    id: 'orthomv-tie-succeeds', suite: 'orthodox-maneuvers', ...ORTHOMV, method: 'outcome',
    was: 'a tied maneuver succeeding (p.224: equal or greater opposing successes fail it)',
    impl: (a, d) => (a >= d && a > 0 ? { winner: 'mover', net: a - d } : d > a ? { winner: 'other', net: d - a } : { winner: 'none', net: 0 }),
  },
  {
    id: 'orthomv-cloak-on-wrong-side', suite: 'orthodox-maneuvers', ...ORTHOMV, method: 'sides',
    was: 'Cloak lowering the opposing icon\'s target number and Lock-On the maneuvering one\'s (p.224 has them the other way round)',
    impl: function (m, o) { const ev = m.evasion | 0, se = o.sensor | 0; return { atkDice: ev, atkTN: Math.max(2, se - (o.lockOn | 0) + (m.cm | 0)), defDice: se, defTN: Math.max(2, ev - (m.cloak | 0) + (o.cm | 0)) }; },
  },
  {
    id: 'orthomv-evade-ignores-tally', suite: 'orthodox-maneuvers', ...ORTHOMV, method: 'evadeTurns',
    was: 'IC re-detecting an evading icon after the full net successes whatever the tally did (p.225 shortens it a turn per point)',
    impl: net => Math.max(0, net | 0),
  },
  {
    id: 'orthomv-position-drops-parry', suite: 'orthodox-maneuvers', ...ORTHOMV, method: 'withPosition',
    was: 'the opponent\'s position attack ending a parry bonus (p.225 keeps it)',
    impl: function (s, mode, net) { return { ...this.stance(s), parry: null, position: { mode: mode === 'power' ? 'power' : 'tn', net: net | 0 } }; },
  },
  {
    id: 'orthomv-parry-spent-by-anyone', suite: 'orthodox-maneuvers', ...ORTHOMV, method: 'parryTN',
    was: 'a parry held against one icon taxing every attacker',
    impl: (s) => s?.parry?.net | 0,
  },
  {
    id: 'orthomv-position-never-spent', suite: 'orthodox-maneuvers', ...ORTHOMV, method: 'afterAttack',
    was: 'a position bonus lasting past the next attack (p.225: only until the next attack)',
    impl: function (a, t) { return { attacker: this.stance(a), target: this.stance(t) }; },
  },
  {
    id: 'orthomv-slow-per-success', suite: 'orthodox-maneuvers', ...ORTHOMV, method: 'slowOutcome',
    was: 'Slow costing an action per net success instead of per 2 (p.224)',
    impl: (s, i) => { const net = (s | 0) - (i | 0); return net > 0 ? { net, lost: net } : { net: 0, lost: 0 }; },
  },
  {
    id: 'orthomv-slow-hits-reactive-ic', suite: 'orthodox-maneuvers', ...ORTHOMV, method: 'slowWorks',
    was: 'Slow working on reactive IC (p.224: not vulnerable)',
    impl: () => true,
  },
  {
    id: 'orthocc-ic-attack-ignores-own-monitor', suite: 'orthodox-maneuvers',
    source: { file: 'scripts/documents/SR3EActor.js',
              to:   "const atkTN    = OrthodoxCybercombat.targetTN(code, 'intruding') + cmTN;",
              from: "const atkTN    = OrthodoxCybercombat.targetTN(code, 'intruding');" },
    was: 'a damaged IC attacking at the undamaged target number',
  },
  {
    id: 'orthocc-attack-is-complex', suite: 'orthodox-maneuvers',
    source: { file: 'scripts/documents/SR3EActor.js',
              to:   "charge(this, 'orthoCybercombat', 'Cybercombat')",
              from: "charge(this, 'matrixAction', 'Cybercombat')" },
    was: 'an Orthodox cybercombat attack charged as a Complex Action (SR3 p.226: Simple)',
  },
  {
    id: 'orthocc-no-overload-offer', suite: 'orthodox-maneuvers',
    source: { file: 'scripts/documents/SR3EActor.js',
              to:   '${game.sr3e.SR3EOrthoCyber.overloadButton({ ...ctx, blackIC: !!OrthodoxBlackIC.kind(ctx.icType) }, res.level)}',
              from: '' },
    was: 'white and gray IC damage never offering the simsense overload test',
  },
  {
    id: 'orthocc-persona-target-dropped', suite: 'orthodox-maneuvers',
    source: { file: 'scripts/documents/SR3EActor.js',
              to:   "if (targetActor.type !== 'ic') {\n      // A persona",
              from: "if (false) {\n      // A persona" },
    was: 'Black Hammer, Killjoy and the decker\'s Attack utility never reaching another decker\'s persona',
  },
  {
    id: 'vweapon-side-drive-test-plain-handling', suite: 'vehicle-weapon-recoil',
    source: { file: 'scripts/sheets/SR3EVehicleSheet.js',
              to:   'const handling = OffRoad.handling(actor) + defTnMod + sideAdd',
              from: 'const handling = OffRoad.handling(actor) + defTnMod' },
    was: 'the side-firing Driving Test rolled against the plain Handling — the recoil is added to it (R3 p.136, TODO 308)',
  },
  {
    id: 'vweapon-side-drive-anyone-rolls', suite: 'vehicle-weapon-recoil',
    source: { file: 'scripts/sr3e.js',
              to:   "if (!_isDeciderId(btn.dataset.deciderId)) return _denyBtn(btn, 'Only the driver (or the GM) makes this Driving Test.');",
              from: "if (!_mineId(btn.dataset.deciderId)) return _denyBtn(btn, 'Only the driver (or the GM) makes this Driving Test.');" },
    was: 'every owner of the vehicle could roll the side-firing Driving Test — a button that rolls is exactly one user\'s (CLAUDE.md)',
  },
  {
    id: 'vweapon-side-drive-not-offered', suite: 'vehicle-weapon-recoil',
    source: { file: 'scripts/documents/SR3EItem.js',
              to:   '<button class="sr-side-drive-btn"',
              from: '<button class="sr-side-gone-btn"' },
    was: 'the side-firing card offered only the Crash Test, not the Driving Test the book calls for (R3 p.136, TODO 308)',
  },
  /* ── The Karma award table, Karma Pool on extended actions, the Open Test re-roll · TODO 232 · SR3 p.242-248 ── */
  {
    id: 'award-team-invented-amounts', suite: 'karma-award', ...KARMAAWARD, method: 'team',
    was: 'the team three given invented defaults — SR3 p.242/p.244 names survival, success and danger but prints no amounts; they are the GM\'s',
    impl: () => 3,
  },
  {
    id: 'award-excellent-roleplaying-is-one', suite: 'karma-award', ...KARMAAWARD, method: 'rowValue',
    was: 'good and excellent roleplaying paying the same — SR3 p.244: 1 for mostly in character, 2 for excellent',
    impl: (rowId, pick) => (pick ? 1 : 0),
  },
  {
    id: 'award-dead-keep-the-team-share', suite: 'karma-award', ...KARMAAWARD, method: 'total',
    was: 'a character who did not survive still getting the team share — SR3 p.244: the gamemaster awards Karma to all SURVIVING team members',
    impl: ({ team = {}, picks = {}, extra = 0 } = {}) => KarmaAward_team(team) + KarmaAward_ind(picks, extra),
  },
  {
    id: 'award-no-ceiling-warning', suite: 'karma-award', ...KARMAAWARD, method: 'warnings',
    was: 'no word at all for an award past 12 — SR3 p.244: "greater than 12 points for a single adventure, however, is highly unlikely"',
    impl: () => [],
  },
  {
    id: 'karma-commit-spends-nothing', suite: 'karma-award', ...KARMA, method: 'commit',
    was: 'committing Karma Pool to an extended action not spending it — SR3 p.248: the points go to the Skill Test when the task begins',
    impl: (sys, { id, label, points }) => ({ update: { karmaPoolSpent: sys?.karmaPoolSpent ?? 0, karmaPoolCommitments: [{ id, label, points }] }, over: false }),
  },
  {
    id: 'karma-refresh-ignores-extended-action', suite: 'karma-award', ...KARMA, method: 'refreshHold',
    was: 'the Karma Pool refreshing with an extended action still open — SR3 p.248: it does not refresh until the action is completed',
    impl: () => ({ held: false, labels: [] }),
  },
  {
    id: 'karma-opentest-reroll-flat-price', suite: 'karma-award', ...KARMA, method: 'openTestRerollCost',
    was: 'an Open Test re-roll charging a point a die — SR3 p.246: 1, then 2 more (3), then 3 more (6)',
    impl: dice => Math.max(0, Math.trunc(Number(dice)) || 0),
  },
  {
    id: 'opentest-reroll-highest-die', suite: 'karma-award', ...OPENTEST, method: 'rerollLowest',
    was: 'the Karma re-roll taking the HIGHEST dice — the highest die is the Open Test\'s result, so the low ones are the ones to re-roll (SR3 p.246)',
    impl: (totals, k, rng) => { const out = [...totals]; const idx = totals.map((v, i) => [v, i]).sort((a, b) => b[0] - a[0]).slice(0, k).map(x => x[1]); for (const i of idx) out[i] = rng(); return out; },
  },
  {
    id: 'heal-record-not-offered-in-downtime', suite: 'healing-time', ...HEALTIME, method: 'offerOrder',
    was: 'the ⏳ record offered only In session — TODO 196: the GM can record a healing result in either mode',
    impl: waits => (waits ? ['record', 'now'] : ['now']),
  },
  {
    id: 'heal-no-apply-now', suite: 'healing-time', ...HEALTIME, method: 'offerOrder',
    was: 'the result only recordable, never appliable at once — offer both, the GM decides (TODO 196)',
    impl: () => ['record'],
  },
  {
    id: 'heal-repeat-record-unnoticed', suite: 'healing-time', ...HEALTIME, method: 'overlaps',
    was: 'a second record on the same track not warned — it would land the same step twice',
    impl: () => [],
  },
  {
    id: 'heal-sheet-shows-other-patients', suite: 'healing-time', ...HEALTIME, method: 'forPatient',
    was: 'a patient\'s sheet listing everybody\'s pending recoveries',
    impl: recs => recs,
  },
  // ── TODO 404 — Orthodox IC that does not fight like killer IC ──
  {
    id: 'orthoic-crippler-is-ripper', suite: 'orthodox-ic', ...ORTHOIC, method: 'kind',
    was: 'a crippler read as a ripper because its name contains "rip" — it would then shoot the MPCP',
    impl: t => /crippl|rip/i.test(String(t)) ? 'ripper' : (['probe', 'scramble', 'killer', 'blaster', 'sparky', 'trace'].find(k => String(t).toLowerCase().includes(k)) ?? null),
  },
  {
    id: 'orthoic-crippler-below-one', suite: 'orthodox-ic', ...ORTHOIC, method: 'cripple',
    was: 'a crippler taking an icon attribute below 1 (SR3 p.227: it cannot)',
    impl: ({ icHits, deckerHits, current, ripper = false }) => { const net = Math.max(0, icHits - deckerHits); const loss = Math.min(Math.floor(net / 2), current);
      return { net, loss, value: current - loss, floor: 0, atZero: ripper && current - loss === 0 && current > 0 }; },
  },
  {
    id: 'orthoic-crippler-one-net-hurts', suite: 'orthodox-ic', ...ORTHOIC, method: 'cripple',
    was: '1 net success lowering the attribute (p.227: "1 net success does no damage")',
    impl: ({ icHits, deckerHits, current, ripper = false }) => { const net = Math.max(0, icHits - deckerHits); const floor = ripper ? 0 : 1;
      const loss = Math.min(Math.ceil(net / 2), Math.max(0, current - floor)); return { net, loss, value: current - loss, floor, atZero: ripper && current - loss === 0 && current > 0 }; },
  },
  {
    id: 'orthoic-crippler-tie-hurts', suite: 'orthodox-ic', ...ORTHOIC, method: 'cripple',
    was: 'the decker tying the IC\'s successes still losing a point (p.227: equal or greater and the IC does no damage)',
    impl: ({ icHits, deckerHits, current, ripper = false }) => { const net = icHits - deckerHits + 2; const floor = ripper ? 0 : 1;
      const loss = Math.min(Math.floor(Math.max(0, net) / 2), Math.max(0, current - floor)); return { net: Math.max(0, net), loss, value: current - loss, floor, atZero: false }; },
  },
  {
    id: 'orthoic-ripper-never-zero-trigger', suite: 'orthodox-ic', ...ORTHOIC, method: 'cripple',
    was: 'a ripper that reduces an attribute to 0 never getting its Ripper Test against the MPCP (p.229)',
    impl: ({ icHits, deckerHits, current, ripper = false }) => { const net = Math.max(0, icHits - deckerHits); const floor = ripper ? 0 : 1;
      const loss = Math.min(Math.floor(net / 2), Math.max(0, current - floor)); return { net, loss, value: current - loss, floor, atZero: false }; },
  },
  {
    id: 'orthoic-sparky-no-plus-two', suite: 'orthodox-ic', ...ORTHOIC, method: 'mpcpShot',
    was: 'the Sparky Test at MPCP, not MPCP + 2 (p.229)',
    impl: (kind, { rating, mpcp, hardening = 0 }) => ({ dice: kind === 'black' ? rating * 2 : rating, tn: Math.max(2, mpcp + hardening) }),
  },
  {
    id: 'orthoic-hardening-ignored-on-mpcp', suite: 'orthodox-ic', ...ORTHOIC, method: 'mpcpShot',
    was: 'Hardening not raising the target number of the blaster / ripper / sparky test (p.228-229)',
    impl: (kind, { rating, mpcp }) => ({ dice: kind === 'black' ? rating * 2 : rating, tn: Math.max(2, mpcp + (kind === 'sparky' ? 2 : 0)) }),
  },
  {
    id: 'orthoic-black-single-rating', suite: 'orthodox-ic', ...ORTHOIC, method: 'mpcpShot',
    was: 'black IC\'s parting shot at the MPCP at its own Rating instead of double (p.230)',
    impl: (kind, { rating, mpcp, hardening = 0 }) => ({ dice: rating, tn: Math.max(2, mpcp + (kind === 'sparky' ? 2 : 0) + hardening) }),
  },
  {
    id: 'orthoic-mpcp-loss-per-success', suite: 'orthodox-ic', ...ORTHOIC, method: 'mpcpLoss',
    was: 'the MPCP dropping 1 per SUCCESS instead of 1 per 2 (p.228)',
    impl: (mpcp, successes) => { const loss = Math.min(mpcp, successes); return { loss, value: mpcp - loss, destroyed: mpcp > 0 && mpcp - loss === 0 }; },
  },
  {
    id: 'orthoic-sparky-damage-unstaged', suite: 'orthodox-ic', ...ORTHOIC, method: 'sparkyDamage',
    was: 'sparky\'s jolt never staging up with the Sparky Test\'s successes (p.229)',
    impl: ({ rating, hardening = 0 }) => ({ power: Math.max(1, rating - hardening), level: 'M', isStun: true }),
  },
  {
    id: 'orthoic-sparky-damage-ignores-hardening', suite: 'orthodox-ic', ...ORTHOIC, method: 'sparkyDamage',
    was: 'Hardening not lowering the Power of the sparky jolt (p.229)',
    impl: ({ rating, successes }) => ({ power: rating, level: ['L', 'M', 'S', 'D'][Math.min(3, 1 + Math.floor(successes / 2))], isStun: true }),
  },
  {
    id: 'orthoic-blaster-stays-quiet', suite: 'orthodox-ic', ...ORTHOIC, method: 'shootsOnCrash',
    was: 'blaster IC that crashes the icon never testing against the MPCP (p.228)',
    impl: kind => kind === 'sparky',
  },
  {
    id: 'orthoic-black-rating-flat', suite: 'orthodox-ic', ...ORTHOIC, method: 'blackRating',
    was: 'black IC\'s Rating not rising by 2 once the icon is down (p.230)',
    impl: rating => rating,
  },
  {
    id: 'orthoic-cold-asist-still-lethal', suite: 'orthodox-ic', ...ORTHOIC, method: 'effectiveBlack',
    was: 'lethal black IC killing a decker on a cold ASIST (Matrix p.109: it acts as non-lethal)',
    impl: kind => kind,
  },
  {
    id: 'orthoic-location-rounds-up', suite: 'orthodox-ic', ...ORTHOIC, method: 'locationTurns',
    was: 'the trace\'s location cycle rounded up instead of down (Matrix p.104: full Combat Turns)',
    impl: ({ jackpointTrace = 0, camo = 0, net }) => net < 1 ? null : Math.max(1, Math.ceil((10 + jackpointTrace + camo) / net)),
  },
  {
    id: 'orthoic-location-ignores-camo', suite: 'orthodox-ic', ...ORTHOIC, method: 'locationTurns',
    was: 'the Camo utility not lengthening the location cycle (Matrix p.104)',
    impl: ({ jackpointTrace = 0, net }) => net < 1 ? null : Math.max(1, Math.floor((10 + jackpointTrace) / net)),
  },
  {
    id: 'orthoic-redirect-no-tn', suite: 'orthodox-ic', ...ORTHOIC, method: 'traceHuntTN',
    was: 'Redirect Datatrail not making the trace harder to hit with (Matrix p.104: +1 TN each)',
    impl: baseTN => Math.max(2, baseTN),
  },
  {
    id: 'orthoic-trace-no-tally-bonus', suite: 'orthodox-ic', ...ORTHOIC, method: 'tracedTally',
    was: 'a traced intruder\'s tally increases carrying no extra point (Matrix p.105)',
    impl: increase => increase,
  },
  {
    id: 'orthoic-trace-no-targeting-bonus', suite: 'orthodox-ic', ...ORTHOIC, method: 'tracedAttackTN',
    was: 'a traced intruder\'s attackers not getting −1 TN (Matrix p.105)',
    impl: baseTN => Math.max(2, baseTN),
  },
  {
    id: 'orthoic-scramble-never-destroys', suite: 'orthodox-ic', ...ORTHOIC, method: 'scrambleDestroys',
    was: 'a successful Scramble Test leaving the data intact (p.228)',
    impl: () => false,
  },
  {
    id: 'orthoic-probe-vs-flat-tn', suite: 'orthodox-ic', ...ORTHOIC, method: 'probeTest',
    was: 'the Probe Test against a fixed target number instead of the decker\'s Detection Factor (p.228)',
    impl: rating => ({ dice: Math.max(1, rating), tn: 4 }),
  },
  {
    id: 'orthoic-detection-factor-full-masking', suite: 'orthodox-ic', ...ORTHOIC, method: 'detectionFactor',
    was: 'Detection Factor = full Masking instead of half (p.207)',
    impl: (masking, sleaze = 0) => sleaze > 0 ? Math.ceil((masking + sleaze) / 2) : masking,
  },
  {
    id: 'orthoic-attack-goes-straight-to-killer', suite: 'orthodox-ic',
    source: { file: 'scripts/documents/SR3EActor.js',
              to:   'if (await game.sr3e.SR3EOrthoIC.start(this)) return;',
              from: '' },
    was: 'probe, scramble, crippler, ripper and trace IC all attacking as killer IC (the whole of TODO 404)',
  },
  {
    id: 'orthoic-decker-black-hammer-shoots', suite: 'orthodox-ic',
    source: { file: 'scripts/SR3EOrthoIC.js',
              to:   'if (ctx.attackerIsDecker || !ctx.icActorId) return',
              from: 'if (!ctx.icActorId) return' },
    was: 'a decker\'s own Black Hammer shooting the target\'s MPCP like black IC (p.221: it lacks the blaster-like capabilities)',
  },
  {
    id: 'orthoic-traced-decker-full-tn', suite: 'orthodox-ic',
    source: { file: 'scripts/documents/SR3EActor.js',
              to:   'data-tn="${OrthodoxIC.tracedAttackTN(atkTN + icOpts.tn + modsOf(a).tn, tracedOf(a))}"',
              from: 'data-tn="${atkTN + modsOf(a).tn}"' },
    was: 'proactive IC attacking a traced decker at the ordinary TN (Matrix p.105)',
  },
  {
    id: 'orthoic-black-crash-dumps', suite: 'orthodox-ic',
    source: { file: 'scripts/documents/SR3EActor.js',
              to:   '${extras.iconDown ? \'☠ Icon Down\' : \'⚡ Cyberdeck Crashed\'}',
              from: '⚡ Cyberdeck Crashed' },
    was: 'a black IC that downs the icon being treated as an ordinary crash that cuts the connection (p.230)',
  },
  // ── TODO 430 — the Matrix book's new IC ──
  {
    id: 'orthoic430-cerebropathic-is-black', suite: 'orthodox-ic', ...ORTHOIC, method: 'kind',
    was: 'cerebropathic IC read as plain black IC, so its last shot went at the MPCP (Matrix p.107)',
    impl: t => { const s = String(t).toLowerCase(); if (s.includes('black')) return 'black'; if (s.includes('pavlov')) return 'pavlov'; if (s.includes('scout')) return 'scout'; if (/data[\s-]*bomb/.test(s)) return 'databomb'; return null; },
  },
  {
    id: 'orthoic430-bomb-goes-off-unaccessed', suite: 'orthodox-ic', ...ORTHOIC, method: 'bombExplodes',
    was: 'a data bomb exploding although the System Test to access the file failed (Matrix p.103)',
    impl: ({ defused = false }) => !defused,
  },
  {
    id: 'orthoic430-pavlov-threshold-inclusive', suite: 'orthodox-ic', ...ORTHOIC, method: 'pavlovAccess',
    was: 'Pavlov IC letting an access through at exactly half its Rating (Matrix p.104: MORE than the threshold)',
    impl: (successes, rating) => successes >= Math.floor(rating / 2),
  },
  {
    id: 'orthoic430-pavlov-threshold-rounds-up', suite: 'orthodox-ic', ...ORTHOIC, method: 'pavlovThreshold',
    was: "Pavlov's threshold rounded up (Matrix p.104: round down)",
    impl: rating => Math.ceil(rating / 2),
  },
  {
    id: 'orthoic430-pavlov-does-d', suite: 'orthodox-ic', ...ORTHOIC, method: 'bombDamage',
    was: "Pavlov IC doing a data bomb's (Rating)D instead of (Rating)M (Matrix p.104)",
    impl: ({ rating }) => ({ power: Math.max(1, rating), level: 'D' }),
  },
  {
    id: 'orthoic430-bomb-ignores-armor', suite: 'orthodox-ic', ...ORTHOIC, method: 'bombResistTN',
    was: 'Armor not taking the Power off a data bomb (Matrix p.103)',
    impl: ({ rating }) => Math.max(2, rating),
  },
  {
    id: 'orthoic430-bomb-stages-per-success', suite: 'orthodox-ic', ...ORTHOIC, method: 'bombStaged',
    was: 'a data bomb staged down a level per success instead of per 2 (SR3 p.226)',
    impl: ({ kind, successes }) => { const L = ['L', 'M', 'S', 'D'], B = { L: 1, M: 3, S: 6, D: 10 }; const i = L.indexOf(kind === 'pavlov' ? 'M' : 'D') - successes; return i < 0 ? { level: null, boxes: 0, damaged: false } : { level: L[i], boxes: B[L[i]], damaged: true }; },
  },
  {
    id: 'orthoic430-pavlov-crashes', suite: 'orthodox-ic', ...ORTHOIC, method: 'bombTally',
    was: 'Pavlov IC adding its Rating to the tally as if it had crashed (Matrix p.104: it stays armed)',
    impl: ({ rating, suppressed = false }) => suppressed ? 0 : rating,
  },
  {
    id: 'orthoic430-bomb-tally-ignores-suppress', suite: 'orthodox-ic', ...ORTHOIC, method: 'bombTally',
    was: 'a suppressed data bomb still raising the tally (Matrix p.103)',
    impl: ({ kind, rating }) => kind === 'databomb' ? rating : 0,
  },
  {
    id: 'orthoic430-scout-uncapped', suite: 'orthodox-ic', ...ORTHOIC, method: 'scoutBonus',
    was: "scout IC's probing dice growing past its Rating (Matrix p.104)",
    impl: (current, successes) => current + successes,
  },
  {
    id: 'orthoic430-scout-not-cumulative', suite: 'orthodox-ic', ...ORTHOIC, method: 'scoutBonus',
    was: 'a second probing test replacing instead of adding to the first (Matrix p.104)',
    impl: (current, successes, rating) => Math.min(rating, successes),
  },
  {
    id: 'orthoic430-brain-single-rating', suite: 'orthodox-ic', ...ORTHOIC, method: 'brainTest',
    was: 'the cerebropathic shot rolling its Rating, not double (Matrix p.107)',
    impl: ({ rating, willpower, intelligence }) => ({ dice: Math.max(1, rating), tn: Math.max(2, Math.max(willpower, intelligence)) }),
  },
  {
    id: 'orthoic430-brain-lower-attribute', suite: 'orthodox-ic', ...ORTHOIC, method: 'brainTest',
    was: 'the cerebropathic TN using the LOWER of Willpower and Intelligence (Matrix p.107: the higher)',
    impl: ({ rating, willpower, intelligence }) => ({ dice: Math.max(1, rating * 2), tn: Math.max(2, Math.min(willpower, intelligence)) }),
  },
  {
    id: 'orthoic430-brain-cold-not-immune', suite: 'orthodox-ic', ...ORTHOIC, method: 'brainStress',
    was: 'a cold ASIST suffering the Stress of cerebropathic IC (Matrix p.107: immune)',
    impl: ({ successes, iccm = false }) => ({ points: iccm ? Math.floor(successes / 2) : successes, immune: false, halved: !!iccm }),
  },
  {
    id: 'orthoic430-brain-iccm-no-halving', suite: 'orthodox-ic', ...ORTHOIC, method: 'brainStress',
    was: 'an ICCM filter not halving cerebropathic Stress (Matrix p.107)',
    impl: ({ successes, cold = false }) => cold ? { points: 0, immune: true, halved: false } : { points: successes, immune: false, halved: false },
  },
  {
    id: 'orthoic430-brain-table-shifted', suite: 'orthodox-ic', ...ORTHOIC, method: 'brainStressTarget',
    was: 'the Cerebropathic Effects Table off by one: 5 as Willpower (Matrix p.107: 4)',
    impl: d => d <= 4 ? 'intelligence' : d === 5 ? 'willpower' : 'implant',
  },
  {
    id: 'orthoic430-psycho-ignores-level', suite: 'orthodox-ic', ...ORTHOIC, method: 'psychoTN',
    was: "psychotropic IC's Willpower TN ignoring the Damage Level (Matrix p.108)",
    impl: ({ rating, cold = false }) => Math.max(2, rating - (cold ? 2 : 0)),
  },
  {
    id: 'orthoic430-psycho-cold-no-bonus', suite: 'orthodox-ic', ...ORTHOIC, method: 'psychoTN',
    was: 'a cold ASIST not lowering the psychotropic TN by 2 (Matrix p.108)',
    impl: ({ rating, level }) => Math.max(2, rating + ({ L: 1, M: 2, S: 3, D: 4 }[level] ?? 0)),
  },
  {
    id: 'orthoic430-psycho-success-implants', suite: 'orthodox-ic', ...ORTHOIC, method: 'psychoImplanted',
    was: 'a successful Willpower Test implanting the conditioning (Matrix p.108: success means no effect)',
    impl: successes => successes >= 1,
  },
  {
    id: 'orthoic430-psycho-therapy-hours', suite: 'orthodox-ic', ...ORTHOIC, method: 'psychoCare',
    was: 'psychotherapy taking the Rating in hours instead of Rating × 2 (Matrix p.109)',
    impl: ({ rating, willpower = 0, pab = 0 }) => ({ detectTN: Math.max(2, willpower - pab), detectHours: rating, monthlyTN: Math.max(2, rating), therapyHours: rating, mindProbeSuccesses: 5 }),
  },
  {
    id: 'orthoic430-psycho-card-silent', suite: 'orthodox-ic',
    source: { file: 'scripts/documents/SR3EActor.js',
              to:   '${game.sr3e.SR3EOrthoIC.variantHtml(ctx, staged)}',
              from: '' },
    was: 'psychotropic IC hits carrying no Willpower Test (Matrix p.108)',
  },
  {
    id: 'orthoic430-cerebropathic-shoots-mpcp', suite: 'orthodox-ic',
    source: { file: 'scripts/SR3EOrthoIC.js',
              to:   "if (IC.kind(ctx.icType) === 'cerebropathic') {",
              from: 'if (false) {' },
    was: 'cerebropathic IC taking the ordinary black-IC MPCP shot instead of one at the brain (Matrix p.107)',
  },
  {
    id: 'orthoic430-variant-crash-cuts-link', suite: 'orthodox-ic',
    source: { file: 'scripts/SR3EOrthoIC.js',
              to:   'if (IC.isBlack(kind)) {',
              from: "if (kind === 'black') {" },
    was: 'a cerebropathic or psychotropic IC that downs the icon cutting the connection like white IC (it is black IC, p.230)',
  },
  {
    id: 'orthoic430-variant-lethal', suite: 'orthodox-ic',
    source: { file: 'scripts/data/orthodox-black-ic.mjs',
              to:   "if (/cerebropathic|psychotropic/.test(t)) return 'nonlethal';",
              from: '' },
    was: 'cerebropathic and psychotropic IC resisted as LETHAL black IC (Body, Physical) — they are non-lethal variants (Matrix pp.107-108)',
  },
  {
    id: 'orthoic430-scout-dice-not-spent', suite: 'orthodox-ic',
    source: { file: 'scripts/documents/SR3EActor.js',
              to:   "await deckerActor.unsetFlag('The2ndChumming3e', 'scoutDice');",
              from: 'void 0;' },
    was: 'a scout\'s extra dice staying on the intruder for every later attack instead of the next one (Matrix p.104)',
  },
  {
    id: 'orthoic430-scout-dice-not-prefilled', suite: 'orthodox-ic',
    source: { file: 'scripts/documents/SR3EActor.js',
              to:   'data-dice="${OrthodoxIC.scoutAttackDice(icOpts.dice, scoutOf(a))}"',
              from: 'data-dice="${secVal}"' },
    was: 'the next IC attack not rolling the scout\'s extra Security Value dice (Matrix p.104)',
  },
  {
    id: 'orthoic430-scout-cannot-fight', suite: 'orthodox-ic',
    source: { file: 'scripts/SR3EOrthoIC.js',
              to:   "if (got.mode === 'fight') return false;",
              from: "if (got.mode === 'fight') return true;" },
    was: 'a scout that has been attacked having no way to fight as killer IC (Matrix p.104)',
  },
  {
    id: 'orthoic430-will-test-gm-only', suite: 'orthodox-ic',
    source: { file: 'scripts/sr3e.js',
              to:   "(pl.test === 'bomb' || pl.test === 'will') ?",
              from: "(pl.test === 'bomb') ?" },
    was: 'the psychotropic Willpower Test being the GM\'s roll instead of the victim\'s',
  },
  {
    id: 'orthoic430-flaw-counts-at-creation', suite: 'orthodox-ic',
    source: { file: 'scripts/SR3EOrthoIC.js',
              to:   "origin: 'play', gmApproved: true,",
              from: "origin: 'creation', gmApproved: true," },
    was: 'a conditioning Flaw added as a creation Flaw, skewing the Build Point balance',
  },
  {
    id: 'opentest-chase-no-karma-button', suite: 'karma-award',
    source: { file: 'scripts/SR3EVehicleChase.js',
              to:   "karmaHtml(driver, { kind: 'chase'",
              from: "karmaHtml(driver, { kind: 'none'" },
    was: 'the Chase Scene Driver Points Open Test offering no Karma Pool re-roll — every Open Test may (SR3 p.246, the maintainer 2026-12-17)',
  },
  {
    id: 'opentest-centering-no-karma-button', suite: 'karma-award',
    source: { file: 'scripts/SR3EMetamagic.js',
              to:   "karmaHtml(actor, { kind: 'centering'",
              from: "karmaHtml(actor, { kind: 'none'" },
    was: 'the adept Centering Open Test offering no Karma Pool re-roll',
  },
  {
    id: 'opentest-chase-reroll-spends-first', suite: 'karma-award',
    source: { file: 'scripts/SR3EOpenTest.js',
              to:   "if (kind === 'chase' && !game.sr3e.SR3EVehicleChase?.instance?.rendered)",
              from: "if (false && !game.sr3e.SR3EVehicleChase?.instance?.rendered)" },
    was: 'a Driver Points re-roll with no chase window open spending the Karma Pool and landing nowhere',
  },
  {
    id: 'opentest-centering-reroll-posts-sheet-card', suite: 'karma-award',
    source: { file: 'scripts/SR3EOpenTest.js',
              to:   "if (kind === 'centering') return game.sr3e.SR3EMetamagic.postCenteringRoll(actor, next);",
              from: "" },
    was: 'a Centering re-roll coming back as a plain sheet card, losing the Centering dice line',
  },
  /* ── TODO 368: gyros ─────────────────────────────────────────────────────────────────────────── */
  {
    id: 'gyro-cyberarm-and-harness-summed', suite: 'gyro-sources', ...GYRO368, method: 'pick', needsOriginal: 'pickOriginal',
    was: 'a harness and a Cyberarm Gyromount ADDED together — a weapon is held by one mount, so the higher counts (SR3 p.280, M&M p.36; TODO 368)',
    impl: function (p) { const r = this.pickOriginal(p); return { ...r, rating: r.sources.reduce((n, x) => n + x.rating, 0) }; },
  },
  {
    id: 'gyro-cyberarm-ignores-weapon-size', suite: 'gyro-sources', ...GYRO368, method: 'tooHeavyForCyberarm',
    was: 'the cyberarm gyromount held a heavy machine gun or an assault cannon — M&M p.36: up to and including a light machine gun (TODO 368)',
    impl: () => false,
  },
  {
    id: 'gyro-cyberarm-loose-counts', suite: 'gyro-sources', ...GYRO368, method: 'pick', needsOriginal: 'pickOriginal2',
    was: 'a Cyberarm Gyromount sitting loose, in no limb, still gave its 3 — M&M p.36: it works only while installed in a cyberarm (TODO 368)',
    impl: function (p) { return this.pickOriginal2({ ...p, cyberarms: (p.cyberarms ?? []).map(c => ({ ...c, builtIn: true })) }); },
  },
  {
    id: 'gyro-cyberarm-rated-as-harness', suite: 'gyro-sources', ...GYRO368, method: 'cyberarmRating',
    was: 'the cyberarm gyromount read as a standard harness 5 — M&M p.36 prints 3 points of recoil reduction (TODO 368)',
    impl: item => (Number(item?.system?.rating) > 0 ? Number(item.system.rating) : 5),
  },
  {
    id: 'gyro-vehicle-penalty-off-by-one', suite: 'gyro-sources', ...GYRO368, method: 'handlingPenalty',
    was: 'a vehicle gyro at exactly Body already cost Handling — R3 p.142: +1 Handling for every point GREATER than Body (TODO 368)',
    impl: (total, body) => (Number(total) >= Number(body) ? Number(total) - Number(body) + 1 : 0),
  },
  {
    id: 'gyro-vehicle-handling-ignored', suite: 'gyro-sources', ...GYRO368, method: 'handlingPenalty',
    was: 'a vehicle with gyro-stabilisation far over its Body kept its Handling — R3 p.142: +1 Handling a point over (TODO 368)',
    impl: () => 0,
  },
  {
    id: 'gyro-vehicle-max-is-body', suite: 'gyro-sources', ...GYRO368, method: 'maxLevel',
    was: 'the most vehicle gyro levels read as Body, not Body x 2 (R3 p.142; TODO 368)',
    impl: body => Math.max(0, Number(body) || 0),
  },
  {
    id: 'gyro-actor-ignores-cyberarm', suite: 'gyro-sources', ...ACTOR, method: 'gyroFor',
    was: 'the shooter\'s gyro read only the worn harness — an installed Cyberarm Gyromount never reduced recoil (TODO 368)',
    impl: function (actor) { const h = this.gyroMount(actor); return { rating: h ? 5 : 0, source: h ? 'harness' : null, name: '', sources: [], warnings: [] }; },
  },
  {
    id: 'gyro-weapon-not-passed', suite: 'gyro-sources',
    source: { file: 'scripts/documents/SR3EItem.js', to: 'gyroFor(actor, this)', from: 'gyroFor(actor)' },
    was: 'rollWeapon asked for the gyro without the weapon, so a cyberarm gyromount held a heavy machine gun (TODO 368)',
  },
  /* ── TODO 239: Shock Glove charges ───────────────────────────────────────────────────────────── */
  {
    id: 'shock-glove-ten-charges', suite: 'shock-charges', ...SHOCKCH, method: 'capacity', needsOriginal: 'capacityOriginal',
    was: 'the Shock Glove held 10 discharges — SR3 p.276: eight (TODO 239)',
    impl: function (item) { const c = this.capacityOriginal(item); return c === 8 ? 10 : c; },
  },
  {
    id: 'shock-spend-below-zero', suite: 'shock-charges', ...SHOCKCH, method: 'spend',
    was: 'a spent weapon went to −1 on the next spend — nothing is left to take (TODO 239)',
    impl: function (item, now = 0, n = 1) { const left = this.left(item, now); if (left === null) return { left: null, update: {} };
      const next = left - n; return { left: next, update: { 'system.chargesLeft': next, 'system.rechargeAt': 0 } }; },
  },
  {
    id: 'shock-spent-weapon-still-delivers', suite: 'shock-charges', ...SHOCKCH, method: 'delivers',
    was: 'a Shock Glove with no charge left still delivered its extra 7S Stun — SR3 p.276: it must recharge first (TODO 239)',
    impl: function (item, now = 0) { return { delivers: true, tracked: this.tracked(item), state: this.state(item, now), warning: '' }; },
  },
  {
    id: 'shock-recharge-always-instant', suite: 'shock-charges', ...SHOCKCH, method: 'recharge',
    was: 'the Shock Glove was full the moment recharge was clicked — SR3 p.276: a 1-hour recharge (TODO 239)',
    impl: (item, now = 0) => ({ instant: true, until: Number(now) || 0, update: { 'system.chargesLeft': null, 'system.rechargeAt': 0 } }),
  },
  {
    id: 'shock-finished-recharge-stays-empty', suite: 'shock-charges', ...SHOCKCH, method: 'left',
    was: 'a glove whose hour was up still read 0 — the finished recharge must give it back its charges (TODO 239)',
    impl: function (item, now = 0) {
      const max = this.capacity(item);
      if (max <= 0) return null;
      if (this.recharging(item, now)) return 0;
      const s = item?.system?.chargesLeft;
      return (s === null || s === undefined || s === '') ? max : Math.min(max, Math.max(0, Math.trunc(Number(s))));
    },
  },
  {
    id: 'shock-hand-recharges-in-an-hour', suite: 'shock-charges', ...SHOCKCH, method: 'rechargeSeconds', needsOriginal: 'rechargeSecondsOriginal',
    was: 'the Shock Hand was given the glove\'s 1-hour recharge — M&M p.42 prints no time, so it is full at once (TODO 239)',
    impl: function (item) { return this.rechargeSecondsOriginal(item) || 3600; },
  },
  {
    id: 'shock-text-fix-overwrites', suite: 'shock-charges', ...SHOCKCH, method: 'fixItem',
    was: 'the migration replaced a Shock Glove\'s whole description, a GM\'s own words included (TODO 239)',
    impl: item => (item?.type === 'melee' && /shock (glove|hand)/i.test(item?.name ?? '') ? { 'system.description': '<p>replaced</p>' } : null),
  },
  {
    id: 'shock-spent-extra-still-posted', suite: 'shock-charges',
    source: { file: 'scripts/documents/SR3EActor.js', to: 'extraCode && _charge.delivers\n      ? SR3EActor._shockExtraHtml(', from: 'extraCode\n      ? SR3EActor._shockExtraHtml(' },
    was: 'the melee card posted the glove\'s extra Resist button even with no charge left (TODO 239)',
  },
  {
    id: 'shock-charge-anyone-spends', suite: 'shock-charges',
    source: { file: 'scripts/sr3e.js', to: "if (pl && !_mineId(pl.actorId)) return _denyBtn(btn, 'Only the weapon’s owner (or the GM) spends its charge.');", from: "if (pl && false) return _denyBtn(btn, 'Only the weapon’s owner (or the GM) spends its charge.');" },
    was: 'any player could spend a charge off another character\'s glove (TODO 239)',
  },
  {
    id: 'shock-override-anyone', suite: 'shock-charges',
    source: { file: 'scripts/sr3e.js', to: "if (!game.user.isGM) return _denyBtn(btn, 'Only the GM delivers the shock of a spent weapon.');", from: "if (false) return _denyBtn(btn, 'Only the GM delivers the shock of a spent weapon.');" },
    was: 'any player could deliver a spent glove\'s shock anyway (TODO 239)',
  },
  /* ── TODO 431 — the Shadowrun Companion's contacts and enemies (SRComp pp.59-72) ── */
  {
    id: 'comp-upkeep-flat-cost', suite: 'companion-contacts', ...CC_UPKEEP, method: 'cost',
    was: 'every contact cost the Level 1 figure (500¥) a year; the Contact Upkeep Table is 500 / 3,000 / 7,000 (SRComp p.60)',
    impl: () => 500,
  },
  {
    id: 'comp-upkeep-skipped-years-forgiven', suite: 'companion-contacts', ...CC_UPKEEP, method: 'status', needsOriginal: 'statusOriginal',
    was: 'a year with no payment at all was not counted as a lapse, only a short one (SRComp p.60: the Level drops when the cost is not spent)',
    impl: function (sys, wt) { const r = this.statusOriginal(sys, wt); const rec = Math.trunc(Number(sys?.upkeepYear)) || 0; return { ...r, lapsedYears: rec > 0 && rec < r.year ? ((Math.trunc(Number(sys.upkeepSpent)) || 0) < r.due ? 1 : 0) : 0 }; },
  },
  {
    id: 'comp-level-1-drops-to-0', suite: 'companion-contacts', ...CC_UPKEEP, method: 'drop',
    was: 'a Level 1 contact "dropped a Level" instead of being lost (its three options: gone, an enemy, Bad Reputation) (SRComp p.60)',
    impl: level => ({ level: Math.max(0, (Number(level) || 1) - 1), lost: false }),
  },
  {
    id: 'comp-raise-cost-old-level', suite: 'companion-contacts', ...CC_RAISE, method: 'cost',
    was: 'a raise cost twice the CURRENT Level (2 / 4) instead of twice the new one (4 / 6) (SRComp p.60)',
    impl: level => { const l = Math.min(3, Math.max(1, Math.trunc(Number(level)) || 1)); return l >= 3 ? null : 2 * l; },
  },
  {
    id: 'comp-raise-past-level-3', suite: 'companion-contacts', ...CC_RAISE, method: 'cost',
    was: 'a Level 3 contact could be raised to Level 4 (SRComp p.60: contacts go to Level 3)',
    impl: level => 2 * ((Math.min(3, Math.max(1, Math.trunc(Number(level)) || 1))) + 1),
  },
  {
    id: 'comp-fof-levels-reversed', suite: 'companion-contacts', ...CC_FOF, method: 'row',
    was: 'the FOF table was read bottom-up: Level 1 got the Level 3 row (+2) and Level 3 the +6 (SRComp p.62)',
    impl: level => ({ 1: { tn: 2, multiplier: null, wrongParty: 0 }, 2: { tn: 4, multiplier: 2, wrongParty: -1 }, 3: { tn: 6, multiplier: 3, wrongParty: -2 } })[Math.min(3, Math.max(1, Math.trunc(Number(level)) || 1))],
  },
  {
    id: 'comp-fof-after-first-ignored', suite: 'companion-contacts', ...CC_FOF, method: 'chain',
    was: 'a second FOF added only its own row, not the "each FOF after the first" +2 TN and −2 Wrong Party (SRComp p.62)',
    impl: (levels, { askingAround = false } = {}) => {
      const T = { 1: [6, 3, -2], 2: [4, 2, -1], 3: [2, null, 0] };
      const list = (levels ?? []).map(l => Math.min(3, Math.max(1, Math.trunc(Number(l)) || 1)));
      let tn = 0, wp = 0, multiplier = 1, gmDecides = false;
      for (const l of list) { tn += T[l][0]; wp += T[l][2]; if (T[l][1] == null) gmDecides = true; else multiplier *= T[l][1]; }
      if (askingAround) wp -= 3;
      return { count: list.length, levels: list, tn, wrongParty: wp, multiplier: list.length ? multiplier : 1, gmDecides };
    },
  },
  {
    id: 'comp-fixer-one-fof-per-level', suite: 'companion-contacts', ...CC_FOF, method: 'perLevel',
    was: 'a fixer or Mr. Johnson knew one contact per Level like anyone else; the book gives them two (SRComp p.62)',
    impl: () => 1,
  },
  {
    id: 'comp-wrong-party-one-die', suite: 'companion-contacts', ...CC_WP, method: 'people',
    was: 'the Wrong Party Test counted only the runners, not the contact and each FOF (SRComp p.63: everyone involved)',
    impl: ({ runners = 1, extra = 0 } = {}) => Math.max(1, Math.trunc(Number(runners)) || 1) + Math.max(0, Math.trunc(Number(extra)) || 0),
  },
  {
    id: 'comp-wrong-party-base-tn-5', suite: 'companion-contacts', ...CC_WP, method: 'targetNumber',
    was: 'the Wrong Party base target number was 5; SRComp p.63 gives 6',
    impl: ({ base = 5, fofModifier = 0, other = 0 } = {}) => Math.max(2, (Math.trunc(Number(base)) || 5) + (Math.trunc(Number(fofModifier)) || 0) + (Math.trunc(Number(other)) || 0)),
  },
  {
    id: 'comp-wrong-party-fof-raises-tn', suite: 'companion-contacts', ...CC_WP, method: 'targetNumber',
    was: 'the FOF Wrong Party modifier raised the target number instead of lowering it ("these are negative modifiers", SRComp p.63)',
    impl: ({ base = 6, fofModifier = 0, other = 0 } = {}) => Math.max(2, (Math.trunc(Number(base)) || 6) - (Math.trunc(Number(fofModifier)) || 0) + (Math.trunc(Number(other)) || 0)),
  },
  {
    id: 'comp-wrong-party-tiers-shifted', suite: 'companion-contacts', ...CC_WP, method: 'consequence', needsOriginal: 'consequenceOriginal',
    was: 'the Wrong Party Table tiers were read 1-5 / 6-10 / 11-15 / 16+ instead of 1-4 / 5-8 / 9-12 / 13+ (SRComp p.64)',
    impl: function (n) { const s = Math.trunc(Number(n)) || 0; return s < 1 ? null : this.consequenceOriginal(s <= 5 ? 1 : s <= 10 ? 5 : s <= 15 ? 9 : 13); },
  },
  {
    id: 'comp-knowledge-fixer-minus-2', suite: 'companion-contacts', ...CC_KNOW, method: 'targetNumber',
    was: 'a fixer or Mr. Johnson got the specialty −2 instead of the −3 the Contact Knowledge Table gives (SRComp p.67)',
    impl: (key, { specialty = false, fixerOrJohnson = false } = {}) => {
      const T = { general: 2, details: 4, more: 6, specific: 8, notyet: 12, beyond: 14 };
      return T[key] == null ? null : Math.max(2, T[key] - (specialty ? 2 : 0) - (fixerOrJohnson ? 2 : 0));
    },
  },
  {
    id: 'comp-contest-ignores-level', suite: 'companion-contacts', ...CC_CONTEST, method: 'modifier', needsOriginal: 'modifierOriginal',
    was: 'the Success Contest ignored the contact\'s own Level (+1 / +2) (SRComp p.68)',
    impl: function (o = {}) { return this.modifierOriginal({ ...o, level: 1 }); },
  },
  {
    id: 'comp-intl-fee-no-floor', suite: 'companion-contacts', ...CC_INTL, method: 'tnWithExtraFee',
    was: 'paying extra could take an international test below TN 2 (SRComp p.65: to a minimum of 2)',
    impl: (tn, tenths) => Math.trunc(Number(tn)) - Math.max(0, Math.trunc(Number(tenths)) || 0),
  },
  {
    id: 'comp-enemy-points-per-rating', suite: 'companion-contacts', ...CC_ENEMY, method: 'points',
    was: 'Characteristic Points were 3 per Rating; the Enemy Rating Table gives 0 / 4 / 6 / 8 / 11 / 14 / 17 (SRComp p.69)',
    impl: rating => 3 * Math.min(6, Math.max(0, Math.trunc(Number(rating)) || 0)),
  },
  {
    id: 'comp-enemy-lost-contact-no-rise', suite: 'companion-contacts', ...CC_ENEMY, method: 'raiseAll',
    was: 'losing every contact left the enemies\' Ratings alone; SRComp p.60 raises every enemy\'s Priority by 1',
    impl: list => (list ?? []).map(e => ({ ...e })),
  },
  {
    id: 'comp-book-default-off', suite: 'companion-contacts',
    source: { file: 'scripts/config.js', to: "edition: 'SR3', enabled: true, note: 'Edges and Flaws", from: "edition: 'SR3', enabled: false, note: 'Edges and Flaws" },
    was: 'the Companion shipped switched off; the maintainer wants it on by default (TODO 431)',
  },
  {
    id: 'comp-wrong-party-anyone-rolls', suite: 'companion-contacts',
    source: { file: 'scripts/sr3e.js', to: "if (!game.user.isGM) return _denyBtn(btn, deny);", from: "if (false) return _denyBtn(btn, deny);" },
    was: 'any player could press the GM\'s Wrong Party Test (or approve a Karma raise) (TODO 431)',
  },
  {
    id: 'comp-raise-karma-not-spent', suite: 'companion-contacts',
    source: { file: 'scripts/SR3EContactRules.js', to: "await actor.update({ 'system.karma': have - a.cost },", from: "await actor.update({ 'system.karma': have },"},
    was: 'an approved raise changed the Level but never took the Karma (SRComp p.60)',
  },
  {
    id: 'comp-legwork-fof-tn-dropped', suite: 'companion-contacts',
    source: { file: 'scripts/SR3ELegwork.js', to: "other: choice.other + (choice.comp?.tnMod ?? 0) + (choice.matrix?.tnMod ?? 0) });", from: "other: choice.other + (choice.matrix?.tnMod ?? 0) });" },
    was: 'the Legwork roll ignored the Friends-of-a-Friend target number modifier the dialog showed (SRComp p.62)',
  },
  /* ── TODO 429 — the walk/run ruler (SR3 p.108, p.132) ── */
  {
    id: 'ruler-walk-boundary-exclusive', suite: 'move-budget', module: '../scripts/data/move-budget.mjs', klass: 'MoveBudget', method: 'band',
    was: 'the walking rate itself coloured yellow (< instead of <=): a character who moved exactly their Quickness was shown as running',
    impl: (d, r) => (d <= 0 ? 'none' : d < r.walk ? 'walk' : d <= r.run ? 'run' : 'over'),
  },
  {
    id: 'ruler-run-boundary-exclusive', suite: 'move-budget', module: '../scripts/data/move-budget.mjs', klass: 'MoveBudget', method: 'band',
    was: 'the running rate itself coloured red',
    impl: (d, r) => (d <= 0 ? 'none' : d <= r.walk ? 'walk' : d < r.run ? 'run' : 'over'),
  },
  {
    id: 'ruler-never-red', suite: 'move-budget', module: '../scripts/data/move-budget.mjs', klass: 'MoveBudget', method: 'band',
    was: 'a move past the running rate staying yellow — the ruler never warned',
    impl: (d, r) => (d <= 0 ? 'none' : d <= r.walk ? 'walk' : 'run'),
  },
  {
    id: 'ruler-vehicle-no-overspeed', suite: 'move-budget', module: '../scripts/data/move-budget.mjs', klass: 'MoveBudget', method: 'rates',
    was: 'a vehicle given no 1.5 x Speed margin (p.132), so any overspeed was red',
    impl: ({ vehicle = false, speed = 0 } = {}) => (vehicle ? { walk: speed, run: speed, vehicle: true } : { walk: 0, run: 0, vehicle: false }),
  },
  {
    id: 'ruler-round-budget-per-activation', suite: 'move-budget', module: '../scripts/data/move-budget.mjs', klass: 'MoveBudget', method: 'remaining',
    was: 'the budget counted as if nothing had been moved yet — the round\'s earlier activations forgotten (the maintainer: the budget is for the whole round)',
    impl: (_moved, r) => ({ walk: r.walk, run: r.run }),
  },
  {
    id: 'ruler-switch-offered-to-runner', suite: 'move-budget', module: '../scripts/data/move-budget.mjs', klass: 'MoveBudget', method: 'offer',
    was: 'a character already running offered "switch to running" on every move',
    impl: (mode, d, r) => (d > r.walk ? { to: 'run', why: 'x' } : null),
  },
  {
    id: 'ruler-switch-not-offered-to-walker', suite: 'move-budget', module: '../scripts/data/move-budget.mjs', klass: 'MoveBudget', method: 'offer',
    was: 'a declared walker who passed the walking rate never offered running',
    impl: () => null,
  },
  {
    id: 'ruler-vehicle-asked-to-declare', suite: 'move-budget', module: '../scripts/data/move-budget.mjs', klass: 'MoveBudget', method: 'needsPrompt',
    was: 'a vehicle prompted for a walk/run declaration at its activation',
    impl: (mode, { asked = false } = {}) => !asked && !(mode ?? ''),
  },
  {
    id: 'ruler-prompt-repeats', suite: 'move-budget', module: '../scripts/data/move-budget.mjs', klass: 'MoveBudget', method: 'needsPrompt',
    was: 'a skipped prompt asked again at every activation',
    impl: (mode, { vehicle = false } = {}) => !vehicle && !(mode ?? ''),
  },
  {
    id: 'ruler-history-cleared-each-activation', suite: 'move-budget',
    source: { file: 'scripts/documents/SR3ECombat.js', to: "if (globalThis.game?.sr3e?.SR3EMoveRuler?.enabled) return;", from: "if (false) return;" },
    was: 'core\'s per-turn movement-history clear kept: the ruler forgot the distance moved in an earlier activation of the same round',
  },
  {
    id: 'ruler-switch-applied-without-asking', suite: 'move-budget',
    source: { file: 'scripts/SR3EMoveRuler.js', to: "if (yes) await actor.update({ 'system.movementMode': offer.to });", from: "await actor.update({ 'system.movementMode': offer.to });" },
    was: 'the walker\'s declaration switched to running even when the player declined (never automatic)',
  },
  {
    id: 'ruler-prompt-to-everyone', suite: 'move-budget',
    source: { file: 'scripts/SR3EMoveRuler.js', to: "if (game.sr3e.SR3EQuery.deciderFor(actor) !== game.user.id) return;", from: "" },
    was: 'every client opened the first-activation prompt for every token',
  },
  {
    id: 'ruler-units-treated-as-metres', suite: 'move-budget', module: '../scripts/data/move-budget.mjs', klass: 'MoveBudget', method: 'unitMetres',
    was: 'a scene in feet measured against metre rates — 30 ft read as 30 m (maintainer, 2026-12-18)',
    impl: () => 1,
  },
  {
    id: 'ruler-feet-factor-wrong', suite: 'move-budget', module: '../scripts/data/move-budget.mjs', klass: 'MoveBudget', method: 'unitMetres',
    was: 'feet converted at 0.3 and yards at 0.9 — close enough to pass by eye, wrong at the boundaries',
    impl: u => (/^(ft|feet)$/i.test(String(u).trim()) ? 0.3 : /^yd/i.test(String(u).trim()) ? 0.9 : /^km/i.test(String(u).trim()) ? 1000 : /^mi/i.test(String(u).trim()) ? 1609.344 : 1),
  },
  {
    id: 'ruler-asked-forgets-round', suite: 'move-budget', module: '../scripts/data/move-budget.mjs', klass: 'MoveBudget', method: 'asked',
    was: 'the asked memory ignoring the round, so a skip carried into the next Combat Turn and nobody was asked again',
    impl: (flag, _round, key) => Array.isArray(flag?.keys) && flag.keys.includes(key),
  },
  {
    id: 'ruler-asked-never-remembered', suite: 'move-budget', module: '../scripts/data/move-budget.mjs', klass: 'MoveBudget', method: 'asked',
    was: 'the asked memory never true — the prompt repeated at every activation',
    impl: () => false,
  },
  {
    id: 'ruler-mark-drops-earlier-question', suite: 'move-budget', module: '../scripts/data/move-budget.mjs', klass: 'MoveBudget', method: 'mark',
    was: 'recording one question erasing the other (the switch offer forgetting the first-activation prompt)',
    impl: (_flag, round, key) => ({ round, keys: [key] }),
  },
  {
    id: 'ruler-asked-memory-in-session-only', suite: 'move-budget',
    source: { file: 'scripts/SR3EMoveRuler.js', to: "try { await combatant.setFlag(SYS, FLAG, MoveBudget.mark(flag, round, key)); }", from: "try { /* session only */ }" },
    was: 'the asked memory kept only in the browser session, so a reload asked again',
  },
  {
    id: 'ruler-asked-memory-survives-the-turn', suite: 'move-budget',
    source: { file: 'scripts/documents/SR3ECombat.js', to: "await c.unsetFlag('The2ndChumming3e', 'moveAsked');", from: "" },
    was: 'the asked memory not cleared with the Combat Turn reset',
  },
  {
    id: 'ruler-colours-scene-units', suite: 'move-budget',
    source: { file: 'scripts/SR3EMoveRuler.js', to: "const total = toMetres(MoveBudget.roundDistance(movement));", from: "const total = MoveBudget.roundDistance(movement);" },
    was: 'the switch offer comparing scene units straight against metre rates',
  },
  /* ── Edges and Flaws · TODO 432 ─────────────────────────────────────────────── */
  {
    id: 'ef-buyoff-flat-ten', suite: 'edges-flaws', ...EDGEFLAW, method: 'buyOffCost',
    was: 'a Flaw cost a flat 10 Good Karma; SRComp p.16 charges 10 per point of the Flaw',
    impl: points => (Math.trunc(Number(points)) < 0 ? 10 : null),
  },
  {
    id: 'ef-buyoff-edge-allowed', suite: 'edges-flaws', ...EDGEFLAW, method: 'buyOffCost',
    was: 'an Edge could be bought off like a Flaw; only Flaws are eliminated (SRComp p.16)',
    impl: points => Math.abs(Math.trunc(Number(points)) || 0) * 10,
  },
  {
    id: 'ef-balance-counts-play', suite: 'edges-flaws', ...EDGEFLAW, method: 'balance',
    was: 'a Flaw gained in play counted toward the character-creation balance (SRComp p.16 is about creation)',
    impl: (rows, { mode = 'priority' } = {}) => {
      const edges = rows.filter(r => r.points > 0).reduce((n, r) => n + r.points, 0), flaws = rows.filter(r => r.points < 0).reduce((n, r) => n + r.points, 0);
      return { edges, flaws, net: edges + flaws, edgeCount: 0, flawCount: 0, buildPoints: -(edges + flaws), mode, warnings: [] };
    },
  },
  {
    id: 'ef-aptitude-while-defaulting', suite: 'edges-flaws', ...EDGEFLAW, method: 'scopeMatches',
    was: 'Aptitude applied while defaulting to the skill; it is a talent in the skill itself (SRComp p.18)',
    impl: (scope, row, ctx = {}) => (scope === 'skill' ? !!row.target && String(ctx.skill ?? '').toLowerCase().includes(String(row.target).toLowerCase())
      : scope === 'all' ? true : scope === 'social' ? !!ctx.social : scope === 'perception' ? !!ctx.perception : scope === 'combat' ? !!ctx.combat : false),
  },
  {
    id: 'ef-bad-reputation-uncapped', suite: 'edges-flaws', ...EDGEFLAW, method: 'tnValue',
    was: 'Bad Reputation was +1 per point with no cap; SRComp p.25 stops at +4',
    impl: (desc, row) => (desc.bySeverity ? (desc.bySeverity[row.severity] ?? 0) : desc.perPoint !== undefined ? desc.perPoint * Math.abs(row.points) : Number(desc.value) || 0),
  },
  {
    id: 'ef-spike-resistance-per-point', suite: 'edges-flaws', ...EDGEFLAW, method: 'summarize', needsOriginal: 'summarizeOriginal',
    was: 'Spike Resistance gave +1 Willpower per point; SRComp p.25 gives +1 per TWO points',
    impl(rows) {
      const s = this.summarizeOriginal(rows);
      const sr = (rows ?? []).find(r => r.key === 'spike-resistance');
      if (sr) s.willpowerResist = Math.abs(sr.points);
      return s;
    },
  },
  {
    id: 'ef-will-to-live-not-added', suite: 'edges-flaws', ...EDGEFLAW, method: 'deathThreshold',
    was: 'Will to Live did not move the death threshold (SRComp p.22)',
    impl: body => Math.trunc(Number(body)) || 0,
  },
  {
    id: 'ef-low-pain-uncapped', suite: 'edges-flaws', ...EDGEFLAW, method: 'bumpWoundMod',
    was: 'Low Pain Tolerance pushed a Serious wound past Serious (the modifier tops out at +3, SR3 p.125)',
    impl: (mod, summary) => (Math.trunc(Number(mod)) > 0 ? Math.trunc(Number(mod)) + (summary?.woundLevel ?? 0) : Math.trunc(Number(mod)) || 0),
  },
  {
    id: 'ef-quick-healer-below-2', suite: 'edges-flaws', ...EDGEFLAW, method: 'healingTarget',
    was: 'Quick Healer could take the Healing TN below 2 (SRComp p.16: target numbers never fall below 2)',
    impl: (tn, summary) => (Math.trunc(Number(tn)) || 0) + (summary?.healingTN ?? 0),
  },
  {
    id: 'ef-sensitive-system-single', suite: 'edges-flaws', ...EDGEFLAW, method: 'essenceLoss',
    was: 'Sensitive System left the Essence cost of cyberware as it was; SRComp p.21 doubles it',
    impl: cost => Math.round(Number(cost || 0) * 1000) / 1000,
  },
  {
    id: 'ef-paraplegic-halves-twice', suite: 'edges-flaws', ...EDGEFLAW, method: 'combatPoolWith',
    was: 'a Paraplegic in a gyro harness had the Combat Pool halved twice',
    impl: (pool, summary) => (summary?.halveCombatPool ? Math.floor(Math.max(0, Math.trunc(Number(pool)) || 0) / 2) : Math.max(0, Math.trunc(Number(pool)) || 0)),
  },
  {
    id: 'ef-focused-concentration-ignored', suite: 'edges-flaws', ...EDGEFLAW, method: 'sustainPerSpell',
    was: 'Focused Concentration did not make sustaining +1 per spell (SRComp p.28)',
    impl: () => 2,
  },
  {
    id: 'ef-infirm-leaves-limit', suite: 'edges-flaws', ...EDGEFLAW, method: 'attributeLimits',
    was: 'Infirm lowered the maximum but not the limit when it fell below it (SRComp p.20)',
    impl: (attribute, baseLimit, summary) => {
      const a = String(attribute).toLowerCase();
      let limit = Math.trunc(baseLimit) + ((summary?.attributeLimits ?? []).includes(a) ? 1 : 0);
      let max = Math.round(limit * 1.5);
      if (['body', 'quickness', 'strength'].includes(a)) max -= summary?.attributeMax ?? 0;
      return { limit, max, creationCeiling: limit + ((summary?.attributePoints ?? []).includes(a) ? 1 : 0), notes: [] };
    },
  },
  {
    id: 'ef-buyoff-refused-when-short', suite: 'edges-flaws', ...EDGEFLAW, method: 'buyOff',
    was: 'buying a Flaw off with too little Karma was refused; the system warns, never refuses',
    impl: ({ points, karma = 0 } = {}) => {
      const cost = Math.trunc(points) < 0 ? Math.abs(Math.trunc(points)) * 10 : null;
      return cost == null ? { ok: false, cost: null, short: false, warnings: ['Only a Flaw can be bought off.'] }
        : { ok: Math.trunc(karma) >= cost, cost, short: Math.trunc(karma) < cost, warnings: ['x'] };
    },
  },
  {
    id: 'ef-ambidexterity-edge-ignored', suite: 'edges-flaws',
    source: { file: 'scripts/data/two-weapon.mjs', to: 'Math.min(AMBIDEXTERITY_MAX, edge)', from: 'Math.min(AMBIDEXTERITY_MAX, 0)' },
    was: 'the Ambidexterity Edge was ignored by the two-weapon rules (CC p.96)',
  },
  {
    id: 'ef-hardening-edge-ignored', suite: 'edges-flaws',
    source: { file: 'scripts/documents/SR3EActor.js', to: "return (decker?.system?.orthodoxDeck?.hardening ?? 0) + (decker?.system?.derived?.edgeFlaw?.hardening ?? 0);", from: "return (decker?.system?.orthodoxDeck?.hardening ?? 0);" },
    was: 'Natural Hardening was never added to the deck\'s Hardening (SRComp p.29)',
  },
  {
    id: 'ef-buyoff-karma-not-spent', suite: 'edges-flaws',
    source: { file: 'scripts/SR3EEdgesFlaws.js', to: "await actor.update({ 'system.karma': have - a.cost },", from: "await actor.update({ 'system.karma': have },"},
    was: 'an approved buy-off removed the Flaw but never took the Good Karma (SRComp p.16)',
  },
  {
    id: 'ef-buyoff-anyone-approves', suite: 'edges-flaws',
    source: { file: 'scripts/sr3e.js', to: "['.sr-edgeflaw-btn', 'edgeflaw',", from: "['.sr-edgeflaw-btn-x', 'edgeflaw'," },
    was: 'the buy-off approval button was not registered, so no one could approve it (TODO 432)',
  },
  {
    id: 'ef-toughness-not-in-soak', suite: 'edges-flaws',
    source: { file: 'scripts/documents/SR3EActor.js', to: "if (efs && resistAttr === 'body' && efs.soakDice)", from: "if (false && efs.soakDice)" },
    was: 'Toughness never reached the Damage Resistance pool (SRComp p.21)',
  },
  {
    id: 'ef-roll-ignores-edges', suite: 'edges-flaws',
    source: { file: 'scripts/documents/SR3EActor.js', to: "+ geasMod + edgeMod)", from: "+ geasMod)" },
    was: 'rollPool computed the Edge/Flaw target number but never added it',
  },
  /* ── TODO 433: circles and lodges as astral barriers (SR3 p.166-167, p.174; MitS p.83) ── */
  {
    id: 'barrier-status-ignored', suite: 'astral-barrier', ...ABARRIER, method: 'isAstralToken',
    was: 'a token carrying only the astral or dual status not counted as astral (TODO 433)',
    impl: ({ astralMode = '', dualNatured = false } = {}) => astralMode === 'dual' || astralMode === 'astral' || dualNatured,
  },
  {
    id: 'barrier-physical-mode-is-astral', suite: 'astral-barrier', ...ABARRIER, method: 'isAstralToken',
    was: 'any astralMode, even the physical badge, counted as astrally active (TODO 433)',
    impl: ({ astralMode = '', dualNatured = false, statuses = [] } = {}) => !!astralMode || dualNatured || [...statuses].some(s => s === 'sr3e-astral' || s === 'sr3e-dual'),
  },
  {
    id: 'barrier-astral-tile-for-all', suite: 'astral-barrier', ...ABARRIER, method: 'visibleTo',
    was: 'the astral tile of a circle or lodge shown to a mundane viewer (TODO 433)',
    impl: () => true,
  },
  {
    id: 'barrier-astral-tile-gm-hidden', suite: 'astral-barrier', ...ABARRIER, method: 'visibleTo',
    was: 'the GM unable to see the astral tile (TODO 433)',
    impl: (place, { astralViewer = false } = {}) => place?.plane !== 'astral' || !!astralViewer,
  },
  {
    id: 'barrier-broken-still-stands', suite: 'astral-barrier', ...ABARRIER, method: 'isBarrier',
    was: 'a broken circle still an astral barrier (SR3 p.167, TODO 433)',
    impl: place => !!place && (place.kind === 'lodge' || place.active !== false),
  },
  {
    id: 'barrier-circle-always-on', suite: 'astral-barrier', ...ABARRIER, method: 'isBarrier',
    was: 'a hermetic circle a barrier even when not being used to do magic (SR3 p.174, TODO 433)',
    impl: place => !!place && !place.broken,
  },
  {
    id: 'barrier-maker-stopped', suite: 'astral-barrier', ...ABARRIER, method: 'lets',
    was: 'the maker stopped by their own barrier (SR3 p.166-167, p.174, TODO 433)',
    impl: (place, ref, same = (a, b) => !!a && a === b) => !!place && !!ref && (place.allowed ?? []).some(a => same(a, ref)),
  },
  {
    id: 'barrier-allowed-ignored', suite: 'astral-barrier', ...ABARRIER, method: 'lets',
    was: 'whoever the maker let through still stopped (SR3 p.174, TODO 433)',
    impl: (place, ref, same = (a, b) => !!a && a === b) => !!place && !!ref && !!place.makerRef && same(place.makerRef, ref),
  },
  {
    id: 'barrier-inside-move-crosses', suite: 'astral-barrier', ...ABARRIER, method: 'crosses',
    was: 'a move wholly inside a circle counted as crossing it (TODO 433)',
    impl: (place, a, b) => !!place && !!a && !!b && place.width > 0,
  },
  {
    id: 'barrier-mundane-token-stopped', suite: 'astral-barrier', ...ABARRIER, method: 'barriersCrossed',
    was: 'a mundane token meeting an astral barrier (TODO 433 — never a mundane token)',
    impl(places, path, o = {}) { return this.__origBC(places, path, { ...o, astral: true }); },
    needsOriginal: '__origBC',
  },
  {
    id: 'barrier-broken-tile-one-plane', suite: 'astral-barrier', ...ABARRIER, method: 'foldPlaces',
    was: 'a circle broken on one of its tiles still standing on the other (TODO 311 break/mend, TODO 433)',
    impl: places => { const m = new Map(); for (const p of places ?? []) { const k = `${p.kind}|${Math.round(p.x + p.width / 2)}|${Math.round(p.y + p.height / 2)}`; if (!m.has(k)) m.set(k, { ...p }); } return [...m.values()]; },
  },
  {
    id: 'barrier-press-rounds-up', suite: 'astral-barrier', ...ABARRIER, method: 'pressThrough',
    was: 'half the barrier\'s Force rounded UP rather than down (MitS p.83, TODO 433)',
    impl: (successes, f) => { const s = Math.trunc(Number(successes) || 0), half = Math.max(1, Math.ceil((Math.trunc(Number(f) || 0)) / 2)); return s >= half ? 'through' : s >= 1 ? 'forced' : 'disrupted'; },
  },
  {
    id: 'barrier-press-no-success-forced', suite: 'astral-barrier', ...ABARRIER, method: 'pressThrough',
    was: 'no successes treated as merely forced, not disrupted (MitS p.83, TODO 433)',
    impl: (successes, f) => { const s = Math.trunc(Number(successes) || 0), half = Math.max(1, Math.floor((Math.trunc(Number(f) || 0)) / 2)); return s >= half ? 'through' : 'forced'; },
  },
  {
    id: 'barrier-gm-blocked', suite: 'astral-barrier', ...ABARRIER, method: 'blocks',
    was: 'the blocking mode stopping the GM\'s own move (TODO 433 — GM-overridable)',
    impl: ({ setting = false, astral = false, crossed = 0 } = {}) => !!setting && !!astral && crossed > 0,
  },
  {
    id: 'barrier-blocks-when-off', suite: 'astral-barrier', ...ABARRIER, method: 'blocks',
    was: 'the blocking mode on although the world setting is off (TODO 433)',
    impl: ({ isGM = false, astral = false, crossed = 0 } = {}) => !isGM && !!astral && crossed > 0,
  },
  {
    id: 'barrier-block-setting-default-on', suite: 'astral-barrier',
    source: { file: 'scripts/SR3EMagicPlaces.js', to: "scope: 'world', config: true, type: Boolean, default: false,", from: "scope: 'world', config: true, type: Boolean, default: true," },
    was: 'blocking astral movement on by default instead of off (TODO 433)',
  },
  {
    id: 'barrier-visibility-writes-the-tile', suite: 'astral-barrier',
    source: { file: 'scripts/SR3EMagicPlaces.js', to: "if (v) mesh.visible = !!tile.visible && v.show;", from: "if (v) { mesh.visible = !!tile.visible && v.show; tile.document.update({ hidden: !v.show }); }" },
    was: 'the per-viewer refresh writing the tile document instead of its local mesh (TODO 433)',
  },
  {
    id:     'typed-dice-setting-ignored',
    ...TYPEDDICE, method: 'physicalMode',
    was:    'the Physical dice setting did nothing - only Shift-click asked for typed successes (TODO 439)',
    impl:   shift => !!shift,
  },
  {
    id:     'typed-dice-cancel-rolls-anyway',
    ...TYPEDDICE, method: 'firstDice', needsOriginal: '_firstDiceOriginal',
    was:    'cancelling the typed-dice window rolled the dice for the player instead of cancelling the roll (TODO 439)',
    impl:   async function (actor, pool, tn, o = {}) {
      return (await this._firstDiceOriginal(actor, pool, tn, o))
        ?? { dice: actor._rollWave(pool, tn, true), ones: 0, glitch: false, physical: false, successes: 0 };
    },
  },
  {
    id:     'typed-dice-confirm-drops-shift',
    ...ROLLCLICKS, method: 'note', needsOriginal: '_noteOriginal',
    was:    'the plain Confirm click in a roll window dropped the Shift that opened it, so Shift-click did not swap (TODO 439)',
    impl:   function (c = {}) { return this._noteOriginal({ ...c, inDialog: false }); },
  },

];

/* ═══ TODO 434 — the Edges and Flaws that got a hook, the 0.10.0 migrations, the Nullsheen importer ═══ */
const AMBIMIG = { module: '../scripts/data/ambidexterity-migration.mjs', klass: 'AmbidexterityMigration' };
const QUALMIG = { module: '../scripts/data/quality-migration.mjs', klass: 'QualityMigration' };
const NSEDGES = { module: '../scripts/data/nullsheen-edges.mjs', klass: 'NullsheenEdges' };
const EF434 = 'edges-flaws-hooks';
MUTANTS.push(
  {
    id: 'ef434-night-blindness-always', suite: EF434, ...EDGEFLAW, method: 'senseOffers',
    was: 'Night Blindness added +2 in every light, not only Full Darkness and Minimal Light (SRComp p.20)',
    impl(rows, { sense = 'sight' } = {}) {
      const out = [];
      for (const r of rows ?? []) for (const d of r.entry?.effects ?? []) {
        if (d.k !== 'senseTN' || d.sense !== sense) continue;
        out.push({ key: r.key, name: r.name, value: d.value, checked: !d.offer, page: r.entry.page, label: r.name });
      }
      return out;
    },
  },
  {
    id: 'ef434-color-blind-forced', suite: EF434, ...EDGEFLAW, method: 'senseOffers', needsOriginal: 'senseOffersOriginal',
    was: 'Color Blind was applied to every sight test instead of offered for the ones where colour matters (SRComp p.19)',
    impl(rows, o) { return this.senseOffersOriginal(rows, o).map(x => ({ ...x, checked: true })); },
  },
  {
    id: 'ef434-sense-total-unticked', suite: EF434, ...EDGEFLAW, method: 'senseTotal',
    was: 'the Perception Test added the offers the roller had unticked',
    impl: offers => (offers ?? []).reduce((n, o) => n + o.value, 0),
  },
  {
    id: 'ef434-lightning-reflexes-per-point', suite: EF434, ...EDGEFLAW, method: 'surpriseMods', needsOriginal: 'surpriseModsOriginal',
    was: 'Lightning Reflexes gave +1 Reaction per point instead of per two points (SRComp p.20)',
    impl(rows) {
      const m = this.surpriseModsOriginal(rows);
      const pts = (rows ?? []).filter(r => r.key === 'lightning-reflexes').reduce((n, r) => n + Math.abs(r.points), 0);
      return pts ? { ...m, reaction: Math.min(3, pts) } : m;
    },
  },
  {
    id: 'ef434-surprise-ambush-worse', suite: EF434, ...EDGEFLAW, method: 'surpriseTest', needsOriginal: 'surpriseTestOriginal',
    was: 'an ambusher who delayed got +2 on the Surprise Test instead of -2 (SR3 p.109)',
    impl(rows, o = {}) { const r = this.surpriseTestOriginal(rows, { ...o, ambusher: false }); return o.ambusher ? { ...r, tn: r.tn + 2 } : r; },
  },
  {
    id: 'ef434-surprise-tn-no-floor', suite: EF434, ...EDGEFLAW, method: 'surpriseTest', needsOriginal: 'surpriseTestOriginal',
    was: 'the Surprise Test TN fell below 2',
    impl(rows, o = {}) { const r = this.surpriseTestOriginal(rows, o); return { ...r, tn: 4 + (o.ambusher ? -2 : 0) + r.mods.tn + (Math.trunc(Number(o.extraTN)) || 0) }; },
  },
  {
    id: 'ef434-disease-sign-lost', suite: EF434, ...EDGEFLAW, method: 'diseaseBonus', needsOriginal: 'diseaseBonusOriginal',
    was: 'Weak Immune System gave a Body die instead of taking one (SRComp p.21)',
    impl(summary) { const b = this.diseaseBonusOriginal(summary); return b ? { ...b, dice: Math.abs(b.dice) } : b; },
  },
  {
    id: 'ef434-immunity-any-substance', suite: EF434, ...EDGEFLAW, method: 'immunityNotes', needsOriginal: 'immunityNotesOriginal',
    was: 'Natural Immunity was said on every drug card, not only for the substance it names (SRComp p.20)',
    impl(rows, substance, body) { return this.immunityNotesOriginal((rows ?? []).map(r => ({ ...r, target: substance })), substance, body); },
  },
  {
    id: 'ef434-focused-limit-added', suite: EF434, ...EDGEFLAW, method: 'sustainLimit',
    was: 'Focused Concentration added 1 to the Sorcery limit instead of making it Intelligence + 1 (SRComp p.28)',
    impl: (sorcery, intelligence, summary) => (summary?.sustainLimitPlus != null ? (Math.trunc(Number(sorcery)) || 0) + summary.sustainLimitPlus : Math.max(0, Math.trunc(Number(sorcery)) || 0)),
  },
  {
    id: 'ef434-cracker-any-subsystem', suite: EF434, ...EDGEFLAW, method: 'matrixDice',
    was: 'Cracker added its die to every System Test, not the kind it names (SRComp p.28)',
    impl(rows) {
      const parts = [];
      for (const r of rows ?? []) for (const d of r.entry?.effects ?? []) if (d.k === 'matrixDice' && r.target) parts.push({ name: r.name, value: d.value });
      return { dice: parts.reduce((n, p) => n + p.value, 0), parts };
    },
  },
  {
    id: 'ef434-codeblock-adds', suite: EF434, ...EDGEFLAW, method: 'matrixDice', needsOriginal: 'matrixDiceOriginal',
    was: 'Codeblock and Choker added a die instead of taking one (SRComp p.28)',
    impl(rows, ctx) { const m = this.matrixDiceOriginal(rows, ctx); return { dice: m.parts.reduce((n, p) => n + Math.abs(p.value), 0), parts: m.parts }; },
  },
  {
    id: 'ef434-water-sprite-every-roll', suite: EF434, ...EDGEFLAW, method: 'rollNotes',
    was: 'Water Sprite left its line on every roll, not only swimming ones',
    impl(rows) { return (rows ?? []).flatMap(r => (r.entry?.effects ?? []).filter(d => d.k === 'note').map(d => d.text)); },
  },
  {
    id: 'ef434-vehicle-empathy-worse', suite: EF434, ...EDGEFLAW, method: 'handlingMod',
    was: 'Vehicle Empathy raised the Handling instead of lowering it (SRComp p.32)',
    impl: rows => ({ value: (rows ?? []).some(r => r.key === 'vehicle-empathy') ? 1 : 0, note: '' }),
  },
  {
    id: 'ef434-daredevil-never-used', suite: EF434, ...EDGEFLAW, method: 'daredevil', needsOriginal: 'daredevilOriginal',
    was: 'the Daredevil point read as unused after it was spent (SRComp p.29: once a session)',
    impl(rows) { return { ...this.daredevilOriginal(rows), used: false }; },
  },
  {
    id: 'ef434-ambidexterity-rounds-down', suite: EF434, ...AMBIMIG, method: 'points',
    was: 'an odd old Ambidexterity value rounded down a point, so 1 became no Edge at all',
    impl: legacy => { const v = Math.trunc(Number(legacy) || 0); return v <= 0 ? 0 : Math.min(8, v - (v % 2)); },
  },
  {
    id: 'ef434-ambidexterity-duplicates', suite: EF434, ...AMBIMIG, method: 'hasEdge',
    was: 'the migration did not notice an existing Ambidexterity Edge and made a second one',
    impl: () => false,
  },
  {
    id: 'ef434-quality-flaw-positive', suite: EF434, ...QUALMIG, method: 'toEdgeFlaw', needsOriginal: 'toEdgeFlawOriginal',
    was: 'a negative quality came across as an Edge, not a Flaw',
    impl(src) { const r = this.toEdgeFlawOriginal(src); return { ...r, system: { ...r.system, points: Math.abs(r.system.points) } }; },
  },
  {
    id: 'ef434-quality-deletes-content', suite: EF434, ...QUALMIG, method: 'isEmpty',
    was: 'a quality with a description was deleted as if it were empty',
    impl: () => true,
  },
  {
    id: 'ef434-nullsheen-flaw-keeps-sign', suite: EF434, ...NSEDGES, method: 'points',
    was: 'a Flaw Nullsheen exported with a positive cost imported as an Edge',
    impl: (cost, kind, fallback = 0) => { const n = parseInt(cost); return Number.isNaN(n) || n === 0 ? fallback : n; },
  },
  {
    id: 'ef434-nullsheen-no-alias', suite: EF434,
    source: { file: 'scripts/data/nullsheen-edges.mjs', to: 'EdgesFlaws.entry(ALIASES[id] ?? id)', from: 'EdgesFlaws.entry(id)' },
    was: 'Good Looking and Knows It (Nullsheen\'s own spelling of the id) imported as a custom Edge',
  },
  {
    id: 'ef434-nullsheen-name-fallback-off', suite: EF434,
    source: { file: 'scripts/data/nullsheen-edges.mjs', to: 'return EdgesFlaws.CATALOG.find(e => norm(e.name) === name) ?? null;', from: 'return null;' },
    was: 'an entry with no id was never matched by its name',
  },
  {
    id: 'ef434-night-vision-ignored', suite: EF434,
    source: { file: 'scripts/SR3ECombatModifiers.js', to: 'EdgesFlaws.hasLowLight(efRows) &&', from: 'false &&' },
    was: 'Night Vision gave a human no low-light vision on the Visibility Table (SRComp p.20)',
  },
  {
    id: 'ef434-two-weapon-reads-field', suite: 'two-weapon',
    source: { file: 'scripts/data/two-weapon.mjs', to: 'const edge = Math.trunc(Number(sys?.derived?.edgeFlaw?.ambidexterity) || 0);', from: 'const edge = Math.trunc(Number(sys?.ambidexterity) || 0);' },
    was: 'Ambidexterity read the retired sheet field instead of the Edge (CC p.96, 0.10.0)',
  },
  {
    id: 'ef434-disease-offer-dropped', suite: EF434,
    source: { file: 'scripts/documents/SR3EActor.js', to: 'const dz = EdgesFlaws.diseaseBonus(edgeFlaw); if (dz) situationalBonuses.push(dz);', from: 'const dz = null; if (dz) situationalBonuses.push(dz);' },
    was: 'Resistance to Pathogens and Weak Immune System never reached the Body roll',
  },
  {
    id: 'ef434-perception-offers-unsummed', suite: EF434,
    source: { file: 'scripts/SR3EPerception.js', to: ' + EdgesFlaws.senseTotal(offers) + ', from: ' + 0 + ' },
    was: 'the Perception Test showed Blind and Deaf but did not add them to the target number',
  },
  {
    id: 'ef434-system-test-ignores-cracker', suite: EF434,
    source: { file: 'scripts/documents/SR3EActor.js', to: 'deckerDice = Math.max(1, deckerDice + efMatrix.dice);', from: 'deckerDice = Math.max(1, deckerDice);' },
    was: 'the Orthodox System Test ignored Cracker, Choker and the other Matrix Edges',
  },
  {
    id: 'ef434-sustain-warns-by-sorcery', suite: EF434,
    source: { file: 'scripts/documents/SR3EActor.js', to: 'Sustaining.overLimit(next, SR3EActor.sustainLimit(this))', from: 'Sustaining.overLimit(next, SR3EActor.sorceryRating(this))' },
    was: 'Focused Concentration still warned at the Sorcery limit',
  },
  {
    id: 'ef434-driving-handling-ignores-empathy', suite: EF434,
    source: { file: 'scripts/sheets/SR3EVehicleSheet.js', to: 'const handling = OffRoad.handling(actor) + defTnMod + sideAdd + efHandling.value;', from: 'const handling = OffRoad.handling(actor) + defTnMod + sideAdd;' },
    was: 'the Driving Test kept the full Handling for a driver with Vehicle Empathy',
  },
  {
    id: 'ef434-surprise-applies-edges-twice', suite: EF434,
    source: { file: 'scripts/SR3EEdgesFlaws.js', to: 'skipEdgeFlaw: true,   // the Edges', from: 'skipEdgeFlaw: false,   // the Edges' },
    was: 'the Surprise Test rolled with the Edge numbers in the dialog AND again in rollPool',
  },
);

/* ═══ TODO 430 follow-up — the neurological tag on implants (Matrix p.107) ═══ */
const NEURO = { module: '../scripts/data/neuro-implants.mjs', klass: 'NeuroImplants' };
const NEUROSUITE = 'neuro-implants';
MUTANTS.push(
  {
    id: 'neuro-pool-ignores-tag', suite: NEUROSUITE, ...NEURO, method: 'pool',
    was: 'cerebropathic IC still picked among every implant, ticked or not (Matrix p.107)',
    impl(implants) {
      const all = [...(implants ?? [])].filter(i => i && (i.type === 'cyberware' || i.type === 'bioware'));
      return { items: all, fellBack: false };
    },
  },
  {
    id: 'neuro-pool-no-fallback', suite: NEUROSUITE, ...NEURO, method: 'pool',
    was: 'a character with no ticked implant got no implant Stress target at all instead of every implant with a warning',
    impl(implants) {
      const all = [...(implants ?? [])].filter(i => i && (i.type === 'cyberware' || i.type === 'bioware'));
      return { items: all.filter(i => i.system?.neurological === true), fellBack: false };
    },
  },
  {
    id: 'neuro-pool-silent-fallback', suite: NEUROSUITE, ...NEURO, method: 'pool', needsOriginal: 'poolOriginal',
    was: 'the fall-back to every implant came without the warning',
    impl(implants) { return { ...this.poolOriginal(implants), fellBack: false }; },
  },
  {
    id: 'neuro-migration-clears-ticks', suite: NEUROSUITE, ...NEURO, method: 'fixItem',
    was: 'the migration un-ticked a box the GM had ticked by hand',
    impl(item) {
      if (!item || (item.type !== 'cyberware' && item.type !== 'bioware')) return null;
      return this.classify(item) === (item.system?.neurological === true) ? null : { 'system.neurological': this.classify(item) };
    },
  },
  {
    id: 'neuro-migration-never-sets', suite: NEUROSUITE, ...NEURO, method: 'fixItem',
    was: 'the migration set nothing, so owned copies stayed untagged and cerebropathic IC always fell back',
    impl: () => null,
  },
  {
    id: 'neuro-communications-not-wired', suite: NEUROSUITE, ...NEURO, method: 'classify', needsOriginal: 'classifyOriginal',
    was: 'commlinks, radios and other communications implants were left untagged (the maintainer, 2026-12-20: M&M p.8, most cyberware is wired)',
    impl(item) { return item?.system?.cyberwareCategory === 'Communications' ? false : this.classifyOriginal(item); },
  },
  {
    id: 'neuro-cyberweapons-not-wired', suite: NEUROSUITE, ...NEURO, method: 'classify', needsOriginal: 'classifyOriginal',
    was: 'hand blades, spurs and razors were left untagged (the maintainer, 2026-12-20)',
    impl(item) { return item?.system?.cyberwareCategory === 'Cyberweapons' ? false : this.classifyOriginal(item); },
  },
  {
    id: 'neuro-cyberlimb-mods-wired', suite: NEUROSUITE, ...NEURO, method: 'classify', needsOriginal: 'classifyOriginal',
    was: 'every cyberlimb mod counted as wired, though most have no neural connection (M&M p.38)',
    impl(item) { return item?.system?.cyberwareCategory === 'Cyberlimb Mods' ? true : this.classifyOriginal(item); },
  },
  {
    id: 'neuro-standard-bioware-wired', suite: NEUROSUITE, ...NEURO, method: 'classify', needsOriginal: 'classifyOriginal',
    was: 'standard bioware (a Muscle Toner) counted as neural bioware; only cultured is (M&M p.71)',
    impl(item) { return item?.type === 'bioware' ? true : this.classifyOriginal(item); },
  },
);

/* ═══ TODO 434's follow-up — Daredevil's Karma Pool point by a GM-confirmed click (SRComp p.29) ═══ */
MUTANTS.push(
  {
    id: 'ef434-daredevil-grant-adds-nothing', suite: EF434, ...EDGEFLAW, method: 'daredevilGrant',
    was: 'the GM\'s ✅ on Daredevil did not add the Karma Pool point',
    impl({ used = false, pool = 0 } = {}) { return { ok: !used, from: pool, to: pool, warnings: used ? ['used'] : [] }; },
  },
  {
    id: 'ef434-daredevil-grant-twice', suite: EF434, ...EDGEFLAW, method: 'daredevilGrant',
    was: 'Daredevil gave a second point in a session once its box was ticked (SRComp p.29: one a session)',
    impl({ pool = 0 } = {}) { return { ok: true, from: pool, to: pool + 1, warnings: [] }; },
  },
  {
    id: 'ef434-daredevil-takeback-below-zero', suite: EF434, ...EDGEFLAW, method: 'daredevilTakeBack',
    was: 'taking the Daredevil point back could push the Karma Pool below 0',
    impl({ used = false, pool = 0 } = {}) { return { ok: used, from: pool, to: pool - 1, warnings: [] }; },
  },
  {
    id: 'ef434-daredevil-click-applies-at-once', suite: EF434,
    source: { file: 'scripts/SR3EEdgesFlaws.js', to: "const pl = { kind: 'daredevil', actorId: actorRef(actor), itemId: item.id };", from: "const pl = { kind: 'daredevil', actorId: actorRef(actor), itemId: item.id }; await actor.update({ 'system.karmaPool': g.to }); await item.update({ 'system.active': true });" },
    was: 'the Use the point button added the Pool point itself, before any GM click',
  },
  {
    id: 'ef434-daredevil-confirm-ignores-pool', suite: EF434,
    source: { file: 'scripts/SR3EEdgesFlaws.js', to: "await actor.update({ 'system.karmaPool': g.to }, { ledgerReason: 'Daredevil: the session", from: "await actor.update({ 'system.karmaPool': g.from }, { ledgerReason: 'Daredevil: the session" },
    was: 'the GM\'s ✅ ticked the box but wrote the Pool unchanged',
  },
);

MUTANTS.push(
  {
    id: 'ef436-daredevil-session-end-keeps-the-point', suite: EF434, ...EDGEFLAW, method: 'daredevilSessionEnd',
    was: 'the Karma Pool refresh left Daredevil\'s session point on the Pool (SRComp p.29: it lasts one session)',
    impl({ used = false, pool = 0 } = {}) { return { ok: used, from: pool, to: pool, clearBox: used, warnings: [] }; },
  },
  {
    id: 'ef436-daredevil-session-end-unused-costs-a-point', suite: EF434, ...EDGEFLAW, method: 'daredevilSessionEnd',
    was: 'ending the session took a Pool point from a character who never used Daredevil',
    impl({ pool = 0 } = {}) { return { ok: pool > 0, from: pool, to: Math.max(0, pool - 1), clearBox: true, warnings: [] }; },
  },
  {
    id: 'ef436-refresh-forgets-daredevil', suite: EF434,
    source: { file: 'scripts/documents/SR3EActor.js', to: "await game.sr3e?.SR3EEdgesFlaws?.endDaredevilSession(this, { why: 'Karma Pool refreshed' });", from: "" },
    was: 'Refresh Karma Pools never ended Daredevil\'s session point',
  },
);

/* ═══ TODO 436 — Initiative: Simsense Vertigo and Combat Paralysis (SRComp pp.25, 22) ═══ */
MUTANTS.push(
  {
    id: 'ef436-vertigo-ignores-active-box', suite: EF434, ...EDGEFLAW, method: 'initiativeMod',
    was: 'Simsense Vertigo cut Initiative even when its "while using simsense gear" box was clear',
    impl(rows) { const r = (rows ?? []).find(x => x.key === 'simsense-vertigo'); return r ? { value: -1, note: 'Simsense Vertigo -1 (SRComp p.25)' } : { value: 0, note: '' }; },
  },
  {
    id: 'ef436-vertigo-no-initiative-penalty', suite: EF434, ...EDGEFLAW, method: 'initiativeMod',
    was: 'Simsense Vertigo\'s -1 Initiative was left to the GM again',
    impl() { return { value: 0, note: '' }; },
  },
  {
    id: 'ef436-paralysis-minimum-one-die', suite: EF434, ...EDGEFLAW, method: 'paralysisMinimum',
    was: 'Combat Paralysis took base + 1 instead of base + one per Initiative die',
    impl({ rows, first = false, base = 0, dice = 1 } = {}) { return { offer: !!first && this.combatParalysis(rows).has, score: base + 1, dice: Array.from({ length: Math.max(1, dice) }, () => 1) }; },
  },
  {
    id: 'ef436-paralysis-offered-every-roll', suite: EF434, ...EDGEFLAW, method: 'paralysisMinimum', needsOriginal: 'paralysisMinimumOriginal',
    was: 'Combat Paralysis offered the minimum on every Initiative roll, not just the first of a combat',
    impl(a = {}) { return this.paralysisMinimumOriginal({ ...a, first: true }); },
  },
  {
    id: 'ef436-vehicle-vcr-drops-vertigo', suite: EF434,
    source: { file: 'scripts/documents/SR3EActor.js', to: "Rigging.vcrReaction(reactionBase, vcrLevel) + wm - jam + vertigo.value;\n            const dice = Rigging.vcrInitiativeDice(vcrLevel);\n\n            const typed", from: "Rigging.vcrReaction(reactionBase, vcrLevel) + wm - jam;\n            const dice = Rigging.vcrInitiativeDice(vcrLevel);\n\n            const typed" },
    was: 'a vehicle\'s VCR Initiative from a jumped-in rigger dropped the rigger\'s Simsense Vertigo -1',
  },
  {
    id: 'ef436-vehicle-rcd-drops-vertigo', suite: EF434,
    source: { file: 'scripts/documents/SR3EActor.js', to: "+ (rigger.system.woundMod ?? 0) + vertigo.value;\n            const dice = d.initiativeDice", from: "+ (rigger.system.woundMod ?? 0);\n            const dice = d.initiativeDice" },
    was: 'a vehicle\'s remote-control Initiative dropped the rigger\'s Simsense Vertigo -1',
  },
  {
    id: 'ef436-combat-never-says-first', suite: EF434,
    source: { file: 'scripts/documents/SR3ECombat.js', to: "rollInitiative({ firstOfCombat: c.initiative == null })", from: "rollInitiative()" },
    was: 'the combat never told the roll it was a combatant\'s first, so Combat Paralysis was never offered',
  },
);

/* ═══ TODO 435 — Jack Itch and Scorched (SRComp pp.28-29) ═══ */
MUTANTS.push(
  {
    id: 'ef435-jack-itch-starts-at-once', suite: EF434, ...EDGEFLAW, method: 'jackItch',
    was: 'Jack Itch started at +1 the first minute instead of after Willpower minutes (SRComp p.29)',
    impl({ willpower = 1, jacked = 0 } = {}) {
      const w = Math.max(1, Math.trunc(willpower)), level = Math.min(8, Math.floor(jacked / w) + (jacked > 0 ? 1 : 0));
      return { level, frenzy: level >= 8, minutesToNext: level >= 8 ? null : (level + 1) * w - jacked };
    },
  },
  {
    id: 'ef435-jack-itch-no-cap', suite: EF434, ...EDGEFLAW, method: 'jackItch',
    was: 'Jack Itch climbed past +8 instead of stopping at the frenzy',
    impl({ willpower = 1, jacked = 0 } = {}) {
      const w = Math.max(1, Math.trunc(willpower)), level = Math.floor(jacked / w);
      return { level, frenzy: level >= 8, minutesToNext: (level + 1) * w - jacked };
    },
  },
  {
    id: 'ef435-jack-itch-frenzy-late', suite: EF434, ...EDGEFLAW, method: 'jackItch', needsOriginal: 'jackItchOriginal',
    was: 'the frenzy warning waited for +9 instead of +8',
    impl(o) { const r = this.jackItchOriginal(o); return { ...r, frenzy: false }; },
  },
  {
    id: 'ef435-jack-itch-fade-per-willpower', suite: EF434, ...EDGEFLAW, method: 'jackItchFade',
    was: 'the ghost itch faded by 1 every Willpower minutes instead of every Willpower ÷ 2',
    impl({ willpower = 1, level = 0, minutes = 0 } = {}) { return Math.max(0, Math.trunc(level) - Math.floor(minutes / Math.max(1, Math.trunc(willpower)))); },
  },
  {
    id: 'ef435-jack-itch-ignores-level', suite: EF434, ...EDGEFLAW, method: 'tnValue', needsOriginal: 'tnValueOriginal',
    was: 'Jack Itch added nothing to the target numbers, whatever its level',
    impl(desc, row) { return desc.fromLevel ? 0 : this.tnValueOriginal(desc, row); },
  },
  {
    id: 'ef435-scorched-still-tests', suite: 'orthodox-ic', ...ORTHOIC, method: 'psychoTestOffered',
    was: 'a Scorched decker was still offered the Willpower Test to ignore psychotropic IC (SRComp p.29)',
    impl: () => true,
  },
  {
    id: 'ef435-scorched-test-counts', suite: 'orthodox-ic', ...ORTHOIC, method: 'psychoImplantedFor',
    was: 'a Scorched decker who rolled the test anyway and passed shrugged the conditioning off',
    impl({ successes } = {}) { return Math.trunc(successes) < 1; },
  },
  {
    id: 'ef435-scorched-keeps-monthly', suite: 'orthodox-ic', ...ORTHOIC, method: 'psychoCare', needsOriginal: 'psychoCareOriginal',
    was: 'a Scorched decker was still given the monthly Willpower shrug-off',
    impl(o) { return this.psychoCareOriginal({ ...o, scorched: false }); },
  },
  {
    id: 'ef435-scorched-flaw-ignored', suite: EF434, ...EDGEFLAW, method: 'scorched',
    was: 'the Scorched Flaw was never found on the character',
    impl: () => ({ has: false, id: null }),
  },
);
MUTANTS.push(
  {
    id: 'ef435-scorched-never-looked-up', suite: EF434,
    source: { file: 'scripts/SR3EOrthoIC.js', to: 'IC.psychoTestOffered({ scorched: SR3EOrthoIC.isScorched(', from: 'IC.psychoTestOffered({ scorched: false && SR3EOrthoIC.isScorched(' },
    was: 'psychotropic IC never asked whether the decker was Scorched',
  },
);

MUTANTS.push(
  {
    id: 'salsa-wall-falls-on-damage', suite: 'chunky-salsa', ...SALSA, method: 'holdsAt',
    was: 'a wall that was only damaged (Power over half the doubled rating but short of a breach) was treated as fallen and stopped reflecting; SR3 p.119/p.124 — only a breach brings it down',
    impl(p, r) { const v = { holds: false, unrated: false, result: 'damage', effectiveBR: 0 }; return r == null ? { holds: true, unrated: true, result: null, effectiveBR: null } : (p < Number(r) ? { ...v, holds: true } : v); },
  },
  {
    id: 'salsa-wall-single-rating', suite: 'chunky-salsa', ...SALSA, method: 'holdsAt', needsOriginal: 'holdsAtOriginal',
    was: 'the blast was compared with the Barrier Rating itself, not TWICE it (SR3 p.119: "twice the Barrier Rating")',
    impl(p, r) { return r == null ? this.holdsAtOriginal(p, r) : this.holdsAtOriginal(p * 0.5, r); },
  },
  {
    id: 'salsa-unrated-falls', suite: 'chunky-salsa', ...SALSA, method: 'holdsAt', needsOriginal: 'holdsAtOriginal',
    was: 'a wall nobody had rated was assumed to fall, so a map full of unrated walls never reflected anything',
    impl(p, r) { const v = this.holdsAtOriginal(p, r); return v.unrated ? { ...v, holds: false } : v; },
  },
  {
    id: 'salsa-fallen-wall-reflects', suite: 'chunky-salsa', ...SALSA, method: 'waves', needsOriginal: 'wavesOriginal',
    was: 'a wall that had fallen still reflected the shock wave back',
    impl(x, y, walls, power, f) { return this.wavesOriginal(x, y, (walls ?? []).map(w => ({ ...w, holds: true })), power, f); },
  },
  {
    id: 'salsa-fallen-wall-no-reduction', suite: 'chunky-salsa', ...SALSA, method: 'waves', needsOriginal: 'wavesOriginal',
    was: 'a wave that came through a fallen wall kept its full Power instead of losing the wall\'s original Barrier Rating (SR3 p.119)',
    impl(x, y, walls, power, f) { return this.wavesOriginal(x, y, (walls ?? []).map(w => w.holds === false ? { ...w, rating: 0 } : w), power, f); },
  },
  {
    id: 'salsa-rebound-behind-adds-distance', suite: 'chunky-salsa', ...SALSA, method: 'waves', needsOriginal: 'wavesOriginal',
    was: 'a rebound off a wall beyond the actor travelled 2W + D (as if the actor were on the other side) instead of 2W − D',
    impl(x, y, walls, power, f) {
      const out = this.wavesOriginal(x, y, walls, power, f); const D = Math.hypot(x, y);
      return out.map(w => w.wall != null && /behind/.test(w.label) ? { ...w, path: w.path + 2 * D, power: Math.max(0, w.power - 2 * D * (f ?? 1)) } : w).filter(w => w.power > 0);
    },
  },
  {
    id: 'salsa-total-takes-largest', suite: 'chunky-salsa', ...SALSA, method: 'total',
    was: 'a character struck twice took only the stronger wave, not the combined Power (SR3 p.119: 6 + 2 = 8)',
    impl: waves => Math.round(Math.max(0, ...(waves ?? []).map(w => Number(w.power) || 0))),
  },
  {
    id: 'salsa-reach-ignores-falloff', suite: 'chunky-salsa', ...SALSA, method: 'reach',
    was: 'the blast reached Power metres whatever the grenade, so a defensive grenade (-2/m) offered walls it never touches',
    impl: power => Math.max(0, Number(power) || 0),
  },
  {
    id: 'salsa-offers-spent-walls', suite: 'chunky-salsa', ...SALSA, method: 'seed', needsOriginal: 'seedOriginal',
    was: 'a wall where the blast had already run out (Power 0 at the wall) was still offered',
    impl(p) { return this.seedOriginal({ ...p, power: Number(p.power) + 0.001 }); },
  },
  {
    id: 'salsa-metres-not-scaled', suite: 'chunky-salsa', ...SALSA, method: 'toMetres',
    was: 'token offsets were left in scene pixels, not converted to metres by the grid scale',
    impl: (pt, centre) => ({ x: (Number(pt?.x) || 0) - (Number(centre?.x) || 0), y: (Number(pt?.y) || 0) - (Number(centre?.y) || 0) }),
  },
  {
    id: 'salsa-override-lost', suite: 'chunky-salsa', ...SALSA, method: 'resuggest', needsOriginal: 'resuggestOriginal',
    was: 'changing a rating threw away the verdict the GM had set by hand',
    impl(w, power, f) { return this.resuggestOriginal({ ...w, overridden: false }, power, f); },
  },
  {
    id: 'salsa-crosses-any-wall', suite: 'chunky-salsa', ...SALSA, method: 'crosses',
    was: 'a fallen wall beyond the actor, or behind the blast, was counted as in the way',
    impl: () => true,
  },
);

/* 📤 Export a character to Nullsheen JSON · TODO 303 — one mutant per mapping rule (no shipped bug yet: each is a way the
   export would not survive the importer). */
MUTANTS.push(
  {
    id: 'nsexport-race-not-subtracted', suite: 'nullsheen-export', ...NSEXPORT, method: 'attributes',
    was: 'the finished rating was exported as the allocation, so the importer added the racial modifier a second time (a troll Body 10 came back 15)',
    impl: system => ({ attributes: Object.fromEntries(['body', 'quickness', 'strength', 'charisma', 'willpower', 'intelligence']
      .map(k => [k[0].toUpperCase() + k.slice(1), Number(system?.attributes?.[k]?.base) || 0])), raceBonuses: {} }),
  },
  {
    id: 'nsexport-total-karma-dropped', suite: 'nullsheen-export', ...NSEXPORT, method: 'money',
    was: 'Total Karma was left out of the award log, so the importer rebuilt it from Good Karma and the next award re-granted Pool points',
    impl: system => ({ chargenCash: 0, cashSpent: 0, cash: Number(system?.nuyen) || 0, karma: Number(system?.karma) || 0, karmaSpent: 0,
      karmaPool: Number(system?.karmaPool) || 0, karmaPoolBurned: 0, purchasedPowerPoints: Number(system?.powerPointsBought) || 0, log: [] }),
  },
  {
    id: 'nsexport-language-as-active', suite: 'nullsheen-export', ...NSEXPORT, method: 'skill',
    was: 'every skill was typed Active, so a language came back rated against Intelligence and filed under a skill category',
    impl: item => ({ name: item.name, cost: 0, rating: Number(item.system?.rating) || 0, attribute: 'INT', specialization: item.system?.specialisation ?? '', type: 'Active' }),
  },
  {
    id: 'nsexport-knowledge-prefix-lost', suite: 'nullsheen-export', ...NSEXPORT, method: 'skill',
    was: 'a knowledge skill made in Foundry was exported without its category prefix, so it re-imported as Academic knowledge',
    impl: item => ({ name: item.name, cost: 0, rating: Number(item.system?.rating) || 0, attribute: 'INT', specialization: item.system?.specialisation ?? '',
      type: item.system?.skillType === 'language' ? 'Language' : item.system?.skillType === 'knowledge' ? 'Knowledge' : 'Active' }),
  },
  {
    id: 'nsexport-quantity-kept-in-name', suite: 'nullsheen-export', ...NSEXPORT, method: 'splitQuantity',
    was: 'the importer\'s " ×3" suffix was exported as part of the name, so a re-import named it "Grenade ×3 ×3"',
    impl: name => ({ name: String(name ?? ''), qty: 1 }),
  },
  {
    id: 'nsexport-ammo-in-rounds', suite: 'nullsheen-export', ...NSEXPORT, method: 'ammoRow',
    was: 'a clip counted in reloads was exported with its rounds as the Amount (20 clips instead of 2)',
    impl: item => ({ Name: item.name, Concealability: item.system?.concealability ?? '', Damage: '-', Weight: String(item.system?.weight ?? 0),
      Availability: item.system?.availability ?? '', Cost: String(item.system?.cost ?? 0), 'Street Index': item.system?.streetIndex ?? '',
      BookPage: item.system?.bookPage ?? '', Type: 'Ammunition', Amount: (Number(item.system?.reloads) || 1) * (Number(item.system?.roundsPerReload) || 1) }),
  },
  {
    id: 'nsexport-melee-in-gear', suite: 'nullsheen-export', ...NSEXPORT, method: 'meleeRow',
    was: 'a melee weapon lost its Reach, so the importer read it as a firearm',
    impl: item => ({ Name: item.name, Damage: item.system?.damage ?? '', Weight: String(item.system?.weight ?? 0),
      Cost: String(item.system?.cost ?? 0), Availability: item.system?.availability ?? '', BookPage: item.system?.bookPage ?? '' }),
  },
  {
    id: 'nsexport-cyberware-base-cost', suite: 'nullsheen-export', ...NSEXPORT, method: 'cyberwareRow',
    was: 'cyberware was exported at its BASE Essence, so the importer graded it again (alpha 0.88 came back 0.70)',
    impl: item => ({ Name: item.name, BookPage: item.system?.bookPage ?? '', Availability: item.system?.availability ?? '',
      EssCost: Number(item.system?.essenceCostBase) || Number(item.system?.essenceCost) || 0, Cost: Number(item.system?.cost) || 0,
      Mods: item.system?.mods ?? '', LegalCode: item.system?.legalCode ?? '', Capacity: '', Category: item.system?.cyberwareCategory ?? '',
      StreetIndex: String(item.system?.streetIndex ?? ''), Notes: '', Grade: String(item.system?.grade ?? '').toLowerCase() }),
  },
  {
    id: 'nsexport-spell-codes-spelled-out', suite: 'nullsheen-export', ...NSEXPORT, method: 'spellRow',
    was: 'a spell was exported with its full words (Combat / Mana) where the generator writes codes, and the Force was dropped',
    impl: item => ({ Name: item.name, Class: item.system?.category, Type: item.system?.type, Duration: item.system?.duration,
      Range: item.system?.range ?? '', Target: item.system?.target ?? '', Drain: item.system?.drain ?? '', BookPage: item.system?.bookPage ?? '', Notes: '' }),
  },
  {
    id: 'nsexport-flaw-positive', suite: 'nullsheen-export', ...NSEXPORT, method: 'edgeFlawRow',
    was: 'every Edge and Flaw went into the `edges` list, so a Flaw re-imported as an Edge worth points',
    impl: item => ({ kind: 'edge', entry: { id: item.system?.key ?? '', name: item.name, cost: Number(item.system?.points) || 0 } }),
  },
  {
    id: 'nsexport-id-alias-lost', suite: 'nullsheen-export', ...NSEXPORT, method: 'edgeFlawRow',
    was: 'the one Nullsheen id spelled differently from our key (good-looking-knows-it) was exported under our key, which Nullsheen does not know',
    impl: item => ({ kind: Number(item.system?.points) < 0 ? 'flaw' : 'edge', entry: { id: item.system?.key ?? '', name: item.name, cost: Number(item.system?.points) || 0,
      ...(item.system?.target ? { target: item.system.target } : {}) } }),
  },
  {
    id: 'nsexport-adept-as-magician', suite: 'nullsheen-export', ...NSEXPORT, method: 'magic',
    was: 'an adept was exported as a full magician, so the importer gave it a tradition and no Power Points',
    impl: system => ({ magical: !!system?.magicType && system.magicType !== 'None', adept: false, magicalTradition: system?.magicTradition || false }),
  },
  {
    id: 'nsexport-weapon-mods-dropped', suite: 'nullsheen-export', ...NSEXPORT, method: 'weaponMods',
    was: 'a firearm\'s gas vent was not exported, so its recoil compensation and mod notes were lost',
    impl: () => [],
  },
  {
    id: 'nsexport-filename-unsafe', suite: 'nullsheen-export', ...NSEXPORT, method: 'fileName',
    was: 'the download was named with the character\'s raw name, so a slash or colon made the browser refuse or rename it',
    impl: name => `${String(name ?? '').trim() || 'character'}.json`,
  },
  {
    id: 'nsexport-notes-double-wrapped', suite: 'nullsheen-export', ...NSEXPORT, method: 'unwrap',
    was: 'notes kept the importer\'s <p> wrapper, so each export-import cycle wrapped them in another paragraph',
    impl: html => String(html ?? ''),
  },
  {
    id: 'nsexport-race-lowercase', suite: 'nullsheen-export', ...NSEXPORT, method: 'raceName',
    was: 'the metatype was exported lowercase, which the generator\'s race list does not match',
    impl: metatype => String(metatype || 'human'),
  },
);

/* ═══ TODO 358 — the chase tracker's range-band strip (SR3 pp.140-142) ═══ */
MUTANTS.push(
  {
    id: 'chase-strip-swaps-ahead-and-behind', suite: 'chase-strip', ...CHASESTRIP, method: 'place',
    was: 'a pursuer was drawn AHEAD of the quarry (positive distance is behind, p.140 step 7)',
    impl(distance) { const d = Math.round(Number(distance) || 0); return d > 0 ? { side: 'ahead', metres: d, text: `${d} m ahead` } : d < 0 ? { side: 'behind', metres: -d, text: `${-d} m behind` } : { side: 'alongside', metres: 0, text: 'alongside' }; },
  },
  {
    id: 'chase-strip-ram-reach-inclusive', suite: 'chase-strip', ...CHASESTRIP, method: 'band',
    was: 'the ramming reach included a distance EQUAL to the Acceleration Rating; the book says LESS than it (p.142)',
    impl(distance, accel) { const m = Math.abs(Math.round(Number(distance) || 0)); return m === 0 ? 'alongside' : m <= (Number(accel) || 0) ? 'ram' : 'open'; },
  },
  {
    id: 'chase-strip-ram-reach-one-side-only', suite: 'chase-strip', ...CHASESTRIP, method: 'band',
    was: 'a vehicle AHEAD of the quarry (negative distance) was never in ramming reach',
    impl(distance, accel) { const d = Math.round(Number(distance) || 0); return d === 0 ? 'alongside' : d > 0 && d < (Number(accel) || 0) ? 'ram' : 'open'; },
  },
  {
    id: 'chase-strip-trend-reversed', suite: 'chase-strip', ...CHASESTRIP, method: 'trend',
    was: 'a faster pursuer was shown opening the gap and a slower one closing it',
    impl(p, q) { const rate = Math.round(Number(q) - Number(p)); return { kind: rate > 0 ? 'closing' : rate < 0 ? 'opening' : 'holding', rate: Math.abs(rate) }; },
  },
  {
    id: 'chase-strip-lead-goes-to-the-rear', suite: 'chase-strip', ...CHASESTRIP, method: 'layout', needsOriginal: 'layoutOriginal',
    was: 'the lead was given to the rearmost vehicle',
    impl(rows) { const L = this.layoutOriginal(rows); if (L.leadId) { for (const l of L.lanes) l.lead = false; const last = L.lanes[L.lanes.length - 1]; last.lead = true; L.leadId = last.id; } return L; },
  },
  {
    id: 'chase-strip-tie-still-leads', suite: 'chase-strip', ...CHASESTRIP, method: 'layout', needsOriginal: 'layoutOriginal',
    was: 'two vehicles side by side at the front still gave the lead to one of them',
    impl(rows) { const L = this.layoutOriginal(rows); if (L.tiedLead) { L.lanes[0].lead = true; L.leadId = L.lanes[0].id; L.tiedLead = false; } return L; },
  },
  {
    id: 'chase-strip-positions-flipped', suite: 'chase-strip', ...CHASESTRIP, method: 'layout', needsOriginal: 'layoutOriginal',
    was: 'the strip put the front of the chase on the left and the rear on the right',
    impl(rows) { const L = this.layoutOriginal(rows); if (L.hasQuarry) for (const l of L.lanes) l.pos = 1 - l.pos; return L; },
  },
  {
    id: 'chase-strip-quarry-keeps-typed-distance', suite: 'chase-strip', ...CHASESTRIP, method: 'distanceOf',
    was: 'the quarry was laid out at whatever distance was typed in its box, not 0',
    impl: r => Math.round(Number(r?.distance) || 0),
  },
  {
    id: 'chase-strip-lays-out-without-a-quarry', suite: 'chase-strip', ...CHASESTRIP, method: 'layout', needsOriginal: 'layoutOriginal',
    was: 'with no quarry the strip still ranked the vehicles as if the first one were the reference',
    impl(rows) { const r = (rows ?? []).filter(x => x && x.id); return this.layoutOriginal(r.length && !r.some(x => x.isQuarry) ? r.map((x, i) => ({ ...x, isQuarry: i === 0 })) : rows); },
  },
  {
    id: 'chase-strip-distance-edit-not-redrawn', suite: 'chase-strip',
    source: { file: 'scripts/SR3EVehicleChase.js', to: "p.distance = parseInt(ev.target.value) || 0;\n      this._refreshStrip();", from: "p.distance = parseInt(ev.target.value) || 0;" },
    was: 'typing a distance left the strip showing the old range until the next full render',
  },
  {
    id: 'chase-strip-not-in-the-window', suite: 'chase-strip',
    source: { file: 'scripts/SR3EVehicleChase.js', to: '<div class="chase-strip" id="chase-strip">${this._buildStrip()}</div>', from: '' },
    was: 'the strip was built but never put in the chase window',
  },
);

/* 📤 Nullsheen magic types, vehicles and the Karma log · TODO 303 rulings, 2026-12-21. `needsOriginal` keeps the real rule reachable as `this._orig`. */
MUTANTS.push(
  {
    id: 'nsmagic-aspected-flattened', suite: 'nullsheen-export', ...NSMAGIC, method: 'toNullsheen', needsOriginal: '_orig',
    was: 'an aspected magician (Conjurer, Sorcerer, Elementalist, Shamanist) was exported as a Full Magician, so it came back Full',
    impl(sys) { const r = this._orig(sys); return r.magicalChoice === 'Aspected' ? { ...r, magicalChoice: 'Full Magician', magicalTradition: false } : r; },
  },
  {
    id: 'nsmagic-adept-as-full', suite: 'nullsheen-export', ...NSMAGIC, method: 'toNullsheen', needsOriginal: '_orig',
    was: 'an Adept was exported as a Full Magician (the generator\'s own magical flag is true for an adept too)',
    impl(sys) { const r = this._orig(sys); return r.magicalChoice === 'Physical Adept' ? { ...r, magical: true, adept: false, magicalChoice: 'Full Magician' } : r; },
  },
  {
    id: 'nsmagic-import-ignores-choice', suite: 'nullsheen-export', ...NSMAGIC, method: 'fromNullsheen', needsOriginal: '_orig',
    was: 'the importer read only the magical / adept flags, so the generator\'s Physical Adept and every Aspected type came in as a Full Magician',
    impl(cj, magic) { return this._orig({ ...cj, magicalChoice: '' }, magic) ?? { magicType: '', magicTradition: '', magicTotem: '', magicElement: '', warnings: [] }; },
  },
  {
    id: 'nsmagic-import-writes-full', suite: 'nullsheen-export', ...NSMAGIC, method: 'fromNullsheen', needsOriginal: '_orig',
    was: 'the importer wrote Magic Type "Full", which is no Magic Type here, so spell points, astral access and donor kind never matched',
    impl(cj, magic) { const r = this._orig(cj, magic); return r?.magicType === 'Full Magician' ? { ...r, magicType: 'Full' } : r; },
  },
  {
    id: 'nsmagic-element-dropped', suite: 'nullsheen-export', ...NSMAGIC, method: 'fromNullsheen', needsOriginal: '_orig',
    was: 'an Elementalist\'s element was not read back',
    impl(cj, magic) { const r = this._orig(cj, magic); return r ? { ...r, magicElement: '' } : r; },
  },
  {
    id: 'nsmagic-totem-dropped', suite: 'nullsheen-export', ...NSMAGIC, method: 'fromNullsheen', needsOriginal: '_orig',
    was: 'a shaman\'s totem was not read back',
    impl(cj, magic) { const r = this._orig(cj, magic); return r ? { ...r, magicTotem: '' } : r; },
  },
  {
    id: 'nsmagic-tradition-unmapped', suite: 'nullsheen-export', ...NSMAGIC, method: 'traditionIn',
    was: 'the generator\'s tradition names (Mage, Shaman) were stored as written, so the Tradition select showed nothing',
    impl: name => String(name ?? '').trim(),
  },
  {
    id: 'nsvehicle-category-ignored', suite: 'nullsheen-export', ...NSVEH, method: 'typeOf',
    was: 'a vehicle\'s Category was ignored, so a boat, truck or aircraft came in as a car',
    impl: (row, isDrone) => (isDrone ? 'drone' : /m$/i.test(String(row?.Seating ?? '')) ? 'motorcycle' : 'car'),
  },
  {
    id: 'nsvehicle-link-ignored', suite: 'nullsheen-export', ...NSVEH, method: 'linked',
    was: 'every world vehicle was exported with the character, not only the ones they drive',
    impl: actors => [...(actors ?? [])].filter(a => a?.type === 'vehicle'),
  },
  {
    id: 'nslog-carried-over-dropped', suite: 'nullsheen-export', ...NSLOG, method: 'fromLedger', needsOriginal: '_orig',
    was: 'a ledger short of Total Karma exported without the balancing entry, so Total Karma came back too small',
    impl(l, o) { const r = this._orig(l, o); return { ...r, log: r.log.filter(e => e.Notes !== 'Carried over from Foundry (before this log)') }; },
  },
  {
    id: 'nslog-order-grouped', suite: 'nullsheen-export', ...NSLOG, method: 'fromLedger', needsOriginal: '_orig',
    was: 'the log listed every Karma award before every nuyen one, so the history read out of order',
    impl(l, o) { const r = this._orig(l, o); return { ...r, log: [...r.log].sort((a, b) => a.Type.localeCompare(b.Type)) }; },
  },
  {
    id: 'nslog-purse-all-cash', suite: 'nullsheen-export', ...NSLOG, method: 'fromLedger', needsOriginal: '_orig',
    was: 'the whole purse went out as `cash` beside a log that already counted part of it, so the generator\'s own sum disagreed',
    impl(l, o) { const r = this._orig(l, o); return { ...r, money: { chargenCash: 0, cashSpent: 0, cash: Math.max(0, Math.trunc(o.nuyen)) } }; },
  },
  {
    id: 'nslog-ledger-from-zero', suite: 'nullsheen-export', ...NSLOG, method: 'toLedger', needsOriginal: '_orig',
    was: 'imported ledger lines started every running figure at 0, so the last line did not land on the character\'s totals',
    impl(l, e, o) { return this._orig(l, e, o).map(x => ({ ...x, from: 0, to: x.delta })); },
  },
  {
    id: 'nsexport-drone-with-category', suite: 'nullsheen-export', ...NSEXPORT, method: 'vehicleRow', needsOriginal: '_orig',
    was: 'a drone row carried a vehicle Category',
    impl(a) { return { ...this._orig(a), Category: 'Other' }; },
  },
  {
    id: 'nsexport-bike-seat-without-m', suite: 'nullsheen-export', ...NSEXPORT, method: 'vehicleRow', needsOriginal: '_orig',
    was: 'a motorcycle\'s seating lost its trailing m, the generator\'s own marker',
    impl(a) { const r = this._orig(a); return { ...r, Seating: String(r.Seating).replace(/m$/, '') }; },
  },
  {
    id: 'nsexport-vehicles-dropped', suite: 'nullsheen-export', ...NSEXPORT, method: 'build', needsOriginal: '_orig',
    was: 'linked vehicles and drones were left out of the export',
    impl(actor, o) { return this._orig(actor, { ...o, vehicles: [] }); },
  },
  {
    id: 'r3-name-fix-ignores-book-page', suite: 'r3-vehicle-names',
    module: '../scripts/data/pack-corrections-0-10-0.mjs', klass: 'PackFixes0100', method: 'fixActor',
    was: 'TODO 240: the migration renamed any actor called "A" or "P", not just the Rigger 3 entries it was meant for',
    impl: a => (a?.type === 'vehicle' && ['A', 'P'].includes(a.name) ? { name: 'Pratt & Whitney Sundowner' } : null),
  },
  {
    id: 'r3-name-fix-retypes-regardless', suite: 'r3-vehicle-names',
    module: '../scripts/data/pack-corrections-0-10-0.mjs', klass: 'PackFixes0100', method: 'fixActor',
    was: 'TODO 240: the migration set the type even on a copy the GM had already retyped (it must match the shipped type)',
    impl: a => (a?.type === 'vehicle' && a.name === 'A' ? { name: 'A/S-K Grande Concorde Semiballistic', 'system.vehicleType': 'fixedwing' } : null),
  },
  {
    id: 'r3-name-fix-keeps-stale-note', suite: 'r3-vehicle-names',
    module: '../scripts/data/pack-corrections-0-10-0.mjs', klass: 'PackFixes0100', method: 'fixActor', needsOriginal: '_orig',
    was: 'TODO 240: the migration retyped an aircraft but left its note saying "A wheeled road vehicle"',
    impl(a) { const d = this._orig(a); if (d) delete d['system.notes']; return d; },
  },
);

/* 🧙 Wu Fa, the "Full" magic-type migration, the chase Initiative's Simsense Vertigo, and the generator's traditions · TODO 303 follow-ups, 2026-12-21. */
MUTANTS.push(
  {
    id: 'magicfix-overwrites-real-type', suite: 'wu-fa', ...MAGICFIX, method: 'fixActor',
    was: 'the migration rewrote every set Magic Type to Full Magician, so a GM\'s Adept, Elementalist or Shamanist was lost — only the old importer\'s "Full" is wrong',
    impl: actor => ((actor?.type === 'character' || actor?.type === 'npc') && actor.system?.magicType && actor.system.magicType !== 'Full Magician' ? { 'system.magicType': 'Full Magician' } : null),
  },
  {
    id: 'magicfix-never-fires', suite: 'wu-fa', ...MAGICFIX, method: 'fixActor',
    was: 'the migration matched a different old value than the importer wrote, so no world ever changed',
    impl: actor => ((actor?.type === 'character' || actor?.type === 'npc') && String(actor.system?.magicType ?? '').trim() === 'Full ' ? { 'system.magicType': 'Full Magician' } : null),
  },
  {
    id: 'magicfix-skips-npcs', suite: 'wu-fa', ...MAGICFIX, method: 'fixActor',
    was: 'the migration fixed player characters only, so imported NPCs stayed "Full"',
    impl: actor => (actor?.type === 'character' && String(actor.system?.magicType ?? '').trim().toLowerCase() === 'full' ? { 'system.magicType': 'Full Magician' } : null),
  },
  {
    id: 'magicfix-not-registered', suite: 'wu-fa',
    source: { file: 'scripts/SR3EMigrations.js', to: 'fixActor: actor => MagicTypeFix.fixActor(actor),', from: '' },
    was: 'the rule was written but the 0.10.0 migration never called it',
  },
  {
    id: 'wufa-any-spell-fine', suite: 'wu-fa', ...WUFA, method: 'spellWarning',
    was: 'a Wu Fa was never told it was casting outside its stem',
    impl: () => '',
  },
  {
    id: 'wufa-every-spell-warned', suite: 'wu-fa', ...WUFA, method: 'spellWarning', needsOriginal: '_orig',
    was: 'a Wu Fa was warned even for its own stem\'s spells',
    impl(sys, cat) { return WuFa_isWu(sys) ? this._orig(sys, '__other__') : ''; },
  },
  {
    id: 'wufa-stem-category-swapped', suite: 'wu-fa', ...WUFA, method: 'spellWarning', needsOriginal: '_orig',
    was: 'the stems were matched to the wrong categories (wood to combat, fire to detection)',
    impl(sys, cat) { const swap = { Detection: 'Combat', Combat: 'Detection' }; return this._orig(sys, swap[cat] ?? cat); },
  },
  {
    id: 'wufa-spirits-never-warned', suite: 'wu-fa', ...WUFA, method: 'spiritWarning',
    was: 'a Wu Fa could summon any spirit with no word of its stem',
    impl: () => '',
  },
  {
    id: 'wufa-wrong-spirit-named', suite: 'wu-fa', ...WUFA, method: 'spiritWarning', needsOriginal: '_orig',
    was: 'a Wu Fa\'s spirit warning blamed everyone, an Elementalist included',
    impl(sys, cat, key) { return this._orig({ ...sys, magicType: 'Wu Fa' }, cat, key) || ''; },
  },
  {
    id: 'ef-initiative-mod-of-ignores-items', suite: 'wu-fa', ...EFLAWS, method: 'initiativeModOf',
    was: 'the shared Initiative helper read no items, so Simsense Vertigo never reached the chase roll or a vehicle',
    impl: () => ({ value: 0, note: '' }),
  },
  {
    id: 'chase-init-drops-vertigo', suite: 'wu-fa',
    source: { file: 'scripts/SR3EVehicleChase.js', to: 'base + vertigo.value + sum - dmgPenalty', from: 'base + sum - dmgPenalty' },
    was: 'the chase window\'s Initiative roll ignored Simsense Vertigo (the maintainer, 2026-12-21)',
  },
  {
    id: 'chase-init-vertigo-unshown', suite: 'wu-fa',
    source: { file: 'scripts/SR3EVehicleChase.js', to: '${vcrNote}${vertNote}</span>', from: '${vcrNote}</span>' },
    was: 'the chase card applied Vertigo but did not say so in the breakdown',
  },
  {
    id: 'wufa-sheet-no-stem-select', suite: 'wu-fa',
    source: { file: 'scripts/sheets/SR3EActorSheet.js', to: 'name="system.magicStem"', from: 'name="system.magicStemX"' },
    was: 'the Magic tab had no Stem field, so a Wu Fa could not say which stem it followed',
  },
  {
    id: 'wufa-spell-cast-unwarned', suite: 'wu-fa',
    source: { file: 'scripts/documents/SR3EItem.js', to: 'if (wuFaSaid) ui.notifications.warn(`${actor.name}: ${wuFaSaid}`);', from: '' },
    was: 'casting a spell outside a Wu Fa\'s stem raised no warning',
  },
  {
    id: 'nsmagic-wufa-as-elementalist', suite: 'nullsheen-export', ...NSMAGIC, method: 'fromNullsheen', needsOriginal: '_orig',
    was: 'a Wu Fa came in as an Elementalist with a warning, the old fallback, losing its stem',
    impl(cj, magic) { const r = this._orig(cj, magic); return r?.magicType === 'Wu Fa' ? { ...r, magicType: 'Elementalist', magicStem: '', warnings: ['Wu Fa has no type here'] } : r; },
  },
  {
    id: 'nsmagic-wufa-stem-dropped', suite: 'nullsheen-export', ...NSMAGIC, method: 'fromNullsheen', needsOriginal: '_orig',
    was: 'a Wu Fa\'s stem was not read back',
    impl(cj, magic) { const r = this._orig(cj, magic); return r ? { ...r, magicStem: '' } : r; },
  },
  {
    id: 'nsmagic-wufa-stem-not-exported', suite: 'nullsheen-export', ...NSMAGIC, method: 'toNullsheen', needsOriginal: '_orig',
    was: 'a Wu Fa\'s stem was not written to the export',
    impl(sys) { const r = this._orig(sys); if (r.magicalTradition?.stem) { const { stem: _s, ...rest } = r.magicalTradition; return { ...r, magicalTradition: rest }; } return r; },
  },
  {
    id: 'nsmagic-tradition-name-dropped', suite: 'nullsheen-export', ...NSMAGIC, method: 'fromNullsheen', needsOriginal: '_orig',
    was: 'Aztec Magic, Psionicist and the rest came in as a blank Tradition with no name kept',
    impl(cj, magic) { const r = this._orig(cj, magic); return r ? { ...r, magicTraditionName: '' } : r; },
  },
  {
    id: 'nsmagic-tradition-name-not-exported', suite: 'nullsheen-export', ...NSMAGIC, method: 'toNullsheen', needsOriginal: '_orig',
    was: 'a named tradition went out as plain Mage / Shaman, so the name was lost on a round trip',
    impl(sys) { return this._orig({ ...sys, magicTraditionName: '' }); },
  },
  {
    id: 'nsmagic-tradition-base-guessed', suite: 'nullsheen-export', ...NSMAGIC, method: 'traditionIn',
    was: 'a tradition the books leave open (Druid, Witchcraft, Wujen, Psionicist) was given a base tradition anyway',
    impl: name => ({ mage: 'Hermetic', shaman: 'Shamanic', 'druid magic': 'Hermetic', witchcraft: 'Hermetic', wujen: 'Hermetic', psionicist: 'Hermetic' })[String(name ?? '').trim().toLowerCase()] ?? '',
  },
  {
    id: 'vehicle-type-unlisted-becomes-car', suite: 'vehicle-types', ...VEHTYPES, method: 'options',
    was: 'the sheet had no option for motorcycle, helicopter, fixedwing …, so any edit saved the vehicle as a car',
    impl: current => [['car', 'Car'], ['bike', 'Motorcycle'], ['truck', 'Truck'], ['van', 'Van'], ['drone', 'Drone'], ['boat', 'Boat'],
      ['hovercraft', 'Hovercraft'], ['aircraft', 'Aircraft'], ['other', 'Other']].map(([v, l]) => [v, l, v === current]),
  },
  {
    id: 'vehicle-type-restore-by-name-only', suite: 'vehicle-types', ...VEHTYPES, method: 'restoredType',
    was: 'a home-made car that shares a book vehicle\'s name would be retyped',
    impl: (actor, entries) => entries.find(e => e.name === actor.name && e.type !== 'car')?.type ?? '',
  },
  {
    id: 'vehicle-type-never-restored', suite: 'vehicle-types', ...VEHTYPES, method: 'restoredType',
    was: 'vehicles the sheet had saved as cars stayed cars',
    impl: () => '',
  },
  {
    id: 'vehicle-skill-substring', suite: 'vehicle-types', ...VEHTYPES, method: 'drives',
    was: 'the driving skill matched on part of a name, so Card Games or Car B/R drove a car',
    impl: (type, name) => type === 'car' && String(name).toLowerCase().includes('car'),
  },
  {
    id: 'vehicle-type-alias-lost', suite: 'vehicle-types', ...VEHTYPES, method: 'norm',
    was: 'a vehicle stored under the old name `bike` was no type at all',
    impl: type => String(type ?? '').trim().toLowerCase() || 'car',
  },
  {
    id: 'chase-strip-no-quarry-crash', suite: 'chase-strip', ...CHASESTRIP, method: 'where',
    was: 'with no quarry a lane has no place, and the chase window crashed on the first vehicle picked',
    impl: lane => (lane.isQuarry ? 'Quarry' : lane.place?.text),
  },
  {
    id: 'chase-strip-trend-ignores-side', suite: 'chase-strip', ...CHASESTRIP, method: 'trend',
    was: 'a faster vehicle AHEAD of the quarry read as closing, when it is pulling away',
    impl: (p, q) => { const r = Math.round(p - q); return { kind: r > 0 ? 'closing' : r < 0 ? 'opening' : 'holding', rate: Math.abs(r) }; },
  },
  {
    id: 'essence-install-ungraded', suite: 'essence', ...ACTOR, method: 'installEssenceCharge',
    was: 'installing alpha, beta or delta ware recorded the full ungraded Essence cost as lost for good',
    impl: item => (item?.type === 'cyberware' ? Number(item.system?.essenceCost) || 0 : 0),
  },
  {
    id: 'nsmagic-tradition-base-unmapped', suite: 'nullsheen-export', ...NSMAGIC, method: 'traditionIn',
    was: 'the generator\'s other traditions (Aztec Magic, Islamic Magic …) were not mapped to their book base, so the Tradition select stayed blank',
    impl: name => ({ mage: 'Hermetic', shaman: 'Shamanic' })[String(name ?? '').trim().toLowerCase()] ?? '',
  },
  {
    id: 'element-manitou-stat-line-wrong', suite: 'element-spirits', ...ELEMSPIRITS, method: 'stats', needsOriginal: '_orig',
    was: 'the manitou was built with a wrong stat line instead of its printed one (MitS pp.105-106)',
    impl(key, F) { const s = this._orig(key, F); return key === 'manitou' ? { ...s, body: F, quickness: F, strength: F, reaction: F, initiativePhysical: F + 20 } : s; },
  },
  {
    id: 'element-salamander-stat-line-wrong', suite: 'element-spirits', ...ELEMSPIRITS, method: 'stats', needsOriginal: '_orig',
    was: 'the salamander was built with a wrong stat line instead of its printed one (MitS pp.105-106)',
    impl(key, F) { const s = this._orig(key, F); return key === 'salamander' ? { ...s, body: F, quickness: F, strength: F, reaction: F, initiativePhysical: F + 20 } : s; },
  },
  {
    id: 'element-gnome-stat-line-wrong', suite: 'element-spirits', ...ELEMSPIRITS, method: 'stats', needsOriginal: '_orig',
    was: 'the gnome was built with a wrong stat line instead of its printed one (MitS pp.105-106)',
    impl(key, F) { const s = this._orig(key, F); return key === 'gnome' ? { ...s, body: F, quickness: F, strength: F, reaction: F, initiativePhysical: F + 20 } : s; },
  },
  {
    id: 'element-sylph-stat-line-wrong', suite: 'element-spirits', ...ELEMSPIRITS, method: 'stats', needsOriginal: '_orig',
    was: 'the sylph was built with a wrong stat line instead of its printed one (MitS pp.105-106)',
    impl(key, F) { const s = this._orig(key, F); return key === 'sylph' ? { ...s, body: F, quickness: F, strength: F, reaction: F, initiativePhysical: F + 20 } : s; },
  },
  {
    id: 'element-undine-stat-line-wrong', suite: 'element-spirits', ...ELEMSPIRITS, method: 'stats', needsOriginal: '_orig',
    was: 'the undine was built with a wrong stat line instead of its printed one (MitS pp.105-106)',
    impl(key, F) { const s = this._orig(key, F); return key === 'undine' ? { ...s, body: F, quickness: F, strength: F, reaction: F, initiativePhysical: F + 20 } : s; },
  },
  {
    id: 'element-group-not-listed', suite: 'element-spirits', 
    source: { file: 'scripts/documents/SR3ESpiritSummoning.js', to: '<optgroup label="── Spirits of the Elements ──">${elementOptions}</optgroup>', from: '' },
    was: 'the Summon Spirit list had no spirits of the elements, so a wujen had nothing to summon',
  },
  {
    id: 'element-wufa-type-not-passed', suite: 'element-spirits', 
    source: { file: 'scripts/documents/SR3ESpiritSummoning.js', to: 'def?.category, typeSel.value)', from: 'def?.category)' },
    was: 'the dialog did not say which spirit was picked, so a Wu Fa was warned about their own',
  },
  {
    id: 'element-dialog-held-shadowed', suite: 'element-spirits', 
    source: { file: 'scripts/documents/SR3ESpiritSummoning.js', to: 'const saved  = Math.min', from: 'const held   = Math.min' },
    was: 'the hold-back count shadowed the spirits held: the dialog refresh threw and every warning stayed hidden',
  },
  {
    id: 'element-summon-not-charged', suite: 'element-spirits', 
    source: { file: 'scripts/documents/SR3ESpiritSummoning.js', to: " || spiritDef.category === 'element') game.sr3e.SR3EActionLedger", from: ') game.sr3e.SR3EActionLedger' },
    was: 'summoning a spirit of the elements cost no action',
  },
  {
    id: 'element-control-read-as-nature', suite: 'element-spirits', 
    source: { file: 'scripts/SR3EControl.js', to: "flag(spirit, 'spiritCategory') === 'element' ? 'element'", from: "flag(spirit, 'spiritCategory') === '' ? 'element'" },
    was: 'the control contest took a spirit of the elements for a shaman-only nature spirit',
  },
  {
    id: 'element-wujen-offered-lodge', suite: 'element-spirits', 
    source: { file: 'scripts/SR3EMagicPlaces.js', to: " || ElementSpirits.wuxing(conjurer.system) ? 'circle'", from: " ? 'circle'" },
    was: 'a Shamanic-base wujen was offered a lodge; they use circles (MitS p.18)',
  },
  {
    id: 'element-anyone-may-conjure', suite: 'element-spirits', ...ELEMSPIRITS, method: 'canConjure',
    was: 'any magician could summon and control spirits of the elements with no word',
    impl: () => true,
  },
  {
    id: 'element-summoner-never-warned', suite: 'element-spirits', ...ELEMSPIRITS, method: 'summonerWarning',
    was: 'a hermetic mage was never told the book does not give them these spirits',
    impl: () => '',
  },
  {
    id: 'element-radius-wrong', suite: 'element-spirits', ...ELEMSPIRITS, method: 'radius',
    was: 'the domain radius was not Force x 10 m',
    impl: f => f,
  },
  {
    id: 'element-wrong-stem-type', suite: 'element-spirits', ...ELEMSPIRITS, method: 'typeFor',
    was: 'every Wu Fa was offered a manitou, whatever the stem',
    impl: () => 'manitou',
  },
  {
    id: 'element-wufa-category-only', suite: 'element-spirits', ...WUFA, method: 'spiritWarning', needsOriginal: '_orig',
    was: 'any spirit of the elements passed for a Wu Fa, another stem\'s included',
    impl(sys, cat, key) { return cat === 'element' ? '' : this._orig(sys, cat, key); },
  },
  {
    id: 'element-control-anyone', suite: 'element-spirits', ...SCONTROL, method: 'mayControl', needsOriginal: '_orig',
    was: 'a mage was not told only a summoner of them may control a spirit of the elements',
    impl(type, trad, sys, key) { return type === 'element' ? { ok: true, why: '' } : this._orig(type, trad, sys, key); },
  },
  {
    id: 'element-no-domain', suite: 'element-spirits', ...DOMAINS, method: 'domainOf', needsOriginal: '_orig',
    was: 'spirits of the elements had no domain',
    impl(key) { return ['manitou','salamander','gnome','sylph','undine'].includes(key) ? null : this._orig(key); },
  },
  {
    id: 'element-outlives-sunrise', suite: 'element-spirits', ...DOMAINS, method: 'vanishesAtSunrise',
    was: 'a spirit of the elements stayed past sunrise, unlike the nature spirits it is one of',
    impl: c => c === 'nature',
  },
  {
    id: 'element-leaving-domain-unsaid', suite: 'element-spirits', ...DOMAINS, method: 'summonWarnings', needsOriginal: '_orig',
    was: 'nothing said that summoning another spirit leaves a spirit of the elements\' domain',
    impl(o) { return this._orig({ ...o, held: (o.held ?? []).filter(s => !['manitou','salamander','gnome','sylph','undine'].includes(s.typeKey)) }); },
  },
  {
    id: 'element-wujen-unwarned', suite: 'element-spirits', ...ELEMSPIRITS, method: 'wujenWarning',
    was: 'a full wujen summoned elementals and spirits of land, sky and water with nothing said (MitS p.18)',
    impl: () => '',
  },
  {
    id: 'element-wujen-man-warned', suite: 'element-spirits', ...ELEMSPIRITS, method: 'wujenWarning', needsOriginal: '_orig',
    was: 'a wujen was warned off spirits of man, which the book allows (MitS p.18)',
    impl(sys, category, _cls) { return this._orig(sys, category, 'land'); },
  },
  {
    id: 'greatform-nature-by-environment', suite: 'metamagic-extras', ...GREATFORM, method: 'perks', needsOriginal: '_orig',
    was: 'great nature spirits were matched on Forest or Home, not their class, so all but sea spirits lost storm and spirits of man lost divination',
    impl(o) { return this._orig({ ...o, cls: '' }); },
  },
  {
    id: 'greatform-elemental-extra-powers', suite: 'metamagic-extras', ...GREATFORM, method: 'perks', needsOriginal: '_orig',
    was: 'a great elemental was credited with domain crossing, storm and cleansing, which belong to spirits of the elements (MitS p.107)',
    impl(o) { return this._orig(o).concat(o?.category === 'elemental' ? ['has the storm power and cleansing'] : []); },
  },
  {
    id: 'element-great-form-unstated', suite: 'element-spirits', ...GREATFORM, method: 'perks', needsOriginal: '_orig',
    was: 'a great spirit of the elements was offered none of its powers (MitS p.107)',
    impl(o) { return this._orig(o?.category === 'element' ? { ...o, category: '' } : o); },
  },
  {
    id: 'element-attack-stun-lost', suite: 'element-spirits', ...ELEMSPIRITS, method: 'attack', needsOriginal: '_orig',
    was: 'the sylph and undine did Physical damage instead of Stun',
    impl(key) { return this._orig(key).replace(' Stun', ''); },
  },
  {
    id: 'element-gnome-reach-lost', suite: 'element-spirits', ...ELEMSPIRITS, method: 'attack', needsOriginal: '_orig',
    was: 'the gnome lost its +1 Reach',
    impl(key) { return this._orig(key).replace(', +1 Reach', ''); },
  },
  {
    id: 'element-weakness-unlisted', suite: 'element-spirits', ...ELEMSPIRITS, method: 'weakness', needsOriginal: '_orig',
    was: 'a spirit of the elements did not list its Vulnerability',
    impl() { return null; },
  },
  {
    id: 'element-manitou-engulf-footnote-lost', suite: 'element-spirits', ...ELEMSPIRITS, method: 'powers', needsOriginal: '_orig',
    was: 'the manitou lost the printed (Force)S Stun of its Engulf',
    impl(key) { return this._orig(key).map(p => p.startsWith('Engulf') ? 'Engulf' : p); },
  },
  {
    id: 'import-purse-ignores-gear', suite: 'importer', module: '../scripts/data/nullsheen-chargen.mjs', klass: 'NullsheenChargen', method: 'purse',
    was: 'the generator leaves cashSpent at 0, so every new character arrived with the whole starting sum as well as the gear',
    impl: cj => ({ nuyen: Math.max(0, (Number(cj.chargenCash) || 0) - (Number(cj.cashSpent) || 0)) + (Number(cj.cash) || 0), counted: false, over: 0, note: '' }),
  },
  {
    id: 'import-contacts-by-hidden-type', suite: 'importer', module: '../scripts/data/nullsheen-chargen.mjs', klass: 'NullsheenChargen', method: 'contacts',
    was: 'contacts were priced by the row\'s hidden Type, and a Level 2 always cost 10,000, so the two free ones could be charged (SR3 p.61)',
    impl: list => ({ cost: (list ?? []).reduce((s, c) => s + (c.Level === 1 ? (c.Type === 'free' ? 0 : 5000) : c.Level === 2 ? 10000 : 200000), 0), free: 0, paid: 0 }),
  },
  {
    id: 'import-foci-dropped', suite: 'importer', module: '../scripts/data/nullsheen-chargen.mjs', klass: 'NullsheenChargen', method: 'foci',
    was: 'foci bought at creation were not imported at all',
    impl: () => [],
  },
  {
    id: 'import-augment-no-bonus', suite: 'importer', module: '../scripts/data/nullsheen-chargen.mjs', klass: 'NullsheenChargen', method: 'augment',
    was: 'imported Wired Reflexes, Improved Reflexes and Muscle Replacement kept their Mods string but gave no Reaction, Initiative or Strength',
    impl: doc => doc,
  },
  {
    id: 'import-spell-category-letter', suite: 'importer', module: '../scripts/data/spell-categories.mjs', klass: 'SpellCategories', method: 'fromExport',
    was: 'Fireball imported as a Combat spell and Armor as "Other", so no elemental dodge and soak, and no focus, totem or spirit aid matched',
    impl: code => ({ C: 'Combat', E: 'Combat', D: 'Detection', H: 'Health', I: 'Illusion', N: 'Illusion', M: 'Manipulation', T: 'Manipulation', Z: 'Other' }[code] ?? code),
  },
  {
    id: 'import-repair-overwrites', suite: 'importer', module: '../scripts/data/nullsheen-chargen.mjs', klass: 'NullsheenChargen', method: 'repairItem', needsOriginal: '_orig',
    was: 'the repair of old imports wrote over a bonus the GM had typed',
    impl(item) { return this._orig({ ...item, system: { ...item.system, bonusRea: 0, bonusInitDice: 0 } }); },
  },
  {
    id: 'magician-adept-no-spells-shown', suite: 'magical-power', module: '../scripts/data/magical-power.mjs', klass: 'MagicalPower', method: 'showsSkills',
    was: 'the Magic tab hid spells, Cast, sustained spells, foci and Conjuring from every adept, so a magician adept could not cast from the sheet (MitS p.22)',
    impl: magicType => magicType !== 'Adept',
  },
  {
    id: 'magician-adept-no-spell-points', suite: 'spell-learning', module: '../scripts/data/spell-learning.mjs', klass: 'SpellPoints', method: 'allowance',
    was: 'a magician adept had 0 starting Spell Points instead of 6 per level of Magical Power (MitS p.22)',
    impl: magicType => ({ 'Full Magician': 25, Adept: 0, '': 0 }[magicType] ?? 35),
  },
  {
    id: 'spell-resist-card-hides-sustaining', suite: 'magical-power',
    was: 'the Resist Spell card showed plain Force to a target sustaining a spell; the +2 came only at the roll, unsaid (SR3 p.178)',
    source: { file: 'scripts/documents/SR3EActor.js', to: '${SR3EActor.standingNote(this)} — added when you roll (p.178)', from: '' },
  },
  {
    id: 'nullsheen-magician-way-silent', suite: 'nullsheen-export', ...NSMAGIC, method: 'fromNullsheen', needsOriginal: '_orig',
    was: 'an imported Magician\'s Way adept has no tradition, and nothing said so (MitS p.22)',
    impl(cj, magic) { const r = this._orig(cj, magic); return r && { ...r, warnings: r.warnings.filter(w => !/magician adept/.test(w)) }; },
  },
  {
    id: 'infirm-maximum-ignored', suite: 'karma', ...ACTOR, method: 'attributeMaximumOf', needsOriginal: '_orig',
    was: 'Spend Karma worked the maximum out from the limit alone, so Infirm -2 still allowed Strength 8 and 9 (SRComp p.20)',
    impl(actor, attribute) { return this.karmaAttributeMaximum(this.racialLimitOf(actor, attribute)); },
  },
  {
    id: 'end-combat-resets-before-asking', suite: 'pools',
    module: '../scripts/documents/SR3ECombat.js', klass: 'SR3ECombat', proto: true, method: 'endCombat',
    was: 'End Combat reset pools, stuns, aim and Spell Defense before the GM answered "End this combat?", so No wiped them mid-fight',
    impl: async function () { await this._endOfTurnReset(); await foundry.applications.api.DialogV2.confirm({}); return this; },
  },
  {
    id: 'cybergun-ecu-unknown', suite: 'cyber-capacity', ...CYBERCAP, method: 'ecuOf', needsOriginal: '_orig',
    was: 'A light, machine or heavy cybergun from the compendium read "ECU not known": its name says LPist / MaPist / HPist (M&M p.36)',
    impl(mod) { return /pist\)/i.test(mod?.name ?? '') ? null : this._orig(mod); },
  },
  {
    id: 'built-in-implant-costs-no-essence', suite: 'cyber-capacity',
    was: 'A new implant dropped from the compendium straight into a cyberlimb or eye was never recorded as Essence lost (found live 2026-12-24)',
    source: { file: 'scripts/SR3EItemMods.js', to: "host.type === 'cyberware' && !fromBody ? CyberCapacity.installCharge(host, data, graded) : 0", from: '0' },
  },
  {
    id: 'limb-with-built-ins-charged-bare', suite: 'cyber-capacity', ...ACTOR, method: 'installEssenceCharge',
    was: 'A cyberarm taken on with a smartlink already in it cost only the arm',
    impl(item) { return item?.type === 'cyberware' ? this.gradedEssenceCost(this.baseEssenceCost(item), item.system?.grade) : 0; },
  },
  {
    id: 'one-knife-is-none', suite: 'thrown-weapons', module: '../scripts/data/thrown-weapons.mjs', klass: 'ThrownWeapons', method: 'starting',
    was: 'One knife or grenade dragged from a compendium arrived with a quantity of 0 and could not be thrown (found live 2026-12-24)',
    impl: () => null,
  },
  {
    id: 'one-bought-knife-is-none', suite: 'thrown-weapons',
    was: 'Buying one grenade delivered a quantity of 0; buying two or more worked',
    source: { file: 'scripts/SR3EPurchase.js', to: 'ThrownWeapons.starting(data, game.sr3e.SR3E.thrownCategories)', from: 'null' },
  },
  {
    id: 'import-gear-weighed-twice', suite: 'importer',
    was: 'The importer stored the weight of the whole stack and the load multiplied it by the quantity again: three 5 kg medkits weighed 45 kg',
    source: { file: 'scripts/macros/import-sr3-character.js', to: 'weight:       _num(g.Weight),', from: 'weight:       _num(g.Weight) * qty,' },
  },
  {
    id: 'import-clips-weighed-twice', suite: 'importer',
    was: 'Eight imported 1 kg clips weighed 64 kg',
    source: { file: 'scripts/macros/import-sr3-character.js', to: 'reload.roundsPerReload) : _num(g.Weight),', from: 'reload.roundsPerReload) : _num(g.Weight) * qty,' },
  },
  {
    id: 'import-knives-as-arrows', suite: 'importer',
    was: 'A throwing knife or shuriken "(STR)L" was imported as a stack of arrows',
    source: { file: 'scripts/macros/import-sr3-character.js', to: "if (/^\\((STR|Body)\\)/i.test(dmg)) {", from: 'if (false) {' },
  },
  {
    id: 'gas-grenade-physical', suite: 'area-cloud', module: '../scripts/data/area-effect.mjs', klass: 'AreaEffect', method: 'gasToxin', needsOriginal: '_orig',
    was: 'A gas grenade was resisted as 6S Physical: the toxin carried no "Stun", though its card said so (SR3 p.250; found 2026-12-24)',
    impl(n) { return { ...this._orig(n), damage: '6S' }; },
  },
  {
    id: 'cancelled-step-button-dead', suite: 'area-cloud',
    was: 'A cancelled window re-enabled a button on a card already redrawn; the one on screen stayed dead',
    source: { file: 'scripts/sr3e.js', to: '_reviveBtn(btn, mid);', from: 'btn.disabled = false;' },
  },
  {
    id: 'cancelled-step-counts-as-done', suite: 'area-cloud', module: '../scripts/data/open-steps.mjs', klass: 'OpenSteps', method: 'recordsItself',
    was: 'Cancelling the Flash-Pak list or a crash passenger\'s seat-belt question marked the step done for good: nobody could answer it again (found live 2026-12-24)',
    impl: cls => ['sr-blast-npc-btn', 'sr-assign-damage-btn'].includes(cls),
  },
  {
    id: 'threat-rings-for-everyone', suite: 'visible-threat',
    was: 'Every player at the table got the red rings of one player\'s scan: a whisper reaches every client (found live 2026-12-24)',
    source: { file: 'scripts/sr3e.js', to: 'if (scan && message.isContentVisible) SR3EVisibleThreat', from: 'if (scan) SR3EVisibleThreat' },
  },
  {
    id: 'collision-other-vehicle-four-dice', suite: 'collisions',
    was: 'The other vehicle in a collision soaked with 4 dice whatever its Body, and could be the striking vehicle itself (found 2026-12-24)',
    source: { file: 'scripts/SR3ECollision.js', to: "refreshAboard(); refreshOther(); refreshKind();", from: 'refreshAboard(); refreshKind();' },
  },
  {
    id: 'area-spell-goon-aboard-twice', suite: 'spell-gaps',
    was: 'An unlinked goon aboard a car and standing in the area was a target twice (found 2026-12-24)',
    module: '../scripts/data/vehicle-spell.mjs', klass: 'VehicleSpell', method: 'areaTargets',
    impl: function (caught, { spellType, refOf, find }) {
      if (!this.affects(spellType)) return { targets: caught.filter(a => a.type !== 'vehicle'), unaffected: caught.filter(a => a.type === 'vehicle'), aboard: [] };
      const seen = new Set(caught.map(refOf)), aboard = [];
      for (const v of caught.filter(a => a.type === 'vehicle')) for (const ref of this.occupants(v.system)) { const a = find(ref); if (a && !seen.has(refOf(a))) { seen.add(refOf(a)); aboard.push(a); } }
      return { targets: [...caught, ...aboard], unaffected: [], aboard };
    },
  },
  {
    id: 'failed-cast-hides-its-drain', suite: 'elemental-spells',
    was: 'A cast with no successes never said its limit or Extended Sense raised the Drain it still owes (found 2026-12-24)',
    source: { file: 'scripts/documents/SR3EActor.js', to: "no effect${drainWhy.length ? `<br>${drainWhy.map(amber).join('')}` : ''}", from: 'no effect' },
  },
  {
    id: 'resisted-spell-loses-its-name', suite: 'spell-result',
    was: 'A resisted spell with no damage lost its name on the roll, so a Body Threshold and the spell text were never stated (found 2026-12-24)',
    source: { file: 'scripts/documents/SR3EActor.js', to: "        noDamage:        payload.noDamage,\n        spellName:       payload.spellName,", from: "        noDamage:        payload.noDamage," },
  },
  {
    id: 'focus-force-waits-for-the-old-round', suite: 'focus-target',
    was: 'A focus hurt in round 3 of one fight got its Force back only in round 4 of the next (found 2026-12-24)',
    ...FOCI, method: 'toRecover',
    impl: (foci, turn) => (foci ?? []).filter(f => f && f.loss > 0 && !f.destroyed && Number(f.hurtAt) < Number(turn)).map(f => f.id),
  },
  {
    id: 'cancelled-spell-pool-casts-anyway', suite: 'elemental-spells',
    was: 'Cancel in the Spell Pool window cast the spell with no pool dice (found 2026-12-24)',
    source: { file: 'scripts/documents/SR3EItem.js', to: 'if (magicDice === null) return dropArea();', from: 'if (magicDice === null) magicDice = 0;' },
  },
  {
    id: 'cancelled-target-attacks-the-first', suite: 'targeting',
    was: 'Cancel, Esc or the close button in Select Target attacked the first person listed (found 2026-12-24)',
    source: { file: 'scripts/documents/SR3EItem.js', to: 'let targetId = null;', from: 'let targetId = rows[0].ref;' },
  },
  {
    id: 'closed-dispel-pool-dispels-anyway', suite: 'elemental-spells',
    was: 'Esc or the close button in the Spell Pool (Dispel) window rolled the dispel (found 2026-12-24)',
    source: { file: 'scripts/documents/SR3EActor.js', to: 'if (spellDice === null) return null;', from: 'spellDice ??= 0;' },
  },
  {
    id: 'banish-picks-the-sidebar-spirit', suite: 'elemental-spells',
    was: 'the Banish picker listed spirits by sidebar id, which unlinked copies share (found 2026-12-24)',
    source: { file: 'scripts/documents/SR3EActor.js', to: '<option value="${actorRef(s)}">${s.name} [F$', from: '<option value="${s.id}">${s.name} [F$' },
  },
  {
    id: 'vehicle-shot-window-throws', suite: 'targeting',
    was: 'the vehicle Attack Options window wired a shot-type list it had not drawn, an error on every shot from a healthy vehicle (found 2026-12-24)',
    source: { file: 'scripts/documents/SR3EItem.js', to: "sel?.addEventListener('change', () => {   // drawn only", from: "sel.addEventListener('change', () => {   // drawn only" },
  },
  {
    id: 'closed-interception-goes-on', suite: 'targeting',
    was: 'closing the Interception window ran the attack as an ordinary defence (found 2026-12-24)',
    source: { file: 'scripts/documents/SR3EItem.js', to: 'if (fd === null) return null;', from: 'if (fd === null) void 0;' },
  },
  {
    id: 'cancelled-card-window-kills-the-button', suite: 'area-cloud',
    was: 'cancelling a Knockdown, Spell Defense, aura, healing, crash or Matrix window left its card button dead (found 2026-12-24)',
    source: { file: 'scripts/sr3e.js', to: 'if (await run() === false) {', from: 'if (await run() === null) {' },
  },
  {
    id: 'closed-full-defense-dodge-is-no-dodge', suite: 'area-cloud',
    was: 'closing the Full Defense Dodge window gave the dodge up and spent Full Defense (found 2026-12-24)',
    source: { file: 'scripts/documents/SR3EActor.js', to: 'if (wanted === null) return false;', from: 'wanted ??= 0;' },
  },
  {
    id: 'cancelled-physical-dice-keep-the-pool', suite: 'area-cloud',
    was: 'cancelling physical dice in melee or astral combat left both sides charged, and a retry charged them again (found 2026-12-24)',
    source: { file: 'scripts/documents/SR3EActor.js', to: 'for (const { actor, pool, n } of spends) await actor.refundPool(pool, n);', from: 'void spends;' },
  },
  {
    id: 'refund-as-an-absolute-total', suite: 'area-cloud',
    was: "a player's refund of the other fighter's pool went through actor.set, which refuses spent-pool totals (caught 2026-12-24)",
    source: { file: 'scripts/documents/SR3EActor.js', to: "asGM('sr3e.pool.refund', { uuid: this.uuid, pool, n })", from: "asGM('sr3e.actor.set', { uuid: this.uuid, changes: {} })" },
  },
  {
    id: 'cancelled-resolve-now-is-dead', suite: 'area-cloud',
    was: "the GM's Resolve now button stayed dead after its physical dice window was cancelled (found 2026-12-24)",
    source: { file: 'scripts/sr3e.js', to: "await _runOrRevive(btn, mid, 'cresolve', i, () => resolve(btn, event.shiftKey))", from: 'await resolve(btn, event.shiftKey)' },
  },
  {
    id: 'magic-taken-by-a-spirit-is-only-a-note', suite: 'pools',
    was: 'Magic lost to a banishing or an astral barrier was a flag only the next banishing read: Spell Pool and Drain kept the full rating (found 2026-12-24)',
    ...ACTOR, method: 'applyTempMagicLoss', impl: magic => magic,
  },
  {
    id: 'magic-taken-comes-back-when-the-fight-ends', suite: 'pools',
    was: 'endCombat gave back Magic the book returns at 1 point an hour (SR3 p.189, found 2026-12-24)',
    source: { file: 'scripts/documents/SR3ECombat.js', to: 'await actor.clearSpellDefense?.();', from: "await actor.clearSpellDefense?.(); await actor.unsetFlag('The2ndChumming3e', 'tempMagicLoss');" },
  },
  {
    id: 'ward-attacker-is-the-sidebar-actor', suite: 'astral-object',
    was: "an unlinked goon attacking a ward or a focus lost its Magic on the sidebar actor, so on every copy (found 2026-12-24)",
    source: { file: 'scripts/documents/SR3EWard.js', to: "value=\"${esc(r.ref)}\"", from: 'value="${r.actor.id}"' },
  },
  {
    id: 'aptitude-misses-spells', suite: 'edges-flaws-hooks',
    was: 'Aptitude or Incompetence in Sorcery or Conjuring never touched a cast, a dispel, a summoning or a banishing (found 2026-12-24)',
    module: '../scripts/data/edges-flaws.mjs', klass: 'EdgesFlaws', method: 'skillOf', impl: (o = {}) => o.edgeSkill ?? o.skillName ?? '',
  },
  {
    id: 'heal-always-drains-serious', suite: 'spell-learning',
    was: 'Heal, Treat, Resist Pain and Antidote always drained at Serious, whatever the wound (found 2026-12-24 playing a real character)',
    source: { file: 'scripts/documents/SR3EItem.js', to: 'drainLevel:        drainDL,', from: 'drainLevel:        isCombat ? damageLevel : null,' },
  },
  {
    id: 'permanent-level-in-brackets', suite: 'spell-learning',
    was: 'a permanent spell with "+1(M)" Drain was read as Light: 5 turns to hold, not 10',
    module: '../scripts/data/permanent-spell.mjs', klass: 'PermanentSpell', method: 'levelOf',
    impl: d => /([LMSD])\s*$/.exec(String(d ?? '').trim().toUpperCase())?.[1] ?? '',
  },
  {
    id: 'empty-gun-is-a-second-gun', suite: 'hands',
    was: '"Fire both" was offered, and ticked, for an empty gun: +2 on the first shot, and the second only said it was empty',
    ...HANDSR, method: 'hasRounds', impl: () => true,
  },
  {
    id: 'hollow-point-flat', suite: 'hollow-point',
    was: 'hollow point fired as Regular ammunition: no +3 on the unarmoured, no Ballistic + Impact (CC p.38)',
    module: '../scripts/data/hollow-point.mjs', klass: 'HollowPoint', method: 'resolve',
    impl: ({ power, ballistic, impact } = {}) => ({ power, ballistic, impact, note: '' }),
  },
  {
    id: 'hollow-point-power-lost', suite: 'hollow-point',
    was: 'the raised Power shown on the soak card has to be the one the resistance roll carries',
    source: { file: 'scripts/documents/SR3EActor.js', to: 'const { resistAttr, stagedPower, ballistic', from: 'const { stagedPower } = payload; const { resistAttr, ballistic' },
  },
  {
    id: 'haggle-net-signed', suite: 'purchasing',
    was: 'a haggle the buyer lost read "net -2 to the source", and a tie "net 0 to the nobody" (found live 2026-12-25)',
    module: '../scripts/data/purchasing.mjs', klass: 'Purchasing', method: 'netText',
    impl: net => `net ${net} to the ${net > 0 ? 'buyer' : net === 0 ? 'nobody' : 'source'}`,
  },
  {
    id: 'edge-notes-lost-without-armour', suite: 'edges-flaws',
    was: 'a drug or dump shock card counted Resistance to Toxins or Spike Resistance but no longer said so, nor Natural Immunity (found live 2026-12-25)',
    source: { file: 'scripts/documents/SR3EActor.js', to: 'adeptArmorNotes.splice(0, Infinity, ...efNotes);', from: 'adeptArmorNotes.length = 0;' },
  },
  {
    id: 'drone-comprehension-no-pilot', suite: 'vehicle-mods',
    was: 'Drone Comprehension read the Pilot Rating off this.actor in a static function: 0, so one die for any drone (found 2026-12-25)',
    source: { file: 'scripts/sheets/SR3EVehicleSheet.js', to: "vehicleStat(vehicle, 'pilot');", from: "vehicleStat(this.actor, 'pilot');" },
  },
  {
    id: 'host-run-blocked-move-unsaid', suite: 'host-run', ...HOSTRUN, method: 'moveLabel',
    was: 'a blocked pathway showed only in the Move button\'s tooltip (found live 2026-12-25)',
    impl: name => `➜ Move to ${name}`,
  },
  {
    id: 'ally-formula-under-two', suite: 'spirit-karma', ...SPIRITK('AllyKarma'), method: 'testTN',
    was: 'a Force 2 ally\'s formula was printed as TN 1; no target number is under 2 (found live 2026-12-25)',
    impl: n => Math.max(0, Math.trunc(Number(n) || 0)),
  },
  {
    id: 'sacrifice-drain-level-serious', suite: 'metamagic-extras',
    was: 'Sacrificing never asked a combat spell\'s Damage Level and worked its Drain from Serious whatever was cast (found live 2026-12-25)',
    source: { file: 'scripts/SR3EMetamagic.js', to: 'asksLevel(out.spell.system.drain) ? { drainLevel: out.level }', from: 'asksLevel(out.spell.system.drain) ? { }' },
  },
  {
    id: 'pierce-first-name-looks', suite: 'metamagic-extras',
    was: 'See through masking opened on the first name in the scene, so a player rolled for somebody else (found live 2026-12-25)',
    source: { file: 'scripts/SR3EMetamagic.js', to: '${opts(rows, me)}', from: '${opts(rows)}' },
  },
  {
    id: 'gm-whisper-read-by-its-author', suite: 'gm-writes',
    was: 'GM-only cards (a divination, the security sheaf\'s next step, Convergence) were created on the player\'s client, and Foundry shows a whisper to its author (found live 2026-12-25)',
    source: { file: 'scripts/SR3EQuery.js', to: "return SR3EQuery.asGM('sr3e.gm.whisper', { content, speaker, style });", from: 'return ChatMessage.create({ ...data, whisper });' },
  },
  {
    id: 'ledger-nuyen-has-no-undo', suite: 'ledger',
    was: 'Only Good Karma lines carried their reversal, so a teacher\'s fee or a group\'s dues in nuyen had no ↺ though the caller recorded one (found live 2026-12-25)',
    module: '../scripts/data/ledger.mjs', klass: 'Ledger', method: 'undoable', impl: e => !!e?.revert && !e.reverted && (e.kind === 'karma' ? e.delta < 0 && !e.revert.award : e.kind === 'total' && e.delta > 0 && !!e.revert.award),
  },
  {
    id: 'ledger-undo-refunds-karma-only', suite: 'ledger',
    was: 'The ↺ always wrote its refund to Good Karma',
    source: { file: 'scripts/sheets/SR3EActorSheet.js', to: "upd[`system.${kind}`] = (actor.system[kind] ?? 0) + plan.refund;", from: "upd['system.karma'] = (actor.system.karma ?? 0) + plan.refund;" },
  },
  {
    id: 'ritual-leaver-pays-drain-twice', suite: 'ritual-sorcery', module: '../scripts/data/ritual-sorcery.mjs', klass: 'RitualSorcery', method: 'drainTeam',
    was: 'A member who had left the ritual and resisted Drain then got a second Drain button, and a share of the leftover pool, on the last card (found 2026-12-25; MitS p.37)',
    impl: team => team ?? [],
  },
  {
    id: 'ritual-cancel-kills-the-step', suite: 'ritual-sorcery',
    was: 'Cancelling a ritual step\'s window left its button dead, so the ritual could not go on until a reload (found 2026-12-25)',
    source: { file: 'scripts/sr3e.js', to: "await _runOrRevive(btn, mid, 'ritual', i, () => SR3ERitual[pl.action]?.(pl));", from: 'await SR3ERitual[pl.action]?.(pl);' },
  },
  {
    id: 'ritual-hold-loses-its-hours', suite: 'sustained-spells',
    was: 'A ritual spell held by leftover dice went onto the sustained list without its hours: addSustained dropped the field (found live 2026-12-25, MitS p.38)',
    source: { file: 'scripts/data/sustaining.mjs', to: "spiritHeld: String(spiritHeld ?? ''),", from: "spiritHeld: ''," },
  },
  {
    id: 'ledger-undo-restores-old-nuyen', suite: 'ledger', module: '../scripts/data/ledger.mjs', klass: 'Ledger', method: 'paidToo',
    was: 'Undoing a purchase paid in Karma and nuyen put the old nuyen balance back, wiping whatever was earned or spent since (found live 2026-12-25)',
    impl: revert => revert,
  },
  {
    id: 'anchor-never-emptied', suite: 'anchoring',
    was: 'Turning an anchor off wrote an empty object, which Foundry merges away: the spell stayed and a reusable anchor could be fired forever (found live 2026-12-25, MitS p.71)',
    source: { file: 'scripts/SR3EAnchoring.js', to: 'const emptied = () => foundry.data.operators.ForcedReplacement.create({});', from: 'const emptied = () => ({});' },
  },
  {
    id: 'anchor-lost-owes-no-drain', suite: 'anchoring', module: '../scripts/data/anchoring.mjs', klass: 'Anchoring', method: 'owesDrainUnused',
    was: 'An anchor beaten in astral combat before it ever went off cost its owner no Drain (MitS p.71)',
    impl: () => false,
  },
  {
    id: 'anchor-give-up-owes-one-drain', suite: 'anchoring',
    was: 'Giving up on the second Linking Test "counts as failing twice" but offered only the Linking Drain, not the spell\'s (found live 2026-12-25, MitS p.71)',
    source: { file: 'scripts/SR3EAnchoring.js', to: '_linkFailed(actor, { ...ctx, attempt: 2 }, { destroyed: false });', from: '_linkFailed(actor, ctx, { destroyed: false });' },
  },
  {
    id: 'quicken-second-drain-always-stun', suite: 'ritual-sorcery',
    was: 'The second Drain after quickening was always Stun, even for a spell above the caster\'s Magic (found 2026-12-25, MitS p.77)',
    source: { file: 'scripts/SR3EMetamagic.js', to: 'drainIsPhysical: game.sr3e.SR3EActor.drainIsPhysical(e.force, actor.system.attributes,', from: 'drainIsPhysical: !!(false,' },
  },
  {
    id: 'ritual-quicken-cancel-kills-the-button', suite: 'ritual-sorcery',
    was: 'Closing the Quickening window left the ritual card\'s button dead (found 2026-12-25)',
    source: { file: 'scripts/SR3ERitual.js', to: 'return game.sr3e.SR3EMetamagic.openQuicken(leader, entry.id);', from: 'await game.sr3e.SR3EMetamagic.openQuicken(leader, entry.id);' },
  },
  {
    id: 'status-sync-runs-at-once', suite: 'in-turn',
    was: 'Two quick spell changes ran the status sync at once, and the Invisible status was lost while the spell was held (found live 2026-12-25)',
    source: { file: 'scripts/sr3e.js', to: 'return _statusTurn(() => _syncStatuses(actor, sys));', from: 'return _syncStatuses(actor, sys);' },
  },
  {
    id: 'in-turn-does-not-wait', suite: 'in-turn',
    was: 'The queue started each job without waiting for the one before',
    module: '../scripts/data/in-turn.mjs', klass: 'InTurn', method: 'queue', impl: () => job => Promise.resolve().then(job),
  },
  {
    id: 'barrier-tool-forgets-the-door', suite: 'wall-barrier',
    was: 'The Barrier Damage tool read a selected door\'s rating but not that it was a door, so the card never said when it breaks open (found 2026-12-25, SR3 p.125)',
    source: { file: 'scripts/sr3e.js', to: "${doorOpts.replace(`value=\"${selRead?.door ?? ''}\"`, `value=\"${selRead?.door ?? ''}\" selected`)}", from: '${doorOpts}' },
  },
  {
    id: 'missile-reads-no-signature', suite: 'rocket',
    was: 'A missile fired at a vehicle read `system.signature`, which no vehicle has: every vehicle was Signature 0, target number 2 (found live 2026-12-25, SR3 p.120)',
    module: '../scripts/data/rocket.mjs', klass: 'Rocket', method: 'signatureOf',
    impl: v => Number(v?.signature) || 0,
  },
  {
    id: 'blast-forgets-the-rocket', suite: 'rocket',
    was: 'The record of a throw left out the missile Intelligence and the launcher notes: a missile card said "rocket" and never showed the exhaust, designator or spent lines (found live 2026-12-25)',
    source: { file: 'scripts/documents/SR3EActor.js', to: 'aoeIntelligence: state.aoeIntelligence ?? 0, aoeRocketNotes: state.aoeRocketNotes ?? [],', from: '' },
  },
  {
    id: 'ammo-shop-forgets-special-for', suite: 'rocket',
    was: 'Buy ammo did not index which launcher a round is for: the IWS was offered the Arbelast, Ballista, LAW… rounds, and those launchers nothing (found live 2026-12-25, CC p.28)',
    source: { file: 'scripts/data/ammo-shop.mjs', to: "'system.forWeapon', 'system.specialFor']", from: "'system.forWeapon']" },
  },
  {
    id: 'spirit-punches-with-strength', suite: 'spirit-attack',
    was: 'A materialized spirit had no Unarmed Combat, so its attack went to the Default table: Strength, +4, no Combat Pool. The book: its Reaction (found 2026-12-25, SR3 pp.264-266)',
    module: '../scripts/data/spirit-attack.mjs', klass: 'SpiritAttack', method: 'dice', impl: () => null,
  },
  {
    id: 'spirit-hits-like-a-fist', suite: 'spirit-attack',
    was: 'A spirit hit for (STR)M Stun whatever its printed attack: an earth elemental did not deal (F+4)S at +1 Reach (found 2026-12-25, SR3 pp.266-267)',
    module: '../scripts/data/spirit-attack.mjs', klass: 'SpiritAttack', method: 'of', impl: () => null,
  },
  {
    id: 'guard-swapped-stays-swapped', suite: 'johnson-guard',
    was: 'The Corporate Security Guard shipped with Willpower 2 and Charisma 3; the book prints W3 C2 (found 2026-12-25, LBB p.38)',
    module: '../scripts/data/pack-corrections-0-10-0.mjs', klass: 'PackFixes0100', method: 'fixGuard', impl: () => null,
  },
  {
    id:     'mantid-female-loses-her-weakness',
    suite:  'insect-spirits',
    ...INSECTSPIRITS, method: 'fleshWeaknesses',
    was:    'a summoned female Mantid had no weakness at all: the flesh-form rule struck the insecticide vulnerability her own row prints (MitS p.137)',
    impl:   () => ['Reduced Senses (Sight)'],
  },
  {
    id:     'mother-centering-reads-plain-force',
    suite:  'insect-spirits',
    was:    'the Centering window offered a Mother\'s Drain at her Force, though the Drain is resisted at Force + 50% (MitS p.132)',
    source: { file: 'scripts/documents/SR3ESpiritSummoning.js', to: 'drainTN: drainForce + game.sr3e', from: 'drainTN: force + game.sr3e' },
  },
  {
    id:     'circle-drawn-before-its-element',
    suite:  'magic-places',
    was:    'a circle whose element was picked in the window was drawn as the plain meander: the design was fixed when the window opened',
    source: { file: 'scripts/SR3EMagicPlaces.js', to: 'const place = { kind, rating:', from: 'const place = { kind, design: P.designFor({ kind, element }), rating:' },
  },
  {
    id:     'broken-circle-half-broken',
    suite:  'magic-places',
    module: '../scripts/data/magic-places.mjs', klass: 'MagicPlaces', method: 'samePlace',
    was:    "Break on the astral row of the GM's list left the mundane tile whole, so the summoning window gave no warning (SR3 p.167)",
    impl:   (a, b) => a === b,
  },
  {
    id:     'barrier-warning-never-opened',
    suite:  'module-calls',
    was:    'an astral token crossing a circle or lodge got no warning at all: the window called a function missing from the rules object and the error was swallowed',
    source: { file: 'scripts/SR3EMagicPlaces.js', to: 'AB.warnText(', from: 'AB.warningText(' },
  },
  {
    id:     'weapon-skill-first-name-containing-it',
    suite:  'weapon-skill',
    module: '../scripts/data/weapon-skill.mjs', klass: 'WeaponSkill', method: 'find',
    was:    'an attack rolled the first skill whose name contained the weapon skill, so Pistols B/R fired a pistol',
    impl(items, wanted) { return [...(items ?? [])].find(i => i.type === 'skill' && i.name.includes(wanted)); },
  },
  /* ── Attack utilities (MDF pp.29-30) ──────────────────────────────────────────────────────────────────────── */
  {
    id:     'attack-utility-found-by-category',
    suite:  'attack-utility',
    module: '../scripts/data/attack-utility.mjs', klass: 'AttackUtility', method: 'read',
    was:    'the weapon was any program whose category said attack or offensive, at Serious damage: Browse attacked, the shipped Attack program (category Combat) was never found',
    impl:   p => /attack|offensive/i.test(p?.system?.category ?? '') ? { level: 'S', biofeedback: false, stated: true } : null,
  },
  {
    id:     'attack-utility-rolls-at-six',
    suite:  'attack-utility',
    module: '../scripts/data/attack-utility.mjs', klass: 'AttackUtility', method: 'baseTN',
    was:    'an attack program started at TN 6, where cybercombat starts at 4 (MDF p.26)',
    impl:   () => 6,
  },
  {
    id:     'av-rounds-ignored-against-people',
    suite:  'apds',
    ...APDSM, method: 'avActsAsApds',
    was:    'AV rounds did nothing to armour on a person; CC p.36 gives them the APDS rules against non-vehicles',
    impl:   () => false,
  },
  {
    id:     'slow-rolls-both-sides-at-attack-tn',
    suite:  'orthodox-maneuvers',
    module: '../scripts/data/orthodox-maneuvers.mjs', klass: 'OrthodoxManeuvers', method: 'slowTest',
    was:    'both sides of Slow rolled at the cybercombat attack TN; an Opposed Test sets each TN to the other side\'s Rating (SR3 p.222)',
    impl:   ({ rating, securityValue, mods = 0 }) => ({ deckerDice: rating, deckerTN: 4 + mods, icDice: securityValue, icTN: 4 + mods }),
  },
  {
    id:     'maneuver-opponent-pool-uncapped',
    suite:  'orthodox-maneuvers',
    source: { file: 'scripts/SR3EOrthoCyber.js', to: "ohp: HackingPool.cap(parseInt(q('#mv-ohp').value) || 0,", from: "ohp: Math.max(parseInt(q('#mv-ohp').value) || 0," },
    was:    'the opponent of a maneuver could add any number of Hacking Pool dice, not no more than its Sensor dice (SR3 p.44)',
  },
  {
    id:     'trace-looks-for-carom-not-camo',
    suite:  'orthodox-ic',
    source: { file: 'scripts/data/orthodox-ic.mjs', to: 'CAMO: /^\\s*ca(mo|rom)\\b/i,', from: 'CAMO: /^\\s*carom\\b/i,' },
    was:    'the trace looked for a "Carom" utility, an OCR misreading, so a real Camo program was never found (Matrix p.70)',
  },
  {
    id:     'initiative-ties-skip-unaugmented-reaction',
    suite:  'initiative',
    module: '../scripts/data/initiative-ties.mjs', klass: 'InitiativeTies', method: 'unaugmented',
    was:    'combatants level on Reaction went straight to the 1D6, skipping unaugmented Reaction (SR3 p.102)',
    impl:   () => 0,
  },
  {
    id:     'chase-boat-defaults-to-car',
    suite:  'chase-vehicles',
    module: '../scripts/data/chase-vehicles.mjs', klass: 'ChaseVehicles', method: 'defaultKey',
    was:    'the chase had no boat rows, so a boat actor started on the car (SR3 p.140)',
    impl:   () => 'car',
  },
  {
    id: 'contacts-doubled-attribute-stays', suite: 'johnson-corrections',
    was: 'Contacts held the boosted figure as the base while their ware added it again: the Freedom Fighter had Quickness 7 for a printed 3 (5) (found 2026-12-25, LBB p.46)',
    module: '../scripts/data/johnson-corrections.mjs', klass: 'JohnsonCorrections', method: 'actorUpdate', impl: () => null,
  },
  {
    id: 'contacts-correction-ignores-the-ware', suite: 'johnson-corrections',
    was: 'Lowering a base without checking that the implant still adds the bonus would take it off a copy whose ware was removed',
    module: '../scripts/data/johnson-corrections.mjs', klass: 'JohnsonCorrections', method: 'bonus', impl: () => 99,
  },
  {
    id: 'contacts-correction-overwrites-edits', suite: 'johnson-corrections',
    was: 'A correction matched by name alone would rewrite a skill the GM had raised',
    module: '../scripts/data/johnson-corrections.mjs', klass: 'JohnsonCorrections', method: 'itemUpdate',
    impl: (item, rule) => (item.name === rule.name && item.type === rule.type ? { ...rule.set } : null),
  },
  {
    id: 'contacts-raised-skill-keeps-the-old-name', suite: 'johnson-corrections',
    was: 'A contact whose "Pistol" the GM had raised kept that name, so its pistol found no Pistols skill and defaulted to Quickness (found 2026-12-28)',
    module: '../scripts/data/johnson-corrections.mjs', klass: 'JohnsonCorrections', method: 'itemUpdate',
    impl: (item, rule) => (item.name === rule.name && item.type === rule.type && item.system?.rating === rule.when?.['system.rating'] ? { ...rule.set } : null),
  },
  {
    id:     'implant-weapon-has-no-price',
    suite:  'cyber-weapons',
    module: '../scripts/data/cyber-weapons.mjs', klass: 'CyberWeapons', method: 'weaponData', needsOriginal: '__origPriced',
    was:    'a cyberweapon in the weapons list showed 0¥ (the maintainer, 2026-12-29: the cost belongs on the weapon)',
    impl(c) { const w = this.__origPriced(c); if (w) { delete w.system.cost; delete w.system.availability; } return w; },
  },
  {
    id:     'restricted-shown-as-free',
    suite:  'purchasing',
    module: '../scripts/data/purchasing.mjs', klass: 'Purchasing', method: 'restricted',
    was:    'a credstick reader of Rating 6+ was offered at 0¥ where the book prints Restricted (Matrix p.169)',
    impl:   () => false,
  },
  {
    id:     'retractable-priced-as-the-plain-one',
    suite:  'book-numbers',
    module: '../scripts/data/book-numbers-0-10-0.mjs', klass: 'BookNumbers0100', method: 'fixDoc', needsOriginal: '__origGate',
    was:    'two weapons share a name (Spur, plain and retractable): matching on the name alone gives both one price (SR3 p.302)',
    impl(doc) { return this.__origGate(doc?.type === 'melee' ? { ...doc, system: { ...doc.system, category: 'CYB' } } : doc); },
  },
  {
    id:     'book-numbers-overwrites-a-typed-figure',
    suite:  'book-numbers',
    module: '../scripts/data/book-numbers-0-10-0.mjs', klass: 'BookNumbers0100', method: 'fixDoc',
    was:    'a correction of a printed figure replaced whatever the owned copy held, the GM\'s own number included',
    impl(doc) {
      const out = Object.fromEntries(this.ROWS.filter(r => r.name === doc.name && r.type === doc.type).map(r => [`system.${r.field}`, r.to]));
      return Object.keys(out).length ? out : null;
    },
  },
  {
    id:     'book-numbers-ignore-a-rated-name',
    suite:  'book-numbers',
    module: '../scripts/data/book-numbers-0-10-0.mjs', klass: 'BookNumbers0100', method: 'fixDoc', needsOriginal: '__origRated',
    was:    'a rated copy ("Data Compactor [1]") kept the 9,000 price: the row is under the family\'s name (M&M p.20)',
    impl(doc) { return / \[\d+\]$/.test(doc.name) ? null : this.__origRated(doc); },
  },
  {
    id:     'book-numbers-keep-the-old-note',
    suite:  'book-numbers',
    module: '../scripts/data/book-numbers-0-10-0.mjs', klass: 'BookNumbers0100', method: 'fixDoc', needsOriginal: '__origNote',
    was:    'a corrected deck went on saying its old Response in the generated text (MDF p.35)',
    impl(doc) {
      const out = this.__origNote(doc);
      if (out) { delete out['system.notes']; delete out['system.description']; }
      return out;
    },
  },
  // ── Surprise, TODO 440 (SR3 p.109) ──
  {
    id: 'bought-specialisation-gives-no-dice', suite: 'skill-specs', module: '../scripts/data/skill-rules.mjs', klass: 'SkillRules', method: 'specs',
    was: 'a specialisation bought with Karma showed on the sheet and gave no dice to any gun, blade or vehicle',
    impl(system) { return system?.specialisation ? [{ name: system.specialisation, level: 2 }] : []; },
  },
  {
    id: 'skill-window-inline-handler', suite: 'dialog-wiring',
    was: 'the Roll Skill window recomputed from an inline onchange, which Foundry strips: a specialisation picked there added no dice',
    source: { file: 'scripts/sheets/SR3EActorSheet.js', to: '<select id="sr-skill" class="skill-opts-select">', from: '<select id="sr-skill" class="skill-opts-select" onchange="recompute()">' },
  },
  {
    id: 'gun-reads-the-old-specialisation', suite: 'skill-specs',
    was: 'a gun read the old single specialisation at a flat +2',
    source: { file: 'scripts/documents/SR3EItem.js', to: 'SkillRules.specFor(skill.system, this.name)', from: '(skill.system.specialisation ? { name: skill.system.specialisation, level: 2 } : null)' },
  },
  {
    id: 'ritual-failed-spell-held', suite: 'ritual-sorcery',
    was: 'a ritual whose Sorcery Test failed offered to hold the spell that never took',
    source: { file: 'scripts/SR3ERitual.js', to: '(works && clean.pool > 0 && R.holdable', from: '(clean.pool > 0 && R.holdable' },
  },
  {
    id: 'surprise-hand-tick-lost', suite: 'surprise', module: '../scripts/data/surprise.mjs', klass: 'Surprise', method: 'fromRows', needsOriginal: 'fromRowsOriginal',
    was: 'a GM ticking "surprised by" for someone who had not rolled saw it dropped on Save',
    impl(round, rows) { return this.fromRowsOriginal(round, (rows ?? []).filter(r => r.successes !== '' && r.successes != null)); },
  },
  {
    id: 'surprise-tie-lets-you-act', suite: 'surprise', module: '../scripts/data/surprise.mjs', klass: 'Surprise', method: 'computed', needsOriginal: 'computedOriginal',
    was: 'Equal successes must not let either side act against the other',
    impl(rec, cid) { const r = this.computedOriginal(rec, cid); const me = this.person(rec, cid); return { ...r, by: r.by.filter(o => this.person(rec, o).successes > me.successes) }; },
  },
  {
    id: 'surprise-complete-on-a-tie', suite: 'surprise', module: '../scripts/data/surprise.mjs', klass: 'Surprise', method: 'computed', needsOriginal: 'computedOriginal',
    was: 'Completely surprised needs every opponent to have rolled MORE; a tie with all of them is not it',
    impl(rec, cid) { const r = this.computedOriginal(rec, cid); return { ...r, complete: r.by.length > 0 && r.by.length === this.opponents(rec, cid).length }; },
  },
  {
    id: 'surprise-outlasts-the-action', suite: 'surprise', module: '../scripts/data/surprise.mjs', klass: 'Surprise', method: 'status', needsOriginal: 'statusOriginal',
    was: 'The limits end with the surprised character\'s current or next action',
    impl(rec, cid) { const r = this.statusOriginal(rec, cid); return { ...r, active: r.complete || r.by.length > 0 }; },
  },
  {
    id: 'surprise-outlasts-the-turn', suite: 'surprise', module: '../scripts/data/surprise.mjs', klass: 'Surprise', method: 'current',
    was: 'Last Combat Turn\'s surprise must not warn in this one',
    impl: (rec, round) => rec ?? { round, people: [] },
  },
  {
    id: 'surprise-forbids-all-defence', suite: 'surprise', module: '../scripts/data/surprise.mjs', klass: 'Surprise', method: 'blocksDefence', needsOriginal: 'blocksDefenceOriginal',
    was: 'Combat Pool is lost only against whoever surprised you',
    impl(rec, d, a) { return this.status(rec, d).active ? { complete: false } : this.blocksDefenceOriginal(rec, d, a); },
  },
  {
    id: 'surprise-reaches-the-sidebar-goon', suite: 'surprise', module: '../scripts/data/surprise.mjs', klass: 'Surprise', method: 'combatantFor',
    was: 'An unlinked token shares its sidebar actor\'s id: matched by id, one goon\'s surprise reached another (TODO 260)',
    impl: (rows, q) => rows.find(r => r.actorId === q.id)?.cid ?? null,
  },
  {
    id: 'surprise-turn-end-forgotten', suite: 'surprise',
    was: 'Ending a surprised character\'s turn left them warned for the rest of the Combat Turn',
    source: { file: 'scripts/documents/SR3ECombat.js', to: 'actionOver(this, this.combatant?.id);', from: '' },
  },
  {
    id: 'surprise-result-forgotten', suite: 'surprise',
    was: 'The Surprise Test rolled and forgot the result',
    source: { file: 'scripts/SR3EEdgesFlaws.js', to: 'followUp: game.sr3e.SR3ESurprise?.followUp(actor),', from: '' },
  },
  {
    id:     'page-ref-replaces-the-tooltip',
    suite:  'page-refs',
    module: '../scripts/data/page-refs.mjs', klass: 'PageRefs', method: 'merge',
    was:    'guard for TODO 438: a page reference written over a control\'s own hover text would lose it',
    impl:   (el, ref) => { if (ref) el.setAttribute('data-tooltip', ref); },
  },
  {
    id:     'page-ref-doubled-on-rerender',
    suite:  'page-refs',
    was:    'guard for TODO 438: a re-rendered sheet, or a title that already cites a page, must not get a second reference',
    module: '../scripts/data/page-refs.mjs', klass: 'PageRefs', method: 'merge',
    impl:   (el, ref) => {
      const tip = el.getAttribute('data-tooltip') ?? el.getAttribute('title');
      if (ref) el.setAttribute(el.getAttribute('title') ? 'title' : 'data-tooltip', tip ? `${tip} — ${ref}` : ref);
    },
  },
  {
    id:     'page-ref-wrong-ruleset-book',
    suite:  'page-refs',
    module: '../scripts/data/page-refs.mjs', klass: 'PageRefs', method: 'resolve',
    was:    'guard for TODO 438: an Orthodox table shown the Defragged page for the same button',
    impl:   entry => {
      let e = entry;
      while (e && !Array.isArray(e)) e = e.defragged ?? e.character ?? Object.values(e)[0];
      return !e ? [] : Array.isArray(e[0]) ? e : [e];
    },
  },
  {
    id: 'shutdown-rolls-full-security-value', suite: 'orthodox-shutdown', module: '../scripts/data/orthodox-shutdown.mjs', klass: 'OrthodoxShutdown', method: 'rollTotal',
    was: 'the countdown rolled Security Value dice instead of half (Matrix p.112)',
    impl: (sv, rng = Math.random) => { const rolls = Array.from({ length: sv || 1 }, () => 1 + Math.floor(rng() * 6)); return { dice: rolls.length, rolls, total: rolls.reduce((a, b) => a + b, 0) }; },
  },
  {
    id: 'shutdown-tn-ignores-monitor', suite: 'orthodox-shutdown', module: '../scripts/data/orthodox-shutdown.mjs', klass: 'OrthodoxShutdown', method: 'testTN',
    was: 'the secret Sensor Test ignored the icon Condition Monitor and had no floor of 2',
    impl: left => left,
  },
  {
    id: 'shutdown-never-warns', suite: 'orthodox-shutdown', module: '../scripts/data/orthodox-shutdown.mjs', klass: 'OrthodoxShutdown', method: 'endTurn',
    was: 'no final warning: users kept testing until the host went down (Matrix p.112)',
    impl: state => { const next = { ...state, elapsed: state.elapsed + 1 }; const left = next.total - next.elapsed; return left <= 0 ? { state: { ...next, down: true }, event: 'down', remaining: 0 } : { state: next, event: 'tests', remaining: left }; },
  },
  {
    id: 'shutdown-stale-button-counts', suite: 'orthodox-shutdown',
    source: { file: 'scripts/SR3EOrthoHost.js', to: 'if (pl.turn !== before.elapsed)', from: 'if (false)' },
    was: 'two cards for one Combat Turn each counted it',
  },
  {
    id: 'paydata-no-minus-on-low-codes', suite: 'orthodox-paydata', module: '../scripts/data/orthodox-paydata.mjs', klass: 'OrthodoxPaydata', method: 'rollPoints',
    was: 'every code rolled 2D6 points, so a Blue host held as much as an Orange one (Matrix p.50)',
    impl: (_code, rng = Math.random) => 2 + Math.floor(rng() * 6) + Math.floor(rng() * 6),
  },
  {
    id: 'paydata-never-goes-stale', suite: 'orthodox-paydata', module: '../scripts/data/orthodox-paydata.mjs', klass: 'OrthodoxPaydata', method: 'unsold',
    was: 'unsold paydata kept its full value however long it sat (Matrix p.50: 1 point a day)',
    impl: points => ({ points, value: points * 5000 }),
  },
  {
    id: 'sheaf-alert-one-column', suite: 'orthodox-sheaf-tables', module: '../scripts/data/orthodox-sheaf-tables.mjs', klass: 'OrthodoxSheafTables', method: 'alertResult',
    was: 'every alert level read the no-alert column, so a sheaf never reached active alert (Matrix p.115)',
    impl: (_level, total) => (total <= 3 ? 'reactiveWhite' : total <= 5 ? 'proactiveWhite' : total <= 7 ? 'reactiveGray' : 'passive'),
  },
  {
    id: 'sheaf-step-crossing-counts-old-steps', suite: 'orthodox-sheaf-tables', module: '../scripts/data/orthodox-sheaf-tables.mjs', klass: 'OrthodoxSheafTables', method: 'crossedSteps',
    was: 'the prompt listed every step under the tally each time, not the ones just passed',
    impl: (steps, _before, after) => (steps ?? []).filter(s => s.tally <= after),
  },
  {
    id: 'sheaf-alert-skips-the-deckers', suite: 'orthodox-sheaf-tables',
    source: { file: 'scripts/SR3EOrthoHost.js', to: "'system.orthodoxRunState.alertLevel': pl.level", from: "'system.orthodoxAlertLevel': pl.level" },
    was: 'the alert button set only the host, so System Tests never got the +2',
  },
  {
    id: 'sheaf-prompt-on-every-client', suite: 'orthodox-sheaf-tables',
    source: { file: 'scripts/SR3EOrthoHost.js', to: "if (game.users.activeGM?.id !== game.user.id || ruleset() !== 'orthodox') return;\n      await", from: "if (ruleset() !== 'orthodox') return;\n      await" },
    was: 'every client posted its own trigger-step card',
  },
  {
    id:     'data-search-specific-charged-hourly',
    suite:  'data-search',
    ...DATASEARCH, method: 'cost',
    was:    'guard: the hourly base cost charged on a one-database search too; Matrix p.130 puts it on general Matrix searches only',
    impl:   (type, _area, time) => ({ simple: 0, standard: 10, detailed: 25 }[type] * (type === 'detailed' ? time * 24 : time)),
  },
  {
    id:     'data-search-time-multipliers-stack',
    suite:  'data-search',
    ...DATASEARCH, method: 'timeMultiplier',
    was:    'guard: the Response Increase and Tortoise time multipliers multiplied together (Matrix p.130-131 reads as the larger one)',
    impl:   ({ lowResponse, terminal, tortoise } = {}) => (lowResponse ? 2 : 1) * (terminal ? 2 : 1) * (tortoise ? 3 : 1),
  },
  {
    id:     'data-search-every-success-cuts-time',
    suite:  'data-search',
    ...DATASEARCH, method: 'extraSuccesses',
    was:    'guard: the first success counted as an extra one, buying time AND the result (Matrix p.130: only extra successes)',
    impl:   successes => Math.max(0, Math.trunc(Number(successes) || 0)),
  },
  {
    id:     'data-search-wrong-party-low-profile-ignored',
    suite:  'data-search',
    ...DATASEARCH, method: 'wrongPartyTN',
    was:    'guard: a low profile bought nothing - the Wrong Party TN stayed 6 (Matrix p.130: 10)',
    impl:   () => 6,
  },
  {
    id: 'icopt-armor-forgets-area', suite: 'orthodox-ic-options', module: '../scripts/data/orthodox-ic-options.mjs', klass: 'OrthodoxICOptions', method: 'armor',
    was: 'armored IC ignoring the +2 it gets against an area utility (Matrix p.83)',
    impl: o => (o.armor ? 2 : 0),
  },
  {
    id: 'icopt-penetration-does-nothing', suite: 'orthodox-ic-options', module: '../scripts/data/orthodox-ic-options.mjs', klass: 'OrthodoxICOptions', method: 'toHit',
    was: 'shield and shift adding a flat +2 whatever the utility: penetration and chaser never counted (Matrix pp.83-86)',
    impl: o => ({ mod: (o.shield ? 2 : 0) + (o.shift ? 2 : 0), lines: [] }),
  },
  {
    id: 'icopt-expert-offense-keeps-soak', suite: 'orthodox-ic-options', module: '../scripts/data/orthodox-ic-options.mjs', klass: 'OrthodoxICOptions', method: 'resistance',
    was: 'expert offense costing the IC no Damage Resistance dice (Matrix p.86)',
    impl: (o, sv) => ({ dice: sv + o.expertDefense, lines: [] }),
  },
  {
    id: 'icopt-expert-defense-keeps-attack', suite: 'orthodox-ic-options', module: '../scripts/data/orthodox-ic-options.mjs', klass: 'OrthodoxICOptions', method: 'attack',
    was: 'expert defense costing the IC no Attack dice (Matrix p.86)',
    impl: (o, sv) => ({ dice: sv + o.expertOffense, lines: [] }),
  },
  {
    id: 'icopt-armor-not-on-the-card', suite: 'orthodox-ic-options',
    source: { file: 'scripts/documents/SR3EActor.js', to: 'resistTN({ power: atkPower, armor: icOpts.armor })', from: 'resistTN({ power: atkPower })' },
    was: 'armored IC resisting at the attack\'s full Power (Matrix p.85)',
  },
  {
    id: 'icopt-cascade-no-maximum', suite: 'orthodox-ic-options', module: '../scripts/data/orthodox-ic-options.mjs', klass: 'OrthodoxICOptions', method: 'cascadeCap',
    was: 'cascading IC climbing past the Cascading IC Table (Matrix p.86)',
    impl: () => null,
  },
  {
    id: 'icopt-cascade-one-track', suite: 'orthodox-ic-options', module: '../scripts/data/orthodox-ic-options.mjs', klass: 'OrthodoxICOptions', method: 'cascadeTrigger',
    was: 'a resisted hit raising the attack dice as a miss does, instead of the IC\'s Rating (Matrix p.85)',
    impl: ({ attackHits, neutralised }) => (!attackHits || neutralised ? 'dice' : null),
  },
  {
    id: 'icopt-trap-never-offered', suite: 'orthodox-ic-options',
    source: { file: 'scripts/SR3EOrthoCyber.js', to: 'await game.sr3e.SR3EOrthoIC.trapOffer(ic, pl.deckerName);', from: 'void 0;' },
    was: 'trap IC crashed in cybercombat triggering nothing (Matrix p.86)',
  },
  {
    id: 'icopt-party-attacks-unchanged', suite: 'orthodox-ic-options', module: '../scripts/data/orthodox-ic-options.mjs', klass: 'OrthodoxICOptions', method: 'partyAttackTN',
    was: 'party IC attacking with no penalty for the rest of its cluster (Matrix p.86)',
    impl: () => 0,
  },
  {
    id:     'matrix-filter-not-borrowed',
    suite:  'orthodox-asist',
    module: '../scripts/data/orthodox-asist.mjs', klass: 'OrthodoxAsist', method: 'matrixTN',
    was:    'a reality filter made for someone else cost no target number (Matrix p.20)',
    impl:   () => ({ mod: 0, note: '' }),
  },
  {
    id:     'reality-filter-keeps-full-mpcp',
    suite:  'orthodox-asist',
    module: '../scripts/data/orthodox-asist.mjs', klass: 'OrthodoxAsist', method: 'effectiveMpcp',
    was:    'a running reality filter left the MPCP alone, so the Hacking Pool was one deck point too high (Matrix p.20)',
    impl:   m => m,
  },
  {
    id:     'matrix-init-ignores-the-interface',
    suite:  'orthodox-asist',
    module: '../scripts/data/orthodox-asist.mjs', klass: 'OrthodoxAsist', method: 'initiative',
    was:    'VR-Hot Matrix Initiative was Reaction plus Response only: no pure DNI, reality filter or trodes (Matrix pp.18-20)',
    impl:   ({ reaction = 0, response = 0 } = {}) => ({ reaction: reaction + 2 * response, dice: 1 + response, lines: [] }),
  },
  {
    id:     'iccm-no-help-jacking-out',
    suite:  'orthodox-asist',
    module: '../scripts/data/orthodox-asist.mjs', klass: 'OrthodoxAsist', method: 'jackOutTN',
    was:    'an ICCM filter did nothing to the jack-out test (Matrix p.21: -2)',
    impl:   ({ rating = 0, iconDown = false, extra = 0 } = {}) => ({ tn: Math.max(2, rating + (iconDown ? 2 : 0) + extra), lines: [] }),
  },
  {
    id:     'iccm-one-resistance-test',
    suite:  'orthodox-asist',
    module: '../scripts/data/orthodox-asist.mjs', klass: 'OrthodoxAsist', method: 'resistAttrs',
    was:    'an ICCM filter never offered the second Damage Resistance Test (Matrix p.21: Body and Willpower)',
    impl:   usual => [usual],
  },
  {
    id:     'ras-never-penalises',
    suite:  'orthodox-asist',
    module: '../scripts/data/orthodox-asist.mjs', klass: 'OrthodoxAsist', method: 'ras',
    was:    'a jacked-in decker acted in the physical world at no penalty (Matrix p.19: +8)',
    impl:   () => ({ mod: 0, note: '' }),
  },
  {
    id:     'matrix-haven-counted-twice',
    suite:  'matrix-contacts',
    module: '../scripts/data/matrix-contacts.mjs', klass: 'MatrixContacts', method: 'plan',
    was:    'Shadowland\'s -2 and the data haven\'s -2 stacked, one bonus printed twice (Matrix p.128, SRComp p.66)',
    impl:   ({ haven = false } = {}) => ({ tnMod: haven ? -2 : 0, parts: [], wrongParty: haven ? { dice: 3, tn: 6 } : null }),
  },
  {
    id:     'worm-hardening-ignored',
    suite:  'orthodox-worms',
    module: '../scripts/data/orthodox-worms.mjs', klass: 'OrthodoxWorms', method: 'infection',
    was:    'one success infected a hardened deck: the successes must exceed the Hardening (Matrix p.92)',
    impl:   ({ rating = 1, mpcp = 2 } = {}) => ({ dice: rating, tn: mpcp, needed: 1 }),
  },
  {
    id:     'worm-deathworm-full-rating',
    suite:  'orthodox-worms',
    module: '../scripts/data/orthodox-worms.mjs', klass: 'OrthodoxWorms', method: 'deathwormTN',
    was:    'a deathworm added its whole rating to every persona test, not half rounded down (Matrix p.93)',
    impl:   worms => (worms ?? []).filter(w => w.type === 'deathworm').reduce((n, w) => Math.max(n, w.rating), 0),
  },
  {
    id:     'worm-spawn-jumps-programs',
    suite:  'orthodox-worms',
    module: '../scripts/data/orthodox-worms.mjs', klass: 'OrthodoxWorms', method: 'spawnTarget',
    was:    'a spawnworm moved to whatever was highest each turn instead of eating its program until it crashed (Matrix p.93)',
    impl:   programs => [...programs].filter(p => !p.crashed).sort((a, b) => b.rating - a.rating)[0] ?? null,
  },
  {
    id:     'computer-br-rolled-for-computer',
    suite:  'weapon-skill',
    module: '../scripts/data/weapon-skill.mjs', klass: 'WeaponSkill', method: 'computer',
    was:    'a Matrix test rolled the first skill with "computer" in its name, so Computer B/R stood in for Computer',
    impl:   items => [...(items ?? [])].find(i => i.type === 'skill' && /computer|decking/i.test(i.name)),
  },
  {
    id: 'focus-priced-by-name-only', suite: 'foci-stack',
    source: { file: 'scripts/sheets/SR3EActorSheet.js', to: '        // A stacked focus\'s other purposes', from: "        if (!type || type.key === 'expendable') continue;\n        // A stacked focus\'s other purposes" },
    was: 'Spend Karma never offered a stacked purpose unless the item\'s name matched the bonding table (found live, 2026-12-26)',
  },
  {
    id: 'stacked-focus-button-names-the-wrong-force', suite: 'foci-stack',
    source: { file: 'scripts/documents/SR3EItem.js', to: 'force: Foci.resistForce(focusPick.focus)', from: 'force: Foci.currentForce(focusPick.focus)' },
    was: 'the resist button named the first purpose\'s Force while the roll used the highest (SR3 p.176)',
  },
  // TODO 437 — the import report's creation rules check
  {
    id: 'creation-skill-cost-flat', suite: 'creation-check', module: '../scripts/data/creation-check.mjs', klass: 'CreationCheck', method: 'skillCost',
    was: 'a skill above its linked Attribute cost one point a rating, not two (SR3 p.57)',
    impl: rating => Math.max(0, Math.trunc(Number(rating) || 0)),
  },
  {
    id: 'machine-pistol-fired-as-smg', suite: 'roomsweeper',
    ...ITEM, method: 'weaponSkillFor',
    was: 'a machine pistol asked for Submachine Guns, so the book\'s own Combat Decker (Pistols 5) defaulted with his own gun (SR3 pp.86, 326)',
    impl: function (code, type) { return code === 'MaPist' ? 'Submachine Guns' : this.WEAPON_SKILL_MAP[code]?.skill ?? (type === 'thrown' ? 'Throwing Weapons' : 'Firearms'); },
  },
  {
    id: 'import-specialized-base-not-lowered', suite: 'creation-check', module: '../scripts/data/nullsheen-chargen.mjs', klass: 'NullsheenChargen', method: 'baseRating',
    was: 'a specialized skill came in at the points bought, so 2 points read 2 (4) and not 1 (3) (SR3 p.57)',
    impl: (cj, bought) => bought,
  },
  {
    id: 'import-own-export-lowered-again', suite: 'nullsheen-export', module: '../scripts/data/nullsheen-chargen.mjs', klass: 'NullsheenChargen', method: 'baseRating',
    was: 'a character exported from Foundry and brought back lost a point of every specialized skill',
    impl: (cj, bought, spec) => (spec && bought > 1 ? bought - 1 : bought),
  },
  {
    id: 'creation-played-is-budgeted', suite: 'creation-check', module: '../scripts/data/creation-check.mjs', klass: 'CreationCheck', method: 'played',
    was: 'a character already played was held to the starting budgets',
    impl: () => '',
  },
  {
    id: 'creation-every-system-is-priority', suite: 'creation-check', module: '../scripts/data/creation-check.mjs', klass: 'CreationCheck', method: 'method',
    was: 'a point-based or Sum to Ten character got the priority system\'s errors',
    impl: () => 'priority',
  },
  {
    id: 'creation-magician-adept-read-as-adept', suite: 'creation-check', module: '../scripts/data/creation-check.mjs', klass: 'CreationCheck', method: 'magicKind',
    was: 'a magician adept was read as a plain adept, so Magic below Priority A passed (MitS p.22)',
    impl: (cj, magicType) => (magicType === 'Full Magician' ? 'full' : magicType === 'Adept' ? 'adept' : magicType ? 'aspected' : 'none'),
  },
  {
    id: 'creation-report-goes-public', suite: 'creation-check',
    source: { file: 'scripts/macros/import-sr3-character.js', to: 'whisper: [...new Set([game.user.id,', from: 'flavor: [...new Set([game.user.id,' },
    was: 'the creation check card named a character\'s faults to the whole table',
  },
  {
    id: 'creation-clip-fits-any-gun', suite: 'creation-check', module: '../scripts/data/creation-check.mjs', klass: 'CreationCheck', method: '_fitsSome',
    was: 'a clip of another size counted as fitting a gun the character owns (SR3 p.281)',
    impl: (ammo, guns) => guns.length > 0,
  },
  {
    id: 'creation-standard-level-is-one', suite: 'creation-check', module: '../scripts/data/creation-check.mjs', klass: 'CreationCheck', method: 'standardLevel',
    was: 'the generator\'s power level 2, its book table, was taken for a house table, so every real export skipped its budgets',
    impl: cj => !(Number(cj?.plevel) > 1),
  },
  {
    id: 'creation-karma-in-hand-is-played', suite: 'creation-check', module: '../scripts/data/creation-check.mjs', klass: 'CreationCheck', method: 'played',
    was: 'Good Karma never spent marked a starting character as past creation, so no budget was checked',
    impl: cj => (Number(cj?.karma) > 0 || Number(cj?.karmaSpent) > 0 ? 'Karma earned' : ''),
  },
  {
    id: 'import-short-implant-names', suite: 'creation-check', module: '../scripts/data/nullsheen-chargen.mjs', klass: 'NullsheenChargen', method: 'augment',
    was: 'an imported "Vehicle Ctrl Rig [2]" kept the generator\'s short name, so no rule knew it for a control rig',
    impl: doc => ({ ...doc, system: { ...doc.system } }),
  },
  {
    id: 'longhaul-second-dose-doubled', suite: 'drug-rules',
    source: { file: 'scripts/data/drug-rules.mjs', to: 'adds 1D6 \u00f7 2 days', from: 'adds 1D6 \u00d7 2 days' },
    was: 'the Long Haul dose card said a second dose adds 1D6 x 2 days; M&M p.120 prints 1D6 divided by 2',
  },
  {
    id: 'stress-cosmetic-rolls-basic', suite: 'stress', module: '../scripts/data/stress.mjs', klass: 'Stress',
    method: 'dice', needsOriginal: 'diceOriginal',
    was: 'cosmetic bioware rolled the basic 2 Stress Test dice; M&M p.126 gives it 1',
    impl(o = {}) { return this.diceOriginal({ ...o, category: '' }); },
  },
  {
    id: 'stress-category-not-passed', suite: 'stress',
    source: { file: 'scripts/SR3EStress.js', to: "category:  isItem ? (item.system?.biowareCategory ?? '') : '',", from: "category:  ''," },
    was: '\u2699 Apply Stress never told the dice table an implant was cosmetic (M&M p.126)',
  },
  {
    id: 'slots-bioware-overflow-lost', suite: 'cyber-slots',
    source: { file: 'scripts/SR3EStress.js', to: "slotEntries(actor, 'bioware'),   { doubleUp: true }", from: "slotEntries(actor, 'bioware'),   { doubleUp }" },
    was: 'bioware past six points of Bio Index fell off the slots and could never be hit (M&M p.128)',
  },
  {
    id: 'electrical-without-cyberware-ignored', suite: 'cyber-slots',
    source: { file: 'scripts/SR3EStress.js', to: 'const type = result.electrical && has.hasCyberware', from: 'const type = result.electrical' },
    was: 'an electrical hit on someone with bioware and no cyberware had every wound effect ignored (M&M p.127)',
  },
  {
    id: 'blast-soaked-on-ballistic', suite: 'chunky-salsa',
    source: { file: 'scripts/documents/SR3EActor.js', to: '|| payload.areaBlast === true;', from: ';' },
    was: 'grenades and rockets were resisted on Ballistic armour; SR3 p.119 uses Impact',
  },
  {
    id: 'salsa-sidebar-soak-wrong-fields', suite: 'chunky-salsa',
    source: { file: 'scripts/sr3e.js', to: 'stagedPower: t.power, stagedLevel: t.level, isStun: false, rawDamage: `${t.power}${t.level}`, areaBlast: true', from: "power: t.power, level: t.level, isStun: false, armorType: 'ballistic', label: 'Confined Blast'" },
    was: 'the sidebar Chunky Salsa soak button named fields the soak card never reads, so it had no Power',
  },
  {
    id: 'mdf-icon-tn-unhurt', suite: 'matrix-defragged-check', module: '../scripts/data/mdf-rules.mjs', klass: 'MdfRules', method: 'iconTN',
    was: "an IC's or agent's own Matrix damage never raised its cybercombat TN (MDF p.12)",
    impl() { return 4; },
  },
  {
    id: 'mdf-agent-attack-deck-only', suite: 'matrix-defragged-check', module: '../scripts/data/attack-utility.mjs', klass: 'AttackUtility', method: 'forAgent',
    was: "an agent's own Attack utility was ignored, and a weaker shared one replaced its (Rating)L (MDF p.36)",
    impl(rating, _utilities, deck) { return deck ?? { item: { name: 'Attack' }, rating, level: 'L', biofeedback: false, stated: true }; },
  },
  {
    id: 'mdf-icon-boxes-twice-rating', suite: 'matrix-defragged-check',
    source: { file: 'scripts/documents/SR3EActor.js', to: ': MdfRules.ICON_BOXES;\n    sys.derived.initiative', from: ': (sys.rating ?? 1) * 2;\n    sys.derived.initiative' },
    was: "an agent's condition monitor had Rating x 2 boxes instead of ten (MDF pp.12, 36)",
  },
  {
    id: 'mdf-ic-blank-damage-serious', suite: 'matrix-defragged-check',
    source: { file: 'scripts/documents/SR3EActor.js', to: 'IcDamage.forType(sys.icType, rating)?.damage || `${rating}L`', from: '`${rating}S`' },
    was: 'an IC with a blank damage code attacked at Serious (MDF p.36)',
  },
  {
    id: 'mdf-ic-firewall-stocked-only', suite: 'matrix-defragged-check',
    source: { file: 'scripts/documents/SR3EActor.js', to: 'if (running) return running.system.securityTierThreshold ?? 0;', from: '' },
    was: 'an IC running on a host it was not stocked on had no Firewall (MDF p.36)',
  },
  {
    id: 'mdf-tortoise-never', suite: 'matrix-defragged-check', module: '../scripts/data/mdf-rules.mjs', klass: 'MdfRules', method: 'tortoisePenalty',
    was: 'Tortoise added no target number anywhere (MDF p.10)',
    impl() { return 0; },
  },
  {
    id: 'mdf-reboot-computer', suite: 'matrix-defragged-check', module: '../scripts/data/mdf-rules.mjs', klass: 'MdfRules', method: 'isHackingPrompt',
    was: 'Reboot Node rolled Computer with no Threshold or Overwatch (MDF p.19)',
    impl(prompt) { return !!prompt?.overwatchOnFail; },
  },
  {
    id: 'mdf-icon-defence-no-six', suite: 'matrix-defragged-check', module: '../scripts/data/mdf-rules.mjs', klass: 'MdfRules', method: 'iconDefence',
    was: "an IC defending against a program had no Rule of Six (MDF p.26)",
    impl(dice, tn, d6) { const faces = Array.from({ length: dice }, d6); return { faces, hits: faces.filter(f => f >= tn).length }; },
  },
  {
    id: 'mdf-alert-on-computer', suite: 'matrix-defragged-check',
    source: { file: 'scripts/documents/SR3EActor.js', to: "isHacking ? (hostActor?.system?.derived?.alertTNPenalty ?? 0) : 0", from: "(hostActor?.system?.derived?.alertTNPenalty ?? 0)" },
    was: 'a host alert raised Computer prompts too (MDF p.25)',
  },
  {
    id: 'mdf-hack-rolls-computer', suite: 'matrix-defragged-check',
    source: { file: 'scripts/documents/SR3EActor.js', to: "/hacking/i.test(i.name));   // Computer only", from: "/hacking|computer/i.test(i.name));   // Computer only" },
    was: 'a Computer skill listed first was rolled instead of Hacking (MDF pp.11, 23)',
  },
  {
    id: 'mdf-attack-miss-overwatch', suite: 'matrix-defragged-check',
    source: { file: 'scripts/documents/SR3EActor.js', to: 'if (!pc.isOffensive && pc.hostActorId', from: 'if (pc.hostActorId' },
    was: 'a missed Attack program added Overwatch (MDF p.23)',
  },
  {
    id: 'mdf-deploy-keeps-green', suite: 'matrix-defragged-check', module: '../scripts/data/mdf-rules.mjs', klass: 'MdfRules', method: 'deployTier',
    was: "an IC deployed by hand kept Green-tier Initiative dice on any host (MDF p.36)",
    impl() { return null; },
  },
  {
    id: 'mdf-generated-ic-rating-6', suite: 'matrix-defragged-check',
    source: { file: 'scripts/SR3EMatrixGenerator.js', to: 'if (codes) Object.assign(data.system', from: 'if (false) Object.assign(data.system' },
    was: "a generated IC kept the pack's Rating 6 damage at any Rating (MDF pp.40-44)",
  },
  {
    id: 'trauma-patch-ignores-blood-filter', suite: 'healing',
    source: { file: 'scripts/SR3EHealing.js', to: 'traumaPatchTN({ dermalArmor: dermal, bloodFilter: filter })', from: 'traumaPatchTN({ dermalArmor: dermal })' },
    was: 'a trauma patch on someone with a blood filter rolled against 4 + dermal armor only (SR3 p.129)',
  },
  {
    id: 'antidote-patch-through-dermal-armor', suite: 'healing', ...HEAL,
    method: 'antidotePatchDice',
    was: 'an antidote patch added its whole rating in dice through dermal armor and blood filters (SR3 p.305)',
    impl({ rating = 0 } = {}) { return rating; },
  },
  {
    id: 'first-aid-ignores-specialisation', suite: 'healing',
    source: { file: 'scripts/SR3EHealing.js', to: 'firstAidDice({ biotech: sk.dice,', from: 'firstAidDice({ biotech: sk.rating,' },
    was: 'a medic with the First Aid specialisation rolled base Biotech only (SR3 p.82)',
  },
  {
    id: 'heal-spell-pool-uncapped', suite: 'healing',
    source: { file: 'scripts/SR3EHealing.js', to: 'SpellPoolCap.sorceryTest(asked, cast.dice)', from: 'asked' },
    was: 'a Heal or Treat test took any number of Spell Pool dice, past the Sorcery dice (SR3 p.181)',
  },
  {
    id: 'heal-spell-ignores-spellcasting', suite: 'healing',
    source: { file: 'scripts/SR3EHealing.js', to: 'pool: cast.dice + pooled', from: 'pool: sorc + pooled' },
    was: 'Heal and Treat rolled base Sorcery for a caster with the Spellcasting specialisation (SR3 p.82)',
  },
  {
    id:     'generated-decker-equips-the-fourth-item',
    suite:  'matrix-generator-ui',
    source: { file: 'scripts/SR3EMatrixGenerator.js', to: "const deck = made.find(i => i.type === 'cyberdeck');", from: "const deck = made[3];" },
    was:    'the generated decker could equip a skill as the cyberdeck: created items need not come back in the order given',
  },
  {
    id:     'heading-page-lost-behind-the-drag-handle',
    suite:  'page-refs',
    was:    'A heading with a drag handle in front of it (Firearms) showed no page: the text was matched from its first character (seen live 2026-12-27).',
    module: '../scripts/data/page-refs.mjs', klass: 'PageRefs', method: 'headingKey',
    impl:   text => ['Firearms', 'Sorcery'].find(k => String(text).trim().startsWith(k)),
  },
  {
    id: 'orthodox-tortoise-hurt', suite: 'orthodox-mode', ...ORTHOMODE, method: 'isShockImmune',
    was: 'a tortoise user was still offered dump shock and black IC damage; SR3 p.208 says they cannot be hurt by either',
    impl: () => false,
  },
  {
    id: 'vehicle-type-restore-exact-page', suite: 'vehicle-types', ...VEHTYPES, method: 'restoredType',
    was: 'once the packs carried the corrected pages, an owned copy with the old page would not have got its type back',
    impl: (actor, entries) => entries.find(e => e.name === actor.name && e.bookPage === actor.system?.bookPage)?.type ?? '',
  },
  {
    id: 'outfit-pieces-layered', suite: 'armor-outfits', module: '../scripts/data/armor-outfits.mjs', klass: 'ArmorOutfits', method: 'combine',
    was: 'the pieces of an outfit were layered (highest + half the next), not added (CC p.45)',
    impl: pieces => (pieces ?? []).map(p => ({ ...p, parts: [p.name] })),
  },
  {
    id: 'outfit-rounds-nearest', suite: 'armor-outfits',
module: '../scripts/data/armor-outfits.mjs', klass: 'ArmorOutfits', method: 'combine',
    impl: pieces => { const g = {}; for (const p of pieces ?? []) { const k = p.outfit || p.name; const x = g[k] ??= { ...p, ballistic: 0, impact: 0, parts: [] }; x.ballistic += Number(p.ballistic) || 0; x.impact += Number(p.impact) || 0; x.parts.push(p.name); }
      return Object.values(g).map(x => ({ ...x, ballistic: Math.round(x.ballistic), impact: Math.round(x.impact) })); },
    was: 'an outfit fraction was rounded to the nearest whole; CC p.46 rounds down',
  },
  {
    id: 'plus-body-weight-ignored', suite: 'book-formulas', module: '../scripts/data/armor-mods.mjs', klass: 'ArmorMods', method: 'baseWeight',
    was: 'security and military armour ("13 + Body" kg, SR3 p.284, CC p.51) weighed 0',
    impl: item => Number(item?.system?.weight) || 0,
  },
  {
    id: 'formula-price-zero', suite: 'book-formulas', module: '../scripts/data/book-formulas.mjs', klass: 'BookFormulas', method: 'fields',
    was: 'a price printed as a formula was stored as 0 and stayed 0',
    impl: () => ({ cost: 0 }),
  },
  {
    id: 'bike-gyro-flat-price', suite: 'book-formulas',
    module: '../scripts/data/vehicle-mods.mjs', klass: 'VehicleMods', method: 'price',
    impl: () => 125,
    was: "a bike's gyro-stabilization cost a flat 125 (R3R p.129: a quarter of the bike's price)",
  },
  {
    id: 'sunrise-names-a-spirit-that-stayed', suite: 'day-night',
    was: 'The Sunrise / Sunset card said a spirit vanished when its dismissal had failed and it was still there (2026-12-28)',
    source: { file: 'scripts/SR3EAstralDomains.js', to: 'if (await game.sr3e.SR3ESpiritSummoning.dismissSpirit(spirit)) names.push(spirit.name);', from: 'await game.sr3e.SR3ESpiritSummoning.dismissSpirit(spirit); names.push(spirit.name);' },
  },
  {
    id: 'secret-cast-drops-several-spells-drain', suite: 'detection-spells',
    was: "A detection spell the GM rolled in secret, cast with others, left the +2 Drain a spell off its button (SR3 p.181; 2026-12-28)",
    source: { file: 'scripts/SR3EDetection.js', to: 'game.sr3e.SR3EActor._spellDrainPayload(sc, { castGlitch: !!glitch })', from: 'JSON.stringify({ drainStr: sc.drainStr, castGlitch: !!glitch })' },
  },
  {
    id: 'secret-cast-abandons-the-other-spells', suite: 'detection-spells',
    was: 'After a secret detection spell the other spells of the same action were never cast (SR3 p.181; 2026-12-28)',
    source: { file: 'scripts/documents/SR3EItem.js', to: "if (!multi?.group.charged) game.sr3e.SR3EActionLedger?.charge(actor, 'castSpell', this.name);\n      if (multi) { multi.group.charged = true; multi.cast = true; }\n      await SR3EDetection", from: "game.sr3e.SR3EActionLedger?.charge(actor, 'castSpell', this.name);\n      await SR3EDetection" },
  },
  {
    id: 'stored-implant-still-works', suite: 'cyber-capacity',
    was: 'An implant moved to Storage went on raising attributes, armour and sight (found live 2026-12-28)',
    source: { file: 'scripts/documents/SR3EActor.js', to: 'for (const item of CyberCapacity.fitted(this.items ?? [])) {', from: 'for (const item of CyberCapacity.flatten(this.items ?? [])) {' },
  },
  {
    id: 'old-copy-loses-its-level', suite: 'mod-ratings',
    was: 'An old "Gas Vent II" copied in with no rating had its level cut off the name and thrown away (found live 2026-12-28)',
    ...MODRATE, method: 'createDelta',
    impl(item) { const n = this.syncName(item.name, this.levelValue(item), item.type); return n !== item.name ? { name: n } : null; },
  },
  {
    id: 'built-in-gear-has-no-size-field', suite: 'cyber-capacity',
    was: 'A device built into a cyberarm was "ECU not known — set it on the item", and a gear item had no such field (M&M p.37; found live 2026-12-28)',
    source: { file: 'scripts/sheets/SR3EItemSheet.js', to: "CyberCapacity.kind(item._sr3eHost) === 'ecu' || ", from: '' },
  },
);
function WuFa_isWu(sys) { return String(sys?.magicType ?? '') === 'Wu Fa'; }

/* ═══ TODO 130 — implant lookups by name ═══ */
const IMPL130 = 'implant-name-lookups';
MUTANTS.push(
  {
    id: 'impl130-ears-replace-eyes', suite: IMPL130,
    source: { file: 'scripts/SR3ECombatModifiers.js', to: '/\\bcybereyes?\\b|^(?!.*\\bears?\\b).*cyber\\s*replacement/i', from: '/cyber\\s*replacement|\\bcybereyes?\\b/i' },
    was: 'Ears Cyber Replacement counted as replacement eyes: racial vision lost, plain Invisibility seen through',
  },
  {
    id: 'impl130-safety-is-a-smartlink', suite: IMPL130,
    source: { file: 'scripts/SR3ECombatModifiers.js', to: 'hasItem(/^(?!.*safety).*smart\\s*(gun\\s*)?link/)', from: 'hasItem(/smart\\s*(gun\\s*)?link|smartlink/)' },
    was: 'a Personalized Smartlink Safety alone was guessed as a smartlink (M&M p.32)',
  },
  {
    id: 'impl130-improved-razors-no-blade', suite: IMPL130, module: '../scripts/data/hands.mjs', klass: 'Hands', method: 'isImplantBlade',
    was: 'Improved Razors were not an implant blade: no matched-pair bonus (SR3 p.121-122)',
    impl: item => item?.type === 'melee' && item.system?.category === 'CYB' && /hand\s?blades?|hand\s?razors?|\bspurs?\b/i.test(item.name),
  },
  {
    id: 'impl130-partial-limbs-unseen', suite: IMPL130, module: '../scripts/data/concealment.mjs', klass: 'Concealment',
    method: 'classifyImplant', needsOriginal: 'classifyImplantOriginal',
    was: 'a cyber hand, foot, forearm or foreleg was not listed by a search',
    impl(item) { return /Cyber (Hand|Foot|Forearm|Foreleg)/i.test(item?.name ?? '') ? null : this.classifyImplantOriginal(item); },
  },
  {
    id: 'impl130-ecu-reads-field-only', suite: IMPL130, module: '../scripts/data/cyber-capacity.mjs', klass: 'CyberCapacity',
    method: 'ecuOf', needsOriginal: 'ecuOfOriginal',
    was: 'a built-in whose level was only in its name counted as level 0 for ECU',
    impl(item) {
      return this.ecuOfOriginal(Number(item?.system?.rating) ? item : { ...item, name: String(item?.name ?? '').replace(/\s*\[\d+\]/, '') });
    },
  },
  {
    id: 'impl130-legality-whole-name-only', suite: IMPL130, module: '../scripts/data/legality.mjs', klass: 'Legality',
    method: 'fillDelta', needsOriginal: 'fillDeltaOriginal',
    was: 'owned bioware named with its level found no Legality Code',
    impl(item, table, names) { return /\[\d+\]$/.test(item?.name ?? '') ? null : this.fillDeltaOriginal(item, table, names); },
  },
  {
    id: 'impl130-plus-rows-no-levels', suite: IMPL130, module: '../scripts/data/mod-ratings.mjs', klass: 'ModRatings', method: 'levelsOf',
    was: '+Print Scanner and three other "+" implants offered no Level: the table key keeps the "+" the lookup drops',
    needsOriginal: 'levelsOfOriginal',
    impl(item, table) { return /^\+/.test(item?.name ?? '') ? null : this.levelsOfOriginal(item, table); },
  },
  {
    id: 'magic-astral-tie-no-damage', suite: 'rules-check-magic',
    source: { file: 'scripts/documents/SR3EActor.js', to: '= SR3EActor.meleeOutcome(atkSuccesses, defSuccesses);\n\n    const atk', from: '= { winnerIsAtk: atkSuccesses > defSuccesses, net: Math.abs(atkSuccesses - defSuccesses), tie: false };\n\n    const atk' },
    was: 'an astral tie did no damage: it goes to the attacker (SR3 p.174, p.122)',
  },
  {
    id: 'magic-astral-focus-no-sorcery', suite: 'rules-check-magic', module: '../scripts/data/astral-combat.mjs', klass: 'AstralCombat',
    method: 'skill', needsOriginal: 'skillOriginal',
    was: 'a weapon focus wielder could not use Sorcery in place of the armed skill (SR3 p.174)',
    impl(o = {}) { return this.skillOriginal(o.weapon ? { ...o, sorcery: null } : o); },
  },
  {
    id: 'magic-astral-spirit-defaults', suite: 'rules-check-magic', module: '../scripts/data/astral-combat.mjs', klass: 'AstralCombat',
    method: 'skill', needsOriginal: 'skillOriginal',
    was: 'a spirit in astral form was asked to default instead of rolling Force (SR3 p.174)',
    impl(o = {}) { return this.skillOriginal({ ...o, spiritForce: null }); },
  },
  {
    id: 'magic-astral-default-strength', suite: 'rules-check-magic', module: '../scripts/data/astral-combat.mjs', klass: 'AstralCombat',
    method: 'strengthAttr', was: 'a projecting character defaulted on Strength, not Charisma (SR3 p.173)',
    impl() { return 'strength'; },
  },
  {
    id: 'magic-astral-focus-str-and-cha', suite: 'rules-check-magic', module: '../scripts/data/astral-combat.mjs', klass: 'AstralCombat',
    method: 'focusReader', was: 'an astral weapon focus added Charisma AND Strength (SR3 p.191: Charisma instead)',
    impl(actor) { return actor; },
  },
  {
    id: 'magic-spelldefense-pool-uncapped', suite: 'rules-check-magic',
    source: { file: 'scripts/documents/SR3EActor.js', to: 'spl = SpellPoolCap.sorceryTest(splWant, sor);', from: 'spl = splWant;' },
    was: 'Spell Defense took any number of Spell Pool dice (SR3 p.180: no more than the Sorcery dice)',
  },
  {
    id: 'magic-reflect-pool-uncapped', suite: 'rules-check-magic',
    source: { file: 'scripts/documents/SR3EActor.js', to: "spl: SpellPoolCap.sorceryTest(Math.min(n('#rf-spl'), spellAvail), n('#rf-sor'))", from: "spl: Math.min(n('#rf-spl'), spellAvail)" },
    was: 'Reflecting took any number of Spell Pool dice (MitS p.78)',
  },
  {
    id: 'magic-dispel-pool-uncapped', suite: 'rules-check-magic',
    source: { file: 'scripts/documents/SR3EActor.js', to: 'const maxSpell   = SpellPoolCap.sorceryTest(availSpell, sorceryDice);', from: 'const maxSpell   = availSpell;' },
    was: 'Dispelling took the whole Spell Pool (SR3 p.180)',
  },
  {
    id: 'magic-sorcery-spec-string-only', suite: 'rules-check-magic', module: '../scripts/data/skill-rules.mjs', klass: 'SkillRules',
    method: 'specBonus', was: 'a specialisation in the list added no dice: only the old single string was read',
    impl(system, re) { return re.test(String(system?.specialisation ?? '').trim()) ? 2 : 0; },
  },
  {
    id: 'magic-ritual-spell-uncapped', suite: 'rules-check-magic', module: '../scripts/data/ritual-sorcery.mjs', klass: 'RitualSorcery',
    method: 'sorcerySpell', was: "the ritual Sorcery Test took any number of Spell Pool dice (SR3 p.182)",
    impl(step, want) { return want; },
  },
  {
    id: 'magic-ritual-leader-drain-pool', suite: 'rules-check-magic', module: '../scripts/data/ritual-sorcery.mjs', klass: 'RitualSorcery',
    method: 'drainSpellPool', was: "the ritual leader used the Spell Pool on Drain after using it in the ritual (MitS p.38)",
    impl(ref, ctx, left) { return left; },
  },
  {
    id: 'magic-ritual-dl-drain-silent-m', suite: 'rules-check-magic', module: '../scripts/data/ritual-sorcery.mjs', klass: 'RitualSorcery',
    method: 'takesDrainLevel', was: "a DL spell in ritual took Drain Level M without asking (SR3 pp.193-194)",
    impl(drain, category) { return /combat/i.test(category ?? ''); },
  },
  {
    id: 'magic-ritual-glitch-lost', suite: 'rules-check-magic',
    source: { file: 'scripts/SR3ERitual.js', to: "castGlitch: !!ctx.glitch,", from: "castGlitch: false," },
    was: "all ones on the ritual Sorcery Test did not make Drain +2 (SR3 p.182)",
  },
  {
    id: 'magic-shielding-skips-elemental', suite: 'rules-check-magic', module: '../scripts/documents/SR3EActor.js', klass: 'SR3EActor', method: 'shieldingOn',
    was: 'shielding dice were not added against elemental spells (MitS p.79)',
    impl() { return { dice: 0, tn: 0 }; },
  },
  {
    id: 'magic-metamagic-foci-unpriced', suite: 'foci-defense', module: '../scripts/data/foci.mjs', klass: 'Foci', method: 'price',
    needsOriginal: 'priceOriginal', was: 'spell defense, shielding and centering foci had no price, though MitS p.169 prints one',
    impl(kind, force, reach) { return ['spelldefense', 'shielding', 'centering'].includes(kind) ? null : this.priceOriginal(kind, force, reach); },
  },
  {
    id: 'levelled-mod-gets-no-design-figures', suite: 'design-costs', module: '../scripts/data/design-costs.mjs', klass: 'DesignCosts', method: 'rowFor',
    needsOriginal: 'rowForOriginal', was: 'an owned "Nitrous Oxide Injectors (Vehicle) [6]" never got its design figures from the update (R3R p.126)',
    impl(item) { return / \[\d+\]$/.test(item?.name ?? '') ? null : this.rowForOriginal(item); },
  },
  {
    id: 'mpcp-card-garbled', suite: 'neuro-implants', was: 'the MPCP-loss card read "restore itXX raised the TN" whether or not the deck had Hardening',
    source: { file: 'scripts/SR3EOrthoIC.js', to: "restore it.${ctx.hardening ? ' Hardening raised the TN;' : ''} Armor", from: 'restore itXX raised the TN; Armor' },
  },
  {
    id: 'cart-preview-counts-the-store', suite: 'cart', was: "a mixed cart's preview counted the store's lines in the contact's time and price (SR3 pp.272-273)",
    source: { file: 'scripts/SR3EPurchase.js', to: 'const asked = split.contact.length ? split.contact : lot;', from: 'const asked = lot;' },
  },
  {
    id: 'dumpshock-window-stun-for-immune', suite: 'dump-shock', was: 'the Dumpshock window told a Tortoise or AR user the damage was Stun; they are immune (MDF p.27)',
    source: { file: 'scripts/documents/SR3EActor.js', to: "DumpShock.defragged(this.system.matrixUserMode, 6).track ?? 'none, immune (MDF p.27)'", from: "isStun ? 'Stun' : 'Physical'" },
  },
  {
    id: 'biofeedback-on-ic-reads-stun', suite: 'dump-shock', was: 'a Biofeedback hit on IC read "Stun Biofeedback", though IC has no user (MDF p.30)',
    source: { file: 'scripts/documents/SR3EActor.js', to: "isBio && !['ic', 'agent'].includes(loser?.type) ?", from: 'isBio ?' },
  },
  {
    id: 'renamed-vehicle-keeps-stock-picture', suite: 'r3-vehicle-names', was: 'a Rigger 3 vehicle given its printed name back kept the stock picture, because the drawn art is matched by name and had already run',
    module: '../scripts/data/pack-corrections-0-10-0.mjs', klass: 'PackFixes0100', method: 'fixActor', needsOriginal: '_orig',
    impl(actor) { const d = this._orig(actor); if (d) for (const k of Object.keys(d)) if (k === 'img' || k.startsWith('prototypeToken')) delete d[k]; return d; },
  },
  {
    id: 'wasp-load-ping-pong', suite: 'pack-corrections-070', was: 'the 0.7.0 correction took the Northrup Wasp from Load 72 to 68 and 0.9.2 took it back, so every forced run wrote it twice',
    ...PACKFIX, method: 'fixActor', needsOriginal: '_orig',
    impl(actor) { return actor?.name === 'Northrup Wasp PRC-42B' ? { 'system.attributes.load.value': 68 } : this._orig(actor); },
  },
  {
    id: 'bracketed-rating-word-is-not-a-level', suite: 'mod-ratings', was: 'a contact\'s "Medkit [Rating 5]" became "Medkit [Rating 5] [5]" once it was dragged onto a character or its rating was edited',
    ...MODRATE, method: 'splitName', needsOriginal: '_orig',
    impl(name) { return /\[Rating \d+\]/.test(String(name ?? '')) ? null : this._orig(name); },
  },
  {
    id: 'chase-speed-in-km-per-turn', suite: 'chase-vehicles', was: 'the chase windows printed a Speed Rating of 340 metres a turn as "340 km/ct"',
    source: { file: 'scripts/SR3EVehicleChase.js', to: 'id="act-maxspd">${info.speedAttr}</span> m/turn', from: 'id="act-maxspd">${info.speedAttr}</span> km/ct' },
  },
  {
    id: 'old-combat-sense-drops-to-level-1', suite: 'mod-ratings', was: 'an old "Combat Sense +2" dropped on an adept became "Combat Sense [1]": the schema\'s initial level 1 was read as a choice',
    ...MODRATE, method: 'createDelta',
    impl(item) { const l = this.levelValue(item), n = this.syncName(item?.name, l, item?.type); return n !== item?.name ? { name: n } : null; },
  },
  {
    id: 'rig-out-of-the-slot-gives-no-control-pool', suite: 'cyber-capacity', was: 'a rigger whose rig was not dragged into the VCR slot (or was built into a cyberskull) got the rigged TN but no Control Pool',
    ...CYBERCAP, method: 'activeVcr',
    impl(items, activeId = '') { return activeId ? [...(items ?? [])].find(i => (i?.id ?? i?._id) === activeId) ?? null : null; },
  },
  {
    id: 'open-sense-blames-force-for-its-tn', suite: 'detection-spells', was: 'a Detection spell with nothing ticked rolled at the table\'s 6 but its card said "Force 6"',
    source: { file: 'scripts/documents/SR3EItem.js', to: 'if (openSense)                                             tnSource', from: 'if (false)                                                 tnSource' },
  },
  {
    id: 'smart-shades-are-not-goggles', suite: 'laser-smartlink', was: 'Smart Shades (goggles rigged as sunglasses, SR3 p.281) gave a smartgun no −1 in the GM\'s window',
    source: { file: 'scripts/SR3ECombatModifiers.js', to: '(goggle|shades|glasses|display)', from: '(goggle|glasses|display)' },
  },
  {
    id: 'rated-gas-vent-counts-as-level-two', suite: 'gunsmithing', was: 'the pack\'s "Gas Vent (Weapon)" at Rating 3 or 4 took a level II\'s FCU (CC p.81)',
    ...GUNSMITHING, method: 'modOf', needsOriginal: '_modOfOriginal',
    impl(mod) { return this.modOfName(mod?.name); },
  },
  {
    id: 'soak-armour-type-changes-nothing', suite: 'elemental-spells', was: 'picking Ballistic or Impact on the Damage Resistance card left its TN as it was',
    source: { file: 'scripts/sr3e.js', to: 'tn.value = sel.selectedOptions[0].dataset.tn', from: 'void sel.selectedOptions[0].dataset.tn' },
  },
  {
    id: 'surprise-vehicle-gun-says-nothing', suite: 'surprise', was: 'a surprised target shot by a vehicle gun got no Combat Pool warning: the van was looked up, not its driver',
    module: '../scripts/SR3ESurprise.js', klass: 'SR3ESurprise', method: 'defenceNote', needsOriginal: '_defenceNoteOriginal',
    impl(defender, attacker) { return attacker?.type === 'vehicle' ? null : this._defenceNoteOriginal(defender, attacker); },
  },
);
