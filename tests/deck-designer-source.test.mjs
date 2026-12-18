/**
 * The 💻 deck designer / 📀 programming calculator window and its wiring — source-level (TODO 322 / 323). The window
 * needs Foundry, so these pin what a live check would otherwise be the only witness to.
 */
import { readFileSync } from 'node:fs';
const src = f => readFileSync(new URL(`../${f}`, import.meta.url), 'utf8');

export const name = 'deck-designer-source';

export async function run(t) {
  const win = src('scripts/SR3EDeckDesigner.js');
  const main = src('scripts/sr3e.js');
  const sheet = src('scripts/sheets/SR3EActorSheet.js');
  const actor = src('scripts/documents/SR3EActor.js');

  t.ok('both dialogs wait with a render option (never a renderDialogV2 hook)',
    (win.match(/DialogV2\.wait\(/g) ?? []).length === 2 && (win.match(/render: \(_event, dialog\) => wire\w+\(dialog, dialog\.element\)/g) ?? []).length === 2
    && !/renderDialogV2/.test(win));
  t.ok('no jQuery', !/(^|[^\w`])\$\(|\.val\(|\.on\(/.test(win));
  t.ok('Enter in an input does not press the default button', /ev\.key === 'Enter'\) ev\.preventDefault\(\)/.test(win));
  t.ok('the roll goes through rollThen (💥 explosions are clicks)', /SR3EActor\.rollThen\(who/.test(win));
  t.ok('…and its follow-up is registered', /programWritten:\s+\['SR3EDeckDesigner', 'programWritten'\]/.test(actor));
  t.ok('the deck is created from a recomputed design, not a price in the payload', /createDeck\(pl[^]*?DeckDesign\.evaluate\(pl\.design/.test(win));
  t.ok('charging goes through actor.update with a ledgerReason', /'system\.nuyen'[^]*?ledgerReason/.test(win));
  t.ok('the card buttons are the GM\'s', /\.sr3e-deck-create-btn[^]*?if \(!game\.user\.isGM\) return _denyBtn/.test(main));
  t.ok('…behind the one-shot guard', /_checkBtn\(btn, mid, key, 0\)[^]*?_claimBtn\(btn, mid, key, 0\)/.test(main));
  t.ok('registered on game.sr3e', /game\.sr3e = \{[^}]*\bSR3EDeckDesigner\b/.test(main));
  t.ok('Actors directory header buttons, guarded against re-render', /querySelector\('\.sr3e-design-deck-btn'\)\) return/.test(main));
  t.ok('a managed macro', /'scripts\/macros\/deck-designer\.js'/.test(main));
  t.ok('the Matrix tab opens both, prefilled with this actor',
    /openDeckDesigner: function \(\) \{ return game\.sr3e\.SR3EDeckDesigner\.openDeck\(this\.actor\)/.test(sheet)
    && /openProgramCalc:  function \(\) \{ return game\.sr3e\.SR3EDeckDesigner\.openProgram\(this\.actor\)/.test(sheet)
    && /\$\{designBtns\}/.test(sheet));
  t.ok('the program card shows the dice (rollThen posts no wave card when nothing explodes)', /res\.dice \?\? \[\]\)\.map\(d =>/.test(win));
  t.ok('pickers skip templates', /game\.sr3e\.isLiveActor\(a\)/.test(win));
}
