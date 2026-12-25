/**
 * One job at a time, in the order asked for. Pure — no Foundry.
 *
 * Foundry does not wait for an async hook, so two quick updates of one actor ran the status sync twice at once: the first
 * was still taking a status off while the second saw it as present and left it, and it ended up gone (found live 2026-12-25 —
 * one Invisibility dropped and another cast at once left the subject visible). A job that fails does not stop the next.
 */
function queue() {
  let last = Promise.resolve();
  return job => {
    const mine = last.then(job);
    last = mine.catch(() => {});
    return mine;
  };
}

export const InTurn = { queue };
