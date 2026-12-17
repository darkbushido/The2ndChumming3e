/**
 * Healing takes time — record the result, apply it when the time has passed · TODO 196 · SR3 pp.126-127
 *
 * Pure rules — no Foundry. The Healing Table gives a TIME for natural healing (and Stun rest, p.126). The
 * system already holds such a result as a ⏳ recovery stamped against the world clock (TODO 288, 318); this
 * module is what 196 adds, so the choice is the GM's on every card, in either mode:
 *  - **⏳ Record** the result — it lands when the time has gone by (the 📅 calendar offers it, ticked);
 *  - **✔ Apply now** — skip the wait (houserule, a scene, a fast-forwarded month).
 * The mode (Downtime / In session) only decides which is offered FIRST. Nothing is applied without a click.
 * First aid and magic stay instant (p.129, p.194) — they never come here.
 */
import { Calendar } from './calendar.mjs';

export const HealingTime = {
  /** The two buttons on a timed result and their order: In session leads with the record, Downtime with the apply. */
  offerOrder(waits) { return waits ? ['record', 'now'] : ['now', 'record']; },

  /** Button labels. `what` is the effect ("Lower the wound to Serious"), `time` the printed duration. */
  labels(what, time) {
    return {
      record: `⏳ Record — lands in ${time}: ${what}`,
      now: `✔ Apply now (skip the wait): ${what}`,
    };
  },

  /** The seconds a printed result takes, or null when it reads as no time (the record then has no due date). */
  seconds(time) { return typeof time === 'number' ? time : Calendar.parseDuration(time); },

  /** A patient's pending recoveries (`refs`: the actor's id and token uuid). */
  forPatient(recoveries, refs) {
    const want = new Set([refs].flat().filter(Boolean));
    return (Array.isArray(recoveries) ? recoveries : []).filter(r => want.has(r.patientRef));
  },

  /**
   * A second record on the same track while one is already waiting would land the same step twice — warned, never
   * refused. `kind` is 'lower' | 'eraseStun'.
   */
  overlaps(recoveries, refs, kind) {
    return HealingTime.forPatient(recoveries, refs).filter(r => r.kind === kind);
  },

  /** "lands 14 Mar 2061 · 3 days left" for a record; '' with no date. */
  landsLabel(rec, now) {
    const d = Calendar.dueLabel(rec?.dueAt, now);
    return d ? d.replace(/^due/, 'lands') : '';
  },

  /** What the patient's sheet shows: one line per pending recovery, soonest first, unstamped last. */
  sheetLines(recoveries, refs, now) {
    return HealingTime.forPatient(recoveries, refs)
      .slice().sort((a, b) => (a.dueAt ?? Infinity) - (b.dueAt ?? Infinity))
      .map(r => ({ id: r.id, label: r.label, landing: HealingTime.landsLabel(r, now), due: Calendar.isDue(r.dueAt, now) }));
  },
};
