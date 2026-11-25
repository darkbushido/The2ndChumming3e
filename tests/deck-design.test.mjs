/**
 * Deck designer and programming calculator — MDF p.13, p.33, p.37; Matrix pp.78-79 (TODO 322 / TODO 323).
 */
import { readFileSync } from 'node:fs';
const { DeckDesign, ProgramDesign, UTILITIES } = await import('../scripts/data/deck-design.mjs');

export const name = 'deck-design';

export async function run(t) {
  // ── The deck price, MDF p.33 — reproduces the shipped Fuchi CDT-1000 (35,200¥) ─────────────
  const fuchi = DeckDesign.evaluate({ mpcp: 3, firewall: 1, response: 1, memory: 1500 });
  t.is('Fuchi CDT-1000: 72 Mp × 300 + 8 Mp × 200 + 12,000 = 35,200¥', fuchi.cost, 35200);
  const fuchiPack = JSON.parse(readFileSync(new URL('../packs-src/sr3e-mdf-cyberdecks/fuchi-cdt-1000.sr3e-deck-0000.json', import.meta.url)));
  t.is('…which is the pack price', fuchi.cost, fuchiPack.doc.system.cost);
  t.is('Response L2 is 60,000¥', DeckDesign.evaluate({ mpcp: 6, firewall: 0, response: 2 }).cost, 288 * 300 + 60000);
  t.is('Response L3 is 300,000¥', DeckDesign.evaluate({ mpcp: 9, response: 3 }).cost, 648 * 300 + 300000);
  t.is('no Response costs nothing', DeckDesign.evaluate({ mpcp: 2 }).cost, 32 * 300);
  t.is('Firewall at 200¥ per Mp, not 300', DeckDesign.evaluate({ mpcp: 4, firewall: 2 }).cost, 128 * 300 + 32 * 200);

  // ── The limits, MDF p.13 — warned, never refused ─────────────────────────────────────────
  t.is('Firewall max ⌊MPCP/2⌋', DeckDesign.maxFirewall(7), 3);
  t.is('Response max ⌊MPCP/3⌋', DeckDesign.maxResponse(8), 2);
  t.is('Response max is at least 1', DeckDesign.maxResponse(2), 1);
  const over = DeckDesign.evaluate({ mpcp: 4, firewall: 3, response: 2 });
  t.ok('Firewall 3 on MPCP 4 warns', over.warnings.some(w => w.includes('Firewall 3')));
  t.ok('Response 2 on MPCP 4 warns', over.warnings.some(w => w.includes('Response 2')));
  t.is('…and is still priced', over.cost, 128 * 300 + 72 * 200 + 60000);
  t.ok('within limits: no limit warning', !DeckDesign.evaluate({ mpcp: 6, firewall: 3, response: 2 }).warnings.length);
  t.is('memory defaults to MPCP × 500', DeckDesign.evaluate({ mpcp: 5 }).memory, 2500);
  t.ok('memory over twice the base warns', DeckDesign.evaluate({ mpcp: 2, memory: 2001 }).warnings.some(w => w.includes('twice')));
  const extra = DeckDesign.evaluate({ mpcp: 2, memory: 2000, extraMemoryCost: 5000 });
  t.is('extra memory is priced by the GM', extra.cost, 32 * 300 + 5000);
  t.ok('…with a note that the book gives none', extra.warnings.some(w => w.includes('no price')));
  t.is('the GM price is ignored without extra memory', DeckDesign.evaluate({ mpcp: 2, extraMemoryCost: 5000 }).cost, 9600);

  // ── Derived figures, MDF p.13 ────────────────────────────────────────────────────────────
  const d6 = DeckDesign.evaluate({ mpcp: 6, firewall: 3, response: 2 });
  t.eq('slots = MPCP, personas ×3, transfer ×10, Response +2 Reaction / +1d6 per level',
    [d6.utilitySlots, d6.personaStorage, d6.dataTransferRate, d6.reactionBonus, d6.initiativeDice], [6, 18, 60, 4, 2]);
  const sys = DeckDesign.itemSystem(d6);
  t.eq('item: the pack shape', [sys.attributes.mpcp.value, sys.attributes.firewall.value, sys.attributes.response.value,
    sys.attributes.memory.total, sys.cost, sys.bookPage], [6, 3, 2, 3000, d6.cost, 'matrix-defragged.33']);

  // ── Programs, MDF p.33 ───────────────────────────────────────────────────────────────────
  t.is('size = R² × multiplier', DeckDesign.size(6, 4), 144);
  t.eq('rating 3 at 100¥/Mp', ProgramDesign.price(3, 27).cost, 2700);
  t.eq('rating 4 at 200¥/Mp, 4/7 days', [ProgramDesign.price(4, 48).cost, ProgramDesign.price(4, 48).availability], [9600, '4/7 days']);
  t.is('rating 9 at 500¥/Mp', ProgramDesign.price(9, 81).cost, 40500);
  t.is('rating 10 at 1,000¥/Mp', ProgramDesign.price(10, 100).cost, 100000);
  t.is('Black Hammer ×20', UTILITIES.find(u => u.name.startsWith('Black Hammer')).multiplier, 20);
  t.is('Lock-On ×6', UTILITIES.find(u => u.name === 'Lock-On').multiplier, 6);

  // ── The utility test (Matrix pp.78-79, borrowed) ────────────────────────────────────────
  const u = ProgramDesign.evaluate({ kind: 'utility', rating: 6, multiplier: 4 });
  t.eq('TN = rating, base time = Mp days', [u.tn, u.sizeMp, u.baseDays], [6, 144, 144]);
  t.is('no plan +2', ProgramDesign.evaluate({ rating: 6, multiplier: 4, noPlan: true }).tn, 8);
  t.is('plan successes −1 each, double memory −2, Green mainframe −2',
    ProgramDesign.evaluate({ rating: 8, multiplier: 4, planSuccesses: 1, doubleMemory: true, mainframe: 'green' }).tn, 3);
  t.is('Blue mainframe −1', ProgramDesign.evaluate({ rating: 6, multiplier: 1, mainframe: 'blue' }).tn, 5);
  t.is('TN never below 2', ProgramDesign.evaluate({ rating: 3, multiplier: 1, planSuccesses: 4 }).tn, 2);
  t.ok('a utility says its rule is borrowed', u.warnings.some(w => w.includes('Matrix sourcebook')));
  t.ok('rating over Programming warns', ProgramDesign.evaluate({ rating: 6, multiplier: 1, skill: 5 }).warnings.some(w => w.includes('Programming 5')));
  t.ok('rating over the deck MPCP warns', ProgramDesign.evaluate({ rating: 6, multiplier: 1, deckMpcp: 4 }).warnings.some(w => w.includes('MPCP 4')));
  t.is('time = base ÷ successes, rounded up', ProgramDesign.days(144, 5), 29);
  t.is('no success → no time', ProgramDesign.days(144, 0), null);

  // ── Agents, MDF p.37 ─────────────────────────────────────────────────────────────────────
  const a = ProgramDesign.evaluate({ kind: 'agent', rating: 4, skills: ['Hacking', 'Gunnery'], utilities: [{ multiplier: 3 }, { multiplier: 2 }] });
  t.eq('agent: multiplier 1 + 2 skillsofts + 3 + 2 = 8; Mp 128; TN 4; 30 days', [a.multiplier, a.sizeMp, a.tn, a.baseDays], [8, 128, 4, 30]);
  t.is('agent plan ticks do not change its TN (MDF p.37)', ProgramDesign.evaluate({ kind: 'agent', rating: 4, noPlan: true }).tn, 4);
  t.is('agent 30 days ÷ 4 successes = 8', ProgramDesign.days(a.baseDays, 4), 8);

  // ── The web designer's link (gear-design.mjs) carries choices only, cleaned ───────────────
  const { GearDesign } = await import('../scripts/data/gear-design.mjs');
  const dk = GearDesign.normalise({ format: 'sr3e-design', schema: 1, kind: 'deck', name: 'Mine<script>', deck: { mpcp: 99, firewall: -3, response: 7, cost: 1 } });
  t.eq('deck link: kind kept, name stripped, numbers clamped, no price carried',
    [dk.design.kind, dk.design.name, dk.design.deck.mpcp, dk.design.deck.firewall, dk.design.deck.response, 'cost' in dk.design.deck],
    ['deck', 'Minescript', 20, 0, 3, false]);
  t.is('deck link: memory defaults to the base', GearDesign.normalise({ kind: 'deck', deck: { mpcp: 3 } }).design.deck.memory, 1500);
  const pg = GearDesign.normalise({ kind: 'program', program: { kind: 'agent', utility: 'Nuke', skills: ['Hacking', 'Flying'], utilities: ['Analyze', 'Bogus'], mainframe: 'ultraviolet' } });
  t.eq('program link: unknown names dropped, with a warning',
    [pg.design.program.kind, pg.design.program.utility, pg.design.program.skills, pg.design.program.utilities, pg.design.program.mainframe, pg.warnings.some(w => w.includes('Nuke'))],
    ['agent', 'Passcode', ['Hacking'], ['Analyze'], 'none', true]);
}
