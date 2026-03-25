/**
 * Maps Flappy score to how much of the Wikipedia extract is shown (by design: pain → knowledge).
 */
export function revealPercentForScore(score) {
  const s = Number(score) || 0;
  if (s <= 10) return 10;
  if (s <= 30) return 30;
  if (s <= 60) return 60;
  if (s < 100) return 90;
  return 100;
}

/** Character count to show as "clear" text from the start of the extract */
export function revealedCharCount(fullText, percent) {
  const p = Math.min(100, Math.max(0, percent));
  return Math.ceil((fullText.length * p) / 100);
}
