/**
 * Spell descriptions (0.9.2) — every pack spell says what it does, how it resolves, its duration in plain
 * words, Drain, and what the system automates. The migration replaces only what we shipped.
 */
import { readFileSync, readdirSync } from 'node:fs';
const D = await import('../scripts/data/spell-descriptions.mjs');
const { SPELL_TEXT } = await import('../scripts/data/spell-text.mjs');

export const name = 'spell-descriptions';
const PACKS = ['sr3e-sr3-spells', 'sr3e-mits-spells', 'sr3e-tss-spells', 'sr3e-twl-spells', 'sr3e-sota2-spells'];
const docs = PACKS.flatMap(p => readdirSync(new URL(`../packs-src/${p}/`, import.meta.url))
  .map(f => JSON.parse(readFileSync(new URL(`../packs-src/${p}/${f}`, import.meta.url), 'utf8')).doc));

export async function run(t) {
  const heal = docs.find(d => d.name === 'Heal');
  t.ok('every pack spell has a description', docs.every(d => /What it does\./.test(d.system.description)));
  t.ok('every pack spell has the five parts', docs.every(d =>
    ['How it resolves.', 'Drain.', 'In this system.'].every(s => d.system.description.includes(s))));
  t.ok('every pack spell is in the effect table', docs.every(d => SPELL_TEXT[D.textKey(d.name, d.system.bookPage)]));
  t.ok('Heal: Permanent explained — held, dropping early heals nothing', /heals nothing/.test(heal.system.description));
  t.ok("Heal: Drain is the patient's wound, not a chosen level", /level of the wound/.test(heal.system.description));
  t.ok('Heal cites SR3 p.193', /SR3 p\.193/.test(heal.system.description));
  t.ok('a combat spell chooses its Damage Level', /Damage Level you choose/.test(D.drainWords('(DL+1)')));
  t.ok('drain modifier outside the brackets goes on the TN', /⌊Force ÷ 2⌋ \+ 1/.test(D.drainWords('+1(DL)')));
  t.ok('a negative modifier', /− 1/.test(D.drainWords('-1(DL)')));
  t.ok('a bare level', /Serious/.test(D.drainWords('S')));
  t.ok('packs were rewritten: no shipped description is left', docs.every(d => !D.isShippedDescription(d.system.description)));
  t.ok('a curator note is kept', docs.some(d => /Curator's note: Target changed/.test(d.system.description)));

  const blank = { type: 'spell', name: 'Heal', system: { ...heal.system, description: '' } };
  t.ok('migration fills a blank pack spell', !!D.fixItem(blank)?.['system.description']);
  t.is('migration is idempotent', D.fixItem({ ...blank, system: { ...blank.system, description: D.fixItem(blank)['system.description'] } }), null);
  t.is("migration keeps a GM's own text", D.fixItem({ ...blank, system: { ...blank.system, description: 'My houserule' } }), null);
  t.is('migration leaves a homebrew spell alone', D.fixItem({ ...blank, name: 'Homebrew Zap' }), null);
  t.is('migration ignores other item types', D.fixItem({ ...blank, type: 'gear' }), null);
  t.ok('migration replaces a shipped curator note and keeps it',
    /Curator's note: Not sure about Range!/.test(D.fixItem({ ...blank, system: { ...blank.system, description: 'Not sure about Range!' } })?.['system.description'] ?? ''));
  t.ok('the migration is wired', /SpellDescriptions\.fixItem/.test(readFileSync(new URL('../scripts/SR3EMigrations.js', import.meta.url), 'utf8')));
}
