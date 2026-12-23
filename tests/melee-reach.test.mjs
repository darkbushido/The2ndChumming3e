/** A melee weapon's Reach survives partial edits, and the 0.10.0 repair gives back what the bug wiped · SR3 p.121. */
import fs from 'node:fs';
import { MeleeReach } from '../scripts/data/melee-reach.mjs';
import { readSource } from './helpers/source.mjs';

export const name = 'melee-reach';

export async function run(t) {
  t.eq('a change that says nothing of Reach leaves it alone', MeleeReach.clean({ ready: false }), { ready: false });
  t.eq('text becomes a number', [{ reach: '2' }, { reach: '-' }, { reach: '0/2' }, { reach: null }, { reach: 1 }].map(s => MeleeReach.clean(s).reach), [2, 0, 0, 0, 1]);

  // No clean-up step may fill in a missing field: it runs on every update.
  const models = readSource('scripts/data/ItemDataModels.js') + readSource('scripts/data/ActorDataModels.js');
  const steps = models.split('static migrateData(source) {').slice(1).map(s => s.slice(0, s.indexOf('return super.migrateData')));
  t.ok('the clean-up steps were found', steps.length >= 10);
  t.ok('none treats a missing field as something to write', !steps.some(s => /source\.\w+ == null\s*(\|\||\))/.test(s)));
  t.ok('the melee model cleans Reach through MeleeReach', /MeleeReach\.clean\(source\)/.test(steps[0]));

  const w = (name, reach, extra = {}) => ({ name, type: 'melee', system: { reach }, ...extra });
  t.eq('a wiped Katana gets its 1 back', MeleeReach.fixItem(w('Katana', 0)), { 'system.reach': 1 });
  t.is('a Reach that is there stays', MeleeReach.fixItem(w('Katana', 3)), null);
  t.is('a Knife has none', MeleeReach.fixItem(w('Knife', 0)), null);
  t.is('an unknown weapon is left alone', MeleeReach.fixItem(w('Grandfather\'s Blade', 0)), null);
  const [id] = Object.entries(MeleeReach.IDS).find(([, n]) => n === 'Katana');
  t.eq('…unless its compendium entry says what it was', MeleeReach.fixItem(w('Grandfather\'s Blade', 0, { _stats: { compendiumSource: `Compendium.The2ndChumming3e.sr3e-sr3-melee.Item.${id}` } })), { 'system.reach': 1 });
  t.is('only melee weapons', MeleeReach.fixItem({ name: 'Katana', type: 'gear', system: { reach: 0 } }), null);

  // The table is the packs' own figures.
  const root = new URL('../packs-src/', import.meta.url), printed = {}, ids = {};
  for (const dir of fs.readdirSync(root).filter(d => d.endsWith('-melee'))) for (const f of fs.readdirSync(new URL(`${dir}/`, root)).filter(n => n.endsWith('.json'))) {
    const { doc: d } = JSON.parse(fs.readFileSync(new URL(`${dir}/${f}`, root), 'utf8'));
    if (d?.type !== 'melee' || !/^\s*[1-9]\d*\s*$/.test(String(d.system?.reach ?? ''))) continue;
    printed[d.name] = Number(d.system.reach); ids[d._id] = d.name;
  }
  t.ok('the packs were read', Object.keys(printed).length > 20);
  t.eq('every shipped Reach is in the table', Object.keys(printed).filter(n => MeleeReach.TABLE[n] !== printed[n]), []);
  t.eq('…and every entry id', Object.keys(ids).filter(i => MeleeReach.IDS[i] !== ids[i]), []);
}
