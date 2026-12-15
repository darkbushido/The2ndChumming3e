/**
 * Projecting while jacked in · *MitS p.31, "The Awakened and Decking" / "The Awakened and Rigging"* (TODO 426). Pure — no Foundry.
 *
 * A magician "can attempt to astrally project while jacked in. This requires a Willpower (10) Test. If successful, the magician
 * leaves his body jacked in and projects into the astral normally" (you cannot project into the Matrix). A rigger who does so
 * "loses control of the rigger interface; a dangerous situation regardless of whether the vehicle is stationary or moving" — and
 * magicians cannot target spells through a vehicle's sensors, nor use astral perception through the rigger interface.
 * ⚠ The book names NO Magic Loss check for it (the maintainer, 2026-12-15) — none is offered.
 *
 * The test is offered as a button where the character goes astral (`astralMode` becomes 'astral') while jacked in; it is never
 * rolled for the player, and the projection itself is never blocked (offer, never apply).
 *
 * Settled (the maintainer, 2026-12-15: keep the book): the book's order is test → projection → interface lost. TODO 426's ruling reads "announce the lost
 * interface on a failure". `INTERFACE_LOST_ON` is the one switch for it; it is set to the book's reading (success).
 */

export const RiggerProjection = {
  /** The Willpower Test's target number (MitS p.31). */
  TN: 10,

  /** Which result of the Test loses the interface: 'success' (the book — the projection happens and takes the rigger from the controls) or 'failure'. */
  INTERFACE_LOST_ON: 'success',

  /** Jacked into the Matrix = fully immersed (VR, hot or cold). AR and a terminal are not a datajack's immersion. */
  deckerJacked: matrixUserMode => /^VR/i.test(String(matrixUserMode ?? '')),

  /**
   * What this change of astral state is, for the offer. `riggedVehicles` = names of vehicles this actor is jacked into with a VCR.
   * @returns {null | {decking:boolean, rigging:boolean, vehicles:string[]}} — null when nothing is offered.
   */
  situation({ from = '', to = '', matrixUserMode = '', riggedVehicles = [] } = {}) {
    if (to !== 'astral' || from === 'astral') return null;
    const decking = RiggerProjection.deckerJacked(matrixUserMode);
    const vehicles = (riggedVehicles ?? []).map(String).filter(Boolean);
    if (!decking && !vehicles.length) return null;
    return { decking, rigging: vehicles.length > 0, vehicles };
  },

  /**
   * A jacked-in rigger's spell or astral perception (MitS p.31, TODO 652): "Magicians cannot target spells through the sensors of a
   * vehicle or a drone, nor can characters use astral perception through a rigger interface." Said, never refused. `what` = 'spell' | 'perception'.
   */
  interfaceWarning(vehicles, what = 'spell') {
    const v = (vehicles ?? []).map(String).filter(Boolean);
    if (!v.length) return '';
    return what === 'perception'
      ? `jacked into ${v.join(', ')}: astral perception does not work through a rigger interface (MitS p.31)`
      : `jacked into ${v.join(', ')}: spells cannot be targeted through a vehicle's sensors (MitS p.31)`;
  },

  /** Did the Test lose the rigger the interface? (A decker has no interface to lose; the body just stays jacked in.) */
  losesInterface(sit, successes) {
    if (!sit?.rigging) return false;
    const ok = (Number(successes) || 0) >= 1;
    return RiggerProjection.INTERFACE_LOST_ON === 'success' ? ok : !ok;
  },

  /** The offer's card text. */
  offerText(sit) {
    const who = [sit.decking ? 'jacked into the Matrix' : '', sit.rigging ? `jacked into ${sit.vehicles.join(', ')}` : ''].filter(Boolean).join(' and ');
    return `Projecting while ${who} takes a <b>Willpower (${RiggerProjection.TN}) Test</b> (MitS p.31). If it succeeds the body stays jacked in and the projection is normal.`
      + (sit.rigging ? ' A rigger who projects <b>loses control of the rigger interface</b> — dangerous whether the vehicle is stationary or moving; no spells through its sensors, no astral perception through the interface.' : '')
      + ' No Magic Loss check is called for.';
  },

  /** The result line once the Test is rolled. */
  resultText(sit, successes) {
    const ok = (Number(successes) || 0) >= 1;
    const lost = RiggerProjection.losesInterface(sit, successes);
    return `${ok ? 'Success' : 'No success'} vs Willpower (${RiggerProjection.TN}) — `
      + (ok ? 'the body stays jacked in and the projection is normal.' : 'the attempt to project fails; the body stays jacked in.')
      + (lost ? ' <b style="color:var(--sr-red)">The rigger loses control of the vehicle interface — the GM takes over the vehicle (MitS p.31).</b>' : '');
  },
};
