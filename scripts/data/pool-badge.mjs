/**
 * The "dice left" badge every roll dialog shows beside its pool input — one bold, gold pill so the
 * number is never missed (reported 2026-11-24 after a game session: the Combat Pool available was easy
 * to overlook in small muted text). Styles: `.sr-pool-badge` in styles/sr3e.css. Pure, so it is tested.
 */
export const PoolBadge = {
  /** `n` dice left of the named pool → HTML. Zero reads as empty (amber), never as a hidden line. */
  html(n, label = 'Combat Pool') {
    const v = Math.max(0, Math.floor(Number(n) || 0));
    const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
    return `<span class="sr-pool-badge${v ? '' : ' sr-pool-empty'}" title="${esc(label)} dice left to spend">🎲 <b>${v}</b> ${esc(label)} left</span>`;
  },
};
