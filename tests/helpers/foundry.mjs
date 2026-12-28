/**
 * Minimal Foundry globals, so system classes can be imported outside Foundry.
 *
 * The system's document classes are declared as `extends Item` / `extends Actor` /
 * `extends Combat`, and those base classes are resolved at MODULE EVALUATION time. So the
 * stubs have to be installed before the first import, not before the first call — see
 * `installGlobals()` usage in the test files.
 *
 * These are stubs, not a Foundry emulator. They exist to let pure logic — dice pools,
 * queue ordering, parsers — be exercised without a browser. Anything that genuinely needs
 * Foundry (rendering, persistence, hooks) belongs in LIVE-CHECKS.md as a manual check.
 */

let _randomIdSeq = 0;

/** Install the base classes and ambient globals every system module expects at import. */
export function installGlobals() {
  globalThis.Item   ??= class {};
  globalThis.Actor  ??= class {};
  // startCombat is a real no-op rather than absent: SR3ECombat.startCombat calls
  // super.startCombat(), so an empty base class would throw before reaching the logic
  // under test.
  globalThis.Combat ??= class { async startCombat() {} };
  globalThis.ui     ??= { notifications: { info() {}, warn() {}, error() {} } };
  globalThis.CONFIG ??= {};
  globalThis.CONST  ??= { CHAT_MESSAGE_STYLES: { ROLL: 0 } };
  globalThis.ChatMessage ??= { create: async () => {}, getSpeaker: () => ({}) };
  globalThis.foundry ??= {
    applications: { api: { ApplicationV2: class {}, DialogV2: { wait: async () => {} } } },
    // Unique per call, like the real randomID. A constant here is a landmine: correlation
    // ids (exchangeId, rid) exist precisely to tell concurrent exchanges apart, so a stub
    // that hands out the same id every time makes two distinct exchanges look like one
    // and quietly passes tests that should fail.
    utils: {
      randomID: () => `stub-${++_randomIdSeq}`,
      // A REAL deep clone, not a pass-through. Code under test clones before mutating
      // specifically so the original is left alone; a stub that returned its argument
      // would make aliasing bugs invisible here and only show up in play.
      deepClone: v => (v === null || typeof v !== 'object')
        ? v
        : JSON.parse(JSON.stringify(v)),
      // Foundry's dotted-path accessors. ⚠ They must handle BOTH spellings, because an update
      // object legitimately arrives either way — `{ 'system.karma': 5 }` from a form submit and
      // `{ system: { karma: 5 } }` from code — and anything reading only one silently misses half
      // the writes it is supposed to see (`_preUpdate` reads both).
      getProperty: (obj, path) => {
        if (!obj || typeof obj !== 'object') return undefined;
        if (path in obj) return obj[path];
        return String(path).split('.').reduce((o, k) => (o === null || o === undefined ? undefined : o[k]), obj);
      },
      setProperty: (obj, path, value) => {
        if (!obj || typeof obj !== 'object') return false;
        if (path in obj) { obj[path] = value; return true; }
        const keys = String(path).split('.');
        const last = keys.pop();
        let at = obj;
        for (const k of keys) { if (typeof at[k] !== 'object' || at[k] === null) at[k] = {}; at = at[k]; }
        at[last] = value;
        return true;
      },
    },
  };
}

/**
 * A Roll stub that returns a scripted sequence of totals, so dice-dependent behaviour is
 * deterministic. Values are consumed in order; once exhausted it yields `fallback`.
 *
 *   const dice = useScriptedRolls([6, 2]);
 *   ...
 *   dice.remaining()   // how many were left unused
 */
export function useScriptedRolls(sequence = [], fallback = 1) {
  const queue = [...sequence];
  globalThis.Roll = class {
    constructor(_formula) {}
    async evaluate() { this.total = queue.length ? queue.shift() : fallback; return this; }
  };
  return { remaining: () => queue.length, push: (...v) => queue.push(...v) };
}

/** A fake Actor with just the fields the roll paths read. */
export function makeActor({ id = 'actor', name = id, type = 'character', attributes = {},
                            derived = {}, items = [], system = {} } = {}) {
  const attrs = {};
  for (const [k, v] of Object.entries(attributes)) attrs[k] = typeof v === 'number' ? { base: v, value: v } : v;
  return {
    id, name, type, items,
    system: { attributes: attrs, derived, ...system },
    getActiveTokens: () => [],
  };
}

/** A fake skill Item. */
export function makeSkill(name, rating, { specialisation = '', category = '' } = {}) {
  return { type: 'skill', name, system: { rating, skillRating: rating, specialisation, category } };
}

/**
 * Install a fake `game`. Pass `packs` as plain declaration objects and they gain the
 * `metadata.flags` shape the pack helpers expect.
 */
export function installGame({ settings = {}, packs = [], actors = [], systemId = 'The2ndChumming3e', sr3e = {} } = {}) {
  const packList = packs.map(p => ({
    collection: `${systemId}.${p.name}`,
    metadata: { flags: p.flags ?? {} },
  }));
  globalThis.game = {
    system: { id: systemId },
    settings: { get: (_ns, key) => settings[key] },
    packs: packList,
    actors: Object.assign([...actors], {
      contents: actors,
      get: id => actors.find(a => a.id === id) ?? null,
    }),
    sr3e,
    users: { activeGM: { isSelf: true } },
  };
  return globalThis.game;
}
