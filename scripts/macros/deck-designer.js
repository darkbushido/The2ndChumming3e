// ════════════════════════════════════════════════════════════════════════════
//  SR3E — Deck Designer and Programming Calculator (TODO 322 / 323)
//  Matrix Defragged: price a cyberdeck from its parts (MDF p.13, p.33), or size, price and roll a program (MDF p.33, p.37).
//  With a token selected it is prefilled from that decker. Hold Shift to open the programming calculator.
// ════════════════════════════════════════════════════════════════════════════
const actor = canvas?.tokens?.controlled?.[0]?.actor ?? game.user.character ?? null;
if (event?.shiftKey) game.sr3e.SR3EDeckDesigner.openProgram(actor);
else game.sr3e.SR3EDeckDesigner.openDeck(actor);
